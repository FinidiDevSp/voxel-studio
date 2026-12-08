/**
 * Voxel Studio v4.0 — Ciudad Modular #08: TOLEDO (3×3 · 9 Tiles Animados)
 *
 * Ciudad medieval amurallada en colina abrazada por el Río Tajo reflectante:
 *   (-1,-1) San Juan de los Reyes      | (0,-1) Puerta de Bisagra          | (+1,-1) Santo Tomé & La Judería
 *   (-1, 0) Catedral Primada           | (0, 0) Alcázar de Toledo (Peñón)  | (+1, 0) Plaza de Zocodover
 *   (-1,+1) Puente de San Martín       | (0,+1) Mirador del Valle & Tajo   | (+1,+1) Puente Alcántara & San Servando
 */

import {
  MAT_ACTOR,
  MAT_BRICK,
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
  [214, 64, 58], [242, 188, 52], [58, 128, 196], [68, 152, 92],
  [202, 74, 122], [228, 118, 48], [242, 236, 224], [108, 86, 154],
];

const TAJO_WATER = [46, 148, 158];
const TOLEDO_STONE = [216, 192, 154];
const TOLEDO_WARM = [204, 174, 134];
const TOLEDO_BRICK = [194, 116, 82];
const SLATE_SPIRE = [58, 66, 84];
const TERRACOTTA = [194, 102, 66];
const ROCK_HILL = [138, 126, 108];

function cypress(b, x, y, z, h = 1.9, group) {
  const g = group ?? b.nextGroup();
  b.box(x - 0.08, y - 0.08, z, x + 0.08, y + 0.08, z + 0.35, [96, 68, 46], { mat: MAT_STONE, group: g });
  b.pyramid(x, y, z + 0.30, z + h, 0.30, 0.30, [52, 98, 56], { mat: MAT_FOLIAGE, group: g });
}

/* ============================================================================
 * TILE 5 (0, 0) — ALCÁZAR DE TOLEDO (FORTALEZA DE 4 TORRES EN LO ALTO DEL PEÑÓN)
 * ============================================================================ */
function buildAlcazarToledo(b) {
  b.baseSlab(6.0, 1.15, [196, 182, 158], [138, 124, 104], [86, 76, 64]);

  // Peñón rocoso y explanada fortificada dominando Toledo
  b.box(-5.8, -5.8, 0.0, 5.8, 5.8, 0.85, ROCK_HILL, { mat: MAT_STONE, topColor: [188, 174, 148], group: 5 });
  b.box(-5.2, -5.0, 0.85, 5.2, 4.8, 1.65, TOLEDO_WARM, { mat: MAT_STONE, topColor: [218, 204, 178], group: 5 });

  // ALCÁZAR DE TOLEDO (gran cuadrado renacentista con patio central + 4 torres con chapiteles de pizarra!)
  const gA = b.nextGroup();
  // 4 alas perimetrales rodeando el patio de armas central
  b.box(-3.6, -3.4, 1.65, 3.6, -2.0, 4.85, TOLEDO_STONE, { mat: MAT_STONE, group: gA });
  b.box(-3.6,  2.0, 1.65, 3.6,  3.4, 4.85, TOLEDO_STONE, { mat: MAT_STONE, group: gA });
  b.box(-3.6, -2.0, 1.65, -2.1, 2.0, 4.85, TOLEDO_STONE, { mat: MAT_STONE, group: gA });
  b.box( 2.1, -2.0, 1.65, 3.6,  2.0, 4.85, TOLEDO_STONE, { mat: MAT_STONE, group: gA });
  // Cubiertas de pizarra de las 4 alas
  b.box(-3.65, -3.45, 4.85, 3.65, -1.95, 5.18, SLATE_SPIRE, { mat: MAT_SLATE, group: gA });
  b.box(-3.65,  1.95, 4.85, 3.65,  3.45, 5.18, SLATE_SPIRE, { mat: MAT_SLATE, group: gA });
  b.box(-3.65, -2.0,  4.85, -2.05, 2.0,  5.18, SLATE_SPIRE, { mat: MAT_SLATE, group: gA });
  b.box( 2.05, -2.0,  4.85, 3.65,  2.0,  5.18, SLATE_SPIRE, { mat: MAT_SLATE, group: gA });

  // Ventanales simétricos renacentistas en fachadas sur (+Y) y este (+X)
  b.windowsOnWall('y', 3.40, -2.4, 2.4, 2.2, 4.4, 5, 2, { side: 1, winW: 0.26, winH: 0.44, seed: 11, group: gA });
  b.windowsOnWall('x', 3.60, -2.2, 2.2, 2.2, 4.4, 5, 2, { side: 1, winW: 0.26, winH: 0.44, seed: 23, group: gA });

  // LAS 4 TORRES ANGULARES CON ALTOS CHAPITELES DE PIZARRA (silueta mítica de Toledo!)
  for (const [tx, ty] of [[-3.35, -3.15], [3.35, -3.15], [-3.35, 3.15], [3.35, 3.15]]) {
    b.box(tx - 0.92, ty - 0.92, 1.65, tx + 0.92, ty + 0.92, 6.25, [226, 202, 162], { mat: MAT_STONE, group: gA });
    b.box(tx - 1.02, ty - 1.02, 6.08, tx + 1.02, ty + 1.02, 6.32, [238, 222, 190], { mat: MAT_STONE, group: gA });
    // Chapitel piramidal esbelto de pizarra oscura + aguja dorada
    b.pyramid(tx, ty, 6.32, 8.65, 0.96, 0.96, SLATE_SPIRE, { mat: MAT_SLATE, group: gA });
    b.box(tx - 0.06, ty - 0.06, 8.65, tx + 0.06, ty + 0.06, 9.15, [244, 206, 82], { mat: MAT_EMISSIVE, param: 0.55, group: gA });
  }

  for (const [cx, cy] of [[-4.8, 4.2], [4.8, 4.2], [-4.8, -4.2], [4.8, -4.2]]) {
    cypress(b, cx, cy, 1.65, 2.15);
  }
  b.addLight(0, 3.8, 4.6, 8.2, [255, 206, 128], 1.30);
  b.addLight(0, 0, 5.2, 6.5, [255, 214, 140], 1.05);
}

function animAlcazarToledo(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 5; i++) {
    const u = (t * (0.14 + (i % 2) * 0.04) + i * 0.28) % 1;
    dyn.pedestrian(ox - 3.6 + u * 7.2, oy + 4.15, oz + 1.65, 0, t * 6.2 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, +1) — PUENTE DE SAN MARTÍN & RÍO TAJO
 * ============================================================================ */
function buildPuenteSanMartin(b) {
  b.baseSlab(6.0, 1.15, [196, 184, 160], [138, 126, 108], [86, 78, 66]);
  // Cauce continuo del Río Tajo (z = 0.18 exacto para reflejos planares 3D!)
  b.box(-6.0, -3.2, 0.0, 6.0, 3.4, 0.18, TAJO_WATER, { mat: MAT_WATER, group: 10 });
  // Orillas rocosas empinadas de la garganta del Tajo
  b.box(-6.0, -6.0, 0.0, 6.0, -3.1, 0.85, ROCK_HILL, { mat: MAT_STONE, topColor: [164, 162, 118], group: 11 });
  b.box(-6.0,  3.3, 0.0, 6.0,  6.0, 0.85, ROCK_HILL, { mat: MAT_STONE, topColor: [164, 162, 118], group: 11 });

  // PUENTE MEDIEVAL DE SAN MARTÍN (arcos de piedra + 2 torreones fortificados en los extremos!)
  const gP = b.nextGroup();
  b.box(-1.25, -4.2, 1.32, 1.25, 4.4, 1.72, TOLEDO_STONE, { mat: MAT_STONE, group: gP });
  // Pretiles almenados del puente
  b.box(-1.32, -4.2, 1.72, -1.08, 4.4, 2.02, TOLEDO_WARM, { mat: MAT_STONE, group: gP });
  b.box( 1.08, -4.2, 1.72,  1.32, 4.4, 2.02, TOLEDO_WARM, { mat: MAT_STONE, group: gP });
  // Pilares macizos apoyados en el Tajo
  for (const py of [-2.4, 0.1, 2.6]) {
    b.box(-1.30, py - 0.42, 0.0, 1.30, py + 0.42, 1.34, TOLEDO_WARM, { mat: MAT_STONE, group: gP });
  }
  // Dos torreones defensivos medievales con paso en arco
  for (const ty of [-3.7, 3.9]) {
    b.box(-1.55, ty - 0.85, 0.85, 1.55, ty + 0.85, 4.25, TOLEDO_STONE, { mat: MAT_STONE, group: gP });
    b.box(-1.66, ty - 0.96, 4.02, 1.66, ty + 0.96, 4.35, TOLEDO_WARM, { mat: MAT_STONE, group: gP });
    b.pyramid(0, ty, 4.35, 5.25, 1.48, 0.88, TERRACOTTA, { mat: MAT_SLATE, group: gP });
  }

  for (const [cx, cy] of [[-4.4, -4.6], [4.2, -4.6], [-4.2, 4.6], [4.4, 4.6]]) {
    cypress(b, cx, cy, 0.85, 2.1);
  }
  b.streetLamp(-1.4, -2.0, 1.72, 1.15, true);
  b.streetLamp(1.4, 2.0, 1.72, 1.15, true);
  b.addLight(0, 0.1, 3.4, 7.2, [255, 208, 132], 1.15);
}

function animPuenteSanMartin(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = (t * (0.14 + (i % 2) * 0.04) + i * 0.25) % 1;
    dyn.pedestrian(ox + (i % 2 === 0 ? -0.35 : 0.35), oy - 3.6 + u * 7.2, oz + 1.72, Math.PI * 0.5, t * 6.2 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 2 (0, +1) — MIRADOR DEL VALLE & MEANDRO DEL RÍO TAJO
 * ============================================================================ */
function buildMiradorValle(b) {
  b.baseSlab(6.0, 1.15, [196, 184, 160], [138, 126, 108], [86, 78, 66]);
  // Gran lámina continua del Río Tajo reflejando todo el peñón y el Alcázar!
  b.box(-6.0, -3.6, 0.0, 6.0, 3.2, 0.18, TAJO_WATER, { mat: MAT_WATER, group: 14 });
  // Ribera norte rocosa (pie del Alcázar) + Ladera del Valle al sur
  b.box(-6.0, -6.0, 0.0, 6.0, -3.5, 0.92, ROCK_HILL, { mat: MAT_STONE, topColor: [152, 154, 106], group: 15 });
  b.box(-6.0,  3.1, 0.0, 6.0,  6.0, 1.15, ROCK_HILL, { mat: MAT_STONE, topColor: [176, 164, 134], group: 15 });

  // Ermita blanca de la Virgen del Valle & Mirador clásico de Toledo
  const gE = b.nextGroup();
  b.box(-2.4, 3.8, 1.15, 1.4, 5.5, 2.55, [244, 238, 224], { mat: MAT_PLASTER, group: gE });
  b.gableRoof(-2.48, 3.74, 1.48, 5.56, 2.55, 3.25, TERRACOTTA, { axis: 'x', gableColor: [244, 238, 224], group: gE });
  // Espadaña con campana
  b.box(-0.85, 3.75, 2.55, -0.15, 4.05, 3.65, [244, 238, 224], { mat: MAT_STONE, group: gE });
  // Murete del Mirador del Valle
  b.box(2.0, 3.3, 1.15, 5.4, 4.4, 1.52, TOLEDO_STONE, { mat: MAT_STONE, group: gE });

  for (const [cx, cy, cz] of [[-4.4, 4.5, 1.15], [4.6, 4.8, 1.15], [-3.8, -4.6, 0.92], [3.8, -4.6, 0.92]]) {
    cypress(b, cx, cy, cz, 2.15);
  }
  b.streetLamp(3.4, 3.6, 1.52, 1.25, true);
  b.addLight(0, 3.6, 2.8, 6.4, [255, 212, 138], 1.05);
}

function animMiradorValle(dyn, ox, oy, oz, t) {
  // Barquita deslizándose lentamente por el meandro del Tajo dejando estela!
  const bx = -4.6 + ((t * 0.08) % 1) * 9.2;
  dyn.rowboat(ox + bx, oy - 0.2 + Math.sin(t * 0.8) * 0.35, oz + 0.17, 0, t, [156, 94, 54]);
}

/* ============================================================================
 * TILE 3 (+1, +1) — PUENTE DE ALCÁNTARA & CASTILLO DE SAN SERVANDO
 * ============================================================================ */
function buildPuenteAlcantara(b) {
  b.baseSlab(6.0, 1.15, [196, 184, 160], [138, 126, 108], [86, 78, 66]);
  // Río Tajo continuo (z = 0.18)
  b.box(-6.0, -3.2, 0.0, 6.0, 3.4, 0.18, TAJO_WATER, { mat: MAT_WATER, group: 18 });
  b.box(-6.0, -6.0, 0.0, 6.0, -3.1, 0.85, ROCK_HILL, { mat: MAT_STONE, topColor: [164, 162, 118], group: 19 });
  b.box(-6.0,  3.3, 0.0, 6.0,  6.0, 1.15, ROCK_HILL, { mat: MAT_STONE, topColor: [176, 164, 134], group: 19 });

  // PUENTE ROMANO-MEDIEVAL DE ALCÁNTARA (gran arco central + torreón almenado!)
  const gA = b.nextGroup();
  b.box(-3.6, -4.0, 1.38, -1.2, 4.2, 1.78, TOLEDO_STONE, { mat: MAT_STONE, group: gA });
  b.box(-3.65, -4.0, 1.78, -3.42, 4.2, 2.08, TOLEDO_WARM, { mat: MAT_STONE, group: gA });
  b.box(-1.38, -4.0, 1.78, -1.15, 4.2, 2.08, TOLEDO_WARM, { mat: MAT_STONE, group: gA });
  for (const py of [-2.4, 2.4]) {
    b.box(-3.65, py - 0.52, 0.0, -1.15, py + 0.52, 1.40, TOLEDO_WARM, { mat: MAT_STONE, group: gA });
  }
  // Torreón defensivo fortificado en el acceso oeste
  b.box(-3.9, -4.3, 0.85, -0.9, -2.5, 4.85, TOLEDO_STONE, { mat: MAT_STONE, group: gA });
  b.box(-4.0, -4.4, 4.65, -0.8, -2.4, 4.98, TOLEDO_WARM, { mat: MAT_STONE, group: gA });

  // CASTILLO MEDIEVAL DE SAN SERVANDO en la colina sureste vigilando el puente!
  const gC = b.nextGroup();
  b.box(1.0, 3.4, 1.15, 5.2, 5.6, 3.65, TOLEDO_WARM, { mat: MAT_STONE, group: gC });
  b.cylinder(1.2, 3.6, 1.15, 4.45, 0.72, 0.72, 10, TOLEDO_STONE, { mat: MAT_STONE, group: gC });
  b.cylinder(5.0, 3.6, 1.15, 4.45, 0.72, 0.72, 10, TOLEDO_STONE, { mat: MAT_STONE, group: gC });
  b.cylinder(5.0, 5.4, 1.15, 4.25, 0.68, 0.68, 10, TOLEDO_STONE, { mat: MAT_STONE, group: gC });

  b.streetLamp(-2.4, 0.0, 1.78, 1.15, true);
  b.addLight(-2.4, -1.5, 3.6, 7.2, [255, 210, 134], 1.15);
  b.addLight(3.0, 4.2, 3.8, 5.8, [255, 204, 126], 0.95);
}

/* ============================================================================
 * TILE 4 (-1, 0) — CATEDRAL PRIMADA DE TOLEDO (TORRE GÓTICA DE 92 M)
 * ============================================================================ */
function buildCatedralToledo(b) {
  b.baseSlab(6.0, 1.15, [206, 194, 172], [144, 132, 114], [90, 82, 70]);
  b.box(-5.8, -5.8, 0.0, 5.8, 5.8, 0.65, [218, 206, 184], { mat: MAT_STONE, group: 24 });

  // CATEDRAL PRIMADA GÓTICA DE TOLEDO
  const gCat = b.nextGroup();
  const stone = [234, 222, 198];
  const stoneWarm = [218, 202, 172];
  b.box(-3.6, -4.2, 0.65, 3.8, 2.0, 3.65, stone, { mat: MAT_STONE, group: gCat });
  b.gableRoof(-3.65, -4.25, 3.85, 2.05, 3.65, 4.65, TERRACOTTA, { axis: 'x', gableColor: stone, group: gCat });
  // Portadas góticas en fachada sur (+Y) + rosetón
  b.arch(-1.4, 2.02, 0.65, 1.25, 0.36, 1.25, 1.95, 0.22, [242, 232, 208], { axis: 'x', group: gCat });
  b.arch( 0.2, 2.02, 0.65, 1.45, 0.40, 1.45, 2.25, 0.24, [242, 232, 208], { axis: 'x', group: gCat });
  b.arch( 1.8, 2.02, 0.65, 1.25, 0.36, 1.25, 1.95, 0.22, [242, 232, 208], { axis: 'x', group: gCat });
  b.windowsOnWall('y', 2.02, -3.2, 3.4, 2.4, 3.4, 5, 1, { side: 1, winW: 0.26, winH: 0.52, seed: 31, group: gCat });

  // Gran Torre Campanario Gótica con chapitel metálico gris azulado (92 m!)
  b.box(-4.2, 0.2, 0.65, -2.0, 2.4, 6.25, stoneWarm, { mat: MAT_STONE, group: gCat });
  b.box(-4.3, 0.1, 6.05, -1.9, 2.5, 6.38, stone, { mat: MAT_STONE, group: gCat });
  b.cylinder(-3.1, 1.3, 6.38, 7.25, 0.88, 0.78, 8, [255, 224, 146], { mat: MAT_EMISSIVE, param: 0.52, group: gCat });
  b.pyramid(-3.1, 1.3, 7.25, 9.25, 0.84, 0.84, SLATE_SPIRE, { mat: MAT_SLATE, group: gCat });

  // Cúpula barroca de la capilla mozárabe en la esquina opuesta
  b.dome(2.9, 1.2, 3.65, 0.92, 1.15, 10, 4, SLATE_SPIRE, { mat: MAT_SLATE, group: gCat });

  b.streetLamp(-0.5, 3.6, 0.65, 1.35, true);
  b.streetLamp(3.0, 3.6, 0.65, 1.35, true);
  b.addLight(-3.1, 2.4, 6.8, 7.4, [255, 220, 146], 1.20);
}

function animCatedralToledo(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.14 + (i % 3) * 0.04) + i * 0.26) % 1;
    dyn.pedestrian(ox - 3.6 + u * 7.2, oy + 3.2 + (i % 2) * 0.5, oz + 0.65, 0, t * 6.4 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 6 (+1, 0) — PLAZA DE ZOCODOVER & ARCO DE LA SANGRE
 * ============================================================================ */
function buildZocodover(b) {
  b.baseSlab(6.0, 1.15, [206, 194, 172], [144, 132, 114], [90, 82, 70]);
  // Calzada limpia al sur (+Y) separada de la plaza porticada (sin solape Z-fighting!)
  b.box(-6.0, -6.0, 0.0, 6.0, 2.66, 0.65, [224, 212, 188], { mat: MAT_STONE, group: 28 });
  b.box(-6.0, 4.94, 0.0, 6.0, 6.0, 0.65, [224, 212, 188], { mat: MAT_STONE, group: 28 });
  b.roadSegment(-6.0, 2.8, 6.0, 4.8, 'x', { z: 0.62, zBot: 0.0, crosswalkStart: true, crosswalkEnd: true });

  // Soportales ocres y ladrillo mudéjar rodeando Plaza de Zocodover + Arco de la Sangre
  const gZ = b.nextGroup();
  b.box(-4.8, -4.8, 0.65, 4.8, -2.4, 3.15, TOLEDO_BRICK, { mat: MAT_BRICK, group: gZ });
  b.gableRoof(-4.85, -4.85, 4.85, -2.35, 3.15, 3.85, TERRACOTTA, { axis: 'x', gableColor: TOLEDO_BRICK, group: gZ });
  b.windowsOnWall('y', -2.40, -4.4, 4.4, 1.35, 2.9, 6, 2, { side: 1, winW: 0.28, winH: 0.44, seed: 41, group: gZ });

  // Ala Oeste porticada + Arco de la Sangre al Este
  b.box(-4.8, -2.4, 0.65, -2.6, 1.8, 2.95, [232, 206, 166], { mat: MAT_PLASTER, group: gZ });
  b.gableRoof(-4.85, -2.45, -2.55, 1.85, 2.95, 3.62, TERRACOTTA, { axis: 'y', gableColor: [232, 206, 166], group: gZ });
  b.arch(3.8, -0.2, 0.65, 2.2, 1.2, 1.55, 2.35, 0.36, TOLEDO_STONE, { axis: 'y', group: gZ });
  b.box(3.1, -1.6, 2.35, 4.6, 1.2, 3.45, TOLEDO_WARM, { mat: MAT_STONE, group: gZ });
  b.gableRoof(3.05, -1.65, 4.65, 1.25, 3.45, 4.05, TERRACOTTA, { axis: 'y', gableColor: TOLEDO_WARM, group: gZ });

  for (const [nx, ny] of [[-1.6, 1.4], [1.6, 1.4]]) {
    b.tree(nx, ny, 0.65, 0.84, 'olive', nx + ny);
  }
  b.streetLamp(0, 0.2, 0.65, 1.4, true);
  b.addLight(0, 0.2, 2.6, 6.8, [255, 210, 134], 1.15);
}

function animZocodover(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Bus urbano toledano y taxi circulando por el acceso a Zocodover
  const u1 = (t * 0.14) % 1;
  const u2 = (t * 0.17 + 0.5) % 1;
  dyn.vehicle(ox - 5.2 + u1 * 10.4, oy + 3.35, oz + 0.64, 0, 'tol-bus', { ...env, emitLight: true });
  dyn.vehicle(ox + 5.2 - u2 * 10.4, oy + 4.25, oz + 0.64, Math.PI, 'val-taxi', { ...env, emitLight: true });
  for (let i = 0; i < 6; i++) {
    const a = t * (0.38 + (i % 2) * 0.1) + i * 1.05;
    dyn.pedestrian(ox + Math.cos(a) * 1.6, oy - 0.2 + Math.sin(a) * 1.3, oz + 0.65, a + Math.PI * 0.5, t * 6.4 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 7 (-1, -1) — MONASTERIO DE SAN JUAN DE LOS REYES
 * ============================================================================ */
function buildSanJuanReyes(b) {
  b.baseSlab(6.0, 1.15, [202, 190, 168], [142, 130, 112], [88, 80, 68]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.55, [216, 204, 182], { mat: MAT_STONE, group: 32 });

  const gSJ = b.nextGroup();
  b.box(-4.2, -3.8, 0.55, 3.8, 1.2, 3.35, TOLEDO_STONE, { mat: MAT_STONE, group: gSJ });
  b.gableRoof(-4.25, -3.85, 3.85, 1.25, 3.35, 4.25, TERRACOTTA, { axis: 'x', gableColor: TOLEDO_STONE, group: gSJ });
  // Cimborrio octogonal gótico isabelino con pináculos!
  b.cylinder(0.2, -1.3, 3.65, 5.45, 1.42, 1.42, 8, [232, 212, 174], { mat: MAT_STONE, group: gSJ });
  b.pyramid(0.2, -1.3, 5.45, 6.45, 1.35, 1.35, TERRACOTTA, { mat: MAT_SLATE, group: gSJ });
  for (let x = -3.6; x <= 3.2; x += 1.7) {
    b.pyramid(x, 1.12, 3.35, 4.25, 0.16, 0.16, [242, 226, 196], { mat: MAT_STONE, group: gSJ });
  }
  b.windowsOnWall('y', 1.20, -3.6, 3.2, 1.3, 3.0, 5, 1, { side: 1, winW: 0.28, winH: 0.56, seed: 51, group: gSJ });
  // Claustro verde con cipreses
  b.box(-3.6, 1.8, 0.55, 3.6, 4.6, 0.72, [78, 136, 68], { mat: MAT_FOLIAGE, group: 34 });
  for (const [cx, cy] of [[-2.4, 3.2], [0.0, 3.2], [2.4, 3.2]]) cypress(b, cx, cy, 0.72, 2.2);
  b.addLight(0.2, 1.8, 4.2, 6.4, [255, 214, 140], 1.05);
}

/* ============================================================================
 * TILE 8 (0, -1) — PUERTA DE BISAGRA & MURALLA MEDIEVAL
 * ============================================================================ */
function buildPuertaBisagra(b) {
  b.baseSlab(6.0, 1.15, [202, 190, 168], [142, 130, 112], [88, 80, 68]);
  b.box(-5.8, -5.8, 0.0, 5.8, 5.8, 0.35, [218, 206, 184], { mat: MAT_STONE, group: 36 });

  // Muralla almenada cruzando de oeste a este + PUERTA DE BISAGRA en el centro!
  const gB = b.nextGroup();
  b.box(-5.8, -1.2, 0.35, -2.8, 1.2, 2.95, TOLEDO_WARM, { mat: MAT_STONE, group: gB });
  b.box( 2.8, -1.2, 0.35,  5.8, 1.2, 2.95, TOLEDO_WARM, { mat: MAT_STONE, group: gB });
  // Dos grandes torreones cilíndricos con chapiteles cónicos de pizarra + arco imperial central!
  for (const tx of [-2.4, 2.4]) {
    b.cylinder(tx, 0.0, 0.35, 4.35, 1.35, 1.32, 12, TOLEDO_STONE, { mat: MAT_STONE, group: gB });
    b.cylinder(tx, 0.0, 4.35, 6.25, 1.40, 0.08, 12, SLATE_SPIRE, { mat: MAT_SLATE, group: gB });
  }
  b.arch(0.0, 0.0, 0.35, 2.4, 2.2, 1.85, 2.65, 0.36, TOLEDO_STONE, { axis: 'x', group: gB });
  b.box(-1.5, -1.1, 2.65, 1.5, 1.1, 4.65, [234, 216, 182], { mat: MAT_STONE, group: gB });
  // Escudo imperial dorado en el frontón de la Puerta de Bisagra
  b.box(-0.55, 1.08, 3.25, 0.55, 1.18, 4.15, [238, 192, 68], { mat: MAT_EMISSIVE, param: 0.45, group: gB });
  b.pyramid(0.0, 0.0, 4.65, 5.55, 1.55, 1.15, SLATE_SPIRE, { mat: MAT_SLATE, group: gB });

  for (const [cx, cy] of [[-4.4, 3.4], [4.4, 3.4], [-4.4, -3.4], [4.4, -3.4]]) {
    cypress(b, cx, cy, 0.35, 2.1);
  }
  b.streetLamp(-2.0, 2.6, 0.35, 1.35, true);
  b.streetLamp(2.0, 2.6, 0.35, 1.35, true);
  b.addLight(0, 1.8, 3.6, 6.8, [255, 214, 138], 1.15);
}

/* ============================================================================
 * TILE 9 (+1, -1) — IGLESIA DE SANTO TOMÉ & LA JUDERÍA
 * ============================================================================ */
function buildSantoTomeJuderia(b) {
  b.baseSlab(6.0, 1.15, [204, 192, 170], [144, 132, 114], [90, 82, 70]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.45, [218, 206, 184], { mat: MAT_STONE, group: 40 });

  // Torre Mudéjar de Santo Tomé (ladrillo rojizo y arcos ciegos!)
  const gT = b.nextGroup();
  b.box(-1.6, -1.8, 0.45, 0.4, 0.2, 5.95, TOLEDO_BRICK, { mat: MAT_BRICK, group: gT });
  b.box(-1.7, -1.9, 5.75, 0.5, 0.3, 6.08, TOLEDO_STONE, { mat: MAT_STONE, group: gT });
  b.pyramid(-0.6, -0.8, 6.08, 7.15, 1.05, 1.05, TERRACOTTA, { mat: MAT_SLATE, group: gT });
  b.windowsOnWall('y', 0.20, -1.3, 0.1, 3.2, 5.4, 2, 2, { side: 1, winW: 0.24, winH: 0.44, seed: 61, group: gT });

  // Casitas escalonadas de La Judería rodeando la iglesia
  const houses = [
    [-4.0, -3.4, 2.4, 2.2, 2.1, [238, 224, 196]],
    [ 2.6, -3.4, 2.8, 2.4, 2.3, [224, 186, 146]],
    [-3.8,  2.8, 2.6, 2.4, 2.0, [242, 232, 212]],
    [ 2.8,  2.6, 2.8, 2.4, 2.2, [228, 196, 156]],
  ];
  let idx = 0;
  for (const [hx, hy, w, d, h, col] of houses) {
    const g = b.nextGroup();
    b.box(hx - w * 0.5, hy - d * 0.5, 0.45, hx + w * 0.5, hy + d * 0.5, 0.45 + h, col, { mat: MAT_PLASTER, group: g });
    b.gableRoof(hx - w * 0.52, hy - d * 0.52, hx + w * 0.52, hy + d * 0.52, 0.45 + h, 0.45 + h + 0.65, TERRACOTTA, { axis: idx % 2 === 0 ? 'x' : 'y', gableColor: col, group: g });
    b.windowsOnWall('y', hy + d * 0.5, hx - w * 0.32, hx + w * 0.32, 1.1, 0.45 + h - 0.25, 2, 1, { side: 1, winW: 0.26, winH: 0.42, seed: 70 + idx * 9, group: g });
    idx++;
  }
  b.addLight(-0.6, 0.6, 4.8, 6.4, [255, 212, 138], 1.10);
}

/* ============================================================================
 * AVES SOBRE EL ALCÁZAR Y EL TAJO
 * ============================================================================ */
function animateToledoCrossTile(dyn, t, assemble, env) {
  if (assemble < 0.78) return;
  // Bandadas de vencejos y cigüeñas planeando sobre los chapiteles del Alcázar y el meandro del Tajo
  dyn.birdFlock(0.0, 0.0, 9.6, 6.4, t, 5, 0.34, 0.5);
  dyn.birdFlock(0.0, 10.5, 6.2, 5.2, t, 3, 0.40, 2.1);
}

export const TOLEDO_CITY = {
  id: 'toledo',
  name: 'Toledo',
  short: 'TOL',
  tileSize: TILE_SIZE,
  waterLevel: 0.18,
  mistBoost: 0.06,
  tiles: [
    { id: 'alcazar-toledo', title: 'Alcázar de Toledo', col: 0, row: 0, order: 0, build: buildAlcazarToledo, anim: animAlcazarToledo },
    { id: 'puente-san-martin', title: 'Puente de San Martín', col: -1, row: 1, order: 1, build: buildPuenteSanMartin, anim: animPuenteSanMartin },
    { id: 'mirador-valle', title: 'Mirador del Valle & Tajo', col: 0, row: 1, order: 2, build: buildMiradorValle, anim: animMiradorValle },
    { id: 'puente-alcantara', title: 'Puente Alcántara & Castillo', col: 1, row: 1, order: 3, build: buildPuenteAlcantara },
    { id: 'catedral-toledo', title: 'Catedral Primada', col: -1, row: 0, order: 4, build: buildCatedralToledo, anim: animCatedralToledo },
    { id: 'zocodover', title: 'Plaza de Zocodover', col: 1, row: 0, order: 5, build: buildZocodover, anim: animZocodover },
    { id: 'san-juan-reyes', title: 'San Juan de los Reyes', col: -1, row: -1, order: 6, build: buildSanJuanReyes },
    { id: 'puerta-bisagra', title: 'Puerta de Bisagra', col: 0, row: -1, order: 7, build: buildPuertaBisagra },
    { id: 'santo-tome-juderia', title: 'Santo Tomé & Judería', col: 1, row: -1, order: 8, build: buildSantoTomeJuderia },
  ],
  animateCrossTile: animateToledoCrossTile,
};
