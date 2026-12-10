/**
 * Voxel Studio v5.0 — Ciudad Modular #09: SANTIAGO DE COMPOSTELA (3×3 · Alta Densidad de Detalle)
 *
 * Distribución monumental en granito gallego con peregrinos animados, escalinatas y claustros:
 *   (-1,-1) Parque de la Alameda        | (0,-1) San Martín Pinario         | (+1,-1) Mercado de Abastos
 *   (-1, 0) Hostal dos Reis Católicos   | (0, 0) Catedral & Obradoiro       | (+1, 0) Pazo de Raxoi & Berenguela
 *   (-1,+1) Colegiata & Río Sar         | (0,+1) Bonaval & CGAC             | (+1,+1) Cidade da Cultura (Gaiás)
 */

import {
  MAT_ACTOR,
  MAT_BRICK,
  MAT_CURTAIN_GLASS,
  MAT_EMISSIVE,
  MAT_FOLIAGE,
  MAT_GLASS,
  MAT_METAL,
  MAT_PLASTER,
  MAT_ROAD,
  MAT_SLATE,
  MAT_STONE,
  MAT_WATER,
} from '../webgl-voxel.js';

export const TILE_SIZE = 12.0;

const COATS = [
  [54, 128, 194], [218, 72, 62], [238, 184, 52], [68, 152, 92],
  [184, 86, 134], [228, 122, 48], [238, 234, 222], [104, 88, 154],
];

const GRANITE = [196, 192, 182];
const GRANITE_LIGHT = [218, 214, 202];
const GRANITE_WARM = [182, 174, 158];
const GALICIAN_TILE = [184, 96, 66];
const GALICIAN_GREEN = [62, 124, 68];
const SAR_WATER = [42, 146, 164];

/* ============================================================================
 * TILE 5 (0, 0) — CATEDRAL DE SANTIAGO & PLAZA DEL OBRADOIRO (ALTO DETALLE)
 * ============================================================================ */
function buildObradoiro(b) {
  b.baseSlab(6.0, 1.15, [202, 198, 188], [142, 138, 130], [88, 84, 78]);

  // Gran losado de granito de la Plaza del Obradoiro + estrella central de Compostela
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.08, [208, 204, 194], { mat: MAT_STONE, group: 5 });
  b.cylinder(0.0, 3.2, 0.08, 0.12, 1.45, 1.45, 12, GRANITE_LIGHT, { mat: MAT_STONE, group: 6 });
  b.box(-0.55, 2.65, 0.11, 0.55, 3.75, 0.14, [238, 196, 78], { mat: MAT_METAL, rotZ: Math.PI * 0.25, group: 6 });

  // CATEDRAL DE SANTIAGO — FACHADA DEL OBRADOIRO (dos torres barrocas gemelas + peineta + doble escalinata!)
  const gCat = b.nextGroup();
  // Nave trasera y crucero con tejado gallego
  b.box(-4.2, -5.2, 0.08, 4.2, -1.2, 3.45, GRANITE_WARM, { mat: MAT_STONE, group: gCat });
  b.gableRoof(-4.25, -5.25, 4.25, -1.15, 3.45, 4.55, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE_WARM, group: gCat });
  // Cimborrio central gótico-barroco detrás de la fachada
  b.cylinder(0.0, -3.4, 4.25, 5.95, 1.25, 1.15, 8, GRANITE, { mat: MAT_STONE, group: gCat });
  b.dome(0.0, -3.4, 5.95, 1.18, 0.85, 8, 3, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });

  // Cuerpo central de la Fachada del Obradoiro (gran ventanal acristalado + peineta barroca escalonada!)
  b.box(-1.8, -1.4, 0.08, 1.8, 0.35, 5.25, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });
  b.box(-1.35, -1.1, 5.25, 1.35, 0.25, 6.65, GRANITE_LIGHT, { mat: MAT_STONE, taper: 0.26, group: gCat });
  b.pyramid(0.0, -0.45, 6.65, 7.65, 0.92, 0.48, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });
  // Gran vidriera central luminosa + portada románica interior
  b.box(-0.92, 0.32, 2.35, 0.92, 0.42, 4.55, [255, 224, 146], { mat: MAT_CURTAIN_GLASS, param: 0.72, group: gCat });
  b.arch(0.0, 0.34, 1.15, 1.55, 0.32, 1.85, 2.35, 0.24, GRANITE_LIGHT, { axis: 'x', group: gCat });
  // Columnas barrocas ornamentales flanqueando el ventanal
  b.colonnade(-1.45, 0.38, 1.45, 0.38, 1.25, 5.15, 4, [232, 226, 212], { colW: 0.16, group: gCat });

  // LAS DOS GRANDES TORRES DEL OBRADOIRO (Torre das Campás y Torre da Carraca · 74 m!)
  for (const tx of [-2.85, 2.85]) {
    b.box(tx - 1.05, -1.55, 0.08, tx + 1.05, 0.55, 4.65, GRANITE, { mat: MAT_STONE, group: gCat });
    b.box(tx - 1.14, -1.64, 4.45, tx + 1.14, 0.64, 4.75, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });
    // Segundo cuerpo con campanario iluminado de noche
    b.box(tx - 0.84, -1.34, 4.75, tx + 0.84, 0.34, 6.65, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });
    b.box(tx - 0.42, 0.32, 5.05, tx + 0.42, 0.40, 6.25, [255, 226, 148], { mat: MAT_EMISSIVE, param: 0.65, group: gCat });
    // Tercer cuerpo piramidal barroco + linterna + bola dorada
    b.box(tx - 0.62, -1.12, 6.65, tx + 0.62, 0.12, 7.65, GRANITE, { mat: MAT_STONE, group: gCat });
    b.pyramid(tx, -0.5, 7.65, 9.25, 0.66, 0.66, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });
    b.box(tx - 0.08, -0.58, 9.25, tx + 0.08, -0.42, 9.65, [246, 206, 82], { mat: MAT_EMISSIVE, param: 0.62, group: gCat });
    b.windowsOnWall('y', 0.55, tx - 0.72, tx + 0.72, 1.4, 4.1, 2, 2, { side: 1, winW: 0.24, winH: 0.46, seed: tx > 0 ? 13 : 29, group: gCat });
  }

  // DOBLE ESCALINATA MONUMENTAL DEL OBRADOIRO bajando a la plaza con balaustrada!
  b.box(-1.85, 0.35, 0.08, 1.85, 1.45, 1.15, GRANITE_LIGHT, { mat: MAT_STONE, group: gCat });
  b.staircase(-3.45, 0.55, -1.85, 1.45, 0.08, 1.15, 6, '+x', GRANITE_LIGHT, { group: gCat });
  b.staircase( 1.85, 0.55,  3.45, 1.45, 0.08, 1.15, 6, '-x', GRANITE_LIGHT, { group: gCat });
  // Cripta románica bajo el rellano central
  b.arch(0.0, 1.45, 0.08, 1.45, 0.28, 0.72, 1.05, 0.22, GRANITE_WARM, { axis: 'x', group: gCat });

  // Faroles históricos y bancos de granito rodeando el Obradoiro
  for (const [fx, fy] of [[-4.6, 2.4], [4.6, 2.4], [-4.6, 5.1], [4.6, 5.1]]) {
    b.streetLamp(fx, fy, 0.08, 1.5, true);
  }
  b.bench(-4.8, 3.8, 0.08, Math.PI * 0.5, GRANITE_WARM);
  b.bench( 4.8, 3.8, 0.08, Math.PI * 0.5, GRANITE_WARM);

  b.addLight(0.0, 1.8, 4.8, 8.8, [255, 222, 148], 1.30);
  b.addLight(-2.85, 1.0, 6.2, 6.5, [255, 218, 140], 1.10);
  b.addLight( 2.85, 1.0, 6.2, 6.5, [255, 218, 140], 1.10);
}

function animObradoiro(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Peregrinos con mochila y bordón llegando emocionados al centro de la Plaza del Obradoiro!
  for (let i = 0; i < 8; i++) {
    const u = (t * (0.12 + (i % 3) * 0.03) + i * 0.23) % 1;
    const ang = (i / 8) * Math.PI * 2 + 0.35;
    const r = 4.2 - Math.abs(Math.sin(u * Math.PI)) * 2.4;
    const px = Math.cos(ang) * r;
    const py = 3.2 + Math.sin(ang) * r * 0.55;
    const yaw = Math.atan2(-Math.sin(ang), -Math.cos(ang));
    dyn.pilgrim(ox + px, oy + py, oz + 0.08, yaw, t * 6.0 + i * 1.4, COATS[i % COATS.length], weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, 0) — HOSTAL DOS REIS CATÓLICOS (PARADOR PLATERESCO & CLAUSTROS)
 * ============================================================================ */
function buildHostalReis(b) {
  b.baseSlab(6.0, 1.15, [202, 198, 188], [142, 138, 130], [88, 84, 78]);
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.08, [208, 204, 194], { mat: MAT_STONE, group: 10 });

  const gH = b.nextGroup();
  // Gran palacio renacentista con dos claustros interiores abiertos!
  b.box(-5.2, -4.6, 0.08, 5.2, -3.2, 3.05, GRANITE, { mat: MAT_STONE, group: gH });
  b.box(-5.2,  2.2, 0.08, 5.2,  3.6, 3.05, GRANITE, { mat: MAT_STONE, group: gH });
  b.box(-5.2, -3.2, 0.08, -3.8, 2.2, 3.05, GRANITE, { mat: MAT_STONE, group: gH });
  b.box( 3.8, -3.2, 0.08,  5.2, 2.2, 3.05, GRANITE, { mat: MAT_STONE, group: gH });
  b.box(-0.7, -3.2, 0.08,  0.7, 2.2, 3.15, GRANITE_LIGHT, { mat: MAT_STONE, group: gH });
  // Tejados gallegos de teja roja alrededor de los claustros
  b.gableRoof(-5.25, -4.65, 5.25, -3.15, 3.05, 3.72, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE, group: gH });
  b.gableRoof(-5.25,  2.15, 5.25,  3.65, 3.05, 3.72, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE, group: gH });
  // Portada plateresca monumental + cadena de pilares en fachada sur
  b.box(-1.1, 3.55, 0.08, 1.1, 3.92, 4.15, GRANITE_LIGHT, { mat: MAT_STONE, group: gH });
  b.arch(0.0, 3.85, 0.08, 1.35, 0.36, 1.35, 1.95, 0.24, GRANITE_LIGHT, { axis: 'x', group: gH });
  b.windowsOnWall('y', 3.60, -4.8, 4.8, 0.85, 2.75, 8, 2, { side: 1, winW: 0.26, winH: 0.44, seed: 31, group: gH });
  // Jardines y fuentes en ambos claustros
  for (const cx of [-2.25, 2.25]) {
    b.box(cx - 1.2, -2.5, 0.08, cx + 1.2, 1.5, 0.22, GALICIAN_GREEN, { mat: MAT_FOLIAGE, group: 12 });
    b.cylinder(cx, -0.5, 0.22, 0.48, 0.56, 0.56, 10, GRANITE_LIGHT, { mat: MAT_STONE, group: 12 });
    b.cylinder(cx, -0.5, 0.36, 0.46, 0.42, 0.42, 10, SAR_WATER, { mat: MAT_WATER, group: 12 });
  }
  b.colonnade(-4.6, 4.4, 4.6, 4.4, 0.08, 0.72, 10, GRANITE_WARM, { colW: 0.14, group: gH });
  b.streetLamp(-3.2, 4.9, 0.08, 1.4, true);
  b.streetLamp( 3.2, 4.9, 0.08, 1.4, true);
  b.addLight(0, 4.2, 2.8, 6.8, [255, 218, 144], 1.15);
}

function animHostalReis(dyn, ox, oy, oz, t, boost, env) {
  dyn.fountainJets(ox - 2.25, oy - 0.5, oz + 0.46, t, 0.36, 0.52, 4, boost);
  dyn.fountainJets(ox + 2.25, oy - 0.5, oz + 0.46, t + 0.4, 0.36, 0.52, 4, boost);
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.13 + i * 0.27) % 1;
    dyn.pilgrim(ox - 4.4 + u * 8.8, oy + 5.1, oz + 0.08, 0, t * 6.0 + i, COATS[i % COATS.length], weather);
  }
}

/* ============================================================================
 * TILE 2 (+1, 0) — PAZO DE RAXOI, QUINTANA & TORRE BERENGUELA (RELOJ)
 * ============================================================================ */
function buildRaxoiBerenguela(b) {
  b.baseSlab(6.0, 1.15, [202, 198, 188], [142, 138, 130], [88, 84, 78]);
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.08, [208, 204, 194], { mat: MAT_STONE, group: 16 });

  // PAZO DE RAXOI (larga fachada neoclásica porticada + frontón con estatua ecuestre de Santiago)
  const gR = b.nextGroup();
  b.box(-5.2, 1.6, 0.08, 4.8, 4.6, 2.85, GRANITE_LIGHT, { mat: MAT_STONE, group: gR });
  b.gableRoof(-5.25, 1.55, 4.85, 4.65, 2.85, 3.55, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE_LIGHT, group: gR });
  b.colonnade(-4.8, 1.56, 4.4, 1.56, 0.08, 1.25, 11, GRANITE_LIGHT, { colW: 0.16, group: gR });
  b.windowsOnWall('y', 4.60, -4.6, 4.2, 0.75, 2.55, 8, 2, { side: 1, winW: 0.28, winH: 0.44, seed: 41, group: gR });
  b.pyramid(-0.2, 3.1, 3.45, 4.25, 1.45, 1.15, GRANITE_LIGHT, { mat: MAT_STONE, group: gR });

  // TORRE DO RELOXO (LA BERENGUELA · 72 m) + ESCALINATA DE LA QUINTANA!
  const gB = b.nextGroup();
  b.staircase(-4.6, -2.4, 0.8, -0.4, 0.08, 1.15, 6, '-y', GRANITE_LIGHT, { group: gB });
  b.box(-5.0, -5.4, 0.08, 1.2, -2.4, 1.15, GRANITE, { mat: MAT_STONE, group: gB });
  b.box(2.0, -4.8, 0.08, 4.4, -2.4, 5.95, GRANITE, { mat: MAT_STONE, group: gB });
  b.box(1.9, -4.9, 5.75, 4.5, -2.3, 6.08, GRANITE_LIGHT, { mat: MAT_STONE, group: gB });
  // Esfera luminosa del reloj de la Berenguela + cuerpo octogonal + cúpula barroca
  b.box(2.72, -2.42, 4.55, 3.68, -2.34, 5.45, [255, 240, 178], { mat: MAT_EMISSIVE, param: 0.88, group: gB });
  b.cylinder(3.2, -3.6, 6.08, 7.65, 0.92, 0.82, 8, GRANITE_LIGHT, { mat: MAT_STONE, group: gB });
  b.dome(3.2, -3.6, 7.65, 0.82, 0.95, 8, 3, GRANITE_LIGHT, { mat: MAT_STONE, group: gB });
  b.box(3.12, -3.68, 8.60, 3.28, -3.52, 9.15, [248, 212, 88], { mat: MAT_EMISSIVE, param: 0.72, group: gB });

  b.streetLamp(-2.0, 0.4, 0.08, 1.4, true);
  b.streetLamp( 2.8, 0.4, 0.08, 1.4, true);
  b.addLight(3.2, -2.0, 5.8, 7.4, [255, 224, 146], 1.20);
}

/* ============================================================================
 * TILE 3 (0, -1) — MONASTERIO DE SAN MARTÍN PINARIO
 * ============================================================================ */
function buildSanMartinPinario(b) {
  b.baseSlab(6.0, 1.15, [202, 198, 188], [142, 138, 130], [88, 84, 78]);
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.08, [208, 204, 194], { mat: MAT_STONE, group: 22 });

  const gS = b.nextGroup();
  b.box(-5.2, -4.8, 0.08, 5.2, 1.4, 3.65, GRANITE, { mat: MAT_STONE, group: gS });
  b.gableRoof(-5.25, -4.85, 5.25, 1.45, 3.65, 4.55, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE, group: gS });
  // Gran frontón barroco con 4 pares de columnas gigantes
  b.colonnade(-2.4, 1.44, 2.4, 1.44, 0.08, 3.65, 6, GRANITE_LIGHT, { colW: 0.18, group: gS });
  b.pyramid(0.0, 0.6, 3.65, 4.95, 2.4, 0.95, GRANITE_LIGHT, { mat: MAT_STONE, group: gS });
  b.dome(0.0, -2.2, 4.25, 1.35, 1.35, 10, 4, GRANITE_WARM, { mat: MAT_STONE, group: gS });
  b.windowsOnWall('y', 1.40, -4.8, 4.8, 0.85, 3.25, 8, 2, { side: 1, winW: 0.28, winH: 0.48, seed: 53, group: gS });
  // Escalinata descendente a la Plaza de la Inmaculada + fuente
  b.staircase(-2.2, 1.5, 2.2, 2.8, 0.08, 0.85, 5, '-y', GRANITE_LIGHT, { group: gS });
  b.cylinder(0.0, 4.3, 0.08, 0.42, 1.15, 1.15, 10, GRANITE_LIGHT, { mat: MAT_STONE, group: 24 });
  b.cylinder(0.0, 4.3, 0.24, 0.38, 0.92, 0.92, 10, SAR_WATER, { mat: MAT_WATER, group: 24 });

  for (const [tx, ty] of [[-4.4, 4.2], [4.4, 4.2]]) b.tree(tx, ty, 0.08, 0.96, 'olive', tx + ty);
  b.addLight(0, 2.8, 3.4, 6.8, [255, 218, 146], 1.15);
}

/* ============================================================================
 * TILE 4 (-1, -1) — PARQUE DE LA ALAMEDA & PALCO DA MÚSICA
 * ============================================================================ */
function buildAlameda(b) {
  b.baseSlab(6.0, 1.15, [190, 202, 172], [132, 144, 114], [82, 92, 70]);
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.16, GALICIAN_GREEN, { mat: MAT_FOLIAGE, group: 28 });
  // Paseo da Ferradura de granito rodeando el parque
  b.box(-4.8, -1.2, 0.16, 4.8, 1.2, 0.26, [224, 218, 204], { mat: MAT_STONE, group: 29 });
  b.box(-1.2, -4.8, 0.16, 1.2, 4.8, 0.26, [224, 218, 204], { mat: MAT_STONE, group: 29 });

  // Palco da Música octogonal blanco con cúpula verde cobre + estanque de patos!
  const gP = b.nextGroup();
  b.cylinder(0.0, 0.0, 0.26, 0.72, 1.65, 1.65, 8, GRANITE_LIGHT, { mat: MAT_STONE, group: gP });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cx = Math.cos(a) * 1.38, cy = Math.sin(a) * 1.38;
    b.box(cx - 0.07, cy - 0.07, 0.72, cx + 0.07, cy + 0.07, 2.05, [244, 246, 250], { mat: MAT_METAL, group: gP });
  }
  b.dome(0.0, 0.0, 2.05, 1.68, 1.15, 8, 4, [66, 142, 118], { mat: MAT_METAL, group: gP });
  // Estanque reflectante en esquina SE
  b.box(1.8, 1.8, 0.0, 5.2, 5.2, 0.18, SAR_WATER, { mat: MAT_WATER, group: 30 });

  // Arboleda gallega frondosa + bancos clásicos del paseo
  for (const [tx, ty] of [[-4.2, -4.0], [-2.4, -3.6], [3.6, -3.8], [4.4, -2.0], [-4.2, 3.8], [-2.2, 4.2]]) {
    b.tree(tx, ty, 0.16, 1.12, 'oak', tx * 3 + ty);
  }
  b.bench(-3.2, -0.7, 0.26, 0);
  b.bench( 3.2, -0.7, 0.26, 0);
  b.streetLamp(-1.6, 1.5, 0.26, 1.35, true);
  b.streetLamp( 1.6, -1.5, 0.26, 1.35, true);
  b.addLight(0, 0, 2.2, 6.2, [255, 220, 146], 1.10);
}

/* ============================================================================
 * TILE 6 (+1, -1) — MERCADO DE ABASTOS (NAVES DE GRANITO + PUESTOS CALLEJEROS)
 * ============================================================================ */
function buildMercadoAbastos(b) {
  b.baseSlab(6.0, 1.15, [204, 198, 188], [144, 138, 130], [90, 86, 78]);
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.08, [212, 206, 196], { mat: MAT_STONE, group: 34 });

  // 4 Naves gemelas de granito con tejados de teja roja en batería (icónica silueta del Mercado de Abastos!)
  const gM = b.nextGroup();
  for (const nx of [-3.6, -1.2, 1.2, 3.6]) {
    b.box(nx - 0.95, -4.6, 0.08, nx + 0.95, 1.4, 2.35, GRANITE, { mat: MAT_STONE, group: gM });
    b.gableRoof(nx - 1.02, -4.65, nx + 1.02, 1.45, 2.35, 3.25, GALICIAN_TILE, { axis: 'y', gableColor: GRANITE_LIGHT, group: gM });
    b.arch(nx, 1.42, 0.08, 1.25, 0.26, 1.15, 1.65, 0.20, GRANITE_LIGHT, { axis: 'x', group: gM });
    b.box(nx - 0.38, 1.34, 0.14, nx + 0.38, 1.44, 1.22, [255, 218, 136], { mat: MAT_EMISSIVE, param: 0.45, group: gM });
  }
  // Puestos callejeros coloridos de flores, marisco y quesos gallegos en la plaza delantera!
  const stallCols = [[224, 66, 58], [52, 142, 212], [244, 192, 48], [66, 168, 108], [218, 86, 142]];
  let si = 0;
  for (const [sx, sy] of [[-4.0, 3.4], [-2.0, 3.4], [0.0, 3.4], [2.0, 3.4], [4.0, 3.4]]) {
    b.marketStall(sx, sy, 0.08, stallCols[si++ % stallCols.length]);
  }
  b.streetLamp(-3.0, 4.9, 0.08, 1.35, true);
  b.streetLamp( 3.0, 4.9, 0.08, 1.35, true);
  b.addLight(0, 2.6, 2.8, 6.8, [255, 214, 138], 1.10);
}

function animMercadoAbastos(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.14 + (i % 3) * 0.03) + i * 0.22) % 1;
    dyn.pedestrian(ox - 4.6 + u * 9.2, oy + 2.3 + (i % 2) * 2.1, oz + 0.08, 0, t * 6.4 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 7 (-1, +1) — COLEGIATA DE SAR & RÍO SAR (REFLEJOS + PUENTE MEDIEVAL)
 * ============================================================================ */
function buildColegiataSar(b) {
  b.baseSlab(6.0, 1.15, [192, 198, 178], [134, 140, 122], [84, 88, 76]);
  // Río Sar continuo reflectante (z = 0.18) + pradera verde
  b.box(-6.0, 1.0, 0.0, 6.0, 5.2, 0.18, SAR_WATER, { mat: MAT_WATER, group: 38 });
  b.box(-6.0, -6.0, 0.0, 6.0, 1.1, 0.45, GALICIAN_GREEN, { mat: MAT_FOLIAGE, group: 39 });
  b.box(-6.0, 5.1, 0.0, 6.0, 6.0, 0.45, GALICIAN_GREEN, { mat: MAT_FOLIAGE, group: 39 });

  // Colegiata Románica de Sar con sus famosos contrafuertes exteriores oblicuos!
  const gC = b.nextGroup();
  b.box(-4.2, -4.4, 0.45, 2.4, -0.6, 3.15, GRANITE_WARM, { mat: MAT_STONE, group: gC });
  b.gableRoof(-4.25, -4.45, 2.45, -0.55, 3.15, 4.15, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE_WARM, group: gC });
  for (let x = -3.6; x <= 1.8; x += 1.35) {
    b.box(x - 0.22, -0.65, 0.45, x + 0.22, 0.15, 2.95, GRANITE, { mat: MAT_STONE, skewY: -0.25, group: gC });
  }
  // Puentecito románico de piedra cruzando el Río Sar
  b.box(2.6, 0.6, 0.65, 4.4, 5.4, 0.98, GRANITE_LIGHT, { mat: MAT_STONE, group: gC });
  b.box(2.55, 0.6, 0.98, 2.75, 5.4, 1.28, GRANITE, { mat: MAT_STONE, group: gC });
  b.box(4.25, 0.6, 0.98, 4.45, 5.4, 1.28, GRANITE, { mat: MAT_STONE, group: gC });

  for (const [tx, ty] of [[-4.8, 0.2], [4.8, -3.4], [-4.8, 5.5], [0.2, 5.5]]) {
    b.tree(tx, ty, 0.45, 1.05, 'oak', tx + ty);
  }
  b.streetLamp(3.5, 0.4, 0.45, 1.35, true);
  b.addLight(0, 0.5, 2.8, 6.4, [255, 214, 140], 1.05);
}

/* ============================================================================
 * TILE 8 (0, +1) — PARQUE DE BONAVAL & CGAC (GRANITO MODERNO + ESTANQUE)
 * ============================================================================ */
function buildBonavalCGAC(b) {
  b.baseSlab(6.0, 1.15, [196, 200, 184], [136, 140, 126], [86, 88, 78]);
  // Canal reflectante continuo con el Río Sar (z = 0.18) + terrazas verdes escalonadas de Siza!
  b.box(-6.0, 1.0, 0.0, 6.0, 5.2, 0.18, SAR_WATER, { mat: MAT_WATER, group: 42 });
  b.box(-6.0, -6.0, 0.0, 6.0, 1.1, 0.38, GALICIAN_GREEN, { mat: MAT_FOLIAGE, group: 43 });
  b.box(-5.6, -5.6, 0.38, 5.6, -2.4, 1.15, [76, 138, 78], { mat: MAT_FOLIAGE, group: 43 });
  b.box(-6.0, 5.1, 0.0, 6.0, 6.0, 0.38, GRANITE_LIGHT, { mat: MAT_STONE, group: 43 });

  // Museo CGAC (arquitectura minimalista de Álvaro Siza en granito pulido blanco!)
  const gM = b.nextGroup();
  b.box(-4.6, -2.0, 0.38, 2.2, 0.6, 2.75, [236, 232, 222], { mat: MAT_STONE, group: gM });
  b.box(-3.6, -1.8, 2.75, 1.4, 0.4, 3.25, [242, 240, 234], { mat: MAT_PLASTER, group: gM });
  b.windowsOnWall('y', 0.60, -4.2, 1.8, 0.85, 2.45, 5, 1, { side: 1, winW: 0.45, winH: 0.85, seed: 61, group: gM });
  // Iglesia de San Domingos de Bonaval al fondo en la terraza alta
  b.box(2.4, -5.2, 1.15, 5.2, -2.6, 3.95, GRANITE, { mat: MAT_STONE, group: gM });
  b.gableRoof(2.35, -5.25, 5.25, -2.55, 3.95, 4.75, GALICIAN_TILE, { axis: 'x', gableColor: GRANITE, group: gM });
  b.staircase(-1.6, -2.4, 1.6, -0.4, 0.38, 1.15, 5, '-y', GRANITE_LIGHT, { group: gM });

  for (const [tx, ty] of [[-4.6, -4.4], [-2.2, -4.4], [0.4, -4.4], [4.6, 0.0]]) {
    b.tree(tx, ty, ty < -2.4 ? 1.15 : 0.38, 0.96, 'oak', tx + ty);
  }
  b.addLight(-1.2, 1.2, 2.6, 6.6, [255, 222, 152], 1.10);
}

/* ============================================================================
 * TILE 9 (+1, +1) — CIDADE DA CULTURA DE GALICIA (MONTE GAIÁS + TORRES HEJDUK)
 * ============================================================================ */
function buildCidadeCultura(b) {
  b.baseSlab(6.0, 1.15, [204, 202, 196], [144, 142, 136], [90, 88, 84]);
  // Lago reflectante continuo al sur (z = 0.18) + plaza de cuarcita blanca
  b.box(-6.0, 1.0, 0.0, 6.0, 5.2, 0.18, SAR_WATER, { mat: MAT_WATER, group: 46 });
  b.box(-6.0, -6.0, 0.0, 6.0, 1.1, 0.36, [228, 224, 214], { mat: MAT_STONE, group: 47 });
  b.box(-6.0, 5.1, 0.0, 6.0, 6.0, 0.36, [228, 224, 214], { mat: MAT_STONE, group: 47 });

  // Volúmenes ondulantes de cuarcita y cristal de la Cidade da Cultura!
  const gC = b.nextGroup();
  for (let i = 0; i < 5; i++) {
    const x0 = -5.2 + i * 1.45;
    const h = 2.0 + Math.sin(i * 0.85) * 1.15;
    b.box(x0, -4.6, 0.36, x0 + 1.32, -0.4, 0.36 + h, [238, 232, 218], {
      mat: MAT_STONE, skewX: 0.25, taper: 0.14, group: gC,
    });
  }
  // LAS DOS TORRES HEJDUK (una de piedra y una de cristal translúcido brillando de noche!)
  b.box(2.4, -3.6, 0.36, 3.7, -2.3, 5.65, [224, 218, 204], { mat: MAT_STONE, group: gC });
  b.box(4.1, -2.4, 0.36, 5.4, -1.1, 5.95, [172, 224, 246], { mat: MAT_CURTAIN_GLASS, param: 0.78, group: gC });
  b.box(4.3, -2.2, 1.2, 5.2, -1.3, 5.4, [158, 228, 255], { mat: MAT_EMISSIVE, param: 0.62, group: gC });

  b.addLight(4.75, -1.75, 4.2, 7.6, [142, 224, 255], 1.25);
  b.addLight(-1.5, 0.8, 2.8, 6.2, [255, 222, 152], 1.00);
}

/* ============================================================================
 * AVES Y PEREGRINOS CRUZANDO SANTIAGO DE COMPOSTELA
 * ============================================================================ */
function animateSantiagoCrossTile(dyn, t, assemble, env) {
  if (assemble < 0.78) return;
  // Bandada de vencejos y gaviotas sobre las torres del Obradoiro y la Berenguela
  dyn.birdFlock(0.0, -0.5, 10.2, 6.6, t, 5, 0.34, 0.6);
  // Barquita remando por el canal del Río Sar con estela
  const bx = -16.5 + ((t * 0.055) % 1) * 33.0;
  dyn.rowboat(bx, 12.0 + 3.1, 0.17, 0, t, [152, 92, 54]);
}

export const SANTIAGO_CITY = {
  id: 'santiago',
  name: 'Santiago',
  short: 'SCQ',
  coords: [42.88, -8.54],
  tileSize: TILE_SIZE,
  waterLevel: 0.18,
  mistBoost: 0.08, // Neblina gallega sutil sobre el granito húmedo
  tiles: [
    { id: 'obradoiro', title: 'Catedral & Obradoiro', col: 0, row: 0, order: 0, build: buildObradoiro, anim: animObradoiro },
    { id: 'hostal-reis', title: 'Hostal dos Reis Católicos', col: -1, row: 0, order: 1, build: buildHostalReis, anim: animHostalReis },
    { id: 'raxoi-berenguela', title: 'Pazo Raxoi & Berenguela', col: 1, row: 0, order: 2, build: buildRaxoiBerenguela },
    { id: 'san-martin', title: 'San Martín Pinario', col: 0, row: -1, order: 3, build: buildSanMartinPinario },
    { id: 'alameda', title: 'Parque de la Alameda', col: -1, row: -1, order: 4, build: buildAlameda },
    { id: 'mercado-abastos', title: 'Mercado de Abastos', col: 1, row: -1, order: 5, build: buildMercadoAbastos, anim: animMercadoAbastos },
    { id: 'colegiata-sar', title: 'Colegiata & Río Sar', col: -1, row: 1, order: 6, build: buildColegiataSar },
    { id: 'bonaval-cgac', title: 'Bonaval & CGAC', col: 0, row: 1, order: 7, build: buildBonavalCGAC },
    { id: 'cidade-cultura', title: 'Cidade da Cultura', col: 1, row: 1, order: 8, build: buildCidadeCultura },
  ],
  animateCrossTile: animateSantiagoCrossTile,
};
