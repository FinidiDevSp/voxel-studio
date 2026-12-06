/**
 * Voxel Studio v2.2 — Ciudad Modular #04: BILBAO (3×3 · 9 Tiles Animados)
 *
 * Distribución fiel con montes verdes al norte y la Ría de Bilbao continua al frente:
 *   (-1,-1) Monte Artxanda & Funicular | (0,-1) Torre Iberdrola           | (+1,-1) Casco Viejo & Begoña
 *   (-1, 0) Estadio de San Mamés       | (0, 0) Museo Guggenheim & Puppy  | (+1, 0) Teatro Arriaga & Arenal
 *   (-1,+1) Euskalduna & Grúa Carola   | (0,+1) Puente Zubizuri & Ría     | (+1,+1) Puente Colgante (Vizcaya)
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
  [54, 108, 178], [198, 56, 54], [64, 146, 92], [234, 176, 52],
  [92, 86, 148], [228, 118, 62], [232, 234, 240], [168, 72, 112],
];

/* ============================================================================
 * TILE 5 (0, 0) — MUSEO GUGGENHEIM, PUPPY & ARAÑA (TILE PROTAGONISTA)
 * ============================================================================ */
function buildGuggenheim(b) {
  b.baseSlab(6.0, 1.15, [202, 206, 210], [138, 142, 148], [82, 84, 90]);

  // Alameda de Abandoibarra (Oeste–Este) + calle transversal norte para giro limpio de tráfico
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });
  b.roadSegment(-1.1, -6.0, 1.1, -4.85, 'y');
  b.roadSegment(-5.4, -5.85, 5.4, -4.75, 'x');

  // Explanada de granito claro + Estanque reflectante frente al Guggenheim (agua nítida sobre base!)
  b.box(-5.2, -4.5, 0.0, 5.2, 2.0, 0.06, [212, 210, 204], { mat: MAT_STONE, group: 10 });
  b.box(-2.4, -0.35, 0.04, 3.6, -0.15, 0.22, [206, 204, 198], { mat: MAT_STONE, group: 11 });
  b.box(-2.4, 1.45, 0.04, 3.6, 1.65, 0.22, [206, 204, 198], { mat: MAT_STONE, group: 11 });
  b.box(-2.4, -0.15, 0.04, -2.2, 1.45, 0.22, [206, 204, 198], { mat: MAT_STONE, group: 11 });
  b.box(3.4, -0.15, 0.04, 3.6, 1.45, 0.22, [206, 204, 198], { mat: MAT_STONE, group: 11 });
  b.box(-2.2, -0.15, 0.04, 3.4, 1.45, 0.17, [44, 152, 192], { mat: MAT_WATER, group: 11 });

  // MUSEO GUGGENHEIM BILBAO (volúmenes escultóricos escalonados en titanio plateado-dorado + atrio acristalado!)
  const gGug = b.nextGroup();
  const tiSilver = [212, 216, 224];
  const tiGold = [228, 214, 186];
  const tiCool = [184, 196, 212];
  const stoneWarm = [226, 214, 192];

  // Basamento de piedra caliza + gran atrio acristalado central
  b.box(-4.2, -4.1, 0.06, 3.6, -0.8, 1.45, stoneWarm, { mat: MAT_STONE, group: gGug });
  b.box(-1.6, -3.5, 1.45, 1.4, -0.6, 4.15, [124, 174, 212], { mat: MAT_CURTAIN_GLASS, param: 0.72, group: gGug });

  // Escamas/pétalos metálicos curvos e inclinados de titanio envolviendo el museo!
  b.box(-4.4, -3.6, 1.25, -1.5, -0.5, 3.25, tiSilver, { mat: MAT_METAL, skewX: 0.45, skewY: -0.25, taper: 0.15, group: gGug });
  b.box(-3.6, -2.9, 2.25, -1.0, -0.4, 4.65, tiGold,   { mat: MAT_METAL, skewX: 0.55, taper: 0.22, group: gGug });
  b.box(-1.1, -3.8, 2.85,  1.2, -1.4, 5.45, tiSilver, { mat: MAT_METAL, skewX: -0.35, skewY: 0.35, taper: 0.25, group: gGug });
  b.box( 0.8, -3.4, 1.35,  3.8, -0.7, 3.45, tiCool,   { mat: MAT_METAL, skewX: -0.48, taper: 0.18, group: gGug });
  b.box( 1.2, -2.5, 2.45,  3.2, -0.5, 4.35, tiGold,   { mat: MAT_METAL, skewX: -0.32, skewY: -0.22, taper: 0.24, group: gGug });
  // Galería barco alargada lateral de titanio
  b.box(-4.8, -1.8, 0.85, -1.6, -0.3, 2.35, tiCool, { mat: MAT_METAL, rotZ: -0.14, group: gGug });
  // Corona escultórica del atrio
  b.dome(-0.1, -2.2, 5.35, 1.15, 0.95, 10, 4, tiGold, { mat: MAT_METAL, ribColor: tiSilver, group: gGug });

  // PUPPY (el perro floral gigante en colores vivos frente al Guggenheim!)
  const gPup = b.nextGroup();
  const px = -3.65, py = 0.85;
  b.box(px - 0.56, py - 0.56, 0.06, px + 0.56, py + 0.56, 0.42, [196, 194, 188], { mat: MAT_STONE, group: gPup });
  // Cuerpo y cabeza hechos de flores multicolores (verde, rosa, amarillo, rojo, azul)
  b.box(px - 0.36, py - 0.44, 0.42, px + 0.36, py + 0.44, 1.12, [74, 162, 86], { mat: MAT_FOLIAGE, topColor: [242, 198, 56], group: gPup });
  b.box(px - 0.28, py + 0.05, 1.12, px + 0.28, py + 0.56, 1.68, [232, 86, 134], { mat: MAT_FOLIAGE, topColor: [244, 212, 74], group: gPup });
  // Orejitas florales azules y morro
  b.box(px - 0.34, py + 0.16, 1.56, px - 0.14, py + 0.34, 1.88, [68, 152, 224], { mat: MAT_FOLIAGE, group: gPup });
  b.box(px + 0.14, py + 0.16, 1.56, px + 0.34, py + 0.34, 1.88, [224, 72, 68], { mat: MAT_FOLIAGE, group: gPup });

  // ARAÑA GIGANTE (Maman) en bronce oscuro en la esquina este de la plaza!
  const gSp = b.nextGroup();
  const sx = 4.25, sy = 0.65;
  const bronze = [56, 52, 48];
  b.box(sx - 0.26, sy - 0.26, 1.38, sx + 0.26, sy + 0.26, 1.72, bronze, { mat: MAT_METAL, group: gSp });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const lx = sx + Math.cos(a) * 0.68, ly = sy + Math.sin(a) * 0.68;
    b.box(lx - 0.05, ly - 0.05, 0.06, lx + 0.05, ly + 0.05, 1.48, bronze, {
      mat: MAT_METAL, skewX: -Math.cos(a) * 0.48, skewY: -Math.sin(a) * 0.48, group: gSp,
    });
  }

  b.addLight(-0.1, 0.6, 2.8, 6.8, [255, 222, 158], 1.15);
  b.addLight(-3.6, 1.1, 1.6, 4.2, [255, 206, 152], 0.85);
  b.tree(-4.8, 5.0, 0.0, 0.88, 'park', 1);
  b.tree(4.8, 5.0, 0.0, 0.88, 'park', 2);
  b.streetLamp(-2.0, 1.9, 0.06, 1.45, true);
  b.streetLamp(2.8, 1.9, 0.06, 1.45, true);
}

function animGuggenheim(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  const night = env?.nightFactor || 0;
  // Fuentes de fuego/niebla iluminadas en el estanque del Guggenheim (¡se encienden espectacular de noche o con Acción!)
  const fireActive = night > 0.30 || boost > 0.1;
  for (let i = 0; i < 4; i++) {
    const fx = ox - 1.4 + i * 1.35;
    const h = 0.28 + Math.abs(Math.sin(t * 5.2 + i * 1.4)) * (fireActive ? 0.55 : 0.22);
    const col = fireActive ? [255, 168, 64] : [206, 238, 255];
    dyn.box(fx - 0.09, oy + 0.56, oz + 0.18, fx + 0.09, oy + 0.74, oz + 0.18 + h, col, {
      mat: MAT_EMISSIVE, param: fireActive ? 0.88 : 0.42, group: 210,
    });
  }
  // Visitantes sacando fotos a Puppy y al Guggenheim
  for (let i = 0; i < 8; i++) {
    const u = ((t * (0.18 + (i % 3) * 0.05) + i * 0.29) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -4.2 + (dir > 0 ? u : 1 - u) * 8.4;
    const py = 1.72 + (i % 2) * 0.28;
    dyn.pedestrian(ox + px, oy + py, oz + 0.06, dir > 0 ? 0 : Math.PI, t * 6.8 + i * 1.8, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, -1) — MONTE ARTXANDA & FUNICULAR ROJO ANIMADO
 * ============================================================================ */
function buildArtxanda(b) {
  b.baseSlab(6.0, 1.15, [76, 134, 68], [116, 122, 98], [76, 78, 72]);

  // Ladera verde vasca en terrazas escalonadas subiendo hacia el noroeste
  const gHill = b.nextGroup();
  const grass1 = [72, 136, 66];
  const grass2 = [86, 148, 74];
  b.box(-5.5, -5.5, 0.0, 5.5, 0.6, 1.25, grass1, { mat: MAT_FOLIAGE, group: gHill });
  b.box(-5.5, -5.5, 1.25, 3.8, -1.4, 2.55, grass2, { mat: MAT_FOLIAGE, group: gHill });
  b.box(-5.5, -5.5, 2.55, 1.8, -3.2, 3.75, grass1, { mat: MAT_FOLIAGE, group: gHill });
  // Mirador de piedra en la cima + icónica escultura roja (La Huella)
  b.box(-4.6, -4.8, 3.75, 1.2, -3.3, 3.92, [212, 208, 198], { mat: MAT_STONE, group: gHill });
  b.cylinder(-2.8, -4.1, 3.92, 5.15, 0.42, 0.22, 8, [206, 48, 48], { mat: MAT_METAL, group: gHill });

  // Estación superior e inferior del Funicular de Artxanda + vía inclinada!
  const gFun = b.nextGroup();
  b.box(0.1, -4.4, 3.75, 1.7, -3.0, 4.95, [224, 214, 196], { mat: MAT_STONE, group: gFun });
  b.gableRoof(0.1, -4.4, 1.7, -3.0, 4.95, 5.45, [176, 62, 52], { axis: 'x', mat: MAT_SLATE, group: gFun });
  b.box(0.1, 2.8, 0.0, 1.7, 4.4, 1.35, [224, 214, 196], { mat: MAT_STONE, group: gFun });
  b.gableRoof(0.1, 2.8, 1.7, 4.4, 1.35, 1.85, [176, 62, 52], { axis: 'x', mat: MAT_SLATE, group: gFun });

  // Vía escalonada inclinada del funicular de y=-3.0 (z=3.8) a y=+2.8 (z=0.1)
  for (let s = 0; s < 10; s++) {
    const u = s / 10;
    const y0 = -3.0 + u * 5.8;
    const zTop = 3.75 - u * 3.55;
    b.box(0.45, y0, 0.0, 1.35, y0 + 0.64, zTop, [108, 104, 98], { mat: MAT_STONE, group: gFun });
    b.box(0.62, y0, zTop, 0.72, y0 + 0.64, zTop + 0.08, [168, 174, 184], { mat: MAT_METAL, group: gFun });
    b.box(1.08, y0, zTop, 1.18, y0 + 0.64, zTop + 0.08, [168, 174, 184], { mat: MAT_METAL, group: gFun });
  }

  // Bosque frondoso vasco en toda la ladera
  b.tree(-4.2, -1.8, 2.55, 0.92, 'park', 11);
  b.tree(-1.4, -2.0, 2.55, 0.86, 'park', 12);
  b.tree(3.8, -0.4, 1.25, 0.96, 'autumn', 13);
  b.tree(-3.8, 2.4, 0.0, 0.98, 'park', 14);
  b.tree(-1.8, 4.0, 0.0, 0.92, 'park', 15);
  b.tree(4.2, 3.6, 0.0, 0.95, 'park', 16);
  b.streetLamp(-0.8, 3.6, 0.0, 1.4, true);
  b.streetLamp(-1.2, -3.5, 3.92, 1.25, true);
}

function animArtxanda(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  const night = env?.nightFactor || 0;
  // FUNICULAR ROJO DE ARTXANDA subiendo y bajando suavemente por la ladera!
  const u = 0.5 + 0.5 * Math.sin(t * 0.55);
  const fy = -2.6 + u * 5.0;
  const fz = 3.65 - u * 3.25;
  dyn.box(ox + 0.56, oy + fy - 0.55, oz + fz, ox + 1.24, oy + fy + 0.55, oz + fz + 0.58, [212, 46, 48], { mat: MAT_ACTOR, group: 215 });
  dyn.box(ox + 0.54, oy + fy - 0.44, oz + fz + 0.24, ox + 1.26, oy + fy + 0.44, oz + fz + 0.46, [255, 232, 168], {
    mat: MAT_EMISSIVE, param: 0.45 + night * 0.55, group: 215,
  });
  // Visitantes en el mirador de Artxanda
  for (let i = 0; i < 3; i++) {
    const px = -4.0 + ((t * 0.14 + i * 0.33) % 1) * 4.4;
    dyn.pedestrian(ox + px, oy - 3.65, oz + 3.92, 0, t * 6.0 + i, COATS[(i + 2) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 2 (0, -1) — TORRE IBERDROLA & ABANDOIBARRA
 * ============================================================================ */
function buildIberdrola(b) {
  b.baseSlab(6.0, 1.15, [196, 200, 204], [138, 142, 148], [84, 86, 90]);

  // Avenida norte–sur bajando hacia la calle transversal del Guggenheim (+Y)
  b.roadSegment(-1.1, -6.0, 1.1, 6.0, 'y', { crosswalkStart: true, crosswalkEnd: true });

  // TORRE IBERDROLA (rascacielos de cristal azul-acero más alto de Bilbao, silueta facetada y estrechándose!)
  const gIb = b.nextGroup();
  const glass = [94, 142, 184];
  const steel = [56, 68, 84];
  const tx = -3.4, ty = -0.5;
  for (let s = 0; s < 8; s++) {
    const z0 = s * 1.02;
    const z1 = z0 + 1.02;
    const r = 1.65 - s * 0.08;
    b.cylinder(tx, ty, z0, z1, r, r - 0.06, 6, glass, { mat: MAT_CURTAIN_GLASS, param: 0.06 + s * 0.05, group: gIb });
    b.cylinder(tx, ty, z1 - 0.08, z1 + 0.03, r + 0.04, r + 0.04, 6, steel, { mat: MAT_METAL, group: gIb });
  }
  // Corona acristalada inclinada superior + baliza
  b.cylinder(tx, ty, 8.15, 8.85, 1.02, 0.72, 6, [156, 206, 238], { mat: MAT_CURTAIN_GLASS, param: 0.72, group: gIb });

  // Edificio moderno de viviendas/biblioteca en el lado este del bulevar (con ventanas en ambas caras!)
  const gMod = b.nextGroup();
  b.box(2.0, -3.8, 0.0, 5.0, 2.8, 3.25, [224, 218, 206], { mat: MAT_STONE, group: gMod });
  b.windowsOnWall('x', 2.0, -3.4, 2.4, 0.85, 3.0, 5, 3, { side: -1, winW: 0.34, winH: 0.46, seed: 41, group: gMod });
  b.windowsOnWall('x', 5.0, -3.4, 2.4, 0.85, 3.0, 5, 3, { side: 1, winW: 0.34, winH: 0.46, seed: 45, group: gMod });
  b.windowsOnWall('y', 2.8, 2.3, 4.7, 0.85, 3.0, 3, 3, { side: 1, winW: 0.34, winH: 0.46, seed: 49, group: gMod });

  b.tree(-3.6, 4.0, 0.0, 0.94, 'park', 21);
  b.tree(3.5, 4.3, 0.0, 0.92, 'autumn', 22);
  b.tree(-3.6, -4.4, 0.0, 0.90, 'park', 23);
  b.streetLamp(-1.45, -2.2, 0.0, 1.45, true);
  b.streetLamp(1.45, 2.2, 0.0, 1.45, true);
}

function animIberdrola(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  const pulse = Math.sin(t * 4.2) > 0.0 ? 1.0 : 0.25;
  dyn.box(ox - 3.52, oy - 0.62, oz + 8.85, ox - 3.28, oy - 0.38, oz + 9.15, [255, 62, 58], { mat: MAT_EMISSIVE, param: pulse, group: 220 });
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.19 + i * 0.25) % 1);
    const py = -4.5 + (i % 2 === 0 ? u : 1 - u) * 9.0;
    dyn.pedestrian(ox + (i < 2 ? -1.48 : 1.48), oy + py, oz + 0.02, i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.0 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 3 (+1, -1) — CASCO VIEJO (SIETE CALLES) & BASÍLICA DE BEGOÑA
 * ============================================================================ */
function buildCascoViejo(b) {
  b.baseSlab(6.0, 1.15, [198, 192, 184], [142, 136, 128], [86, 82, 78]);

  // Basílica de Begoña / Catedral de Santiago en piedra dorada vasca con chapitel gótico
  const gBeg = b.nextGroup();
  const stone = [214, 198, 172];
  b.box(-4.6, -4.6, 0.0, -0.6, -1.4, 2.95, stone, { mat: MAT_STONE, group: gBeg });
  b.gableRoof(-4.6, -4.6, -0.6, -1.4, 2.95, 3.72, [158, 72, 54], { axis: 'x', mat: MAT_SLATE, group: gBeg });
  b.box(-3.2, -3.6, 2.95, -1.9, -2.3, 4.95, stone, { mat: MAT_STONE, group: gBeg });
  b.pyramid(-2.55, -2.95, 4.95, 6.45, 0.72, 0.72, [64, 72, 84], { mat: MAT_SLATE, group: gBeg });
  b.windowsOnWall('y', -1.38, -4.2, -1.0, 1.0, 2.6, 4, 2, { side: 1, winW: 0.26, winH: 0.44, seed: 71, group: gBeg });

  // Siete Calles: fachadas vascas coloridas con los icónicos MIRADORES BLANCOS acristalados!
  const houses = [
    { x0: 0.4, y0: -4.6, x1: 2.6, y1: -1.6, h: 3.1, col: [194, 82, 62] },
    { x0: 2.7, y0: -4.6, x1: 5.0, y1: -1.6, h: 3.4, col: [218, 168, 76] },
    { x0: -4.8, y0: 1.2, x1: -2.0, y1: 4.4, h: 2.7, col: [72, 124, 162] },
    { x0: 1.6, y0: 1.2, x1: 4.8, y1: 4.4, h: 2.9, col: [176, 94, 76] },
  ];
  for (let i = 0; i < houses.length; i++) {
    const h = houses[i];
    const gH = b.nextGroup();
    b.box(h.x0, h.y0, 0.0, h.x1, h.y1, h.h, h.col, { mat: MAT_PLASTER, group: gH });
    b.gableRoof(h.x0, h.y0, h.x1, h.y1, h.h, h.h + 0.62, [152, 68, 52], { axis: 'x', mat: MAT_SLATE, group: gH });
    b.windowsOnWall('y', h.y1, h.x0 + 0.3, h.x1 - 0.3, 0.85, h.h - 0.3, 3, 2, {
      side: 1, winW: 0.36, winH: 0.52, frameColor: [248, 248, 246], seed: 80 + i * 11, group: gH,
    });
    b.windowsOnWall('x', h.x1, h.y0 + 0.3, h.y1 - 0.3, 0.85, h.h - 0.3, 2, 2, {
      side: 1, winW: 0.34, winH: 0.48, frameColor: [248, 248, 246], seed: 95 + i * 11, group: gH,
    });
  }

  // Plaza Nueva / ambiente de pintxos con farolas cálidas
  b.streetLamp(-0.2, 0.2, 0.0, 1.4, true);
  b.streetLamp(3.2, 0.2, 0.0, 1.4, true);
  b.tree(-0.2, 3.6, 0.0, 0.86, 'park', 31);
}

function animCascoViejo(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.19 + i * 0.17) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -4.2 + (dir > 0 ? u : 1 - u) * 8.4;
    dyn.pedestrian(ox + px, oy - 0.2 + (i % 3) * 0.42, oz + 0.02, dir > 0 ? 0 : Math.PI, t * 6.8 + i, COATS[(i + 1) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 4 (-1, 0) — ESTADIO DE SAN MAMÉS (PANELES BLANCOS QUE BRILLAN EN ROJO DE NOCHE!)
 * ============================================================================ */
function buildSanMames(b) {
  b.baseSlab(6.0, 1.15, [204, 206, 210], [142, 144, 150], [86, 88, 92]);

  // Gran avenida al sur conectando con Abandoibarra / Guggenheim (+X)
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });

  // ESTADIO DE SAN MAMÉS (arquitectura icónica de escamas blancas envolviendo el terreno verde)
  const gSM = b.nextGroup();
  const sx = 0.0, sy = -1.75;
  // Césped verde rayado interior visible desde el ángulo isométrico
  b.box(sx - 2.35, sy - 1.55, 0.06, sx + 2.35, sy + 1.55, 0.14, [66, 152, 72], { mat: MAT_FOLIAGE, group: gSM });
  b.box(sx - 2.15, sy - 1.35, 0.14, sx + 2.15, sy + 1.35, 0.16, [242, 244, 246], { mat: MAT_PLASTER, group: gSM });
  b.box(sx - 2.02, sy - 1.24, 0.16, sx + 2.02, sy + 1.24, 0.18, [76, 166, 82], { mat: MAT_FOLIAGE, group: gSM });

  // Anillo arquitectónico ovalado de paneles/escamas blancas con visera de cubierta!
  const segs = 20;
  for (let k = 0; k < segs; k++) {
    const a = (k / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const wx = sx + ca * 3.85;
    const wy = sy + sa * 2.95;
    // Grada roja interior + piel exterior blanca de paneles inclinados
    b.box(wx - 0.56, wy - 0.52, 0.06, wx + 0.56, wy + 0.52, 2.35, [238, 240, 244], {
      mat: MAT_STONE, rotZ: a, topColor: [246, 248, 252], group: gSM,
    });
    // Visera blanca proyectada hacia el interior del estadio
    const rx = sx + ca * 3.15, ry = sy + sa * 2.35;
    b.box(rx - 0.54, ry - 0.48, 2.24, rx + 0.54, ry + 0.48, 2.46, [246, 248, 252], {
      mat: MAT_PLASTER, rotZ: a, group: gSM,
    });
  }
  b.addLight(sx, sy, 2.6, 5.8, [255, 76, 82], 1.1);
  b.tree(-4.8, 1.1, 0.0, 0.88, 'park', 41);
  b.tree(4.8, 1.1, 0.0, 0.88, 'park', 42);
  b.streetLamp(-3.6, 1.9, 0.0, 1.4, true);
  b.streetLamp(3.6, 1.9, 0.0, 1.4, true);
}

function animSanMames(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  const night = env?.nightFactor || 0;
  // ¡De noche (o en Hora Dorada / Acción), el anillo exterior de San Mamés brilla en rojo vibrante!
  if (night > 0.25 || boost > 0.1) {
    const pulse = 0.78 + 0.22 * Math.sin(t * 2.8);
    const segs = 20;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const wx = ox + Math.cos(a) * 4.44;
      const wy = oy - 1.75 + Math.sin(a) * 3.48;
      const wave = 0.62 + 0.38 * Math.sin(t * 3.2 + k * 0.6);
      dyn.box(wx - 0.32, wy - 0.12, oz + 0.55, wx + 0.32, wy + 0.12, oz + 2.02, [242, 40, 52], {
        mat: MAT_EMISSIVE, param: Math.max(night, boost) * wave * pulse * 0.95, rotZ: a + Math.PI * 0.5, group: 230,
      });
    }
  }
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.19 + i * 0.25) % 1);
    const px = -4.6 + (i % 2 === 0 ? u : 1 - u) * 9.2;
    dyn.pedestrian(ox + px, oy + 4.85, oz + 0.02, i % 2 === 0 ? 0 : Math.PI, t * 6.8 + i, COATS[(i + 3) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 6 (+1, 0) — TEATRO ARRIAGA & PASEO DEL ARENAL
 * ============================================================================ */
function buildArriaga(b) {
  b.baseSlab(6.0, 1.15, [206, 202, 194], [144, 140, 132], [86, 84, 80]);

  // Avenida al sur continuando desde Guggenheim (-X)
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });

  // TEATRO ARRIAGA (fachada neobarroca crema + DOS CÚPULAS VERDE COBRE icónicas + frontón reloj!)
  const gAr = b.nextGroup();
  const cream = [236, 226, 206];
  const slate = [56, 66, 80];
  const copper = [76, 152, 132];

  b.box(-4.2, -4.4, 0.0, 1.6, 0.1, 3.05, cream, { mat: MAT_STONE, group: gAr });
  b.gableRoof(-4.2, -4.4, 1.6, 0.1, 3.05, 3.78, slate, { axis: 'x', mat: MAT_SLATE, group: gAr });
  // Cuerpo frontal curvo/saliente con 3 arcos de entrada, ventanales iluminados y reloj en el frontón!
  b.box(-2.8, -0.1, 0.0, 0.2, 0.55, 3.25, [244, 236, 218], { mat: MAT_STONE, group: gAr });
  for (const ax of [-2.2, -1.3, -0.4]) {
    b.box(ax - 0.28, 0.50, 0.06, ax + 0.28, 0.60, 1.05, [58, 44, 38], { mat: MAT_STONE, group: gAr });
  }
  b.windowsOnWall('y', 0.56, -2.55, -0.05, 1.32, 2.92, 3, 2, { side: 1, winW: 0.34, winH: 0.48, seed: 103, group: gAr });
  b.pyramid(-1.3, 0.25, 3.25, 3.92, 1.48, 0.35, cream, { mat: MAT_STONE, group: gAr });
  b.box(-1.52, 0.46, 3.30, -1.08, 0.60, 3.68, [252, 232, 168], { mat: MAT_EMISSIVE, param: 0.58, group: gAr });
  // Dos torres laterales coronadas por cúpulas de cobre verde oxidado!
  for (const tx of [-3.6, 1.0]) {
    b.box(tx - 0.65, -0.7, 2.95, tx + 0.65, 0.25, 3.65, cream, { mat: MAT_STONE, group: gAr });
    b.dome(tx, -0.22, 3.65, 0.68, 0.88, 10, 4, copper, { mat: MAT_METAL, ribColor: [118, 188, 166], group: gAr });
  }
  b.windowsOnWall('y', 0.12, -3.9, 1.3, 1.15, 2.75, 5, 2, { side: 1, winW: 0.30, winH: 0.46, seed: 101, group: gAr });
  b.windowsOnWall('x', 1.60, -4.0, -0.2, 1.15, 2.75, 4, 2, { side: 1, winW: 0.30, winH: 0.46, seed: 107, group: gAr });
  b.addLight(-1.3, 1.1, 2.2, 5.6, [255, 216, 142], 1.05);

  // Quiosco de música del Arenal en el parque arbolado este
  const gQ = b.nextGroup();
  b.cylinder(3.7, -1.6, 0.0, 0.45, 1.05, 1.05, 8, [224, 218, 206], { mat: MAT_STONE, group: gQ });
  b.dome(3.7, -1.6, 1.35, 1.02, 0.62, 8, 3, copper, { mat: MAT_METAL, group: gQ });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI * 0.5 + 0.78;
    b.box(3.7 + Math.cos(a) * 0.72 - 0.05, -1.6 + Math.sin(a) * 0.72 - 0.05, 0.45, 3.7 + Math.cos(a) * 0.72 + 0.05, -1.6 + Math.sin(a) * 0.72 + 0.05, 1.4, [52, 62, 72], { mat: MAT_METAL, group: gQ });
  }
  b.tree(3.8, -4.2, 0.0, 0.94, 'park', 61);
  b.tree(4.4, 0.6, 0.0, 0.90, 'autumn', 62);
  b.streetLamp(-3.4, 1.7, 0.0, 1.45, true);
  b.streetLamp(2.4, 1.7, 0.0, 1.45, true);
}

function animArriaga(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 5; i++) {
    const u = ((t * 0.19 + i * 0.21) % 1);
    const px = -4.6 + (i % 2 === 0 ? u : 1 - u) * 9.2;
    dyn.pedestrian(ox + px, oy + 1.25 + (i % 2) * 0.35, oz + 0.02, i % 2 === 0 ? 0 : Math.PI, t * 6.8 + i, COATS[(i + 4) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 7 (-1, +1) — PALACIO EUSKALDUNA & GRÚA CAROLA (RÍA DE BILBAO CONTINUA!)
 * ============================================================================ */
function buildEuskalduna(b) {
  b.baseSlab(6.0, 1.15, [196, 198, 202], [140, 142, 146], [82, 84, 88]);

  // Muelle norte + RÍA DE BILBAO continua (y ∈ [-0.8, +4.4], z=0.14) + Orilla sur
  b.box(-6.0, -6.0, 0.0, 6.0, -0.8, 0.24, [202, 204, 208], { mat: MAT_STONE, group: 70 });
  b.box(-6.0, -0.8, 0.02, 6.0, 4.4, 0.14, [38, 134, 174], { mat: MAT_WATER, group: 71 });
  b.box(-6.0, 4.4, 0.0, 6.0, 6.0, 0.24, [112, 148, 86], { mat: MAT_FOLIAGE, group: 72 });

  // PALACIO EUSKALDUNA (volumen barco en acero Corten óxido naranja + cubierta acristalada!)
  const gEus = b.nextGroup();
  const corten = [168, 78, 48];
  b.box(-4.9, -4.9, 0.24, 0.4, -1.5, 2.75, corten, { mat: MAT_METAL, group: gEus });
  b.box(-4.4, -4.6, 2.75, 0.1, -1.8, 3.45, [118, 166, 204], { mat: MAT_CURTAIN_GLASS, param: 0.76, group: gEus });
  b.windowsOnWall('y', -1.48, -4.5, 0.1, 0.85, 2.45, 5, 2, { side: 1, winW: 0.34, winH: 0.44, seed: 111, group: gEus });
  b.windowsOnWall('x', 0.40, -4.5, -1.8, 0.85, 2.45, 3, 2, { side: 1, winW: 0.34, winH: 0.44, seed: 117, group: gEus });

  // LA MÍTICA GRÚA CAROLA (grúa portuaria roja brillante en el muelle frente a la Ría!)
  const gCar = b.nextGroup();
  const carolaRed = [212, 46, 48];
  const cx = 3.1, cy = -1.9;
  for (const [dx, dy] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    b.box(cx + dx - 0.09, cy + dy - 0.09, 0.24, cx + dx + 0.09, cy + dy + 0.09, 2.45, carolaRed, {
      mat: MAT_METAL, skewX: -dx * 0.45, skewY: -dy * 0.45, group: gCar,
    });
  }
  b.box(cx - 0.45, cy - 0.45, 2.45, cx + 0.45, cy + 0.45, 3.25, carolaRed, { mat: MAT_METAL, group: gCar });
  b.box(cx - 0.35, cy + 0.40, 2.65, cx + 0.35, cy + 0.48, 3.08, [255, 228, 152], { mat: MAT_EMISSIVE, param: 0.65, group: gCar });
  // Pluma inclinada sobresaliendo sobre la Ría!
  b.box(cx - 0.14, cy + 0.1, 3.15, cx + 0.14, cy + 0.38, 5.45, carolaRed, {
    mat: MAT_METAL, skewY: 1.95, group: gCar,
  });

  b.streetLamp(-2.2, -1.1, 0.24, 1.4, true);
  b.streetLamp(4.6, -1.1, 0.24, 1.4, true);
  b.tree(-4.2, 5.1, 0.24, 0.90, 'park', 71);
  b.tree(3.8, 5.1, 0.24, 0.90, 'park', 72);
}

function animEuskalduna(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.18 + i * 0.25) % 1);
    const px = -4.6 + (i % 2 === 0 ? u : 1 - u) * 9.2;
    dyn.pedestrian(ox + px, oy - 1.15, oz + 0.24, i % 2 === 0 ? 0 : Math.PI, t * 6.5 + i, COATS[(i + 5) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 8 (0, +1) — PUENTE ZUBIZURI & RÍA DE BILBAO (ARCO BLANCO INCLINADO!)
 * ============================================================================ */
function buildZubizuri(b) {
  b.baseSlab(6.0, 1.15, [196, 200, 204], [140, 144, 150], [82, 86, 90]);

  // Paseo ribera norte + RÍA DE BILBAO continua (y ∈ [-0.8, +4.4], z=0.14) + Orilla sur
  b.box(-6.0, -6.0, 0.0, 6.0, -0.8, 0.24, [206, 206, 202], { mat: MAT_STONE, group: 80 });
  b.box(-6.0, -0.8, 0.02, 6.0, 4.4, 0.14, [38, 134, 174], { mat: MAT_WATER, group: 81 });
  b.box(-6.0, 4.4, 0.0, 6.0, 6.0, 0.24, [206, 206, 202], { mat: MAT_STONE, group: 82 });

  // PUENTE ZUBIZURI (arco blanco parabólico inclinado + pasarela acristalada iluminada + tirantes!)
  const gZub = b.nextGroup();
  const white = [246, 248, 252];
  const glassDeck = [156, 212, 238];
  // Pasarela peatonal blanca y cristal cruzando la Ría de norte a sur
  b.box(-0.78, -1.6, 1.24, 0.78, 4.9, 1.44, white, { mat: MAT_STONE, group: gZub });
  b.box(-0.60, -1.4, 1.44, 0.60, 4.7, 1.50, glassDeck, { mat: MAT_CURTAIN_GLASS, param: 0.72, group: gZub });
  // Arco parabólico blanco inclinado sobre la Ría (11 segmentos suaves!)
  const segs = 11;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const um = (u0 + u1) * 0.5;
    const y0 = -1.2 + u0 * 5.8, y1 = -1.2 + u1 * 5.8;
    const archH = Math.sin(um * Math.PI) * 3.15;
    const xTilt = Math.sin(um * Math.PI) * 0.72; // inclinación lateral característica del Zubizuri!
    b.box(xTilt - 0.14, y0, 1.38 + archH - 0.18, xTilt + 0.14, y1, 1.38 + archH + 0.18, white, { mat: MAT_METAL, group: gZub });
    // Tirantes verticales/inclinados desde la pasarela al arco
    if (i > 0 && i < segs - 1 && i % 2 === 0) {
      b.box(-0.04, (y0 + y1) * 0.5 - 0.04, 1.45, 0.04, (y0 + y1) * 0.5 + 0.04, 1.38 + archH, [218, 224, 232], {
        mat: MAT_METAL, skewX: xTilt, group: gZub,
      });
    }
  }
  b.addLight(0, 1.8, 2.2, 5.8, [186, 228, 255], 0.95);

  b.tree(-4.2, -3.6, 0.24, 0.92, 'park', 81);
  b.tree(4.2, -3.6, 0.24, 0.92, 'park', 82);
  b.streetLamp(-3.4, -1.2, 0.24, 1.4, true);
  b.streetLamp(3.4, -1.2, 0.24, 1.4, true);
}

function animZubizuri(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Peatones cruzando el Puente Zubizuri con paraguas si llueve!
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.20 + i * 0.25) % 1);
    const py = -1.2 + (i % 2 === 0 ? u : 1 - u) * 5.8;
    dyn.pedestrian(ox + (i < 2 ? -0.32 : 0.32), oy + py, oz + 1.50, i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.0 + i, COATS[(i + 2) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 9 (+1, +1) — PUENTE DE VIZCAYA (PUENTE COLGANTE + BARQUILLA ANIMADA!)
 * ============================================================================ */
function buildPuenteColgante(b) {
  b.baseSlab(6.0, 1.15, [198, 200, 204], [140, 144, 150], [82, 86, 90]);

  // Ribera norte + RÍA DE BILBAO continua (y ∈ [-0.8, +4.4], z=0.14) + Ribera sur
  b.box(-6.0, -6.0, 0.0, 6.0, -0.8, 0.24, [206, 204, 198], { mat: MAT_STONE, group: 90 });
  b.box(-6.0, -0.8, 0.02, 6.0, 4.4, 0.14, [38, 134, 174], { mat: MAT_WATER, group: 91 });
  b.box(-6.0, 4.4, 0.0, 6.0, 6.0, 0.24, [206, 204, 198], { mat: MAT_STONE, group: 92 });

  // PUENTE COLGANTE DE VIZCAYA (Patrimonio UNESCO: 2 pares de torres metálicas rojo-hierro + pasarela alta!)
  const gPC = b.nextGroup();
  const ironRed = [152, 54, 48];
  const steel = [74, 80, 90];

  // Dos parejas de torres en celosía en las dos orillas (y = -1.45 y y = +5.05)
  for (const ty of [-1.45, 5.05]) {
    for (const tx of [-1.35, 1.35]) {
      b.box(tx - 0.34, ty - 0.34, 0.24, tx + 0.34, ty + 0.34, 5.95, ironRed, { mat: MAT_METAL, taper: 0.32, group: gPC });
    }
    // Travesaños horizontales uniendo cada pareja de torres
    b.box(-1.35, ty - 0.20, 2.8, 1.35, ty + 0.20, 3.12, ironRed, { mat: MAT_METAL, group: gPC });
    b.box(-1.25, ty - 0.24, 5.45, 1.25, ty + 0.24, 5.88, ironRed, { mat: MAT_METAL, group: gPC });
  }

  // GRAN TABLERO AÉREO METÁLICO uniendo las torres a gran altura (z = 4.95..5.48)
  b.box(-1.18, -2.1, 4.95, -0.92, 5.65, 5.48, ironRed, { mat: MAT_METAL, group: gPC });
  b.box(0.92, -2.1, 4.95, 1.18, 5.65, 5.48, ironRed, { mat: MAT_METAL, group: gPC });
  b.box(-1.18, -2.1, 4.95, 1.18, 5.65, 5.14, steel, { mat: MAT_METAL, group: gPC });

  // Balizas luminosas en las puntas de las 4 torres
  for (const ty of [-1.45, 5.05]) {
    for (const tx of [-1.35, 1.35]) {
      b.box(tx - 0.14, ty - 0.14, 5.95, tx + 0.14, ty + 0.14, 6.22, [255, 212, 112], { mat: MAT_EMISSIVE, param: 0.85, group: gPC });
    }
  }
  b.addLight(0, 1.8, 4.2, 6.4, [255, 206, 134], 1.05);

  b.tree(-4.4, -3.6, 0.24, 0.90, 'park', 91);
  b.tree(4.4, -3.6, 0.24, 0.90, 'park', 92);
  b.streetLamp(-3.4, -1.2, 0.24, 1.4, true);
  b.streetLamp(3.4, -1.2, 0.24, 1.4, true);
}

function animPuenteColgante(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // ¡LA BARQUILLA TRANSBORDADORA COLGANTE cruzando suavemente de orilla a orilla sobre la Ría!
  const u = 0.5 + 0.5 * Math.sin(t * 0.58);
  const gy = oy - 0.45 + u * 4.45;
  const gx = ox;
  // 4 tirantes colgando desde el carro superior (z=4.95) hasta la barquilla (z=0.55)
  for (const [dx, dy] of [[-0.65, -0.55], [0.65, -0.55], [-0.65, 0.55], [0.65, 0.55]]) {
    dyn.box(gx + dx - 0.03, gy + dy - 0.03, oz + 0.72, gx + dx + 0.03, gy + dy + 0.03, oz + 4.95, [62, 68, 78], { mat: MAT_METAL, group: 240 });
  }
  // Carro superior deslizándose por el tablero
  dyn.box(gx - 0.82, gy - 0.65, oz + 4.82, gx + 0.82, gy + 0.65, oz + 5.02, [196, 62, 54], { mat: MAT_METAL, group: 240 });
  // Plataforma de la barquilla + cochecito y luz cálida a bordo!
  dyn.box(gx - 0.82, gy - 0.68, oz + 0.48, gx + 0.82, gy + 0.68, oz + 0.72, [238, 232, 218], { mat: MAT_STONE, group: 240 });
  dyn.box(gx - 0.82, gy - 0.68, oz + 0.72, gx - 0.72, gy + 0.68, oz + 1.05, [152, 54, 48], { mat: MAT_METAL, group: 240 });
  dyn.box(gx + 0.72, gy - 0.68, oz + 0.72, gx + 0.82, gy + 0.68, oz + 1.05, [152, 54, 48], { mat: MAT_METAL, group: 240 });
  dyn.vehicle(gx, gy, oz + 0.72, Math.PI * 0.5, 'taxi', { weather, nightFactor, emitLight: false });
}

/* ============================================================================
 * RUTAS COHERENTES DE TRÁFICO, TRANVÍA VERDE Y BARCOS POR LA RÍA DE BILBAO
 * ============================================================================ */

function buildPolyline(pts) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1e-4) continue;
    segs.push({ x0, y0, x1, y1, len, start: total });
    total += len;
  }
  return { segs, total };
}

function samplePolyline(pl, uNorm) {
  const d = (((uNorm % 1) + 1) % 1) * pl.total;
  const evalAt = (dist) => {
    const clamped = Math.max(0, Math.min(pl.total - 1e-4, dist));
    for (const s of pl.segs) {
      if (clamped <= s.start + s.len) {
        const t = (clamped - s.start) / s.len;
        return [s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t];
      }
    }
    const last = pl.segs[pl.segs.length - 1];
    return [last.x1, last.y1];
  };
  const [x, y] = evalAt(d);
  const [xA, yA] = evalAt(Math.max(0, d - 0.18));
  const [xB, yB] = evalAt(Math.min(pl.total - 1e-4, d + 0.18));
  return { x, y, yaw: Math.atan2(yB - yA, xB - xA) };
}

const BIO_EASTBOUND = buildPolyline([[-17.5, 3.82], [17.5, 3.82]]);
const BIO_WESTBOUND = buildPolyline([[17.5, 2.78], [-17.5, 2.78]]);
const BIO_NORTH_LOOP = buildPolyline([
  [-0.52, -17.3], [-0.52, -6.05], [-0.95, -5.58], [-4.65, -5.58],
  [-4.95, -5.30], [-4.65, -5.02], [4.55, -5.02], [4.85, -5.30],
  [4.55, -5.58], [0.95, -5.58], [0.52, -6.05], [0.52, -17.3],
  [0.00, -17.5], [-0.52, -17.3],
]);

export const BILBAO_CITY = {
  id: 'bilbao',
  name: 'Bilbao',
  subtitle: '9 iconos desde el Guggenheim a la Ría · Puppy, San Mamés, Artxanda, Zubizuri y Puente Colgante',
  defaultStyle: 'hora-dorada',
  tileSize: TILE_SIZE,
  tiles: [
    { id: 'guggenheim',      title: 'Guggenheim & Puppy',         col:  0, row:  0, order: 0, build: buildGuggenheim,     anim: animGuggenheim },
    { id: 'san-mames',       title: 'Estadio de San Mamés',       col: -1, row:  0, order: 1, build: buildSanMames,       anim: animSanMames },
    { id: 'arriaga',         title: 'Teatro Arriaga & Arenal',    col:  1, row:  0, order: 2, build: buildArriaga,        anim: animArriaga },
    { id: 'iberdrola',       title: 'Torre Iberdrola',            col:  0, row: -1, order: 3, build: buildIberdrola,      anim: animIberdrola },
    { id: 'zubizuri',        title: 'Puente Zubizuri & Ría',      col:  0, row:  1, order: 4, build: buildZubizuri,       anim: animZubizuri },
    { id: 'artxanda',        title: 'Monte Artxanda & Funicular', col: -1, row: -1, order: 5, build: buildArtxanda,       anim: animArtxanda },
    { id: 'casco-viejo',     title: 'Casco Viejo & Begoña',       col:  1, row: -1, order: 6, build: buildCascoViejo,     anim: animCascoViejo },
    { id: 'euskalduna',      title: 'Euskalduna & Grúa Carola',   col: -1, row:  1, order: 7, build: buildEuskalduna,     anim: animEuskalduna },
    { id: 'puente-colgante', title: 'Puente Colgante (Vizcaya)',  col:  1, row:  1, order: 8, build: buildPuenteColgante, anim: animPuenteColgante },
  ],

  animateCrossTile(dyn, time, assembleProgress, env = {}) {
    if (assembleProgress < 0.88) return;
    const weather = env.weather || 'clear';
    const nightFactor = env.nightFactor || 0;

    // 1. Eje Abandoibarra: Tranvía verde de Bilbao (Euskotren), Bilbobus rojo y taxis!
    const eastCars = [
      { spd: 0.062, ph: 0.08, type: 'tram',    emit: true },
      { spd: 0.072, ph: 0.44, type: 'taxi',    emit: true },
      { spd: 0.068, ph: 0.78, type: 'bcn-bus', emit: true },
    ];
    for (const c of eastCars) {
      const p = samplePolyline(BIO_EASTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    const westCars = [
      { spd: 0.074, ph: 0.20, type: 'taxi', emit: true },
      { spd: 0.069, ph: 0.56, type: 'navy', emit: true },
      { spd: 0.076, ph: 0.88, type: 'taxi', emit: true },
    ];
    for (const c of westCars) {
      const p = samplePolyline(BIO_WESTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 2. Eje Norte Torre Iberdrola ↔ calle transversal norte del Guggenheim
    const northCars = [
      { spd: 0.058, ph: 0.14, type: 'taxi',    emit: true },
      { spd: 0.055, ph: 0.58, type: 'bcn-bus', emit: true },
    ];
    for (const c of northCars) {
      const p = samplePolyline(BIO_NORTH_LOOP, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 3. Barcos navegando por toda la RÍA DE BILBAO continua (Euskalduna → Zubizuri → Puente Colgante)!
    const uB1 = (time * 0.044 + 0.18) % 1;
    const uB2 = (time * 0.039 + 0.70) % 1;
    dyn.riverboat(-16.8 + uB1 * 33.6, 13.85, 0.14, 0, time, [242, 244, 248], [52, 138, 92], nightFactor);
    dyn.riverboat(16.8 - uB2 * 33.6, 15.15, 0.14, Math.PI, time, [238, 240, 244], [206, 52, 54], nightFactor);
  },
};
