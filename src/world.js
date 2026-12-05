/**
 * Voxel Studio v2.0 — Orquestador de Ciudades Modulares (Ensamblado 3×3 tipo Carcassonne)
 * Gestiona el ensamblado/desmontado animado por ejes isométricos, cámara pan/zoom/órbita suave,
 * tráfico vivo entre tiles, transición de estilos en directo y modo Reel cinematográfico (19,5 s).
 */

import { VoxelMeshBuilder, WebGLVoxelEngine } from './webgl-voxel.js';
import { CITY_MAP } from './cities/madrid.js';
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

export class ModularCityWorld {
  constructor(canvas, width = 960, height = 540) {
    this.engine = new WebGLVoxelEngine(canvas, width, height);
    this.dynBuilder = new VoxelMeshBuilder(8192);
    this.city = null;
    this.tileMeshes = [];
    this.actionBoost = 0;

    // Estado interactivo de ensamblado y cámara
    this.assembleMode = 'assembled'; // 'single' | 'exploded' | 'assembled'
    this.assembleValue = 1.0;        // 0 = solo Km 0, 1 = 3×3 ensamblado
    this.explodeGap = 0.0;           // separación opcional tipo vista explosiva
    this.focusTileId = 'all';        // 'all' | tile.id

    // Cámara suavizada con margen limpio para el rótulo inferior MADRID
    this.camTarget = [0, 0, 1.35];
    this.camHalfH = 17.6;
    this.camPitch = 0.60;

    this.loadCity('madrid');
  }

  loadCity(cityId) {
    const city = CITY_MAP[cityId];
    if (!city) return;
    if (this.city && this.city.id === cityId) return;

    for (const tm of this.tileMeshes) this.engine.disposeMesh(tm.mesh);
    this.tileMeshes = [];
    this.city = city;

    for (const def of city.tiles) {
      const builder = new VoxelMeshBuilder(4096);
      def.build(builder);
      const mesh = this.engine.uploadStaticMesh(builder);
      this.tileMeshes.push({ def, mesh });
    }
  }

  resize(w, h) {
    this.engine.resize(w, h);
  }

  triggerAction() {
    this.actionBoost = 1.0;
  }

  setAssembleMode(mode) {
    this.assembleMode = mode;
    if (mode === 'single') this.focusTileId = 'sol';
    else if (this.focusTileId === 'sol' && mode === 'assembled') this.focusTileId = 'all';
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

    // Calcular cámara objetivo según foco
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

  /**
   * Calcula el desplazamiento 3D (ox, oy, oz) y visibilidad de cada tile según progreso de ensamblado [0..1].
   */
  _computeTileDraws(assembleProgress, gap) {
    const S = this.city.tileSize;
    const draws = [];
    for (const tm of this.tileMeshes) {
      const { col, row, order } = tm.def;
      if (order === 0) {
        // Tile central (Puerta del Sol · Km 0): siempre anclado en el origen
        draws.push({ tm, visible: true, offset: [0, 0, 0], localProgress: 1 });
        continue;
      }
      // Stagger escalonado: ejes cardinales (1..4) entran primero, esquinas (5..8) justo detrás
      const startP = 0.06 + (order - 1) * 0.085;
      const endP = startP + 0.34;
      const raw = clamp((assembleProgress - startP) / (endP - startP), 0, 1);
      if (raw <= 0.002) {
        draws.push({ tm, visible: false, offset: [col * 40, row * 40, -10], localProgress: 0 });
        continue;
      }
      const p = easeOutCubic(raw);
      // Dirección radial de entrada a lo largo de los ejes isométricos
      const finalX = col * (S + gap);
      const finalY = row * (S + gap);
      const slideDist = 24.0 * (1 - p);
      const dirLen = Math.hypot(col, row) || 1;
      const ox = finalX + (col / dirLen) * slideDist;
      const oy = finalY + (row / dirLen) * slideDist;
      // Sutil elevación al deslizar + encaje limpio en z=0
      const oz = Math.sin(p * Math.PI) * 1.15 * (1 - p * 0.55);
      draws.push({ tm, visible: true, offset: [ox, oy, oz], localProgress: p });
    }
    return draws;
  }

  /**
   * Coreografía cinematográfica del Modo Reel (19,5 s en bucle, optimizada para X 1080p 60 fps).
   */
  getReelState(reelTime) {
    const t = reelTime % 19.5;
    const baseYaw = Math.PI * 0.25;

    // 0.0 - 1.2s: Primer plano del Km 0 (Puerta del Sol) solo, con peatones y reloj brillando
    if (t < 1.2) {
      const u = smoothstep(t / 1.2);
      return {
        assemble: 0.0,
        gap: 0.0,
        styleId: 'hora-dorada',
        weather: 'clear',
        target: [0, -0.4, 1.9],
        halfH: lerp(6.8, 7.6, u),
        yaw: baseYaw - 0.10 + u * 0.10,
        pitch: 0.58,
        caption: null,
        endCard: false,
      };
    }

    // 1.2 - 5.0s: GANCHO VIRAL — La cámara se aleja mientras las otras 8 piezas de Madrid entran y encajan!
    if (t < 5.0) {
      const u = (t - 1.2) / 3.8;
      const eu = smoothstep(u);
      return {
        assemble: clamp(u * 1.06, 0, 1),
        gap: 0.0,
        styleId: 'hora-dorada',
        weather: 'clear',
        target: [0, lerp(-0.4, 0.1, eu), lerp(1.9, 1.35, eu)],
        halfH: lerp(7.6, 17.6, eu),
        yaw: baseYaw + Math.sin(eu * Math.PI) * 0.08,
        pitch: lerp(0.58, 0.60, eu),
        caption: null,
        endCard: false,
      };
    }

    // 5.0 - 8.2s: Paneo cercano en día luminoso por Gran Vía → Sol → Cibeles centrada y Puerta de Alcalá
    if (t < 8.2) {
      const u = (t - 5.0) / 3.2;
      const eu = smoothstep(u);
      return {
        assemble: 1.0,
        gap: 0.0,
        styleId: 'sol-agosto',
        weather: 'clear',
        target: [lerp(-10.5, 11.5, eu), lerp(1.0, 1.2, eu), 1.8],
        halfH: lerp(8.8, 7.8, Math.sin(eu * Math.PI)),
        yaw: baseYaw - 0.12 + eu * 0.24,
        pitch: 0.57,
        caption: '9 MODULAR TILES · COHERENT LIVE TRAFFIC',
        endCard: false,
      };
    }

    // 8.2 - 10.7s: LLUVIA en Plaza Mayor y Atocha — asfalto mojado, paraguas 3D coloridos y tren saliendo!
    if (t < 10.7) {
      const u = (t - 8.2) / 2.5;
      const eu = smoothstep(u);
      return {
        assemble: 1.0,
        gap: 0.0,
        styleId: 'sol-agosto',
        weather: 'rain',
        target: [lerp(-10.2, 0.4, eu), lerp(10.6, 10.8, eu), 1.6],
        halfH: lerp(7.4, 8.0, eu),
        yaw: baseYaw + 0.10 - eu * 0.14,
        pitch: 0.57,
        caption: 'LIVE RAIN · WET STREETS & 3D UMBRELLAS',
        endCard: false,
      };
    }

    // 10.7 - 13.2s: NIEVE en Madrid — tejados/árboles nevados y peatones con abrigo y gorro!
    if (t < 13.2) {
      const u = (t - 10.7) / 2.5;
      const eu = smoothstep(u);
      return {
        assemble: 1.0,
        gap: 0.0,
        styleId: 'hora-dorada',
        weather: 'snow',
        target: [lerp(10.6, 0.2, eu), lerp(10.4, 0.4, eu), 1.7],
        halfH: lerp(8.2, 9.4, eu),
        yaw: baseYaw - 0.04 + eu * 0.10,
        pitch: 0.58,
        caption: 'WINTER SNOW · SNOWY ROOFS & COATS',
        endCard: false,
      };
    }

    // 13.2 - 17.3s: NOCHE en Madrid — órbita 3D suave con faros reales iluminando el asfalto y 64 luces!
    if (t < 17.3) {
      const u = (t - 13.2) / 4.1;
      const eu = smoothstep(u);
      return {
        assemble: 1.0,
        gap: 0.0,
        styleId: 'noche-verbena',
        weather: 'clear',
        target: [0, 0, 1.35],
        halfH: lerp(17.0, 17.8, eu),
        yaw: baseYaw - 0.08 + eu * (Math.PI * 0.58),
        pitch: 0.60,
        caption: 'NIGHT HEADLIGHTS · 64 3D LIGHTS · 0 LIBRARIES',
        endCard: false,
      };
    }

    // 17.3 - 19.5s: Desmontado elegante volviendo al Km 0 + tarjeta final limpia
    const u = (t - 17.3) / 2.2;
    const eu = smoothstep(u);
    return {
      assemble: 1.0 - eu,
      gap: 0.0,
      styleId: 'hora-dorada',
      weather: 'clear',
      target: [0, lerp(0, -0.4, eu), lerp(1.85, 1.9, eu)],
      halfH: lerp(17.4, 14.5, eu),
      yaw: baseYaw + 0.50 * (1 - eu),
      pitch: 0.60,
      caption: null,
      endCard: t >= 17.85,
    };
  }

  render({ time, reelMode = false, reelTime = 0, styleId = 'hora-dorada', weather = 'clear', yawOffset = 0, orbit = false, demo = true }) {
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
    const draws = this._computeTileDraws(assemble, gap);
    const env = { weather: activeWeather, nightFactor: theme.nightFactor };

    // Construir malla dinámica del frame (vehículos con faros, peatones con paraguas/abrigo, tren, barcas, Cibeles)
    this.dynBuilder.reset();
    const staticDraws = [];
    for (const d of draws) {
      staticDraws.push({ mesh: d.tm.mesh, offset: d.offset, visible: d.visible });
      if (d.visible && d.tm.def.anim) {
        d.tm.def.anim(this.dynBuilder, d.offset[0], d.offset[1], d.offset[2], time, this.actionBoost, env);
      }
    }

    // Tráfico continuo coherente cruzando entre tiles cuando Madrid está ensamblado y sin separación
    if (gap < 0.25 && this.city.animateCrossTile) {
      this.city.animateCrossTile(this.dynBuilder, time, assemble, env);
    }

    this.engine.render({
      camera: { yaw, pitch, target, orthoHalfH: halfH },
      theme,
      weather: activeWeather,
      time,
      staticDraws,
      dynamicBuilder: this.dynBuilder,
    });

    return { theme, styleId: activeStyleId, reelMeta };
  }
}
