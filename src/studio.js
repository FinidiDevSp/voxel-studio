/**
 * Voxel Studio — Orquestador Multi-Vista (Edición España · 8 Dioramas)
 * Vistas: Galería 4×2 (8 en vivo), 2×2 Bloque A/B, 1×4 Estilos, Hero 640×360 y Hype Reel 15s.
 */

import { VoxelCanvas } from './raster.js';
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

// Todas las resoluciones son múltiplos enteros exactos de 1920×1080 (16:9)
const RES_PRESETS = {
  hd: {
    single: [640, 360],  // ×3 = 1920×1080
    quad: [480, 270],    // 2×2 = 960×540 -> ×2 = 1920×1080
    oct: [240, 270],     // 4×2 = 960×540 -> ×2 = 1920×1080
  },
  retro: {
    single: [384, 216],  // ×5 = 1920×1080
    quad: [240, 135],    // 2×2 = 480×270 -> ×4 = 1920×1080
    oct: [160, 180],     // 4×2 = 640×360 -> ×3 = 1920×1080
  },
};

const BASE_YAW = Math.PI * 0.25;

export function mountStudio() {
  const params = new URLSearchParams(location.search);
  const clean = params.get('clean') === '1';
  if (clean) document.body.classList.add('clean');

  const stage = document.getElementById('stage');
  const gridEl = document.getElementById('grid');

  const validViews = ['gallery', 'quadA', 'quadB', 'styles', 'hero', 'reel'];
  const state = {
    view: validViews.includes(params.get('view')) ? params.get('view') : 'gallery',
    sceneId: SCENE_MAP[params.get('scene')] ? params.get('scene') : 'sagrada-familia',
    styleId: STYLES[params.get('style')] ? params.get('style') : 'hora-dorada',
    weather: ['auto', 'clear', 'rain', 'storm', 'snow'].includes(params.get('weather')) ? params.get('weather') : 'auto',
    res: params.get('res') === 'retro' ? 'retro' : 'hd',
    demo: params.get('demo') !== '0',
    orbit: params.get('orbit') === '1',
    yawOffset: 0,
    time: 0,
    reelTime: 0,
    reelShot: '',
  };

  const instances = Object.fromEntries(SCENE_LIST.map(s => [s.meta.id, s.createScene()]));
  let slots = [];

  function resolveWeather(sceneMeta) {
    return state.weather === 'auto' ? sceneMeta.defaultWeather : state.weather;
  }

  function configureCamera(rc, sceneId, yaw) {
    // Escala ampliada por motor con margen limpio en todas las celdas (incluyendo placa 3D)
    const isOct = rc.w <= 240 && rc.h >= 180;
    const minDim = Math.min(rc.w * (isOct ? 0.84 : 0.86), rc.h);
    const baseScale = minDim * (isOct ? 0.075 : 0.080);
    const isTall = sceneId === 'sagrada-familia';
    const cyRatio = isTall ? 0.70 : sceneId === 'plaza-toros' ? 0.56 : sceneId === 'clasico' ? 0.57 : 0.57;
    const scaleMul = isTall ? 0.82 : sceneId === 'chiringuito' || sceneId === 'clasico' ? 0.90 : 0.91;

    rc.setCamera({
      yaw,
      scale: baseScale * scaleMul,
      cx: rc.w * 0.5,
      cy: rc.h * cyRatio,
    });
  }

  function buildSlots(layout) {
    gridEl.innerHTML = '';
    gridEl.className = `layout-${layout}`;
    slots = [];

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
        const cfg = getSlotConfig(i);
        if (!cfg) return;
        instances[cfg.sceneId].trigger();
      });

      cell.addEventListener('dblclick', () => {
        const cfg = getSlotConfig(i);
        if (!cfg) return;
        state.sceneId = cfg.sceneId;
        state.styleId = SCENE_MAP[cfg.sceneId].meta.defaultStyle;
        state.view = 'hero';
        syncUI();
        renderFrame();
      });

      slots.push({ cell, canvas, rc, badge, index: i });
    }
  }

  function getReelConfig() {
    const t = state.reelTime % 19.5;
    if (t < 2.2) {
      return { shot: 'quadA-hook', layout: 'quad', mode: 'quadA', swayAmp: 0.08, caption: null };
    }
    if (t < 4.4) {
      return { shot: 'quadB-hook', layout: 'quad', mode: 'quadB', swayAmp: 0.08, caption: null };
    }
    if (t < 10.4) {
      // Giro pausado y cinematográfico (6,0 s con ease-in-out suave sobre ~215°)
      const u = (t - 4.4) / 6.0;
      const eased = u * u * (3 - 2 * u);
      return {
        shot: 'hero-patio-360',
        layout: 'single',
        mode: 'hero',
        sceneId: 'patio-andaluz',
        styleId: 'sol-agosto',
        weather: 'clear',
        forcedYaw: eased * (Math.PI * 1.2),
        caption: 'REAL-TIME 3D  ·  0 WEBGL  ·  0 SPRITES',
      };
    }
    if (t < 13.8) {
      const sway = Math.sin((t - 10.4) * 0.85) * 0.24;
      return {
        shot: 'styles-sagrada',
        layout: 'quad',
        mode: 'styles',
        sceneId: 'sagrada-familia',
        weather: 'clear',
        forcedYaw: sway,
        caption: '4 LIVE LIGHTING ENGINES',
      };
    }
    if (t < 16.5) {
      const sway = (t - 13.8) * 0.18 - 0.24;
      return {
        shot: 'hero-clasico-gol',
        layout: 'single',
        mode: 'hero',
        sceneId: 'clasico',
        styleId: 'noche-verbena',
        weather: 'clear',
        forcedYaw: sway,
        caption: 'DYNAMIC 3D LIGHTS & PARTICLES',
      };
    }
    return {
      shot: 'oct-finale',
      layout: 'oct',
      mode: 'gallery',
      swayAmp: 0.10,
      caption: null,
      endCard: t >= 17.7,
    };
  }

  function getSlotConfig(i) {
    if (state.view === 'reel') {
      const r = getReelConfig();
      if (r.mode === 'hero') {
        const sc = SCENE_MAP[r.sceneId];
        return { sceneId: r.sceneId, styleId: r.styleId, weather: r.weather, label: `${sc.meta.title} · ${STYLES[r.styleId].name}` };
      }
      if (r.mode === 'styles') {
        const stId = STYLE_ORDER[i];
        return { sceneId: r.sceneId, styleId: stId, weather: r.weather, label: STYLES[stId].name };
      }
      if (r.mode === 'quadA' || r.mode === 'quadB') {
        const offset = r.mode === 'quadB' ? 4 : 0;
        const sc = SCENE_LIST[offset + i];
        return { sceneId: sc.meta.id, styleId: sc.meta.defaultStyle, weather: sc.meta.defaultWeather, label: sc.meta.title };
      }
      const sc = SCENE_LIST[i];
      return { sceneId: sc.meta.id, styleId: sc.meta.defaultStyle, weather: sc.meta.defaultWeather, label: sc.meta.title };
    }

    if (state.view === 'hero') {
      const sc = SCENE_MAP[state.sceneId];
      return {
        sceneId: state.sceneId,
        styleId: state.styleId,
        weather: resolveWeather(sc.meta),
        label: `${sc.meta.title} · ${STYLES[state.styleId].name}`,
      };
    }

    if (state.view === 'styles') {
      const sc = SCENE_MAP[state.sceneId];
      const stId = STYLE_ORDER[i];
      return {
        sceneId: state.sceneId,
        styleId: stId,
        weather: resolveWeather(sc.meta),
        label: STYLES[stId].name,
      };
    }

    if (state.view === 'quadA' || state.view === 'quadB') {
      const offset = state.view === 'quadB' ? 4 : 0;
      const sc = SCENE_LIST[offset + i];
      return {
        sceneId: sc.meta.id,
        styleId: sc.meta.defaultStyle,
        weather: resolveWeather(sc.meta),
        label: sc.meta.title,
      };
    }

    // gallery (4×2 = las 8 escenas españolas a la vez!)
    const sc = SCENE_LIST[i];
    return {
      sceneId: sc.meta.id,
      styleId: sc.meta.defaultStyle,
      weather: resolveWeather(sc.meta),
      label: sc.meta.title,
    };
  }

  let currentLayout = '';
  function ensureLayout() {
    let want = state.view === 'hero' ? 'single' : state.view === 'gallery' ? 'oct' : 'quad';
    if (state.view === 'reel') {
      const r = getReelConfig();
      want = r.layout;
      if (r.shot !== state.reelShot) {
        state.reelShot = r.shot;
        if (r.shot === 'quadA-hook') {
          instances['plaza-toros'].trigger();
          instances['chiringuito'].trigger();
          instances['sagrada-familia'].trigger();
        }
        if (r.shot === 'quadB-hook') {
          instances['verbena'].trigger();
          instances['semana-santa'].trigger();
          instances['reyes-magos'].trigger();
        }
        if (r.shot === 'hero-patio-360') instances['patio-andaluz'].trigger();
        if (r.shot === 'styles-sagrada') instances['sagrada-familia'].trigger();
        if (r.shot === 'hero-clasico-gol') instances['clasico'].trigger();
        if (r.shot === 'oct-finale') {
          instances['verbena'].trigger();
          instances['reyes-magos'].trigger();
          instances['clasico'].trigger();
        }
      }
    }
    const layoutKey = `${want}:${state.res}`;
    if (layoutKey !== currentLayout) {
      currentLayout = layoutKey;
      buildSlots(want);
    }
  }

  function updateThemeChrome() {
    const activeStyle = state.view === 'hero' ? STYLES[state.styleId] : STYLES['noche-verbena'];
    document.body.dataset.theme = activeStyle.nightFactor > 0.5 ? 'dark' : 'light';
    document.body.style.background = activeStyle.pageBg;
  }

  function renderFrame() {
    ensureLayout();
    updateThemeChrome();

    const reelCfg = state.view === 'reel' ? getReelConfig() : null;
    const sway = state.orbit
      ? state.time * 0.42
      : reelCfg
        ? (reelCfg.forcedYaw !== undefined ? reelCfg.forcedYaw : Math.sin(state.time * 0.85) * reelCfg.swayAmp)
        : (state.demo ? Math.sin(state.time * 0.55) * 0.09 : 0);

    for (const slot of slots) {
      const cfg = getSlotConfig(slot.index);
      const theme = STYLES[cfg.styleId];
      const inst = instances[cfg.sceneId];
      const yaw = BASE_YAW + state.yawOffset + sway;

      configureCamera(slot.rc, cfg.sceneId, yaw);
      slot.rc.plaqueTitle = SCENE_MAP[cfg.sceneId].meta.title;
      slot.rc.beginFrame(theme, state.time);
      inst.render(slot.rc, state.time, cfg.weather);
      slot.rc.present();
      // En 1×4 Estilos mostramos el nombre del estilo en el badge; en las demás vistas la placa 3D ya identifica el diorama
      const showStyleBadge = state.view === 'styles' || (state.view === 'reel' && reelCfg?.mode === 'styles');
      slot.badge.textContent = showStyleBadge ? STYLES[cfg.styleId].name : cfg.label;
      slot.badge.style.display = showStyleBadge ? '' : 'none';
      slot.badge.dataset.dark = theme.nightFactor > 0.5 ? '1' : '0';
    }

    if (recording) blitComposite();
  }

  /* ---------- Exportador integrado: PNG 1080p y Grabador WebM 60 fps ---------- */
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
    compCtx.fillStyle = '#111626';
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

    if (state.view === 'reel') {
      const r = getReelConfig();
      if (r.caption) {
        compCtx.save();
        compCtx.font = '700 30px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
        const tw = compCtx.measureText(r.caption).width;
        const padX = 28, boxW = tw + padX * 2, boxH = 54;
        const bx = (1920 - boxW) * 0.5, by = 34;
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
        compCtx.fillStyle = 'rgba(11, 14, 25, 0.88)';
        const bw = 980, bh = 210, bx = (1920 - bw) * 0.5, by = (1080 - bh) * 0.5;
        compCtx.fillRect(bx, by, bw, bh);
        compCtx.strokeStyle = '#e8be58';
        compCtx.lineWidth = 4;
        compCtx.strokeRect(bx, by, bw, bh);
        compCtx.textAlign = 'center';
        compCtx.textBaseline = 'middle';
        compCtx.fillStyle = '#fff6ce';
        compCtx.font = '700 54px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
        compCtx.fillText('VOXEL STUDIO · SPAIN EDITION', 960, by + 76);
        compCtx.fillStyle = '#9cc4ff';
        compCtx.font = '600 30px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';
        compCtx.fillText('0 WEBGL  ·  0 SPRITES  ·  100% VANILLA JS  ·  MIT', 960, by + 144);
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
    a.download = `voxel-studio-${state.view}-${state.sceneId}.png`;
    a.href = compCanvas.toDataURL('image/png');
    a.click();
  }

  function toggleRecord() {
    const recBtn = document.getElementById('btn-rec');
    if (recording && recorder) {
      recorder.stop();
      recording = false;
      if (recBtn) {
        recBtn.textContent = '🎥';
        recBtn.classList.remove('recording');
      }
      return;
    }

    if (typeof MediaRecorder === 'undefined' || !compCanvas.captureStream) {
      alert('Tu navegador no soporta MediaRecorder sobre Canvas.');
      return;
    }
    blitComposite();
    const stream = compCanvas.captureStream(60);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    recChunks = [];
    recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 18_000_000 });
    recorder.ondataavailable = e => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(recChunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = `voxel-studio-${state.view}.webm`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    recording = true;
    recStartMs = performance.now();
    if (recBtn) {
      recBtn.textContent = '⏹ 00s';
      recBtn.classList.add('recording');
    }
    recorder.start(250);
  }

  // Modo grabación automática por URL: ?view=reel&autorecord=15.5
  const autoRecSec = parseFloat(params.get('autorecord') || '0');
  if (autoRecSec > 0) {
    state.reelTime = 0;
    state.reelShot = '';
    setTimeout(() => {
      state.reelTime = 0;
      state.reelShot = '';
      toggleRecord();
      setTimeout(() => {
        if (recording) toggleRecord();
        document.title = 'RECORD_DONE';
      }, autoRecSec * 1000);
    }, 350);
  }

  function step(dt, skipRender = false) {
    state.time += dt;
    if (state.view === 'reel') state.reelTime += dt;

    // Solo actualiza las escenas visibles en el frame actual para máxima fluidez
    ensureLayout();
    const visibleIds = new Set();
    for (let i = 0; i < slots.length; i++) {
      const cfg = getSlotConfig(i);
      if (cfg) visibleIds.add(cfg.sceneId);
    }

    for (const id of visibleIds) {
      const sc = SCENE_MAP[id];
      const w = state.view === 'reel' ? sc.meta.defaultWeather : resolveWeather(sc.meta);
      instances[id].update(dt, state.demo || state.view === 'reel', w);
    }
    if (!skipRender) renderFrame();
  }

  // Arrastre horizontal para girar la cámara isométrica 360°
  let dragging = false, draggingMoved = false, dragStartX = 0, dragStartYaw = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('#bar')) return;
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

  function syncUI() {
    document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll('[data-style]').forEach(b => b.classList.toggle('active', b.dataset.style === state.styleId));
    document.querySelectorAll('[data-weather]').forEach(b => b.classList.toggle('active', b.dataset.weather === state.weather));

    const sel = document.getElementById('scene-select');
    if (sel) sel.value = state.sceneId;

    const actionBtn = document.getElementById('btn-action');
    if (actionBtn) {
      const meta = SCENE_MAP[state.sceneId].meta;
      actionBtn.textContent = state.view === 'gallery' ? '⚡ Todos' : '⚡ Acción';
      actionBtn.title = meta.actionLabel;
    }

    const orbitBtn = document.getElementById('btn-orbit');
    if (orbitBtn) orbitBtn.classList.toggle('active', state.orbit);

    const resBtn = document.getElementById('btn-res');
    if (resBtn) {
      resBtn.textContent = state.res === 'hd' ? 'HD' : 'Retro';
      resBtn.classList.toggle('active', state.res === 'hd');
    }

    const cleanLink = document.getElementById('btn-clean');
    if (cleanLink) {
      cleanLink.href = `?clean=1&demo=1&view=${state.view}&scene=${state.sceneId}&style=${state.styleId}&weather=${state.weather}&res=${state.res}`;
    }
  }

  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      if (state.view === 'reel') { state.reelTime = 0; state.reelShot = ''; }
      syncUI();
      renderFrame();
    });
  });

  document.getElementById('scene-select')?.addEventListener('change', e => {
    state.sceneId = e.target.value;
    state.styleId = SCENE_MAP[state.sceneId].meta.defaultStyle;
    if (state.view === 'gallery' || state.view === 'quadA' || state.view === 'quadB' || state.view === 'reel') {
      state.view = 'hero';
    }
    syncUI();
    renderFrame();
  });

  document.querySelectorAll('[data-style]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.styleId = btn.dataset.style;
      if (state.view !== 'hero') state.view = 'hero';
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

  document.getElementById('btn-rot-l')?.addEventListener('click', () => { state.yawOffset -= Math.PI * 0.5; });
  document.getElementById('btn-rot-r')?.addEventListener('click', () => { state.yawOffset += Math.PI * 0.5; });
  document.getElementById('btn-orbit')?.addEventListener('click', () => { state.orbit = !state.orbit; syncUI(); });
  document.getElementById('btn-res')?.addEventListener('click', () => {
    state.res = state.res === 'hd' ? 'retro' : 'hd';
    syncUI();
    renderFrame();
  });
  document.getElementById('btn-action')?.addEventListener('click', () => {
    if (state.view === 'gallery' || state.view === 'quadA' || state.view === 'quadB') {
      SCENE_LIST.forEach(s => instances[s.meta.id].trigger());
    } else {
      instances[state.sceneId].trigger();
    }
  });
  document.getElementById('btn-png')?.addEventListener('click', exportPNG);
  document.getElementById('btn-rec')?.addEventListener('click', toggleRecord);

  window.addEventListener('keydown', e => {
    if (e.key === ' ') {
      e.preventDefault();
      if (state.view === 'gallery' || state.view === 'quadA' || state.view === 'quadB') {
        SCENE_LIST.forEach(s => instances[s.meta.id].trigger());
      } else {
        instances[state.sceneId].trigger();
      }
    } else if (e.key >= '1' && e.key <= '8') {
      const sc = SCENE_LIST[Number(e.key) - 1];
      if (sc) {
        state.sceneId = sc.meta.id;
        state.styleId = sc.meta.defaultStyle;
        state.view = 'hero';
        syncUI();
        renderFrame();
      }
    } else if (e.key === 'ArrowLeft') state.yawOffset -= Math.PI * 0.25;
    else if (e.key === 'ArrowRight') state.yawOffset += Math.PI * 0.25;
  });

  // API determinista para automatización y grabación a 60 fps
  window.__studio = {
    step,
    renderFrame,
    setView(v) { state.view = v; state.reelTime = 0; state.reelShot = ''; syncUI(); renderFrame(); },
    setScene(id) { if (SCENE_MAP[id]) { state.sceneId = id; syncUI(); renderFrame(); } },
    setStyle(id) { if (STYLES[id]) { state.styleId = id; syncUI(); renderFrame(); } },
    setWeather(w) { state.weather = w; syncUI(); renderFrame(); },
    setYaw(rad) { state.yawOffset = rad; renderFrame(); },
    trigger(id) { instances[id || state.sceneId]?.trigger(); },
    exportPNG,
    toggleRecord,
    captureFrameDataURL() { blitComposite(); return compCanvas.toDataURL('image/png'); },
    getState: () => ({ ...state }),
  };

  syncUI();
  step(0.016);

  let last = performance.now();
  function loop(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    step(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
