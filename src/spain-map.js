/**
 * Voxel Studio v5.0 — Mapa de España Interactivo en Pixel Art (10 Ciudades · 90 Piezas)
 *
 * Renderizado procedural 100% original (cero librerías externas):
 * - Relieve pixel-art biselado de la Península Ibérica, Islas Baleares e Islas Canarias
 * - Ríos principales (Ebro, Tajo, Guadalquivir, Duero) y silueta diferenciada de España
 * - 10 pines interactivos animados con lat/lon reales, rutas doradas, tooltip y clic para ensamblar
 */

import { CITY_GEO, CITY_LIST, CITY_MAP } from './cities/index.js';

// Proyección equirectangular ajustada para España peninsular + Baleares (lat 35.6..44.3, lon -10.2..+5.0)
const LON_MIN = -10.4;
const LON_MAX = 5.3;
const LAT_MIN = 35.4;
const LAT_MAX = 44.3;

// Contorno geográfico simplificado de España peninsular (lon, lat) en sentido horario
const SPAIN_MAINLAND = [
  [-9.30, 43.00], [-8.85, 43.38], [-7.85, 43.78], [-6.80, 43.55], [-5.65, 43.58],
  [-4.40, 43.40], [-3.05, 43.38], [-1.78, 43.38], // Costa cantábrica (Galicia -> Hondarribia)
  [-0.85, 42.95], [0.65, 42.78], [1.95, 42.45], [3.18, 42.43], // Pirineos -> Cap de Creus
  [3.32, 42.32], [3.05, 41.80], [2.18, 41.35], [1.20, 41.10], [0.85, 40.72],
  [0.25, 40.25], [-0.30, 39.48], [0.18, 38.75], [-0.48, 38.30], [-0.72, 37.65],
  [-1.60, 37.40], [-2.18, 36.75], [-3.55, 36.72], [-4.45, 36.68], [-5.35, 36.12],
  [-5.62, 36.01], [-6.28, 36.52], [-6.95, 37.18], [-7.42, 37.20], // Costa mediterránea -> Huelva
  [-7.45, 37.95], [-6.95, 38.22], [-7.25, 38.88], [-7.05, 39.65], [-6.88, 40.25],
  [-6.80, 41.05], [-6.22, 41.60], [-6.60, 41.95], [-7.45, 41.88], [-8.18, 42.08],
  [-8.88, 41.88], [-8.95, 42.35], [-9.25, 42.88], // Frontera con Portugal -> Finisterre
];

// Silueta suave de Portugal (contexto geográfico en tono pizarra sobrio)
const PORTUGAL_POLY = [
  [-8.88, 41.88], [-8.18, 42.08], [-7.45, 41.88], [-6.60, 41.95], [-6.22, 41.60],
  [-6.80, 41.05], [-6.88, 40.25], [-7.05, 39.65], [-7.25, 38.88], [-6.95, 38.22],
  [-7.45, 37.95], [-7.42, 37.20], [-8.25, 37.02], [-8.98, 37.03], [-8.82, 37.92],
  [-9.45, 38.72], [-9.25, 39.55], [-8.85, 40.40], [-8.72, 41.20],
];

// Islas Baleares
const BALEARES = [
  [[2.35, 39.58], [2.98, 39.92], [3.46, 39.72], [3.12, 39.30], [2.62, 39.42]], // Mallorca
  [[3.80, 40.02], [4.32, 39.96], [4.22, 39.80], [3.84, 39.88]],                 // Menorca
  [[1.22, 38.96], [1.62, 39.06], [1.46, 38.84], [1.20, 38.88]],                 // Ibiza
];

// Ríos estilizados (lon, lat)
const RIVERS = [
  [[-4.1, 43.0], [-2.5, 42.45], [-0.88, 41.65], [0.55, 40.78]], // Ebro
  [[-1.8, 40.4], [-3.2, 40.05], [-4.02, 39.86], [-6.9, 39.68]], // Tajo
  [[-2.9, 37.9], [-4.75, 37.88], [-5.99, 37.39], [-6.35, 36.8]], // Guadalquivir
  [[-2.6, 41.9], [-4.7, 41.65], [-6.5, 41.25]],                 // Duero
];

// Orden escénico del tour en la intro del vídeo (termina destacando Santiago y Zaragoza!)
const REVEAL_ORDER = [
  'madrid', 'barcelona', 'sevilla', 'bilbao', 'valencia',
  'granada', 'sansebastian', 'toledo', 'santiago', 'zaragoza',
];

function projectLonLat(lon, lat, mapRect) {
  const u = (lon - LON_MIN) / (LON_MAX - LON_MIN);
  const v = 1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN);
  return [
    mapRect.x + u * mapRect.w,
    mapRect.y + v * mapRect.h,
  ];
}

function getMapRect(w, h) {
  // Área geográfica centrada con margen superior para título e inferior para barra/tarjeta
  const padTop = h * 0.135;
  const padBot = h * 0.125;
  const availH = h - padTop - padBot;
  const aspect = 1.48;
  const mw = Math.min(w * 0.78, availH * aspect);
  const mh = mw / aspect;
  return {
    x: (w - mw) * 0.5 + w * 0.02,
    y: padTop + (availH - mh) * 0.5,
    w: mw,
    h: mh,
  };
}

function tracePoly(ctx, pts, mapRect, dx = 0, dy = 0) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [px, py] = projectLonLat(pts[i][0], pts[i][1], mapRect);
    if (i === 0) ctx.moveTo(Math.round(px + dx), Math.round(py + dy));
    else ctx.lineTo(Math.round(px + dx), Math.round(py + dy));
  }
  ctx.closePath();
}

/**
 * Devuelve las posiciones proyectadas (en píxeles de canvas w×h) de las 10 ciudades.
 */
export function getCityPinPositions(w, h) {
  const mapRect = getMapRect(w, h);
  return CITY_LIST.map(c => {
    const g = CITY_GEO[c.id];
    const [px, py] = projectLonLat(g.lon, g.lat, mapRect);
    return {
      city: c,
      geo: g,
      x: Math.round(px),
      y: Math.round(py),
    };
  });
}

/**
 * Hit-test de puntero sobre el mapa de España (coordenadas normalizadas 0..1).
 */
export function hitTestSpainMap(normX, normY, w = 960, h = 540) {
  const mx = normX * w;
  const my = normY * h;
  const pins = getCityPinPositions(w, h);
  let best = null;
  let bestD = (w * 0.042);
  for (const p of pins) {
    const d = Math.hypot(mx - p.x, my - p.y);
    if (d < bestD) {
      bestD = d;
      best = p.city.id;
    }
  }
  return best;
}

/**
 * Renderiza el Mapa de España pixel-art completo en cualquier contexto 2D (overlay o 1920×1080 vídeo/PNG).
 */
export function renderSpainMap(ctx, w, h, opts = {}) {
  const {
    time = 0,
    activeCityId = null,
    hoveredCityId = null,
    revealProgress = 1.0, // 0..1 para animación de pines encendiéndose en el Reel
    subtitle = 'CLIC EN CUALQUIER CIUDAD PARA ENSAMBLAR SU DIORAMA 3×3',
    hideFooterHint = false,
  } = opts;

  const s = w / 960; // factor de escala (1.0 en 960×540, 2.0 en 1920×1080)
  const mapRect = getMapRect(w, h);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1. Fondo oceánico pixel-art degradado profundo
  const seaGrad = ctx.createLinearGradient(0, 0, 0, h);
  seaGrad.addColorStop(0, '#0d1d34');
  seaGrad.addColorStop(0.55, '#122947');
  seaGrad.addColorStop(1, '#0b182c');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 0, w, h);

  // Cuadrícula cartográfica sutil (meridianos y paralelos)
  ctx.strokeStyle = 'rgba(126, 178, 232, 0.08)';
  ctx.lineWidth = Math.max(1, Math.round(1 * s));
  const gridStep = Math.round(36 * s);
  for (let gx = gridStep; gx < w; gx += gridStep) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = gridStep; gy < h; gy += gridStep) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }

  // Destellos sutiles de olas pixel-art en el océano
  ctx.fillStyle = 'rgba(154, 212, 255, 0.16)';
  for (let i = 0; i < 38; i++) {
    const wx = ((i * 197 + 41) % 920) * s;
    const wy = ((i * 113 + 67) % 480 + 30) * s;
    const shift = Math.sin(time * 1.4 + i * 0.9) * 4 * s;
    ctx.fillRect(Math.round(wx + shift), Math.round(wy), Math.round(10 * s), Math.round(2 * s));
  }

  // 2. Plataforma biselada 3D de Portugal (contexto)
  tracePoly(ctx, PORTUGAL_POLY, mapRect, 0, 7 * s);
  ctx.fillStyle = '#1b2b3f';
  ctx.fill();
  tracePoly(ctx, PORTUGAL_POLY, mapRect, 0, 0);
  ctx.fillStyle = '#293d54';
  ctx.fill();
  ctx.strokeStyle = '#3d5672';
  ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
  ctx.stroke();

  // 3. ESPAÑA PENINSULAR — Sombra marina + extrusión voxel 3D + relieve cálido ibérico!
  tracePoly(ctx, SPAIN_MAINLAND, mapRect, 4 * s, 14 * s);
  ctx.fillStyle = 'rgba(5, 10, 20, 0.55)';
  ctx.fill();

  tracePoly(ctx, SPAIN_MAINLAND, mapRect, 0, 8 * s);
  ctx.fillStyle = '#6c5438'; // cantil voxel inferior
  ctx.fill();

  tracePoly(ctx, SPAIN_MAINLAND, mapRect, 0, 0);
  const landGrad = ctx.createLinearGradient(mapRect.x, mapRect.y, mapRect.x, mapRect.y + mapRect.h);
  landGrad.addColorStop(0.0, '#4f8a58');  // España Verde (Galicia, Cantábrico, Pirineos)
  landGrad.addColorStop(0.32, '#8da864'); // Valle del Ebro y meseta norte
  landGrad.addColorStop(0.62, '#c8a96e'); // Meseta central y Toledo
  landGrad.addColorStop(1.0, '#d89f62');  // Andalucía y Mediterráneo cálido
  ctx.fillStyle = landGrad;
  ctx.fill();

  // Trama sutil pixel-art dentro de España (recortada al polígono)
  ctx.save();
  tracePoly(ctx, SPAIN_MAINLAND, mapRect, 0, 0);
  ctx.clip();
  // Textura de píxeles sutiles en cuadrícula
  ctx.fillStyle = 'rgba(255, 248, 224, 0.05)';
  const pxStep = Math.round(8 * s);
  for (let y = Math.floor(mapRect.y); y < mapRect.y + mapRect.h; y += pxStep) {
    for (let x = Math.floor(mapRect.x); x < mapRect.x + mapRect.w; x += pxStep) {
      if (((x + y) / pxStep | 0) % 2 === 0) ctx.fillRect(x, y, Math.round(4 * s), Math.round(4 * s));
    }
  }
  // Ríos principales de España
  ctx.strokeStyle = 'rgba(72, 174, 214, 0.65)';
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const river of RIVERS) {
    ctx.beginPath();
    for (let i = 0; i < river.length; i++) {
      const [rx, ry] = projectLonLat(river[i][0], river[i][1], mapRect);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Borde costero dorado/claro pixelado
  tracePoly(ctx, SPAIN_MAINLAND, mapRect, 0, 0);
  ctx.strokeStyle = '#f3dfab';
  ctx.lineWidth = Math.max(2, Math.round(2.4 * s));
  ctx.stroke();

  // 4. Islas Baleares con extrusión voxel 3D
  for (const isl of BALEARES) {
    tracePoly(ctx, isl, mapRect, 0, 5 * s);
    ctx.fillStyle = '#6c5438';
    ctx.fill();
    tracePoly(ctx, isl, mapRect, 0, 0);
    ctx.fillStyle = '#cfa96c';
    ctx.fill();
    ctx.strokeStyle = '#f3dfab';
    ctx.lineWidth = Math.max(1.5, Math.round(1.8 * s));
    ctx.stroke();
  }

  // 5. Recuadro de Islas Canarias (abajo izquierda, estilo atlas clásico)
  const canX = Math.round(32 * s);
  const canY = Math.round(h - 122 * s);
  const canW = Math.round(168 * s);
  const canH = Math.round(58 * s);
  ctx.fillStyle = 'rgba(11, 24, 44, 0.85)';
  ctx.fillRect(canX, canY, canW, canH);
  ctx.strokeStyle = 'rgba(232, 190, 88, 0.55)';
  ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
  ctx.strokeRect(canX, canY, canW, canH);
  // 7 islas estilizadas pixel-art
  const canIslands = [
    [18, 24, 8, 9], [38, 36, 7, 7], [54, 30, 8, 7], [74, 26, 18, 12],
    [102, 32, 14, 12], [128, 28, 10, 16], [146, 18, 10, 12],
  ];
  for (const [ix, iy, iw, ih] of canIslands) {
    ctx.fillStyle = '#6c5438';
    ctx.fillRect(Math.round(canX + ix * s), Math.round(canY + (iy + 3) * s), Math.round(iw * s), Math.round(ih * s));
    ctx.fillStyle = '#d89f62';
    ctx.fillRect(Math.round(canX + ix * s), Math.round(canY + iy * s), Math.round(iw * s), Math.round(ih * s));
  }
  ctx.fillStyle = '#9cc4ff';
  ctx.font = `700 ${Math.round(9 * s)}px ui-monospace, "Cascadia Mono", Consolas, monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ISLAS CANARIAS', Math.round(canX + 8 * s), Math.round(canY + 6 * s));

  // 6. Rutas aéreas punteadas conectando Madrid con el resto de ciudades visibles
  const pins = getCityPinPositions(w, h);
  const pinMap = Object.fromEntries(pins.map(p => [p.city.id, p]));
  const visibleCount = Math.max(1, Math.min(REVEAL_ORDER.length, Math.ceil(revealProgress * REVEAL_ORDER.length + 0.001)));
  const visibleIds = new Set(REVEAL_ORDER.slice(0, visibleCount));

  const madPin = pinMap.madrid;
  if (madPin) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 232, 152, 0.28)';
    ctx.lineWidth = Math.max(1, Math.round(1.4 * s));
    ctx.setLineDash([4 * s, 5 * s]);
    for (const p of pins) {
      if (p.city.id === 'madrid' || !visibleIds.has(p.city.id)) continue;
      ctx.beginPath();
      ctx.moveTo(madPin.x, madPin.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Pines voxel interactivos de las 10 ciudades
  for (const p of pins) {
    const id = p.city.id;
    if (!visibleIds.has(id)) continue;
    const isHov = id === hoveredCityId;
    const isAct = id === activeCityId;
    const isNew = p.geo.isNew;
    const pulse = (Math.sin(time * 3.8 + p.x * 0.03) + 1) * 0.5;

    // Halo pulsante exterior
    const ringR = (isHov || isAct ? 15 : isNew ? 12 : 9) * s + pulse * 4 * s;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
    ctx.fillStyle = isHov
      ? 'rgba(255, 224, 112, 0.34)'
      : isNew
        ? 'rgba(255, 210, 88, 0.24)'
        : 'rgba(130, 206, 255, 0.16)';
    ctx.fill();

    // Base oscura + pin voxel cuadrado con brillo
    const sz = Math.round((isHov || isAct ? 11 : 9) * s);
    ctx.fillStyle = '#0d111d';
    ctx.fillRect(p.x - (sz >> 1) - Math.round(2 * s), p.y - (sz >> 1) - Math.round(2 * s), sz + Math.round(4 * s), sz + Math.round(4 * s));
    ctx.fillStyle = isHov ? '#fff4b8' : isAct ? '#7be3ff' : isNew ? '#ffcf54' : '#f4d078';
    ctx.fillRect(p.x - (sz >> 1), p.y - (sz >> 1), sz, sz);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(p.x - (sz >> 1) + Math.round(2 * s), p.y - (sz >> 1) + Math.round(2 * s), Math.round(3 * s), Math.round(3 * s));

    // Etiqueta legible de la ciudad con posición inteligente para cero solapes!
    const [dx, dy] = p.geo.labelDir || [1, -1];
    const label = isNew ? `${p.city.name.toUpperCase()} ★` : p.city.name.toUpperCase();
    ctx.font = `800 ${Math.round((isHov || isNew ? 11.5 : 10) * s)}px ui-monospace, "Cascadia Mono", Consolas, monospace`;
    const tw = Math.ceil(ctx.measureText(label).width);
    const padX = Math.round(6 * s);
    const bh = Math.round(18 * s);
    const bw = tw + padX * 2;
    let lx = p.x + dx * Math.round(12 * s);
    if (dx < 0) lx -= bw;
    else if (dx === 0) lx -= bw * 0.5;
    let ly = p.y + dy * Math.round(14 * s) - bh * 0.5;
    if (dy === 0) ly = p.y - bh * 0.5;
    lx = Math.round(lx);
    ly = Math.round(ly);

    ctx.fillStyle = isHov ? 'rgba(232, 190, 88, 0.96)' : isNew ? 'rgba(18, 22, 36, 0.94)' : 'rgba(12, 16, 28, 0.88)';
    ctx.fillRect(lx, ly, bw, bh);
    ctx.strokeStyle = isHov ? '#fff6ce' : isNew ? '#ffcf54' : 'rgba(232, 190, 88, 0.55)';
    ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
    ctx.strokeRect(lx, ly, bw, bh);
    ctx.fillStyle = isHov ? '#101420' : isNew ? '#fff0b2' : '#eef4ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + bw * 0.5, ly + bh * 0.5 + 0.5 * s);
  }

  // 8. Encabezado superior estilo atlas Voxel Studio v5.0
  const titleText = 'MAPA DE ESPAÑA · 10 CIUDADES · 90 PIEZAS MODULARES';
  ctx.font = `800 ${Math.round(15 * s)}px ui-monospace, "Cascadia Mono", Consolas, monospace`;
  const titleW = Math.ceil(ctx.measureText(titleText).width) + Math.round(44 * s);
  const titleH = Math.round(32 * s);
  const tx = Math.round((w - titleW) * 0.5);
  const ty = Math.round(16 * s);
  ctx.fillStyle = 'rgba(12, 16, 28, 0.92)';
  ctx.fillRect(tx, ty, titleW, titleH);
  ctx.strokeStyle = '#e8be58';
  ctx.lineWidth = Math.max(2, Math.round(2 * s));
  ctx.strokeRect(tx, ty, titleW, titleH);
  ctx.fillStyle = '#fff4c8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleText, w * 0.5, ty + titleH * 0.5 + 1 * s);

  // 9. Tarjeta inferior de ciudad enfocada / leyenda
  const focusId = hoveredCityId || activeCityId;
  const focusCity = focusId ? CITY_MAP[focusId] : null;
  const focusGeo = focusId ? CITY_GEO[focusId] : null;
  if (!hideFooterHint) {
    const footText = focusCity && focusGeo
      ? `${focusCity.name.toUpperCase()} (${focusGeo.region}) · ${focusGeo.tagline} · 9 PIEZAS 3×3`
      : subtitle;
    ctx.font = `700 ${Math.round(11.5 * s)}px ui-monospace, "Cascadia Mono", Consolas, monospace`;
    const fw = Math.ceil(ctx.measureText(footText).width) + Math.round(36 * s);
    const fh = Math.round(26 * s);
    const fx = Math.round((w - fw) * 0.5);
    const fy = Math.round(h - fh - 16 * s);
    ctx.fillStyle = 'rgba(12, 16, 28, 0.92)';
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = focusCity ? '#ffcf54' : 'rgba(156, 196, 255, 0.45)';
    ctx.lineWidth = Math.max(1.5, Math.round(1.6 * s));
    ctx.strokeRect(fx, fy, fw, fh);
    ctx.fillStyle = focusCity ? '#fff2be' : '#cfe2ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footText, w * 0.5, fy + fh * 0.5 + 0.5 * s);
  }

  ctx.restore();
}
