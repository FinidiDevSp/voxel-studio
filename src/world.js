/**
 * Voxel Studio v2.1 — Orquestador de Ciudades Modulares (Madrid 3×3 + Barcelona 3×3)
 * - Caché GPU de todas las ciudades para cambio instantáneo (0 ms) en vivo y en el Reel de 30 s
 * - Ensamblado/desmontado animado por ejes isométricos, tráfico coherente y clima reactivo
 */

import { VoxelMeshBuilder, WebGLVoxelEngine } from './webgl-voxel.js';
import { CITY_MAP } from './cities/index.js';
import { STYLES } from './styles.js';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = t => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = t => {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c) * (1 - c);
};

export const REEL_DURATION = 30.0;

export class ModularCityWorld {
  constructor(canvas, width = 960, height = 540) {
    this.engine = new WebGLVoxelEngine(canvas, width, height);
    this.dynBuilder = new VoxelMeshBuilder(10240);
    this.cityCache = new Map();
    this.city = null;
    this.tileMeshes = [];
    this.actionBoost = 0;

    // Estado interactivo de ensamblado y cámara
    this.assembleMode = 'assembled'; // 'single' | 'exploded' | 'assembled'
    this.assembleValue = 1.0;
    this.explodeGap = 0.0;
    this.focusTileId = 'all';

    // Cámara suavizada con margen limpio para el rótulo inferior
    this.camTarget = [0, 0, 1.35];
    this.camHalfH = 17.6;
    this.camPitch = 0.60;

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

  loadCity(cityId) {
    const entry = this._getOrBuildCity(cityId);
    if (!entry) return;
    this.city = entry.city;
    this.tileMeshes = entry.tileMeshes;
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

  update(dt) {
    this.actionBoost = Math.max(0, this.actionBoost - dt * 0.42);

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

  _computeTileDraws(city, tileMeshes, assembleProgress, gap) {
    const S = city.tileSize;
    const draws = [];
    for (const tm of tileMeshes) {
      const { col, row, order } = tm.def;
      if (order === 0) {
        draws.push({ tm, visible: true, offset: [0, 0, 0], localProgress: 1 });
        continue;
      }
      const startP = 0.06 + (order - 1) * 0.085;
      const endP = startP + 0.34;
      const raw = clamp((assembleProgress - startP) / (endP - startP), 0, 1);
      if (raw <= 0.002) {
        draws.push({ tm, visible: false, offset: [col * 40, row * 40, -10], localProgress: 0 });
        continue;
      }
      const p = easeOutCubic(raw);
      const finalX = col * (S + gap);
      const finalY = row * (S + gap);
      const slideDist = 24.0 * (1 - p);
      const dirLen = Math.hypot(col, row) || 1;
      const ox = finalX + (col / dirLen) * slideDist;
      const oy = finalY + (row / dirLen) * slideDist;
      const oz = Math.sin(p * Math.PI) * 1.15 * (1 - p * 0.55);
      draws.push({ tm, visible: true, offset: [ox, oy, oz], localProgress: p });
    }
    return draws;
  }

  /**
   * Coreografía cinematográfica del Modo Reel Dual-Ciudad (30,0 s exactos: Madrid 3×3 + Barcelona 3×3).
   */
  getReelState(reelTime) {
    const t = reelTime % REEL_DURATION;
    const baseYaw = Math.PI * 0.25;

    /* ==================== ACTO 1: MADRID 3×3 (0.0 – 12.8s) ==================== */
    if (t < 1.2) {
      const u = smoothstep(t / 1.2);
      return {
        cityId: 'madrid', assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear',
        target: [0, -0.4, 1.9], halfH: lerp(6.8, 7.6, u), yaw: baseYaw - 0.08 + u * 0.08, pitch: 0.58,
        caption: null, endCard: false,
      };
    }
    if (t < 4.8) {
      const u = (t - 1.2) / 3.6;
      const eu = smoothstep(u);
      return {
        cityId: 'madrid', assemble: clamp(u * 1.06, 0, 1), gap: 0.0, styleId: 'hora-dorada', weather: 'clear',
        target: [0, lerp(-0.4, 0.1, eu), lerp(1.9, 1.35, eu)], halfH: lerp(7.6, 17.6, eu),
        yaw: baseYaw + Math.sin(eu * Math.PI) * 0.07, pitch: lerp(0.58, 0.60, eu),
        caption: null, endCard: false,
      };
    }
    if (t < 7.6) {
      const u = (t - 4.8) / 2.8;
      const eu = smoothstep(u);
      return {
        cityId: 'madrid', assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', weather: 'clear',
        target: [lerp(-9.5, 11.2, eu), lerp(1.2, 1.4, eu), 1.7], halfH: lerp(8.6, 7.8, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.10 + eu * 0.20, pitch: 0.57,
        caption: 'MADRID 3×3 · COHERENT LIVE TRAFFIC', endCard: false,
      };
    }
    if (t < 10.1) {
      const u = (t - 7.6) / 2.5;
      const eu = smoothstep(u);
      return {
        cityId: 'madrid', assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', weather: 'rain',
        target: [lerp(-10.0, 0.5, eu), lerp(10.6, 10.6, eu), 1.6], halfH: lerp(7.4, 8.0, eu),
        yaw: baseYaw + 0.08 - eu * 0.14, pitch: 0.57,
        caption: 'DYNAMIC RAIN · WET STREETS & 3D UMBRELLAS', endCard: false,
      };
    }
    if (t < 12.8) {
      const u = (t - 10.1) / 2.7;
      const eu = smoothstep(u);
      return {
        cityId: 'madrid', assemble: 1.0, gap: 0.0, styleId: 'noche-verbena', weather: 'clear',
        target: [lerp(0.0, 2.2, eu), lerp(0.5, 0.2, eu), 1.6], halfH: lerp(8.8, 12.8, eu),
        yaw: baseYaw - 0.06 + eu * 0.26, pitch: 0.59,
        caption: 'NIGHT HEADLIGHTS · 64 3D LIGHTS', endCard: false,
      };
    }

    /* ==================== ACTO 2: BARCELONA 3×3 (12.8 – 30.0s) ==================== */
    if (t < 14.0) {
      const u = smoothstep((t - 12.8) / 1.2);
      return {
        cityId: 'barcelona', assemble: 0.0, gap: 0.0, styleId: 'hora-dorada', weather: 'clear',
        target: [-0.3, -0.6, 2.4], halfH: lerp(7.2, 7.9, u), yaw: baseYaw + 0.08 - u * 0.08, pitch: 0.58,
        caption: null, endCard: false,
      };
    }
    if (t < 17.8) {
      const u = (t - 14.0) / 3.8;
      const eu = smoothstep(u);
      return {
        cityId: 'barcelona', assemble: clamp(u * 1.06, 0, 1), gap: 0.0, styleId: 'hora-dorada', weather: 'clear',
        target: [lerp(-0.3, 0.0, eu), lerp(-0.6, 0.1, eu), lerp(2.4, 1.35, eu)], halfH: lerp(7.9, 17.6, eu),
        yaw: baseYaw - Math.sin(eu * Math.PI) * 0.07, pitch: lerp(0.58, 0.60, eu),
        caption: null, endCard: false,
      };
    }
    if (t < 21.0) {
      const u = (t - 17.8) / 3.2;
      const eu = smoothstep(u);
      return {
        cityId: 'barcelona', assemble: 1.0, gap: 0.0, styleId: 'sol-agosto', weather: 'clear',
        target: [lerp(10.5, -10.2, eu), lerp(11.4, 9.8, eu), 1.6], halfH: lerp(8.4, 7.8, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.10 + eu * 0.22, pitch: 0.57,
        caption: 'BARCELONA 3×3 · MEDITERRANEAN COAST & CABLE CAR', endCard: false,
      };
    }
    if (t < 23.4) {
      const u = (t - 21.0) / 2.4;
      const eu = smoothstep(u);
      return {
        cityId: 'barcelona', assemble: 1.0, gap: 0.0, styleId: 'hora-dorada', weather: 'snow',
        target: [lerp(-9.0, 0.2, eu), lerp(-8.5, -1.2, eu), 1.9], halfH: lerp(8.2, 9.8, eu),
        yaw: baseYaw + 0.08 - eu * 0.14, pitch: 0.58,
        caption: 'WINTER SNOW · ADAPTIVE ROOFS & COATS', endCard: false,
      };
    }
    if (t < 27.6) {
      const u = (t - 23.4) / 4.2;
      const eu = smoothstep(u);
      return {
        cityId: 'barcelona', assemble: 1.0, gap: 0.0, styleId: 'noche-verbena', weather: 'clear',
        target: [0, 0, 1.35], halfH: lerp(17.0, 17.8, eu),
        yaw: baseYaw - 0.08 + eu * (Math.PI * 0.58), pitch: 0.60,
        caption: 'PURE WEBGL2 PIXEL-ART · 0 LIBRARIES', endCard: false,
      };
    }

    // 27.6 - 30.0s: Desmontado final + tarjeta limpia de cierre con las 2 ciudades
    const u = (t - 27.6) / 2.4;
    const eu = smoothstep(u);
    return {
      cityId: 'barcelona', assemble: 1.0 - eu, gap: 0.0, styleId: 'hora-dorada', weather: 'clear',
      target: [0, lerp(0, -0.5, eu), lerp(1.35, 2.2, eu)], halfH: lerp(17.8, 14.2, eu),
      yaw: baseYaw + 0.50 * (1 - eu), pitch: 0.60,
      caption: null, endCard: t >= 28.1,
    };
  }

  render({ time, reelMode = false, reelTime = 0, styleId = 'hora-dorada', weather = 'clear', yawOffset = 0, orbit = false, demo = true }) {
    let activeCity = this.city;
    let activeMeshes = this.tileMeshes;
    let assemble = this.assembleValue;
    let gap = this.explodeGap;
    let activeStyleId = styleId;
    let activeWeather = weather === 'auto' ? 'clear' : weather;
    let target = this.camTarget;
    let halfH = this.camHalfH;
    let yaw = Math.PI * 0.25 + yawOffset + (orbit ? time * 0.34 : (demo ? Math.sin(time * 0.42) * 0.07 : 0));
    let pitch = this.camPitch;
    let reelMeta = null;

    if (reelMode) {
      reelMeta = this.getReelState(reelTime);
      const entry = this._getOrBuildCity(reelMeta.cityId);
      if (entry) {
        activeCity = entry.city;
        activeMeshes = entry.tileMeshes;
      }
      assemble = reelMeta.assemble;
      gap = reelMeta.gap;
      activeStyleId = reelMeta.styleId;
      activeWeather = reelMeta.weather;
      target = reelMeta.target;
      halfH = reelMeta.halfH;
      yaw = reelMeta.yaw;
      pitch = reelMeta.pitch;
    }

    const theme = STYLES[activeStyleId] || STYLES['hora-dorada'];
    const draws = this._computeTileDraws(activeCity, activeMeshes, assemble, gap);
    const env = { weather: activeWeather, nightFactor: theme.nightFactor };

    this.dynBuilder.reset();
    const staticDraws = [];
    for (const d of draws) {
      staticDraws.push({ mesh: d.tm.mesh, offset: d.offset, visible: d.visible });
      if (d.visible && d.tm.def.anim) {
        d.tm.def.anim(this.dynBuilder, d.offset[0], d.offset[1], d.offset[2], time, this.actionBoost, env);
      }
    }

    if (gap < 0.25 && activeCity.animateCrossTile) {
      activeCity.animateCrossTile(this.dynBuilder, time, assemble, env);
    }

    this.engine.render({
      camera: { yaw, pitch, target, orthoHalfH: halfH },
      theme,
      weather: activeWeather,
      time,
      staticDraws,
      dynamicBuilder: this.dynBuilder,
    });

    return { theme, styleId: activeStyleId, cityId: activeCity.id, reelMeta };
  }
}
