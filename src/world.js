/**
 * Voxel Studio v5.0 — Orquestador de Ciudades Modulares (10 Ciudades · 90 Tiles · Mapa · Dron 3D)
 * - Caché GPU de las 90 piezas (10 ciudades × 9 tiles) para cambio instantáneo y mezclas 3×3 / 4×4
 * - Cámara isométrica ortográfica clásica + Modo Dron en perspectiva 3D real con reflejos planares en agua
 */

import { VoxelMeshBuilder, WebGLVoxelEngine } from './webgl-voxel.js';
import { CITY_LIST, CITY_MAP, MIX_PRESETS, MIX_SLOTS, MIX_SLOTS_4X4 } from './cities/index.js';
import { STYLES, sampleTimeOfDay } from './styles.js';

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

const MIX_REEL_SWAPS = [
  { t: 5.5, slot: 6, key: 'sevilla:torre-oro' },
  { t: 6.7, slot: 4, key: 'madrid:sol' },
  { t: 7.9, slot: 8, key: 'bilbao:puente-colgante' },
  { t: 9.1, slot: 3, key: 'valencia:ayuntamiento-falla' },
];

export class ModularCityWorld {
  constructor(canvas, width = 960, height = 540) {
    this.engine = new WebGLVoxelEngine(canvas, width, height);
    this.dynBuilder = new VoxelMeshBuilder(20480);
    this.cityCache = new Map();
    this.city = null;
    this.tileMeshes = [];
    this.actionBoost = 0;

    // Estado interactivo de ensamblado y cámara (yaw + pitch libre!)
    this.assembleMode = 'assembled';
    this.assembleValue = 1.0;
    this.explodeGap = 0.0;
    this.focusTileId = 'all';

    // Estado del modo "Mezcla tu España" (3×3 = 9 slots o 4×4 = 16 slots!)
    this.mixGridSize = 3;
    this.mixKeys = MIX_PRESETS.iconica.slots.slice();
    this.mixPrevKeys = MIX_PRESETS.iconica.slots.slice();
    this.mixSwapProgress = new Array(16).fill(1.0);
    this.mixPresetName = MIX_PRESETS.iconica.name;

    this.camTarget = [0, 0, 1.35];
    this.camHalfH = 17.6;
    this.camPitch = 0.60;
    this.lastCamera = { yaw: Math.PI * 0.25, pitch: 0.60, target: [0, 0, 1.35], orthoHalfH: 17.6, perspective: false };

    this.loadCity('zaragoza');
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
    const [cityId, tileId] = (key || 'madrid:sol').split(':');
    const entry = this._getOrBuildCity(cityId);
    if (!entry) return this._getOrBuildCity('madrid').tileMeshes[0];
    return entry.tileMeshes.find(tm => tm.def.id === tileId) || entry.tileMeshes[0];
  }

  loadCity(cityId) {
    const entry = this._getOrBuildCity(cityId);
    if (!entry) return;
    this.city = entry.city;
    this.tileMeshes = entry.tileMeshes;
  }

  getActiveMixSlots() {
    return this.mixGridSize === 4 ? MIX_SLOTS_4X4 : MIX_SLOTS;
  }

  setMixGridSize(size, instant = false) {
    const nextSize = size === 4 ? 4 : 3;
    if (nextSize === this.mixGridSize && this.mixKeys.length === nextSize * nextSize) return;
    this.mixGridSize = nextSize;
    if (nextSize === 4) {
      this.applyMixPreset('mega16', instant);
    } else {
      this.applyMixPreset('iconica', instant);
    }
  }

  setMixSlot(slotIdx, key, instant = false) {
    const count = this.mixGridSize * this.mixGridSize;
    if (slotIdx < 0 || slotIdx >= count) return;
    this.mixPrevKeys[slotIdx] = this.mixKeys[slotIdx];
    this.mixKeys[slotIdx] = key;
    this.mixSwapProgress[slotIdx] = instant ? 1.0 : 0.0;
    this.mixPresetName = this.mixGridSize === 4 ? 'Mega 4×4' : 'Personalizada';
  }

  setMixKeysFromArray(keys, gridSize = 3, label = 'Compartida') {
    const count = gridSize === 4 ? 16 : 9;
    this.mixGridSize = gridSize === 4 ? 4 : 3;
    const fallback = (gridSize === 4 ? MIX_PRESETS.mega16 : MIX_PRESETS.iconica).slots;
    this.mixKeys = Array.from({ length: count }, (_, i) => keys[i] || fallback[i]);
    this.mixPrevKeys = this.mixKeys.slice();
    this.mixSwapProgress = new Array(count).fill(1.0);
    this.mixPresetName = label;
  }

  applyMixPreset(presetId, instant = false) {
    const preset = MIX_PRESETS[presetId];
    if (!preset) return;
    const nextGrid = preset.grid || 3;
    const count = nextGrid * nextGrid;
    const prev = this.mixKeys.slice();
    this.mixGridSize = nextGrid;
    this.mixKeys = preset.slots.slice(0, count);
    this.mixPrevKeys = Array.from({ length: count }, (_, i) => prev[i] || this.mixKeys[i]);
    this.mixPresetName = preset.name;
    this.mixSwapProgress = new Array(count).fill(1.0);
    for (let i = 0; i < count; i++) {
      this.mixSwapProgress[i] = instant ? 1.0 : (i === 0 ? -0.14 : -(count - 1 - i) * 0.02);
    }
  }

  randomizeMix() {
    const count = this.mixGridSize * this.mixGridSize;
    const picked = [];
    const used = new Set();
    // Garantiza representación de las 10 ciudades (en 3×3 toma 9 distintas, en 4×4 las 10 + 6 extras)
    const shuffledCities = CITY_LIST.slice().sort(() => Math.random() - 0.5);
    for (const c of shuffledCities) {
      if (picked.length >= count) break;
      const t = c.tiles[(Math.random() * c.tiles.length) | 0];
      const key = `${c.id}:${t.id}`;
      picked.push(key);
      used.add(key);
    }
    const pool = CITY_LIST.flatMap(c => c.tiles.map(t => `${c.id}:${t.id}`));
    while (picked.length < count) {
      const k = pool[(Math.random() * pool.length) | 0];
      if (!used.has(k)) { picked.push(k); used.add(k); }
    }
    for (let i = picked.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    this.mixPrevKeys = this.mixKeys.slice();
    this.mixKeys = picked.slice(0, count);
    this.mixPresetName = this.mixGridSize === 4 ? 'Mega Aleatoria' : 'Aleatoria';
    this.mixSwapProgress = new Array(count).fill(1.0);
    for (let i = 0; i < count; i++) {
      this.mixSwapProgress[i] = i === 0 ? -0.14 : -(count - 1 - i) * 0.02;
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
   * Traduce un clic en el canvas al slot exacto de la cuadrícula 3×3 o 4×4.
   */
  pickGridCoord(ndcX, ndcY, isMix = false) {
    const [wx, wy] = this.engine.pickGround(ndcX, ndcY, this.lastCamera, 0.8);
    const step = (this.city?.tileSize || 12.0) + this.explodeGap;
    if (isMix && this.mixGridSize === 4) {
      const col = Math.floor(wx / step) + 0.5;
      const row = Math.floor(wy / step) + 0.5;
      if (col < -1.6 || col > 1.6 || row < -1.6 || row > 1.6) return null;
      return { col, row };
    }
    const col = Math.round(wx / step);
    const row = Math.round(wy / step);
    if (col < -1 || col > 1 || row < -1 || row > 1) return null;
    return { col, row };
  }

  update(dt, isMix = false) {
    this.actionBoost = Math.max(0, this.actionBoost - dt * 0.42);

    for (let i = 0; i < this.mixSwapProgress.length; i++) {
      if (this.mixSwapProgress[i] < 1.0) {
        this.mixSwapProgress[i] = Math.min(1.0, this.mixSwapProgress[i] + dt * 1.05);
      }
    }

    const targetAssemble = this.assembleMode === 'single' ? 0.0 : 1.0;
    const targetGap = this.assembleMode === 'exploded' ? 2.6 : 0.0;
    const k = Math.min(1, dt * 2.4);
    this.assembleValue = lerp(this.assembleValue, targetAssemble, k);
    this.explodeGap = lerp(this.explodeGap, targetGap, Math.min(1, dt * 4.5));

    const is4 = isMix && this.mixGridSize === 4;
    let tx = 0, ty = 0, tz = 1.35;
    let halfH = is4
      ? (this.assembleMode === 'exploded' ? 26.8 : 23.0)
      : (this.assembleMode === 'exploded' ? 20.2 : 17.6);
    if (!isMix && this.focusTileId !== 'all' && this.city) {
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
    const total = tileEntries.length;
    const draws = [];
    for (let i = 0; i < total; i++) {
      const item = tileEntries[i];
      const { col, row, order } = item.slot;
      const finalX = col * (S + gap);
      const finalY = row * (S + gap);
      const isCenter = Math.abs(col) < 0.01 && Math.abs(row) < 0.01;
      const dirLen = Math.hypot(col, row) || 1;
      const dirX = isCenter ? 0.7071 : col / dirLen;
      const dirY = isCenter ? 0.7071 : row / dirLen;

      if (swapProgressArr && swapProgressArr[i] < 0.999) {
        const sp = clamp(swapProgressArr[i], 0, 1);
        const split = isCenter ? 0.42 : 0.45;
        if (sp < split) {
          const uOut = sp / split;
          if (uOut >= 0.995) {
            draws.push({ tm: item.prevTm || item.tm, visible: false, offset: [finalX + dirX * 30, finalY + dirY * 30, -10], localProgress: 0 });
            continue;
          }
          const eOut = easeInCubic(uOut);
          const slideDist = 26.0 * eOut;
          draws.push({
            tm: item.prevTm || item.tm,
            visible: true,
            offset: [finalX + dirX * slideDist, finalY + dirY * slideDist, Math.sin(uOut * Math.PI) * 1.10 * (1 - uOut * 0.45)],
            localProgress: 1 - eOut,
          });
          continue;
        } else {
          const inSpan = isCenter ? 0.36 : (1 - split);
          const uIn = clamp((sp - split) / inSpan, 0, 1);
          const p = easeOutCubic(uIn);
          const slideDist = 26.0 * (1 - p);
          draws.push({
            tm: item.tm,
            visible: true,
            offset: [finalX + dirX * slideDist, finalY + dirY * slideDist, Math.sin(p * Math.PI) * 1.15 * (1 - p * 0.55)],
            localProgress: p,
          });
          continue;
        }
      }

      if (order === 0 && total <= 9) {
        draws.push({ tm: item.tm, visible: true, offset: [finalX, finalY, 0], localProgress: 1 });
        continue;
      }
      const stepSpan = total > 9 ? 0.044 : 0.085;
      const startP = total > 9 ? order * stepSpan : 0.06 + (order - 1) * stepSpan;
      const endP = startP + (total > 9 ? 0.30 : 0.34);
      const raw = clamp((assembleProgress - startP) / (endP - startP), 0, 1);
      if (raw <= 0.002) {
        draws.push({ tm: item.tm, visible: false, offset: [finalX + dirX * 32, finalY + dirY * 32, -10], localProgress: 0 });
        continue;
      }
      const p = easeOutCubic(raw);
      const slideDist = (total > 9 ? 28.0 : 24.0) * (1 - p);
      draws.push({
        tm: item.tm,
        visible: true,
        offset: [finalX + dirX * slideDist, finalY + dirY * slideDist, Math.sin(p * Math.PI) * 1.15 * (1 - p * 0.55)],
        localProgress: p,
      });
    }
    return draws;
  }

  /**
   * REEL v5.0 (30,0 s): Mapa de España (10 ciudades) + Santiago 3×3 + Zaragoza 3×3 + Modo Dron 3D Real!
   */
  getReelState(reelTime) {
    const t = reelTime % REEL_DURATION;
    const baseYaw = Math.PI * 0.25;

    /* ==================== ACTO 0: MAPA DE ESPAÑA INTERACTIVO (0.0 – 2.7 s) ==================== */
    if (t < 2.7) {
      const mapProgress = clamp(t / 1.85, 0, 1);
      const activePin = t > 2.15 ? 'santiago' : (t > 1.75 ? 'zaragoza' : null);
      return {
        mapIntro: true,
        mapProgress,
        mapActiveCity: activePin,
        cityId: 'santiago', assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', todHour: 17.4, weather: 'clear', fireworks: false,
        target: [0, 0, 1.8], halfH: 7.4, yaw: baseYaw, pitch: 0.56, perspective: false,
        caption: null, endCard: false,
      };
    }

    /* ==================== ACTO 1: SANTIAGO DE COMPOSTELA 3×3 (2.7 – 11.4 s) ==================== */
    if (t < 3.8) {
      const u = smoothstep((t - 2.7) / 1.1);
      return {
        cityId: 'santiago', assemble: 0.0, gap: 0.0, styleId: 'sol-agosto', todHour: 15.8, weather: 'clear', fireworks: false,
        target: [0.0, 0.2, 2.2], halfH: lerp(6.9, 7.6, u), yaw: baseYaw - 0.08 + u * 0.08, pitch: 0.54, perspective: false,
        caption: 'SANTIAGO DE COMPOSTELA · HIGH-DETAIL OBRADOIRO', endCard: false,
      };
    }
    if (t < 6.7) {
      const u = (t - 3.8) / 2.9;
      const eu = smoothstep(u);
      return {
        cityId: 'santiago', assemble: clamp(u * 1.08, 0, 1), gap: 0.0, styleId: 'sol-agosto', todHour: lerp(15.8, 17.2, eu), weather: 'clear', fireworks: false,
        target: [0, lerp(0.2, 0.0, eu), lerp(2.2, 1.45, eu)], halfH: lerp(7.6, 17.6, eu),
        yaw: baseYaw + Math.sin(eu * Math.PI) * 0.07, pitch: lerp(0.54, 0.58, eu), perspective: false,
        caption: null, endCard: false,
      };
    }
    if (t < 9.1) {
      const u = (t - 6.7) / 2.4;
      const eu = smoothstep(u);
      return {
        cityId: 'santiago', assemble: 1.0, gap: 0.0, styleId: 'hora-dorada', todHour: lerp(17.2, 18.4, eu), weather: 'clear', fireworks: false,
        target: [lerp(-6.5, 8.2, eu), lerp(1.5, -5.2, eu), 1.8], halfH: lerp(8.4, 7.8, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.08 + eu * 0.20, pitch: 0.48, perspective: false,
        caption: 'CAMINO PILGRIMS · STAIRCASES · MERCADO DE ABASTOS', endCard: false,
      };
    }
    if (t < 11.4) {
      const u = (t - 9.1) / 2.3;
      const eu = smoothstep(u);
      return {
        cityId: 'santiago', assemble: 1.0, gap: 0.0, styleId: 'timelapse', todHour: lerp(18.6, 21.6, eu), weather: 'rain', fireworks: false,
        target: [0.0, 0.4, 1.6], halfH: lerp(16.6, 17.6, eu),
        yaw: baseYaw + 0.08 - eu * 0.22, pitch: 0.56, perspective: false,
        caption: 'SANTIAGO UNDER GALICIAN RAIN · UMBRELLAS & GRANITE', endCard: false,
      };
    }

    /* ==================== ACTO 2: ZARAGOZA 3×3 (11.4 – 20.6 s) ==================== */
    if (t < 12.5) {
      const u = smoothstep((t - 11.4) / 1.1);
      return {
        cityId: 'zaragoza', assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', todHour: 17.6, weather: 'clear', fireworks: false,
        target: [0, 0.2, 2.5], halfH: lerp(7.0, 7.7, u), yaw: baseYaw + 0.06 - u * 0.06, pitch: 0.54, perspective: false,
        caption: 'ZARAGOZA · BASÍLICA DEL PILAR (4 TOWERS & 11 DOMES)', endCard: false,
      };
    }
    if (t < 15.4) {
      const u = (t - 12.5) / 2.9;
      const eu = smoothstep(u);
      return {
        cityId: 'zaragoza', assemble: clamp(u * 1.08, 0, 1), gap: 0.0, styleId: 'hora-dorada', todHour: 17.8, weather: 'clear', fireworks: false,
        target: [0, lerp(0.2, 0.0, eu), lerp(2.5, 1.5, eu)], halfH: lerp(7.7, 17.8, eu),
        yaw: baseYaw - Math.sin(eu * Math.PI) * 0.07, pitch: lerp(0.54, 0.58, eu), perspective: false,
        caption: null, endCard: false,
      };
    }
    if (t < 18.0) {
      const u = (t - 15.4) / 2.6;
      const eu = smoothstep(u);
      return {
        cityId: 'zaragoza', assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', todHour: 16.2, weather: 'clear', fireworks: false,
        target: [lerp(-10.5, 10.5, eu), lerp(10.2, 9.8, eu), 1.6], halfH: lerp(8.4, 7.9, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.10 + eu * 0.22, pitch: 0.46, perspective: false,
        caption: 'RÍO EBRO · PUENTE DE PIEDRA · TORRE DEL AGUA', endCard: false,
      };
    }
    if (t < 20.6) {
      const u = (t - 18.0) / 2.6;
      const eu = smoothstep(u);
      const hr = lerp(18.4, 22.8, eu);
      return {
        cityId: 'zaragoza', assemble: 1.0, gap: 0.0, styleId: 'timelapse', todHour: hr, weather: 'clear', fireworks: false,
        target: [0.0, 1.5, 1.8], halfH: lerp(17.0, 17.8, eu),
        yaw: baseYaw + 0.08 - eu * 0.24, pitch: 0.56, perspective: false,
        caption: 'EL PILAR & EBRO · REAL-TIME 3D WATER REFLECTIONS', endCard: false,
      };
    }

    /* ==================== ACTO 3: MODO DRON 3D REAL (20.6 – 27.6 s) ==================== */
    if (t < 24.4) {
      // Vuelo rasante en PERSPECTIVA 3D REAL sobre Puente de Piedra y las 4 torres iluminadas del Pilar!
      const u = (t - 20.6) / 3.8;
      const eu = smoothstep(u);
      return {
        cityId: 'zaragoza', assemble: 1.0, gap: 0.0, styleId: 'timelapse', todHour: lerp(22.2, 19.2, eu), weather: 'clear', fireworks: false,
        target: [lerp(-2.5, 1.5, eu), lerp(4.8, 1.2, eu), 2.4],
        halfH: 15.0,
        perspective: true, fov: 46 * Math.PI / 180, dist: lerp(23.5, 17.5, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.22 + eu * 0.72, pitch: lerp(0.30, 0.24, Math.sin(eu * Math.PI)),
        caption: 'DRONE MODE · REAL 3D PERSPECTIVE BETWEEN TOWERS', endCard: false,
      };
    }
    if (t < 27.6) {
      // Vuelo Dron 3D sobre Mega España 4×4 (las 10 ciudades reunidas + fuegos artificiales 3D!)
      const u = (t - 24.4) / 3.2;
      const eu = smoothstep(u);
      return {
        cityId: 'mix', isMega4: true,
        mixKeys: MIX_PRESETS.mega16.slots, mixPrevKeys: MIX_PRESETS.mega16.slots, mixSwaps: new Array(16).fill(1.0),
        plaqueText: 'MEGA ESPAÑA 4×4 · 10 CIUDADES',
        assemble: 1.0, gap: 0.0, styleId: 'noche-verbena', todHour: 22.6, weather: 'clear', fireworks: true,
        target: [0, 0, 2.2], halfH: 23.0,
        perspective: true, fov: 46 * Math.PI / 180, dist: lerp(34.0, 27.5, eu),
        yaw: baseYaw - 0.14 + eu * 0.56, pitch: lerp(0.36, 0.30, eu),
        caption: 'MEGA ESPAÑA 4×4 · 10 CITIES · 90 MODULAR TILES', endCard: false,
      };
    }

    /* ==================== END CARD v5.0 (27.6 – 30.0 s) ==================== */
    const u = (t - 27.6) / 2.4;
    const eu = smoothstep(u);
    return {
      cityId: 'mix', isMega4: true,
      mixKeys: MIX_PRESETS.mega16.slots, mixPrevKeys: MIX_PRESETS.mega16.slots, mixSwaps: new Array(16).fill(1.0),
      plaqueText: 'MEGA ESPAÑA 4×4 · 10 CIUDADES',
      assemble: 1.0, gap: lerp(0.0, 2.2, eu), styleId: 'hora-dorada', todHour: 18.5, weather: 'clear', fireworks: false,
      target: [0, 0, 1.8], halfH: lerp(23.4, 25.0, eu),
      yaw: baseYaw + 0.32 * (1 - eu), pitch: 0.58, perspective: false,
      caption: null, endCard: t >= 27.9,
      endTitle: 'VOXEL STUDIO 5.0 · 10 CITIES OF SPAIN',
      endSub: 'SPAIN MAP · DRONE 3D · SANTIAGO + ZARAGOZA · MIT',
    };
  }

  /**
   * REEL 2 (24,0 s): Modo "Mezcla tu España" — Intercambio radial + Ruta del Agua + Fuegos
   */
  getMixReelState(reelTime) {
    const t = reelTime % MIX_REEL_DURATION;
    const baseYaw = Math.PI * 0.25;

    let keys = MIX_PRESETS.iconica.slots.slice();
    let prevKeys = MIX_PRESETS.iconica.slots.slice();
    let swaps = new Array(9).fill(1.0);
    let plaqueText = 'MEZCLA TU ESPAÑA · 8 CIUDADES';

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
        if (i === 0) {
          swaps[i] = clamp((t - 14.34) / 1.15, 0, 1);
        } else {
          const delay = (8 - i) * 0.035;
          const rawT = t - 14.2 - delay;
          if (rawT < 0.55) swaps[i] = clamp(rawT / 0.55, 0, 1) * 0.45;
          else if (rawT < 0.85) swaps[i] = 0.449;
          else swaps[i] = 0.45 + clamp((rawT - 0.85) / 0.72, 0, 1) * 0.55;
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
        caption: t > 2.2 ? 'MEZCLA TU ESPAÑA · 8 CITIES ON ONE BOARD' : null, endCard: false,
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
        caption: 'SWAP ANY PIECE LIVE · 72 MODULAR LANDMARKS', endCard: false,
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
        caption: 'ALHAMBRA + SAGRADA FAMILIA + ALCÁZAR + LA CONCHA', endCard: false,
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
        caption: 'SHARE URL · 3×3 OR 4×4 MEGA ESPAÑA · 1080P PNG', endCard: false,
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
      endTitle: 'MEZCLA TU ESPAÑA · VOXEL STUDIO 4.0',
      endSub: '8 CITIES · 72 MODULAR TILES · 3×3 & 4×4 · MIT',
    };
  }

  render({
    time,
    mode = 'city',
    reelTime = 0,
    styleId = 'hora-dorada',
    todHour = null,
    weather = 'clear',
    fireworks = false,
    drone = false,
    yawOffset = 0,
    pitchOffset = 0,
    orbit = false,
    demo = true,
  }) {
    let isMix = mode === 'mix' || mode === 'mix-reel';
    let isMega4 = isMix && this.mixGridSize === 4;
    let activeCity = this.city;
    let activeStyleId = styleId;
    let activeTodHour = todHour;
    let activeWeather = weather === 'auto' ? 'clear' : weather;
    let activeFireworks = fireworks;
    let assemble = this.assembleValue;
    let gap = this.explodeGap;
    let target = this.camTarget;
    let halfH = this.camHalfH;
    let perspective = !!drone;
    let fov = 44 * Math.PI / 180;
    let dist = clamp(halfH * 1.38, 10.5, 52.0);
    let yaw = Math.PI * 0.25 + yawOffset + (orbit ? time * 0.34 : (demo ? Math.sin(time * 0.42) * 0.07 : 0));
    let pitch = perspective
      ? clamp(0.32 + pitchOffset, 0.14, 0.90)
      : clamp(this.camPitch + pitchOffset, 0.28, 1.04);
    let reelMeta = null;
    let mixKeys = this.mixKeys;
    let mixPrevKeys = this.mixPrevKeys;
    let mixSwaps = this.mixSwapProgress;

    if (mode === 'reel') {
      reelMeta = this.getReelState(reelTime);
      if (reelMeta.isMega4) {
        isMix = true;
        isMega4 = true;
        mixKeys = reelMeta.mixKeys;
        mixPrevKeys = reelMeta.mixPrevKeys;
        mixSwaps = reelMeta.mixSwaps;
      } else {
        const entry = this._getOrBuildCity(reelMeta.cityId);
        if (entry) activeCity = entry.city;
      }
      assemble = reelMeta.assemble;
      gap = reelMeta.gap;
      activeStyleId = reelMeta.styleId;
      activeTodHour = reelMeta.todHour ?? null;
      activeWeather = reelMeta.weather;
      activeFireworks = !!reelMeta.fireworks;
      target = reelMeta.target;
      halfH = reelMeta.halfH;
      yaw = reelMeta.yaw;
      pitch = reelMeta.pitch;
      perspective = !!reelMeta.perspective;
      if (reelMeta.fov) fov = reelMeta.fov;
      if (reelMeta.dist) dist = reelMeta.dist;
    } else if (mode === 'mix-reel') {
      reelMeta = this.getMixReelState(reelTime);
      isMix = true;
      isMega4 = false;
      mixKeys = reelMeta.mixKeys;
      mixPrevKeys = reelMeta.mixPrevKeys;
      mixSwaps = reelMeta.mixSwaps;
      assemble = reelMeta.assemble;
      gap = reelMeta.gap;
      activeStyleId = reelMeta.styleId;
      activeTodHour = null;
      activeWeather = reelMeta.weather;
      activeFireworks = !!reelMeta.fireworks;
      target = reelMeta.target;
      halfH = reelMeta.halfH;
      yaw = reelMeta.yaw;
      pitch = reelMeta.pitch;
      perspective = false;
    }

    const theme = (activeTodHour !== null && activeStyleId !== 'crt-ambar')
      ? sampleTimeOfDay(activeTodHour)
      : (STYLES[activeStyleId] || STYLES['hora-dorada']);
    const env = { weather: activeWeather, nightFactor: theme.nightFactor, fireworks: activeFireworks };

    let tileEntries;
    let waterLevel = 0.18;
    let mistBoost = 0.0;
    if (isMix) {
      const slotDefs = isMega4 ? MIX_SLOTS_4X4 : MIX_SLOTS;
      tileEntries = slotDefs.map((slot, i) => ({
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

    if (isMix && assemble > 0.75) {
      this.dynBuilder.birdFlock(0.0, 2.0, isMega4 ? 10.2 : 8.6, isMega4 ? 10.5 : 7.2, time, 6, 0.34, 0.7);
    }
    if (activeFireworks && (isMix || (activeCity.id !== 'valencia' && activeCity.id !== 'granada'))) {
      const spread = isMega4 ? 14.5 : 10.5;
      this.dynBuilder.fireworks(time, [
        { x: 0.0, y: 0.0, z0: 4.5, zPeak: 11.4, radius: 3.2, period: 3.2, offset: 0.2 },
        { x: -spread, y: spread * 0.85, z0: 3.5, zPeak: 10.4, radius: 2.9, period: 3.6, offset: 1.3 },
        { x: spread, y: -spread * 0.85, z0: 4.0, zPeak: 10.8, radius: 2.9, period: 3.5, offset: 2.3 },
        { x: spread, y: spread * 0.85, z0: 3.5, zPeak: 10.2, radius: 2.8, period: 3.9, offset: 0.8 },
      ], Math.max(0.85, theme.nightFactor));
    }

    const camObj = { yaw, pitch, target, orthoHalfH: halfH, perspective, fov, dist };
    this.lastCamera = { yaw, pitch, target: target.slice(), orthoHalfH: halfH, perspective, fov, dist };

    this.engine.render({
      camera: camObj,
      theme,
      weather: activeWeather,
      time,
      staticDraws,
      dynamicBuilder: this.dynBuilder,
      waterLevel,
      mistBoost,
      shadowExtent: isMega4 ? 42 : 30,
    });

    return { theme, styleId: activeStyleId, cityId: isMix ? 'mix' : activeCity.id, reelMeta };
  }
}
