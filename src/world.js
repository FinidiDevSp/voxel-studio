/**
 * Voxel Studio v3.0 — Orquestador de Ciudades Modulares (6 Ciudades 3×3 + Modo "Mezcla tu España")
 * - Caché GPU de las 54 piezas (6 ciudades × 9 tiles) para cambio instantáneo y mezclas libres 3×3
 * - Reflejos planares 3D en agua, niebla atmosférica, aves, fuentes y fuegos artificiales en GPU
 * - Dos Reels cinematográficos integrados: Valencia+Granada (30 s) y Mezcla tu España (24 s)
 */

import { VoxelMeshBuilder, WebGLVoxelEngine } from './webgl-voxel.js';
import { CITY_LIST, CITY_MAP, MIX_PRESETS, MIX_SLOTS } from './cities/index.js';
import { STYLES } from './styles.js';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = t => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const easeInCubic = t => {
  const c = clamp(t, 0, 1);
  return c * c * c;
};
const easeOutCubic = t => {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c) * (1 - c);
};

export const REEL_DURATION = 30.0;
export const MIX_REEL_DURATION = 24.0;

// Secuencia de swaps en vivo del Mix Reel (para mostrar la mecánica en acción!)
const MIX_REEL_SWAPS = [
  { t: 5.5, slot: 6, key: 'sevilla:torre-oro' },
  { t: 6.7, slot: 4, key: 'madrid:sol' },
  { t: 7.9, slot: 8, key: 'bilbao:puente-colgante' },
  { t: 9.1, slot: 3, key: 'valencia:ayuntamiento-falla' },
];

export class ModularCityWorld {
  constructor(canvas, width = 960, height = 540) {
    this.engine = new WebGLVoxelEngine(canvas, width, height);
    this.dynBuilder = new VoxelMeshBuilder(14336);
    this.cityCache = new Map();
    this.city = null;
    this.tileMeshes = [];
    this.actionBoost = 0;

    // Estado interactivo de ensamblado y cámara
    this.assembleMode = 'assembled'; // 'single' | 'exploded' | 'assembled'
    this.assembleValue = 1.0;
    this.explodeGap = 0.0;
    this.focusTileId = 'all';

    // Estado del modo "Mezcla tu España" (9 slots libres con retirada y entrada radial tipo Carcassonne)
    this.mixKeys = MIX_PRESETS.iconica.slots.slice();
    this.mixPrevKeys = MIX_PRESETS.iconica.slots.slice();
    this.mixSwapProgress = new Array(9).fill(1.0);
    this.mixPresetName = MIX_PRESETS.iconica.name;

    // Cámara suavizada con margen limpio para la placa inferior
    this.camTarget = [0, 0, 1.35];
    this.camHalfH = 17.6;
    this.camPitch = 0.60;
    this.lastCamera = { yaw: Math.PI * 0.25, pitch: 0.60, target: [0, 0, 1.35], orthoHalfH: 17.6 };

    this.loadCity('madrid');
  }

  _getOrBuildCity(cityId) {
    if (this.cityCache.has(cityId)) return this.cityCache.get(cityId);
    const city = CITY_MAP[cityId];
    if (!city) return null;
    const tileMeshes = [];
    for (const def of city.tiles) {
      const builder = new VoxelMeshBuilder(4096);
      def.build(builder);
      const mesh = this.engine.uploadStaticMesh(builder);
      tileMeshes.push({ def, mesh });
    }
    const entry = { city, tileMeshes };
    this.cityCache.set(cityId, entry);
    return entry;
  }

  _resolveTileMesh(key) {
    const [cityId, tileId] = key.split(':');
    const entry = this._getOrBuildCity(cityId);
    if (!entry) return null;
    return entry.tileMeshes.find(tm => tm.def.id === tileId) || entry.tileMeshes[0];
  }

  loadCity(cityId) {
    const entry = this._getOrBuildCity(cityId);
    if (!entry) return;
    this.city = entry.city;
    this.tileMeshes = entry.tileMeshes;
  }

  setMixSlot(slotIdx, key, instant = false) {
    if (slotIdx < 0 || slotIdx >= 9) return;
    this.mixPrevKeys[slotIdx] = this.mixKeys[slotIdx];
    this.mixKeys[slotIdx] = key;
    this.mixSwapProgress[slotIdx] = instant ? 1.0 : 0.0;
    this.mixPresetName = 'Personalizada';
  }

  applyMixPreset(presetId, instant = false) {
    const preset = MIX_PRESETS[presetId];
    if (!preset) return;
    this.mixPrevKeys = this.mixKeys.slice();
    this.mixKeys = preset.slots.slice();
    this.mixPresetName = preset.name;
    for (let i = 0; i < 9; i++) {
      // Anillo exterior sale antes que el centro para dejar paso limpio
      this.mixSwapProgress[i] = instant ? 1.0 : (i === 0 ? -0.18 : -(8 - i) * 0.025);
    }
  }

  randomizeMix() {
    // Garantiza al menos 1 monumento de cada una de las 6 ciudades + 3 icónicos extra sin repetir
    const picked = [];
    const used = new Set();
    for (const c of CITY_LIST) {
      const t = c.tiles[(Math.random() * c.tiles.length) | 0];
      const key = `${c.id}:${t.id}`;
      picked.push(key);
      used.add(key);
    }
    const pool = CITY_LIST.flatMap(c => c.tiles.map(t => `${c.id}:${t.id}`));
    while (picked.length < 9) {
      const k = pool[(Math.random() * pool.length) | 0];
      if (!used.has(k)) { picked.push(k); used.add(k); }
    }
    // Barajar Fisher-Yates
    for (let i = picked.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    this.mixPrevKeys = this.mixKeys.slice();
    this.mixKeys = picked;
    this.mixPresetName = 'Aleatoria';
    for (let i = 0; i < 9; i++) {
      this.mixSwapProgress[i] = i === 0 ? -0.18 : -(8 - i) * 0.025;
    }
  }

  resize(w, h) {
    this.engine.resize(w, h);
  }

  triggerAction() {
    this.actionBoost = 1.0;
  }

  getCenterTileId() {
    return this.city?.tiles[0]?.id || 'sol';
  }

  setAssembleMode(mode) {
    this.assembleMode = mode;
    const centerId = this.getCenterTileId();
    if (mode === 'single') this.focusTileId = centerId;
    else if (this.focusTileId === centerId && mode === 'assembled') this.focusTileId = 'all';
  }

  setFocusTile(tileId) {
    this.focusTileId = tileId || 'all';
  }

  /**
   * Traduce un clic en el canvas (ndcX, ndcY en [-1, 1]) al tile (col, row) de la cuadrícula 3×3.
   */
  pickGridCoord(ndcX, ndcY) {
    const [wx, wy] = this.engine.pickGround(ndcX, ndcY, this.lastCamera, 0.8);
    const step = (this.city?.tileSize || 12.0) + this.explodeGap;
    const col = Math.round(wx / step);
    const row = Math.round(wy / step);
    if (col < -1 || col > 1 || row < -1 || row > 1) return null;
    return { col, row };
  }

  update(dt) {
    this.actionBoost = Math.max(0, this.actionBoost - dt * 0.42);

    for (let i = 0; i < 9; i++) {
      if (this.mixSwapProgress[i] < 1.0) {
        this.mixSwapProgress[i] = Math.min(1.0, this.mixSwapProgress[i] + dt * 1.05);
      }
    }

    const targetAssemble = this.assembleMode === 'single' ? 0.0 : 1.0;
    const targetGap = this.assembleMode === 'exploded' ? 2.6 : 0.0;
    const k = Math.min(1, dt * 2.4);
    this.assembleValue = lerp(this.assembleValue, targetAssemble, k);
    this.explodeGap = lerp(this.explodeGap, targetGap, Math.min(1, dt * 4.5));

    let tx = 0, ty = 0, tz = 1.35, halfH = this.assembleMode === 'exploded' ? 20.2 : 17.6;
    if (this.focusTileId !== 'all' && this.city) {
      const tDef = this.city.tiles.find(t => t.id === this.focusTileId);
      if (tDef) {
        const s = this.city.tileSize + this.explodeGap;
        tx = tDef.col * s * (this.assembleMode === 'single' ? 0 : 1);
        ty = tDef.row * s * (this.assembleMode === 'single' ? 0 : 1);
        tz = 1.8;
        halfH = 7.4;
      }
    }
    const ck = Math.min(1, dt * 4.2);
    this.camTarget[0] = lerp(this.camTarget[0], tx, ck);
    this.camTarget[1] = lerp(this.camTarget[1], ty, ck);
    this.camTarget[2] = lerp(this.camTarget[2], tz, ck);
    this.camHalfH = lerp(this.camHalfH, halfH, ck);
  }

  _computeTileDraws(tileSize, tileEntries, assembleProgress, gap, swapProgressArr = null) {
    const S = tileSize;
    const draws = [];
    for (let i = 0; i < tileEntries.length; i++) {
      const item = tileEntries[i];
      const { col, row, order } = item.slot;
      const finalX = col * (S + gap);
      const finalY = row * (S + gap);
      const isCenter = col === 0 && row === 0;
      const dirLen = Math.hypot(col, row) || 1;
      const dirX = isCenter ? 0.7071 : col / dirLen;
      const dirY = isCenter ? 0.7071 : row / dirLen;

      // Animación de intercambio radial (retira la pieza antigua igual que entra y desliza la nueva!)
      if (swapProgressArr && swapProgressArr[i] < 0.999) {
        const sp = clamp(swapProgressArr[i], 0, 1);
        const split = isCenter ? 0.42 : 0.45;
        if (sp < split) {
          // Fase 1: la pieza antigua se retira suavemente hacia fuera por su eje isométrico
          const uOut = sp / split;
          if (uOut >= 0.995) {
            draws.push({ tm: item.prevTm || item.tm, visible: false, offset: [finalX + dirX * 30, finalY + dirY * 30, -10], localProgress: 0 });
            continue;
          }
          const eOut = easeInCubic(uOut);
          const slideDist = 24.0 * eOut;
          const ox = finalX + dirX * slideDist;
          const oy = finalY + dirY * slideDist;
          const oz = Math.sin(uOut * Math.PI) * 1.10 * (1 - uOut * 0.45);
          draws.push({ tm: item.prevTm || item.tm, visible: true, offset: [ox, oy, oz], localProgress: 1 - eOut });
          continue;
        } else {
          // Fase 2: la pieza nueva entra por el mismo eje isométrico con el mismo encaje suave
          const inSpan = isCenter ? 0.36 : (1 - split);
          const uIn = clamp((sp - split) / inSpan, 0, 1);
          const p = easeOutCubic(uIn);
          const slideDist = 24.0 * (1 - p);
          const ox = finalX + dirX * slideDist;
          const oy = finalY + dirY * slideDist;
          const oz = Math.sin(p * Math.PI) * 1.15 * (1 - p * 0.55);
          draws.push({ tm: item.tm, visible: true, offset: [ox, oy, oz], localProgress: p });
          continue;
        }
      }

      if (order === 0) {
        draws.push({ tm: item.tm, visible: true, offset: [0, 0, 0], localProgress: 1 });
        continue;
      }
      const startP = 0.06 + (order - 1) * 0.085;
      const endP = startP + 0.34;
      const raw = clamp((assembleProgress - startP) / (endP - startP), 0, 1);
      if (raw <= 0.002) {
        draws.push({ tm: item.tm, visible: false, offset: [col * 40, row * 40, -10], localProgress: 0 });
        continue;
      }
      const p = easeOutCubic(raw);
      const slideDist = 24.0 * (1 - p);
      const ox = finalX + dirX * slideDist;
      const oy = finalY + dirY * slideDist;
      const oz = Math.sin(p * Math.PI) * 1.15 * (1 - p * 0.55);
      draws.push({ tm: item.tm, visible: true, offset: [ox, oy, oz], localProgress: p });
    }
    return draws;
  }

  /**
   * REEL 1 (30,0 s): Valencia 3×3 + Granada 3×3 + Motor v3 (Reflejos en agua, aves, fuentes, niebla y fuegos)
   */
  getReelState(reelTime) {
    const t = reelTime % REEL_DURATION;
    const baseYaw = Math.PI * 0.25;

    /* ==================== ACTO 1: VALENCIA 3×3 (0.0 – 13.8s) ==================== */
    if (t < 1.2) {
      const u = smoothstep(t / 1.2);
      return {
        cityId: 'valencia', assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [0.0, 0.2, 1.5], halfH: lerp(6.8, 7.6, u), yaw: baseYaw - 0.08 + u * 0.08, pitch: 0.58,
        caption: null, endCard: false,
      };
    }
    if (t < 4.8) {
      const u = (t - 1.2) / 3.6;
      const eu = smoothstep(u);
      return {
        cityId: 'valencia', assemble: clamp(u * 1.06, 0, 1), gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [0, lerp(0.2, 0.0, eu), lerp(1.5, 1.35, eu)], halfH: lerp(7.6, 17.6, eu),
        yaw: baseYaw + Math.sin(eu * Math.PI) * 0.07, pitch: lerp(0.58, 0.60, eu),
        caption: null, endCard: false,
      };
    }
    if (t < 7.8) {
      const u = (t - 4.8) / 3.0;
      const eu = smoothstep(u);
      return {
        cityId: 'valencia', assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', weather: 'clear', fireworks: false,
        target: [lerp(-10.0, 10.2, eu), lerp(9.8, 10.0, eu), 1.4], halfH: lerp(8.4, 7.8, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.10 + eu * 0.22, pitch: 0.56,
        caption: 'VALENCIA 3×3 · REAL WATER REFLECTIONS & FOUNTAINS', endCard: false,
      };
    }
    if (t < 10.6) {
      const u = (t - 7.8) / 2.8;
      const eu = smoothstep(u);
      return {
        cityId: 'valencia', assemble: 1.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [lerp(-9.5, 9.8, eu), lerp(-9.5, -8.5, eu), 2.0], halfH: lerp(8.2, 8.6, eu),
        yaw: baseYaw + 0.10 - eu * 0.16, pitch: 0.58,
        caption: 'EL MIGUELETE · SERRANOS · FALLA & MALVARROSA', endCard: false,
      };
    }
    if (t < 13.8) {
      const u = (t - 10.6) / 3.2;
      const eu = smoothstep(u);
      return {
        cityId: 'valencia', assemble: 1.0, gap: 0.0, styleId: 'noche-verbena', weather: 'clear', fireworks: true,
        target: [0, 1.0, 1.8], halfH: lerp(16.6, 17.6, eu),
        yaw: baseYaw - 0.06 + eu * 0.34, pitch: 0.59,
        caption: '3D VOXEL FIREWORKS · DYNAMIC LIGHTS & REFLECTIONS', endCard: false,
      };
    }

    /* ==================== ACTO 2: GRANADA 3×3 (13.8 – 30.0s) ==================== */
    if (t < 15.0) {
      const u = smoothstep((t - 13.8) / 1.2);
      return {
        cityId: 'granada', assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [-0.2, -0.4, 2.8], halfH: lerp(7.0, 7.8, u), yaw: baseYaw + 0.08 - u * 0.08, pitch: 0.58,
        caption: null, endCard: false,
      };
    }
    if (t < 18.8) {
      const u = (t - 15.0) / 3.8;
      const eu = smoothstep(u);
      return {
        cityId: 'granada', assemble: clamp(u * 1.06, 0, 1), gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [lerp(-0.2, 0.0, eu), lerp(-0.4, 0.0, eu), lerp(2.8, 1.8, eu)], halfH: lerp(7.8, 18.2, eu),
        yaw: baseYaw - Math.sin(eu * Math.PI) * 0.07, pitch: lerp(0.58, 0.60, eu),
        caption: null, endCard: false,
      };
    }
    if (t < 21.8) {
      const u = (t - 18.8) / 3.0;
      const eu = smoothstep(u);
      return {
        cityId: 'granada', assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', weather: 'clear', fireworks: false,
        target: [lerp(-9.0, 9.5, eu), lerp(-8.5, -7.8, eu), 3.4], halfH: lerp(9.4, 8.8, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.10 + eu * 0.22, pitch: 0.56,
        caption: 'GRANADA 3×3 · ALHAMBRA, GENERALIFE & SIERRA NEVADA', endCard: false,
      };
    }
    if (t < 24.4) {
      const u = (t - 21.8) / 2.6;
      const eu = smoothstep(u);
      return {
        cityId: 'granada', assemble: 1.0, gap: 0.0, styleId: 'hora-dorada', weather: 'rain', fireworks: false,
        target: [lerp(-9.0, 9.2, eu), lerp(10.0, 9.8, eu), 1.6], halfH: lerp(8.4, 8.8, eu),
        yaw: baseYaw + 0.08 - eu * 0.16, pitch: 0.57,
        caption: 'ALBAICÍN · RÍO DARRO REFLECTIONS & MIST', endCard: false,
      };
    }
    if (t < 27.6) {
      const u = (t - 24.4) / 3.2;
      const eu = smoothstep(u);
      return {
        cityId: 'granada', assemble: 1.0, gap: 0.0, styleId: 'noche-verbena', weather: 'clear', fireworks: false,
        target: [0, 0, 1.8], halfH: lerp(17.4, 18.2, eu),
        yaw: baseYaw - 0.08 + eu * (Math.PI * 0.56), pitch: 0.60,
        caption: '6 SPANISH CITIES · PURE WEBGL2 · 0 LIBRARIES', endCard: false,
      };
    }

    const u = (t - 27.6) / 2.4;
    const eu = smoothstep(u);
    return {
      cityId: 'granada', assemble: 1.0 - eu, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
      target: [0, lerp(0, -0.4, eu), lerp(1.8, 2.6, eu)], halfH: lerp(18.2, 14.2, eu),
      yaw: baseYaw + 0.48 * (1 - eu), pitch: 0.60,
      caption: null, endCard: t >= 28.1,
      endTitle: 'VOXEL STUDIO 3.0 · VALENCIA + GRANADA',
      endSub: '6 MODULAR CITIES · WATER REFLECTIONS · 3D FIREWORKS',
    };
  }

  /**
   * REEL 2 (24,0 s): Modo "Mezcla tu España" — Combina cualquiera de las 54 piezas en directo
   */
  getMixReelState(reelTime) {
    const t = reelTime % MIX_REEL_DURATION;
    const baseYaw = Math.PI * 0.25;

    // Claves actuales, previas y progreso de retirada->entrada radial determinista para cada frame
    let keys = MIX_PRESETS.iconica.slots.slice();
    let prevKeys = MIX_PRESETS.iconica.slots.slice();
    let swaps = new Array(9).fill(1.0);
    let plaqueText = 'MEZCLA TU ESPAÑA · 6 CIUDADES';

    // Tablero tras los 4 swaps individuales (sirve de prevKeys al pasar a Ruta del Agua)
    const afterSwapsKeys = MIX_PRESETS.iconica.slots.slice();
    for (const sw of MIX_REEL_SWAPS) afterSwapsKeys[sw.slot] = sw.key;

    if (t >= 5.5 && t < 14.2) {
      for (const sw of MIX_REEL_SWAPS) {
        if (t >= sw.t) {
          prevKeys[sw.slot] = keys[sw.slot];
          keys[sw.slot] = sw.key;
          swaps[sw.slot] = clamp((t - sw.t) / 1.05, 0, 1);
        }
      }
      plaqueText = 'MEZCLA TU ESPAÑA · SANDBOX 3×3';
    } else if (t >= 14.2) {
      prevKeys = afterSwapsKeys.slice();
      keys = MIX_PRESETS.agua.slots.slice();
      for (let i = 0; i < 9; i++) {
        // Anillo exterior sale primero; el centro se cambia en el hueco limpio y encaja antes que el anillo exterior
        if (i === 0) {
          swaps[i] = clamp((t - 14.34) / 1.15, 0, 1);
        } else {
          const delay = (8 - i) * 0.035;
          const rawT = t - 14.2 - delay;
          if (rawT < 0.55) {
            swaps[i] = clamp(rawT / 0.55, 0, 1) * 0.45;
          } else if (rawT < 0.85) {
            swaps[i] = 0.449; // espera fuera a que encaje el centro!
          } else {
            swaps[i] = 0.45 + clamp((rawT - 0.85) / 0.72, 0, 1) * 0.55;
          }
        }
      }
      plaqueText = 'MEZCLA TU ESPAÑA · RUTA DEL AGUA';
    }

    if (t < 1.1) {
      const u = smoothstep(t / 1.1);
      return {
        mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
        assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [0, 0, 2.4], halfH: lerp(6.9, 7.6, u), yaw: baseYaw - 0.06 + u * 0.06, pitch: 0.58,
        caption: null, endCard: false,
      };
    }
    if (t < 5.5) {
      const u = (t - 1.1) / 4.4;
      const eu = smoothstep(u);
      return {
        mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
        assemble: clamp(u * 1.06, 0, 1), gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [0, 0, lerp(2.4, 1.5, eu)], halfH: lerp(7.6, 17.8, eu),
        yaw: baseYaw + Math.sin(eu * Math.PI) * 0.08, pitch: lerp(0.58, 0.60, eu),
        caption: t > 2.2 ? 'MEZCLA TU ESPAÑA · 6 CITIES ON ONE 3×3 BOARD' : null, endCard: false,
      };
    }
    if (t < 10.4) {
      const u = (t - 5.5) / 4.9;
      const eu = smoothstep(u);
      return {
        mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
        assemble: 1.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [0, 0, 1.5], halfH: 17.8,
        yaw: baseYaw - 0.05 + eu * 0.28, pitch: 0.60,
        caption: 'SWAP ANY PIECE LIVE · 54 MODULAR LANDMARKS', endCard: false,
      };
    }
    if (t < 14.2) {
      const u = (t - 10.4) / 3.8;
      const eu = smoothstep(u);
      return {
        mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
        assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', weather: 'clear', fireworks: false,
        target: [lerp(-7.5, 7.5, eu), lerp(-6.5, 7.8, eu), 1.8], halfH: lerp(9.2, 8.6, Math.sin(eu * Math.PI)),
        yaw: baseYaw + 0.14 - eu * 0.24, pitch: 0.56,
        caption: 'ALHAMBRA + SAGRADA FAMILIA + GUGGENHEIM + HEMISFÈRIC', endCard: false,
      };
    }
    if (t < 17.6) {
      const u = (t - 14.2) / 3.4;
      const eu = smoothstep(u);
      return {
        mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
        assemble: 1.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear', fireworks: false,
        target: [0, 0.4, 1.4], halfH: lerp(17.8, 17.0, eu),
        yaw: baseYaw - 0.10 + eu * 0.22, pitch: 0.59,
        caption: 'PRESET: RUTA DEL AGUA · REAL-TIME REFLECTIONS', endCard: false,
      };
    }
    if (t < 21.8) {
      const u = (t - 17.6) / 4.2;
      const eu = smoothstep(u);
      return {
        mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
        assemble: 1.0, gap: 0.0, styleId: 'noche-verbena', weather: 'clear', fireworks: true,
        target: [0, 0.4, 1.5], halfH: lerp(17.0, 18.0, eu),
        yaw: baseYaw + 0.12 + eu * (Math.PI * 0.52), pitch: 0.60,
        caption: 'CLICK ANY TILE · EXPORT 1920×1080 POSTCARD', endCard: false,
      };
    }

    const u = (t - 21.8) / 2.2;
    const eu = smoothstep(u);
    return {
      mixKeys: keys, mixPrevKeys: prevKeys, mixSwaps: swaps, plaqueText,
      assemble: 1.0, gap: lerp(0.0, 2.4, eu), styleId: 'hora-dorada', weather: 'clear', fireworks: false,
      target: [0, 0, 1.5], halfH: lerp(18.0, 20.0, eu),
      yaw: baseYaw + 0.52 * (1 - eu), pitch: 0.60,
      caption: null, endCard: t >= 22.1,
      endTitle: 'MEZCLA TU ESPAÑA · VOXEL STUDIO 3.0',
      endSub: '6 CITIES · 54 MODULAR TILES · PURE WEBGL2 · MIT',
    };
  }

  render({
    time,
    mode = 'city', // 'city' | 'mix' | 'reel' | 'mix-reel'
    reelTime = 0,
    styleId = 'hora-dorada',
    weather = 'clear',
    fireworks = false,
    yawOffset = 0,
    orbit = false,
    demo = true,
  }) {
    let isMix = mode === 'mix' || mode === 'mix-reel';
    let activeCity = this.city;
    let activeStyleId = styleId;
    let activeWeather = weather === 'auto' ? 'clear' : weather;
    let activeFireworks = fireworks;
    let assemble = this.assembleValue;
    let gap = this.explodeGap;
    let target = this.camTarget;
    let halfH = this.camHalfH;
    let yaw = Math.PI * 0.25 + yawOffset + (orbit ? time * 0.34 : (demo ? Math.sin(time * 0.42) * 0.07 : 0));
    let pitch = this.camPitch;
    let reelMeta = null;
    let mixKeys = this.mixKeys;
    let mixPrevKeys = this.mixPrevKeys;
    let mixSwaps = this.mixSwapProgress;

    if (mode === 'reel') {
      reelMeta = this.getReelState(reelTime);
      const entry = this._getOrBuildCity(reelMeta.cityId);
      if (entry) activeCity = entry.city;
      assemble = reelMeta.assemble;
      gap = reelMeta.gap;
      activeStyleId = reelMeta.styleId;
      activeWeather = reelMeta.weather;
      activeFireworks = !!reelMeta.fireworks;
      target = reelMeta.target;
      halfH = reelMeta.halfH;
      yaw = reelMeta.yaw;
      pitch = reelMeta.pitch;
    } else if (mode === 'mix-reel') {
      reelMeta = this.getMixReelState(reelTime);
      mixKeys = reelMeta.mixKeys;
      mixPrevKeys = reelMeta.mixPrevKeys;
      mixSwaps = reelMeta.mixSwaps;
      assemble = reelMeta.assemble;
      gap = reelMeta.gap;
      activeStyleId = reelMeta.styleId;
      activeWeather = reelMeta.weather;
      activeFireworks = !!reelMeta.fireworks;
      target = reelMeta.target;
      halfH = reelMeta.halfH;
      yaw = reelMeta.yaw;
      pitch = reelMeta.pitch;
    }

    const theme = STYLES[activeStyleId] || STYLES['hora-dorada'];
    const env = { weather: activeWeather, nightFactor: theme.nightFactor, fireworks: activeFireworks };

    let tileEntries;
    let waterLevel = 0.18;
    let mistBoost = 0.0;
    if (isMix) {
      tileEntries = MIX_SLOTS.map((slot, i) => ({
        slot,
        tm: this._resolveTileMesh(mixKeys[i] || 'madrid:sol'),
        prevTm: this._resolveTileMesh(mixPrevKeys[i] || mixKeys[i] || 'madrid:sol'),
      }));
      mistBoost = 0.03;
    } else {
      const entry = this._getOrBuildCity(activeCity.id);
      tileEntries = entry.tileMeshes.map(tm => ({ slot: tm.def, tm }));
      waterLevel = activeCity.waterLevel ?? 0.18;
      mistBoost = activeCity.mistBoost ?? 0.0;
    }

    const draws = this._computeTileDraws(12.0, tileEntries, assemble, gap, isMix ? mixSwaps : null);

    this.dynBuilder.reset();
    const staticDraws = [];
    for (const d of draws) {
      staticDraws.push({ mesh: d.tm.mesh, offset: d.offset, visible: d.visible });
      if (d.visible && d.tm.def.anim) {
        d.tm.def.anim(this.dynBuilder, d.offset[0], d.offset[1], d.offset[2], time, this.actionBoost, env);
      }
    }

    if (!isMix && gap < 0.25 && activeCity.animateCrossTile) {
      activeCity.animateCrossTile(this.dynBuilder, time, assemble, env);
    }

    // Aves y fuegos artificiales en modo Mezcla tu España o en cualquier ciudad con 🎆 activado
    if (isMix && assemble > 0.75) {
      this.dynBuilder.birdFlock(0.0, 2.0, 8.6, 7.2, time, 5, 0.34, 0.7);
    }
    if (activeFireworks && (isMix || activeCity.id !== 'valencia' && activeCity.id !== 'granada')) {
      this.dynBuilder.fireworks(time, [
        { x: 0.0, y: 0.0, z0: 4.5, zPeak: 11.2, radius: 3.1, period: 3.2, offset: 0.2 },
        { x: -10.5, y: 9.5, z0: 3.5, zPeak: 10.2, radius: 2.9, period: 3.6, offset: 1.3 },
        { x: 10.5, y: -9.5, z0: 4.0, zPeak: 10.8, radius: 2.9, period: 3.5, offset: 2.3 },
        { x: 10.0, y: 10.0, z0: 3.5, zPeak: 10.0, radius: 2.8, period: 3.9, offset: 0.8 },
      ], Math.max(0.85, theme.nightFactor));
    }

    const camObj = { yaw, pitch, target, orthoHalfH: halfH };
    this.lastCamera = { yaw, pitch, target: target.slice(), orthoHalfH: halfH };

    this.engine.render({
      camera: camObj,
      theme,
      weather: activeWeather,
      time,
      staticDraws,
      dynamicBuilder: this.dynBuilder,
      waterLevel,
      mistBoost,
    });

    return { theme, styleId: activeStyleId, cityId: isMix ? 'mix' : activeCity.id, reelMeta };
  }
}
