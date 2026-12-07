/**
 * Voxel Studio v3.0 — Orquestador Multi-Modo (6 Ciudades 3×3 + Mezcla tu España + Motor WebGL2 v3)
 * - 6 ciudades modulares de España (54 tiles): Madrid, Barcelona, Sevilla, Bilbao, Valencia y Granada
 * - Modo "Mezcla tu España" (sandbox 3×3 con presets, aleatorio y clic directo en el escenario)
 * - Reflejos planares 3D en agua, niebla atmosférica, aves, fuentes, fuegos artificiales y postal 1080p
 */

import { VoxelCanvas } from './raster.js';
import { ModularCityWorld } from './world.js';
import { ALL_TILES, CITY_LIST, CITY_MAP, MIX_SLOTS } from './cities/index.js';
import { STYLES, STYLE_ORDER } from './styles.js';
import * as plazaToros from './scenes/plaza-toros.js';
import * as patioAndaluz from './scenes/patio-andaluz.js';
import * as chiringuito from './scenes/chiringuito.js';
import * as sagradaFamilia from './scenes/sagrada-familia.js';
import * as verbena from './scenes/verbena.js';
import * as semanaSanta from './scenes/semana-santa.js';
import * as reyesMagos from './scenes/reyes-magos.js';
import * as clasico from './scenes/clasico.js';

export const SCENE_LIST = [
  plazaToros,
  patioAndaluz,
  chiringuito,
  sagradaFamilia,
  verbena,
  semanaSanta,
  reyesMagos,
  clasico,
];
export const SCENE_MAP = Object.fromEntries(SCENE_LIST.map(s => [s.meta.id, s]));

const RES_PRESETS = {
  hd: {
    city: [960, 540],    // ×2 = 1920×1080 (pixel-art ultra fino)
    single: [640, 360],  // ×3 = 1920×1080
    quad: [480, 270],    // 2×2 = 960×540 -> ×2 = 1920×1080
    oct: [240, 270],     // 4×2 = 960×540 -> ×2 = 1920×1080
  },
  retro: {
    city: [640, 360],    // ×3 = 1920×1080
    single: [384, 216],  // ×5 = 1920×1080
    quad: [240, 135],    // 2×2 = 480×270 -> ×4 = 1920×1080
    oct: [160, 180],     // 4×2 = 640×360 -> ×3 = 1920×1080
  },
};

const BASE_YAW = Math.PI * 0.25;

// Mapeo visual de los 9 slots de la cuadrícula 3×3 (fila -1 a +1, col -1 a +1) al índice en MIX_SLOTS
const GRID_TO_SLOT_IDX = [
  2, 1, 3, // row -1: (-1,-1), (0,-1), (+1,-1)
  4, 0, 5, // row  0: (-1, 0), (0, 0), (+1, 0)
  6, 7, 8, // row +1: (-1,+1), (0,+1), (+1,+1)
];

export function mountStudio() {
  const params = new URLSearchParams(location.search);
  const clean = params.get('clean') === '1';
  if (clean) document.body.classList.add('clean');

  const stage = document.getElementById('stage');
  const gridEl = document.getElementById('grid');
  const cityHud = document.getElementById('city-hud');
  const mixPanel = document.getElementById('mix-panel');

  const validViews = ['city', 'mix', 'reel', 'mix-reel', 'gallery', 'quadA', 'quadB', 'styles', 'hero'];
  const state = {
    view: validViews.includes(params.get('view')) ? params.get('view') : 'city',
    cityId: CITY_MAP[params.get('city')] ? params.get('city') : 'valencia',
    tileId: params.get('tile') || 'all',
    assemble: ['assembled', 'exploded', 'single'].includes(params.get('assemble')) ? params.get('assemble') : 'assembled',
    sceneId: SCENE_MAP[params.get('scene')] ? params.get('scene') : 'sagrada-familia',
    styleId: STYLES[params.get('style')] ? params.get('style') : 'hora-dorada',
    weather: ['auto', 'clear', 'rain', 'storm', 'snow'].includes(params.get('weather')) ? params.get('weather') : 'clear',
    fireworks: params.get('fireworks') === '1',
    res: params.get('res') === 'retro' ? 'retro' : 'hd',
    demo: params.get('demo') !== '0',
    orbit: params.get('orbit') === '1',
    selectedMixSlot: 0,
    yawOffset: 0,
    zoomBias: 1.0,
    time: 0,
    reelTime: 0,
  };

  const instances = Object.fromEntries(SCENE_LIST.map(s => [s.meta.id, s.createScene()]));
  let slots = [];
  let cityWorld = null;
  let cityCanvas = null;
  let cityPlaqueEl = null;
  let lastCityRender = null;

  function isWebGLView() {
    return state.view === 'city' || state.view === 'mix' || state.view === 'reel' || state.view === 'mix-reel';
  }

  function isReelView() {
    return state.view === 'reel' || state.view === 'mix-reel';
  }

  function getCityPlaqueText() {
    if (state.view === 'mix-reel') {
      return lastCityRender?.reelMeta?.plaqueText || 'MEZCLA TU ESPAÑA · 6 CIUDADES';
    }
    if (state.view === 'mix') {
      return `MEZCLA TU ESPAÑA · ${(cityWorld?.mixPresetName || 'SANDBOX').toUpperCase()}`;
    }
    const activeCityId = (state.view === 'reel' && lastCityRender?.cityId) ? lastCityRender.cityId : state.cityId;
    const city = CITY_MAP[activeCityId];
    if (!city) return 'VALENCIA';
    if (state.view === 'city' && state.tileId !== 'all') {
      const tDef = city.tiles.find(t => t.id === state.tileId);
      if (tDef) return `${city.name.toUpperCase()} · ${tDef.title.toUpperCase()}`;
    }
    return city.name.toUpperCase();
  }

  function populateTileSelect() {
    const tileSel = document.getElementById('tile-select');
    const city = CITY_MAP[state.cityId];
    if (!tileSel || !city) return;
    tileSel.innerHTML = '';
    const optAll = document.createElement('option');
    optAll.value = 'all';
    optAll.textContent = `Todo ${city.name}`;
    tileSel.appendChild(optAll);
    for (const t of city.tiles) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.title;
      tileSel.appendChild(opt);
    }
    tileSel.value = city.tiles.some(t => t.id === state.tileId) ? state.tileId : 'all';
  }

  function populateMixTileSelect() {
    const sel = document.getElementById('mix-tile-select');
    if (!sel) return;
    if (sel.options.length === 0) {
      for (const c of CITY_LIST) {
        const og = document.createElement('optgroup');
        og.label = c.name;
        for (const t of c.tiles) {
          const opt = document.createElement('option');
          opt.value = `${c.id}:${t.id}`;
          opt.textContent = `${c.short} · ${t.title}`;
          og.appendChild(opt);
        }
        sel.appendChild(og);
      }
    }
    if (cityWorld) {
      sel.value = cityWorld.mixKeys[state.selectedMixSlot] || 'granada:alhambra';
    }
  }

  function renderMixMiniGrid() {
    const grid = document.getElementById('mix-mini');
    if (!grid || !cityWorld) return;
    grid.innerHTML = '';
    for (const slotIdx of GRID_TO_SLOT_IDX) {
      const key = cityWorld.mixKeys[slotIdx] || '';
      const info = ALL_TILES.find(t => t.key === key);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mix-cell' + (slotIdx === state.selectedMixSlot ? ' selected' : '');
      btn.textContent = info ? `${info.cityShort}` : `${slotIdx + 1}`;
      btn.title = info ? `${MIX_SLOTS[slotIdx].label}: ${info.cityName} · ${info.title}` : MIX_SLOTS[slotIdx].label;
      btn.addEventListener('click', () => {
        state.selectedMixSlot = slotIdx;
        renderMixMiniGrid();
        populateMixTileSelect();
      });
      grid.appendChild(btn);
    }
  }

  function drawCityPlaqueOnCtx(ctx, text) {
    ctx.save();
    ctx.font = '800 32px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
    const label = `·  ${text}  ·`;
    const tw = Math.ceil(ctx.measureText(label).width);
    const padX = 28;
    const bw = tw + padX * 2;
    const bh = 52;
    const bx = Math.round((1920 - bw) * 0.5);
    const by = 1080 - bh - 26;

    ctx.fillStyle = 'rgba(14, 13, 18, 0.92)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#6e5624';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
    ctx.strokeStyle = '#e8be58';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 7, by + 7, bw - 14, bh - 14);

    ctx.fillStyle = '#fff0b8';
    for (const [rx, ry] of [[bx + 12, by + 12], [bx + bw - 16, by + 12], [bx + 12, by + bh - 16], [bx + bw - 16, by + bh - 16]]) {
      ctx.fillRect(rx, ry, 4, 4);
    }

    ctx.fillStyle = '#fff4c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 960, by + bh * 0.5 + 1);
    ctx.restore();
  }

  function resolveWeather(sceneMeta) {
    return state.weather === 'auto' ? (sceneMeta?.defaultWeather || 'clear') : state.weather;
  }

  function configureCameraV1(rc, sceneId, yaw) {
    const isOct = rc.w <= 240 && rc.h >= 180;
    const minDim = Math.min(rc.w * (isOct ? 0.84 : 0.86), rc.h);
    const baseScale = minDim * (isOct ? 0.075 : 0.080);
    const isTall = sceneId === 'sagrada-familia';
    const cyRatio = isTall ? 0.70 : 0.57;
    const scaleMul = isTall ? 0.82 : sceneId === 'chiringuito' || sceneId === 'clasico' ? 0.90 : 0.91;

    rc.setCamera({
      yaw,
      scale: baseScale * scaleMul,
      cx: rc.w * 0.5,
      cy: rc.h * cyRatio,
    });
  }

  function buildCitySlot() {
    gridEl.innerHTML = '';
    gridEl.className = 'layout-single';
    slots = [];

    const [w, h] = RES_PRESETS[state.res].city;
    const cell = document.createElement('div');
    cell.className = 'cell';
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    cell.appendChild(canvas);
    gridEl.appendChild(cell);

    cityCanvas = canvas;
    cityWorld = new ModularCityWorld(canvas, w, h);

    // Clic directo sobre un monumento del tablero 3×3 (sin arrastre) para enfocarlo o seleccionar slot en MIX
    canvas.addEventListener('click', e => {
      if (draggingMoved || !cityWorld || isReelView()) return;
      const rect = canvas.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = 1 - ((e.clientY - rect.top) / rect.height) * 2;
      const hit = cityWorld.pickGridCoord(ndcX, ndcY);
      if (!hit) return;

      if (state.view === 'mix') {
        const idx = MIX_SLOTS.findIndex(s => s.col === hit.col && s.row === hit.row);
        if (idx >= 0) {
          state.selectedMixSlot = idx;
          renderMixMiniGrid();
          populateMixTileSelect();
        }
      } else if (state.view === 'city') {
        const city = CITY_MAP[state.cityId];
        const tDef = city?.tiles.find(t => t.col === hit.col && t.row === hit.row);
        if (tDef) {
          state.tileId = (state.tileId === tDef.id) ? 'all' : tDef.id;
          state.zoomBias = 1.0;
          cityWorld.setFocusTile(state.tileId);
          syncUI();
          renderFrame();
        }
      }
    });

    const plaque = document.createElement('div');
    plaque.className = 'city-plaque';
    plaque.textContent = `·  ${getCityPlaqueText()}  ·`;
    cell.appendChild(plaque);
    cityPlaqueEl = plaque;
    cityWorld.loadCity(state.cityId);
    cityWorld.setAssembleMode(state.assemble);
    cityWorld.setFocusTile(state.tileId);
    if (state.assemble === 'assembled') cityWorld.assembleValue = 1.0;
    else if (state.assemble === 'single') cityWorld.assembleValue = 0.0;
    else if (state.assemble === 'exploded') { cityWorld.assembleValue = 1.0; cityWorld.explodeGap = 2.6; }

    slots.push({ cell, canvas, isCity: true });
    renderMixMiniGrid();
    populateMixTileSelect();
  }

  function buildV1Slots(layout) {
    gridEl.innerHTML = '';
    gridEl.className = `layout-${layout}`;
    slots = [];
    cityWorld = null;
    cityCanvas = null;

    const count = layout === 'single' ? 1 : layout === 'quad' ? 4 : 8;
    const [w, h] = RES_PRESETS[state.res][layout];

    for (let i = 0; i < count; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const rc = new VoxelCanvas(canvas, w, h);

      const badge = document.createElement('div');
      badge.className = 'cell-badge';

      cell.append(canvas, badge);
      gridEl.appendChild(cell);

      cell.addEventListener('click', () => {
        if (draggingMoved) return;
        const cfg = getV1SlotConfig(i);
        if (cfg) instances[cfg.sceneId].trigger();
      });

      cell.addEventListener('dblclick', () => {
        const cfg = getV1SlotConfig(i);
        if (!cfg) return;
        state.sceneId = cfg.sceneId;
        state.styleId = SCENE_MAP[cfg.sceneId].meta.defaultStyle;
        state.view = 'hero';
        syncUI();
        renderFrame();
      });

      slots.push({ cell, canvas, rc, badge, index: i, isCity: false });
    }
  }

  function getV1SlotConfig(i) {
    if (state.view === 'hero') {
      const sc = SCENE_MAP[state.sceneId];
      return { sceneId: state.sceneId, styleId: state.styleId, weather: resolveWeather(sc.meta), label: `${sc.meta.title} · ${STYLES[state.styleId].name}` };
    }
    if (state.view === 'styles') {
      const stId = STYLE_ORDER[i];
      return { sceneId: state.sceneId, styleId: stId, weather: resolveWeather(SCENE_MAP[state.sceneId].meta), label: STYLES[stId].name };
    }
    if (state.view === 'quadA' || state.view === 'quadB') {
      const offset = state.view === 'quadB' ? 4 : 0;
      const sc = SCENE_LIST[offset + i];
      return { sceneId: sc.meta.id, styleId: sc.meta.defaultStyle, weather: resolveWeather(sc.meta), label: sc.meta.title };
    }
    const sc = SCENE_LIST[i];
    return { sceneId: sc.meta.id, styleId: sc.meta.defaultStyle, weather: resolveWeather(sc.meta), label: sc.meta.title };
  }

  let currentLayout = '';
  function ensureLayout() {
    if (isWebGLView()) {
      const key = `city:${state.res}`;
      if (key !== currentLayout) {
        currentLayout = key;
        if (cityWorld && cityCanvas) {
          const [w, h] = RES_PRESETS[state.res].city;
          cityWorld.resize(w, h);
        } else {
          buildCitySlot();
        }
      }
      return;
    }

    const want = state.view === 'hero' ? 'single' : state.view === 'gallery' ? 'oct' : 'quad';
    const key = `v1:${want}:${state.res}`;
    if (key !== currentLayout) {
      currentLayout = key;
      buildV1Slots(want);
    }
  }

  function updateThemeChrome(activeStyle) {
    const st = activeStyle || STYLES[state.styleId] || STYLES['hora-dorada'];
    document.body.dataset.theme = st.nightFactor > 0.5 ? 'dark' : 'light';
    document.body.style.background = st.pageBg;
  }

  function renderFrame() {
    ensureLayout();

    if (isWebGLView() && cityWorld) {
      const savedHalfH = cityWorld.camHalfH;
      if (state.view === 'city' || state.view === 'mix') {
        cityWorld.camHalfH = Math.max(4.8, Math.min(24.0, savedHalfH * state.zoomBias));
      }
      lastCityRender = cityWorld.render({
        time: state.time,
        mode: state.view,
        reelTime: state.reelTime,
        styleId: state.styleId,
        weather: state.weather,
        fireworks: state.fireworks,
        yawOffset: state.yawOffset,
        orbit: state.orbit,
        demo: state.demo,
      });
      if (state.view === 'city' || state.view === 'mix') cityWorld.camHalfH = savedHalfH;
      updateThemeChrome(lastCityRender.theme);
      if (cityPlaqueEl) {
        const hidePlaque = isReelView() && !!lastCityRender?.reelMeta?.endCard;
        cityPlaqueEl.style.display = hidePlaque ? 'none' : '';
        cityPlaqueEl.textContent = `·  ${getCityPlaqueText()}  ·`;
      }
      if (cityHud) {
        if (state.view === 'mix') {
          cityHud.style.display = '';
          const info = ALL_TILES.find(t => t.key === cityWorld.mixKeys[state.selectedMixSlot]);
          cityHud.textContent = `MEZCLA TU ESPAÑA · Slot ${MIX_SLOTS[state.selectedMixSlot].label}: ${info ? info.cityName + ' · ' + info.title : ''} · Clic en el mapa para elegir slot`;
        } else if (state.view === 'city') {
          const city = CITY_MAP[state.cityId];
          const tDef = city.tiles.find(t => t.id === state.tileId);
          cityHud.style.display = '';
          cityHud.textContent = tDef
            ? `${city.name.toUpperCase()} · ${tDef.title} · Clic para volver a 3×3`
            : `${city.name.toUpperCase()} 3×3 · Clic en un monumento para enfocar · Arrastra para rotar`;
        } else {
          cityHud.style.display = 'none';
        }
      }
      if (recording) blitComposite();
      return;
    }

    if (cityHud) cityHud.style.display = 'none';
    updateThemeChrome(state.view === 'hero' ? STYLES[state.styleId] : STYLES['noche-verbena']);
    const sway = state.orbit ? state.time * 0.42 : (state.demo ? Math.sin(state.time * 0.55) * 0.09 : 0);

    for (const slot of slots) {
      const cfg = getV1SlotConfig(slot.index);
      const theme = STYLES[cfg.styleId];
      const inst = instances[cfg.sceneId];
      configureCameraV1(slot.rc, cfg.sceneId, BASE_YAW + state.yawOffset + sway);
      slot.rc.plaqueTitle = SCENE_MAP[cfg.sceneId].meta.title;
      slot.rc.beginFrame(theme, state.time);
      inst.render(slot.rc, state.time, cfg.weather);
      slot.rc.present();
      const showStyleBadge = state.view === 'styles';
      slot.badge.textContent = showStyleBadge ? STYLES[cfg.styleId].name : cfg.label;
      slot.badge.style.display = showStyleBadge ? '' : 'none';
      slot.badge.dataset.dark = theme.nightFactor > 0.5 ? '1' : '0';
    }
    if (recording) blitComposite();
  }

  /* ---------- Exportador integrado: PNG 1920×1080 y Grabador WebM 60 fps ---------- */
  const compCanvas = document.createElement('canvas');
  compCanvas.width = 1920;
  compCanvas.height = 1080;
  const compCtx = compCanvas.getContext('2d', { alpha: false });
  compCtx.imageSmoothingEnabled = false;

  let recording = false;
  let recorder = null;
  let recChunks = [];
  let recStartMs = 0;

  function blitComposite() {
    compCtx.imageSmoothingEnabled = false;
    compCtx.fillStyle = '#0e1222';
    compCtx.fillRect(0, 0, 1920, 1080);

    const n = slots.length;
    if (n === 1) {
      compCtx.drawImage(slots[0].canvas, 0, 0, 1920, 1080);
    } else if (n === 4) {
      const gap = 4;
      const cw = (1920 - gap) / 2;
      const ch = (1080 - gap) / 2;
      for (let i = 0; i < 4; i++) {
        const col = i % 2, row = (i / 2) | 0;
        compCtx.drawImage(slots[i].canvas, col * (cw + gap), row * (ch + gap), cw, ch);
      }
    } else if (n === 8) {
      const gap = 4;
      const cw = (1920 - gap * 3) / 4;
      const ch = (1080 - gap) / 2;
      for (let i = 0; i < 8; i++) {
        const col = i % 4, row = (i / 4) | 0;
        compCtx.drawImage(slots[i].canvas, col * (cw + gap), row * (ch + gap), cw, ch);
      }
    }

    if (isWebGLView()) {
      const hidePlaque = isReelView() && !!lastCityRender?.reelMeta?.endCard;
      if (!hidePlaque) drawCityPlaqueOnCtx(compCtx, getCityPlaqueText());
    }

    if (isReelView() && lastCityRender?.reelMeta) {
      const r = lastCityRender.reelMeta;
      if (r.caption) {
        compCtx.save();
        compCtx.font = '700 28px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
        const tw = compCtx.measureText(r.caption).width;
        const padX = 26, boxW = tw + padX * 2, boxH = 50;
        const bx = (1920 - boxW) * 0.5, by = 32;
        compCtx.fillStyle = 'rgba(11, 14, 25, 0.84)';
        compCtx.fillRect(bx, by, boxW, boxH);
        compCtx.strokeStyle = '#e8be58';
        compCtx.lineWidth = 3;
        compCtx.strokeRect(bx, by, boxW, boxH);
        compCtx.fillStyle = '#fff6ce';
        compCtx.textAlign = 'center';
        compCtx.textBaseline = 'middle';
        compCtx.fillText(r.caption, 960, by + boxH * 0.5 + 1);
        compCtx.restore();
      }
      if (r.endCard) {
        compCtx.save();
        compCtx.fillStyle = 'rgba(11, 14, 25, 0.90)';
        const bw = 1120, bh = 216, bx = (1920 - bw) * 0.5, by = (1080 - bh) * 0.5;
        compCtx.fillRect(bx, by, bw, bh);
        compCtx.strokeStyle = '#e8be58';
        compCtx.lineWidth = 4;
        compCtx.strokeRect(bx, by, bw, bh);
        compCtx.textAlign = 'center';
        compCtx.textBaseline = 'middle';
        compCtx.fillStyle = '#fff6ce';
        compCtx.font = '700 44px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
        compCtx.fillText(r.endTitle || 'VOXEL STUDIO 3.0 · VALENCIA + GRANADA', 960, by + 78);
        compCtx.fillStyle = '#9cc4ff';
        compCtx.font = '600 26px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
        compCtx.fillText(r.endSub || '6 MODULAR CITIES · WATER REFLECTIONS · 3D FIREWORKS', 960, by + 148);
        compCtx.restore();
      }
    }

    if (recording) {
      const sec = Math.floor((performance.now() - recStartMs) / 1000);
      const recBtn = document.getElementById('btn-rec');
      if (recBtn) recBtn.textContent = `⏹ ${String(sec).padStart(2, '0')}s`;
    }
  }

  function exportPNG() {
    blitComposite();
    const a = document.createElement('a');
    a.download = `voxel-studio-v3-${state.view}-${state.view === 'mix' ? 'espana' : state.cityId}-${state.styleId}.png`;
    a.href = compCanvas.toDataURL('image/png');
    a.click();
  }

  function toggleRecord() {
    const recBtn = document.getElementById('btn-rec');
    if (recording && recorder) {
      recorder.stop();
      recording = false;
      if (recBtn) { recBtn.textContent = '🎥'; recBtn.classList.remove('recording'); }
      return;
    }
    if (typeof MediaRecorder === 'undefined' || !compCanvas.captureStream) {
      alert('Tu navegador no soporta MediaRecorder sobre Canvas.');
      return;
    }
    blitComposite();
    const stream = compCanvas.captureStream(60);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    recChunks = [];
    recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 18_000_000 });
    recorder.ondataavailable = e => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(recChunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = `voxel-studio-v3-${state.view}-${state.cityId}.webm`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    recording = true;
    recStartMs = performance.now();
    if (recBtn) { recBtn.textContent = '⏹ 00s'; recBtn.classList.add('recording'); }
    recorder.start(250);
  }

  function step(dt, skipRender = false) {
    state.time += dt;
    if (isReelView()) state.reelTime += dt;

    ensureLayout();
    if (isWebGLView() && cityWorld) {
      cityWorld.update(dt);
    } else {
      const visibleIds = new Set();
      for (let i = 0; i < slots.length; i++) {
        const cfg = getV1SlotConfig(i);
        if (cfg) visibleIds.add(cfg.sceneId);
      }
      for (const id of visibleIds) {
        const sc = SCENE_MAP[id];
        instances[id].update(dt, state.demo, resolveWeather(sc.meta));
      }
    }
    if (!skipRender) renderFrame();
  }

  let dragging = false, draggingMoved = false, dragStartX = 0, dragStartYaw = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('#bar') || e.target.closest('#mix-panel')) return;
    dragging = true;
    draggingMoved = false;
    dragStartX = e.clientX;
    dragStartYaw = state.yawOffset;
  });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 5) draggingMoved = true;
    state.yawOffset = dragStartYaw + dx * 0.008;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  stage.addEventListener('wheel', e => {
    if (state.view !== 'city' && state.view !== 'mix') return;
    e.preventDefault();
    state.zoomBias = Math.max(0.42, Math.min(1.55, state.zoomBias * (e.deltaY > 0 ? 1.08 : 0.92)));
  }, { passive: false });

  function syncUI() {
    document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll('[data-city]').forEach(b => b.classList.toggle('active', state.view === 'city' && b.dataset.city === state.cityId));
    document.querySelectorAll('[data-assemble]').forEach(b => b.classList.toggle('active', b.dataset.assemble === state.assemble));
    document.querySelectorAll('[data-style]').forEach(b => b.classList.toggle('active', b.dataset.style === state.styleId));
    document.querySelectorAll('[data-weather]').forEach(b => b.classList.toggle('active', b.dataset.weather === state.weather));

    const grpCity = document.getElementById('grp-city');
    const grpV1 = document.getElementById('grp-v1');
    if (grpCity) grpCity.classList.toggle('hidden', state.view !== 'city' && state.view !== 'mix');
    if (grpV1) grpV1.classList.toggle('hidden', isWebGLView());
    if (mixPanel) mixPanel.classList.toggle('hidden', state.view !== 'mix');

    const tileSel = document.getElementById('tile-select');
    if (tileSel) tileSel.style.display = state.view === 'mix' ? 'none' : '';
    populateTileSelect();
    if (state.view === 'mix') {
      renderMixMiniGrid();
      populateMixTileSelect();
    }

    const sceneSel = document.getElementById('scene-select');
    if (sceneSel) sceneSel.value = state.sceneId;

    const singleBtn = document.querySelector('[data-assemble="single"]');
    if (singleBtn) {
      const labels = { madrid: 'Km 0', barcelona: 'Sagrada', sevilla: 'Giralda', bilbao: 'Gugg', valencia: 'Hemisfèric', granada: 'Alhambra' };
      singleBtn.textContent = state.view === 'mix' ? 'Centro' : (labels[state.cityId] || 'Centro');
    }

    const orbitBtn = document.getElementById('btn-orbit');
    if (orbitBtn) orbitBtn.classList.toggle('active', state.orbit);

    const fwBtn = document.getElementById('btn-fireworks');
    if (fwBtn) fwBtn.classList.toggle('active', state.fireworks);

    const resBtn = document.getElementById('btn-res');
    if (resBtn) {
      resBtn.textContent = state.res === 'hd' ? 'HD' : 'Retro';
      resBtn.classList.toggle('active', state.res === 'hd');
    }

    const cleanLink = document.getElementById('btn-clean');
    if (cleanLink) {
      cleanLink.href = `?clean=1&demo=1&view=${state.view}&city=${state.cityId}&tile=${state.tileId}&assemble=${state.assemble}&style=${state.styleId}&weather=${state.weather}&fireworks=${state.fireworks ? 1 : 0}&res=${state.res}`;
    }
  }

  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      if (isReelView()) state.reelTime = 0;
      if (state.view === 'mix' && cityWorld) {
        state.tileId = 'all';
        state.assemble = 'assembled';
        state.zoomBias = 1.0;
        cityWorld.setAssembleMode('assembled');
        cityWorld.setFocusTile('all');
      }
      syncUI();
      renderFrame();
    });
  });

  document.querySelectorAll('[data-city]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.city;
      if (!CITY_MAP[id]) return;
      state.cityId = id;
      state.view = 'city';
      state.tileId = 'all';
      state.assemble = 'assembled';
      state.zoomBias = 1.0;
      if (cityWorld) {
        cityWorld.loadCity(id);
        cityWorld.setAssembleMode('assembled');
        cityWorld.setFocusTile('all');
        cityWorld.assembleValue = 0.0;
      }
      syncUI();
      renderFrame();
    });
  });

  document.querySelectorAll('[data-assemble]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.assemble = btn.dataset.assemble;
      if (isReelView()) state.view = 'city';
      state.zoomBias = 1.0;
      const centerId = cityWorld?.getCenterTileId() || 'sol';
      if (state.view === 'city') {
        if (state.assemble === 'single') state.tileId = centerId;
        else if (state.tileId === centerId) state.tileId = 'all';
      }
      if (cityWorld) {
        cityWorld.setAssembleMode(state.assemble);
        cityWorld.setFocusTile(state.view === 'mix' ? 'all' : state.tileId);
      }
      syncUI();
      renderFrame();
    });
  });

  document.getElementById('tile-select')?.addEventListener('change', e => {
    state.tileId = e.target.value;
    state.view = 'city';
    state.zoomBias = 1.0;
    const centerId = cityWorld?.getCenterTileId() || 'sol';
    if (state.tileId !== 'all' && state.assemble === 'single' && state.tileId !== centerId) {
      state.assemble = 'assembled';
      cityWorld?.setAssembleMode('assembled');
    }
    cityWorld?.setFocusTile(state.tileId);
    syncUI();
    renderFrame();
  });

  // Controles del panel "Mezcla tu España"
  document.getElementById('mix-tile-select')?.addEventListener('change', e => {
    if (!cityWorld) return;
    cityWorld.setMixSlot(state.selectedMixSlot, e.target.value);
    renderMixMiniGrid();
    renderFrame();
  });

  document.querySelectorAll('[data-mix-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!cityWorld) return;
      cityWorld.applyMixPreset(btn.dataset.mixPreset);
      renderMixMiniGrid();
      populateMixTileSelect();
      renderFrame();
    });
  });

  document.getElementById('btn-mix-rand')?.addEventListener('click', () => {
    if (!cityWorld) return;
    cityWorld.randomizeMix();
    renderMixMiniGrid();
    populateMixTileSelect();
    renderFrame();
  });

  document.getElementById('btn-mix-reel')?.addEventListener('click', () => {
    state.view = 'mix-reel';
    state.reelTime = 0;
    syncUI();
    renderFrame();
  });

  document.getElementById('scene-select')?.addEventListener('change', e => {
    state.sceneId = e.target.value;
    state.styleId = SCENE_MAP[state.sceneId].meta.defaultStyle;
    if (state.view !== 'styles') state.view = 'hero';
    syncUI();
    renderFrame();
  });

  document.querySelectorAll('[data-style]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.styleId = btn.dataset.style;
      if (!isWebGLView() && state.view !== 'hero') state.view = 'hero';
      if (isReelView()) state.view = state.view === 'mix-reel' ? 'mix' : 'city';
      syncUI();
      renderFrame();
    });
  });

  document.querySelectorAll('[data-weather]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.weather = btn.dataset.weather;
      syncUI();
      renderFrame();
    });
  });

  document.getElementById('btn-rot-l')?.addEventListener('click', () => { state.yawOffset -= Math.PI * 0.25; });
  document.getElementById('btn-rot-r')?.addEventListener('click', () => { state.yawOffset += Math.PI * 0.25; });
  document.getElementById('btn-orbit')?.addEventListener('click', () => { state.orbit = !state.orbit; syncUI(); });
  document.getElementById('btn-fireworks')?.addEventListener('click', () => {
    state.fireworks = !state.fireworks;
    if (state.fireworks && state.styleId !== 'noche-verbena') state.styleId = 'noche-verbena';
    syncUI();
    renderFrame();
  });
  document.getElementById('btn-res')?.addEventListener('click', () => {
    state.res = state.res === 'hd' ? 'retro' : 'hd';
    syncUI();
    renderFrame();
  });
  document.getElementById('btn-action')?.addEventListener('click', () => {
    if (isWebGLView() && cityWorld) cityWorld.triggerAction();
    else if (state.view === 'gallery') SCENE_LIST.forEach(s => instances[s.meta.id].trigger());
    else instances[state.sceneId].trigger();
  });
  document.getElementById('btn-png')?.addEventListener('click', exportPNG);
  document.getElementById('btn-rec')?.addEventListener('click', toggleRecord);

  window.addEventListener('keydown', e => {
    if (e.key === ' ') {
      e.preventDefault();
      if (isWebGLView() && cityWorld) cityWorld.triggerAction();
      else instances[state.sceneId].trigger();
    } else if (e.key === 'ArrowLeft') state.yawOffset -= Math.PI * 0.25;
    else if (e.key === 'ArrowRight') state.yawOffset += Math.PI * 0.25;
  });

  // API determinista para capturas nativas 1920×1080 y grabación 60 fps
  let pausedForCapture = false;
  window.__studio = {
    step,
    renderFrame,
    setPaused(p) { pausedForCapture = !!p; },
    setView(v) { state.view = v; state.reelTime = 0; syncUI(); renderFrame(); },
    setCity(id) {
      if (CITY_MAP[id]) {
        state.cityId = id;
        state.view = 'city';
        state.tileId = 'all';
        if (cityWorld) {
          cityWorld.loadCity(id);
          cityWorld.setFocusTile('all');
        }
        syncUI();
        renderFrame();
      }
    },
    setTile(id) {
      state.tileId = id || 'all';
      if (cityWorld) {
        cityWorld.setFocusTile(state.tileId);
        for (let k = 0; k < 45; k++) cityWorld.update(0.1);
      }
      syncUI();
      renderFrame();
    },
    setAssemble(mode, instant = false) {
      state.assemble = mode;
      if (cityWorld) {
        cityWorld.setAssembleMode(mode);
        if (instant) {
          cityWorld.assembleValue = mode === 'single' ? 0 : 1;
          cityWorld.explodeGap = mode === 'exploded' ? 2.6 : 0;
          for (let k = 0; k < 45; k++) cityWorld.update(0.1);
        }
      }
      syncUI();
      renderFrame();
    },
    setMixPreset(presetId, instant = true) {
      state.view = 'mix';
      if (cityWorld) {
        cityWorld.applyMixPreset(presetId, instant);
        cityWorld.setAssembleMode('assembled');
        cityWorld.assembleValue = 1.0;
        cityWorld.explodeGap = 0.0;
        for (let k = 0; k < 45; k++) cityWorld.update(0.1);
      }
      syncUI();
      renderFrame();
    },
    setMixSlot(slotIdx, key, instant = false) {
      if (cityWorld) cityWorld.setMixSlot(slotIdx, key, instant);
      renderMixMiniGrid();
      renderFrame();
    },
    setReelTime(sec) {
      state.view = 'reel';
      state.reelTime = sec;
      state.time = sec;
      renderFrame();
    },
    setMixReelTime(sec) {
      state.view = 'mix-reel';
      state.reelTime = sec;
      state.time = sec;
      renderFrame();
    },
    setFireworks(on) { state.fireworks = !!on; syncUI(); renderFrame(); },
    setScene(id) { if (SCENE_MAP[id]) { state.sceneId = id; syncUI(); renderFrame(); } },
    setStyle(id) { if (STYLES[id]) { state.styleId = id; syncUI(); renderFrame(); } },
    setWeather(w) { state.weather = w; syncUI(); renderFrame(); },
    setYaw(rad) { state.yawOffset = rad; renderFrame(); },
    trigger() { if (cityWorld) cityWorld.triggerAction(); else instances[state.sceneId]?.trigger(); },
    exportPNG,
    toggleRecord,
    captureFrameDataURL() { blitComposite(); return compCanvas.toDataURL('image/png'); },
    getState: () => ({ ...state }),
  };

  syncUI();
  step(0.016);

  let last = performance.now();
  function loop(now) {
    if (!pausedForCapture) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      step(dt);
    }
    last = now;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
