/**
 * Voxel Studio v5.0 — Ciudad Modular #10: ZARAGOZA (3×3 · Alta Densidad de Detalle)
 *
 * Distribución monumental a orillas del Río Ebro continuo (z = 0.18 con reflejos 3D planares):
 *   (-1,-1) Mercado Central & Muralla  | (0,-1) Plaza de España & El Tubo  | (+1,-1) Parque Grande Labordeta
 *   (-1, 0) Palacio de la Aljafería    | (0, 0) Basílica del Pilar & Plaza | (+1, 0) La Seo & Fuente Hispanidad
 *   (-1,+1) Torre del Agua & Pabellón  | (0,+1) Puente de Piedra & Ebro    | (+1,+1) Puente Tercer Milenio & Ebro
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

const EBRO_WATER = [38, 128, 138];
const PILAR_BRICK = [208, 146, 108];
const PILAR_STONE = [234, 224, 204];
const MUDEJAR_BRICK = [184, 108, 74];
const SLATE_SPIRE = [58, 68, 84];
const ARAGON_TILE = [194, 102, 66];
const COATS = [
  [212, 58, 54], [52, 118, 186], [238, 182, 52], [68, 152, 86],
  [172, 78, 126], [236, 232, 222], [224, 122, 48], [86, 78, 142],
];

/* ============================================================================
 * TILE 0 (0, 0) — BASÍLICA DE NUESTRA SEÑORA DEL PILAR & PLAZA DEL PILAR
 * ============================================================================ */
function buildElPilar(b) {
  b.baseSlab(6.0, 1.15, [218, 210, 194], [154, 142, 126], [96, 86, 76]);

  // Gran pavimento empedrado de la Plaza del Pilar + Paseo de Echegaray junto al Ebro
  b.box(-5.95, -5.95, 0.0, 5.95, 5.95, 0.10, [220, 212, 196], { mat: MAT_STONE, group: 5 });
  // Franja decorativa de mármol claro en la Plaza del Pilar (sur)
  b.box(-5.2, -5.2, 0.10, 5.2, -2.6, 0.13, [234, 228, 214], { mat: MAT_STONE, group: 6 });

  const gP = b.nextGroup();
  // GRAN CUERPO BARROCO DE LA BASÍLICA DEL PILAR (enorme planta basilical frente al Ebro)
  b.box(-4.35, -1.95, 0.10, 4.35, 2.25, 3.25, PILAR_BRICK, { mat: MAT_BRICK, group: gP });
  // Zócalo y cornisa monumental de piedra caliza aragonesa
  b.box(-4.48, -2.08, 0.10, 4.48, 2.38, 0.65, PILAR_STONE, { mat: MAT_STONE, group: gP });
  b.box(-4.48, -2.08, 3.05, 4.48, 2.38, 3.38, PILAR_STONE, { mat: MAT_STONE, group: gP });
  // Columnatas y pilastras rítmicas en las dos fachadas largas (Plaza y Río Ebro)
  b.colonnade(-3.2, -2.06, 3.2, -2.06, 0.65, 3.08, 7, PILAR_STONE, { colW: 0.18, group: gP });
  b.colonnade(-3.2,  2.34, 3.2,  2.34, 0.65, 3.08, 7, PILAR_STONE, { colW: 0.18, group: gP });
  // Portada principal con frontón triangular y relieve dorado hacia la Plaza del Pilar (-y)
  b.box(-1.15, -2.26, 0.10, 1.15, -1.92, 3.55, PILAR_STONE, { mat: MAT_STONE, group: gP });
  b.gableRoof(-1.25, -2.32, 1.25, -1.90, 3.55, 4.28, PILAR_STONE, { axis: 'y', gableColor: PILAR_STONE, group: gP });
  b.arch(0.0, -2.22, 0.10, 1.32, 0.34, 1.25, 1.95, 0.24, PILAR_STONE, { axis: 'x', group: gP });
  // Ventanas barrocas iluminadas a lo largo de la nave
  b.windowsOnWall('y', 2.26, -3.1, 3.1, 1.1, 2.7, 6, 1, { side: 1, winW: 0.28, winH: 0.68, seed: 41, group: gP });
  b.windowsOnWall('y', -1.96, -3.1, 3.1, 1.1, 2.7, 6, 1, { side: -1, winW: 0.28, winH: 0.68, seed: 53, group: gP });

  // LAS 4 GRANDES TORRES ESQUINERAS DEL PILAR (90 m · silueta inconfundible!)
  const towers = [
    [-4.15, -1.85], [4.15, -1.85],
    [-4.15,  2.15], [4.15,  2.15],
  ];
  for (const [tx, ty] of towers) {
    // Fuste de ladrillo aragonés con zócalo de piedra
    b.box(tx - 0.68, ty - 0.68, 0.10, tx + 0.68, ty + 0.68, 4.55, PILAR_BRICK, { mat: MAT_BRICK, group: gP });
    b.box(tx - 0.74, ty - 0.74, 4.42, tx + 0.74, ty + 0.74, 4.68, PILAR_STONE, { mat: MAT_STONE, group: gP });
    // Cuerpo de campanas de piedra blanca con vanos iluminados
    b.box(tx - 0.54, ty - 0.54, 4.68, tx + 0.54, ty + 0.54, 6.25, PILAR_STONE, { mat: MAT_STONE, group: gP });
    b.box(tx - 0.24, ty - 0.58, 4.95, tx + 0.24, ty + 0.58, 5.95, [255, 224, 146], { mat: MAT_EMISSIVE, param: 0.68, group: gP });
    b.box(tx - 0.58, ty - 0.24, 4.95, tx + 0.58, ty + 0.24, 5.95, [255, 224, 146], { mat: MAT_EMISSIVE, param: 0.68, group: gP });
    // Tambor octogonal superior + chapitel agudo de pizarra y remate dorado!
    b.cylinder(tx, ty, 6.25, 7.15, 0.44, 0.40, 8, PILAR_STONE, { mat: MAT_STONE, group: gP });
    b.pyramid(tx, ty, 7.15, 9.25, 0.44, 0.44, SLATE_SPIRE, { mat: MAT_SLATE, group: gP });
    b.box(tx - 0.06, ty - 0.06, 9.25, tx + 0.06, ty + 0.06, 9.65, [248, 208, 78], { mat: MAT_EMISSIVE, param: 0.60, group: gP });
  }

  // GRAN CÚPULA CENTRAL + 10 CÚPULAS VIDRIADAS DE CERÁMICA POLICROMADA (azul, amarillo, verde, blanco!)
  // Cúpula Mayor central
  b.cylinder(0.0, 0.15, 3.38, 4.55, 1.24, 1.18, 12, PILAR_STONE, { mat: MAT_STONE, group: gP });
  b.dome(0.0, 0.15, 4.55, 1.22, 1.28, 12, 4, [52, 114, 186], { mat: MAT_SLATE, group: gP });
  // Bandas doradas de cerámica vidriada en la cúpula central + linterna luminosa
  b.cylinder(0.0, 0.15, 5.65, 6.28, 0.28, 0.26, 8, PILAR_STONE, { mat: MAT_STONE, group: gP });
  b.box(-0.14, 0.01, 5.75, 0.14, 0.29, 6.18, [255, 228, 148], { mat: MAT_EMISSIVE, param: 0.72, group: gP });
  b.pyramid(0.0, 0.15, 6.28, 6.85, 0.28, 0.28, [242, 198, 66], { mat: MAT_METAL, group: gP });

  // 10 Cúpulas secundarias policromadas alrededor (cerámica mudéjar-barroca azul/amarillo/verde/blanco)
  const domeSpecs = [
    [-2.45,  0.15, 0.76, [238, 190, 56]],
    [ 2.45,  0.15, 0.76, [238, 190, 56]],
    [-1.45, -1.05, 0.56, [66, 152, 92]],
    [ 1.45, -1.05, 0.56, [66, 152, 92]],
    [-1.45,  1.35, 0.56, [54, 118, 188]],
    [ 1.45,  1.35, 0.56, [54, 118, 188]],
    [-2.75, -1.05, 0.48, [240, 234, 218]],
    [ 2.75, -1.05, 0.48, [240, 234, 218]],
    [-2.75,  1.35, 0.48, [234, 182, 54]],
    [ 2.75,  1.35, 0.48, [68, 154, 94]],
  ];
  for (const [dx, dy, r, col] of domeSpecs) {
    b.cylinder(dx, dy, 3.38, 3.92, r * 0.92, r * 0.88, 8, PILAR_STONE, { mat: MAT_STONE, group: gP });
    b.dome(dx, dy, 3.92, r, r * 1.05, 8, 3, col, { mat: MAT_SLATE, group: gP });
    b.pyramid(dx, dy, 3.92 + r * 0.96, 3.92 + r * 1.38, 0.14, 0.14, [246, 206, 76], { mat: MAT_METAL, group: gP });
  }

  // Faroles históricos, bancos y arbolado bordeando la Plaza del Pilar y la ribera
  for (const [fx, fy] of [[-4.8, -4.4], [-1.6, -4.4], [1.6, -4.4], [4.8, -4.4], [-4.4, 4.4], [4.4, 4.4]]) {
    b.streetLamp(fx, fy, 0.10, 1.48, true);
  }
  b.bench(-3.2, -4.6, 0.10, 'x');
  b.bench( 3.2, -4.6, 0.10, 'x');
  b.bench(-3.0,  4.2, 0.10, 'x');
  b.bench( 3.0,  4.2, 0.10, 'x');

  // Iluminación monumental cálida de la Basílica (se reflejará mágicamente en el Ebro!)
  b.addLight(0.0, 3.2, 4.8, 10.5, [255, 220, 142], 1.45);
  b.addLight(0.0, -3.2, 4.5, 9.2, [255, 224, 148], 1.30);
  b.addLight(-4.15, 2.15, 6.2, 6.5, [255, 214, 134], 1.10);
  b.addLight( 4.15, 2.15, 6.2, 6.5, [255, 214, 134], 1.10);
}

function animElPilar(dyn, ox, oy, oz, t, boost, env) {
  // Maños y visitantes paseando por la Plaza del Pilar y asomándose al mirador del Ebro
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const u = ((t * (0.062 + (i % 3) * 0.012) + i * 0.13) % 1);
    const px = -4.6 + (dir > 0 ? u : 1 - u) * 9.2;
    const py = i < 5 ? (-3.2 - (i % 3) * 0.72) : (3.4 + (i - 5) * 0.65);
    dyn.pedestrian(ox + px, oy + py, oz + 0.12, dir > 0 ? 0 : Math.PI, t * 7.2 + i * 1.5, COATS[i % COATS.length], [56, 58, 68], [68, 52, 42], env.weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, +1) — TORRE DEL AGUA & PABELLÓN PUENTE (EXPO & EBRO)
 * ============================================================================ */
function buildTorreAgua(b) {
  b.baseSlab(6.0, 1.15, [198, 194, 184], [142, 136, 126], [90, 82, 74]);

  // RÍO EBRO CONTINUO (y: -3.2 .. +3.6, z = 0.18 -> reflejos 3D exactos!)
  b.box(-6.0, -3.2, -0.35, 6.0, 3.6, 0.18, EBRO_WATER, { mat: MAT_WATER, group: 251 });
  // Ribera Sur (y: -6.0..-3.2) y Ribera Norte / Parque del Agua (y: +3.6..+6.0)
  b.box(-6.0, -6.0, 0.0, 6.0, -3.2, 0.56, [208, 200, 184], { mat: MAT_STONE, group: 5 });
  b.box(-6.0, -3.35, 0.56, 6.0, -3.15, 0.84, [188, 180, 166], { mat: MAT_STONE, group: 5 });
  b.box(-6.0,  3.6, 0.0, 6.0,  6.0, 0.56, [126, 162, 92], { mat: MAT_FOLIAGE, topColor: [142, 178, 102], group: 6 });
  b.box(-6.0,  3.55, 0.56, 6.0,  3.95, 0.64, [218, 212, 198], { mat: MAT_STONE, group: 6 });

  // PABELLÓN PUENTE (icónico puente-gladiolo blanco de arquitectura fluida sobre el Ebro!)
  const gB = b.nextGroup();
  // Pilares escultóricos sumergidos en el Ebro
  b.box(-0.9, -2.0, -0.2, 0.9, -1.1, 1.55, [224, 224, 222], { mat: MAT_STONE, taper: 0.18, group: gB });
  b.box(-0.9,  1.2, -0.2, 0.9,  2.1, 1.55, [224, 224, 222], { mat: MAT_STONE, taper: 0.18, group: gB });
  // Cápsulas blancas y cristalinas entrelazadas cruzando el río
  b.box(-1.25, -4.6, 1.48, 1.25, 4.6, 2.02, [242, 244, 246], { mat: MAT_PLASTER, group: gB });
  b.box(-1.45, -2.6, 1.98, 0.85, 1.4, 3.05, [238, 242, 246], { mat: MAT_PLASTER, skewX: 0.22, taper: 0.16, group: gB });
  b.box(-0.75, -0.8, 2.02, 1.48, 3.2, 3.12, [174, 220, 244], { mat: MAT_CURTAIN_GLASS, param: 0.82, skewX: -0.22, taper: 0.14, group: gB });
  // Escamas luminosas del Pabellón Puente de noche
  b.box(-0.95, -2.2, 2.25, 0.95, 2.4, 2.65, [156, 224, 255], { mat: MAT_EMISSIVE, param: 0.48, group: gB });

  // TORRE DEL AGUA (76 m · gota de agua de cristal curvo + exoesqueleto blanco!)
  const gT = b.nextGroup();
  b.cylinder(-3.3, 4.6, 0.56, 1.45, 1.55, 1.48, 12, [218, 220, 224], { mat: MAT_STONE, group: gT });
  // Núcleo curvo acristalado en forma de gota ascendente
  b.cylinder(-3.3, 4.6, 1.45, 7.65, 1.38, 1.02, 12, [132, 206, 242], { mat: MAT_CURTAIN_GLASS, param: 0.86, group: gT });
  // Anillos estructurales blancos envolviendo la gota (diagrid)
  for (const zh of [2.55, 3.85, 5.15, 6.45, 7.55]) {
    const r = 1.42 - (zh - 1.45) * 0.058;
    b.cylinder(-3.3, 4.6, zh, zh + 0.16, r, r, 12, [242, 244, 248], { mat: MAT_METAL, group: gT });
  }
  // Cima acristalada brillante con luz azul agua (reflejada en el Ebro!)
  b.dome(-3.3, 4.6, 7.65, 1.02, 0.85, 12, 3, [164, 228, 255], { mat: MAT_CURTAIN_GLASS, param: 0.88, group: gT });
  b.cylinder(-3.3, 4.6, 2.2, 7.2, 0.58, 0.42, 8, [122, 220, 255], { mat: MAT_EMISSIVE, param: 0.52, group: gT });

  // Árboles y bancos en las riberas del Ebro
  b.tree(3.8, 4.9, 0.56, 1.05, 'park', 19);
  b.tree(2.4, 5.1, 0.56, 0.92, 'park', 23);
  b.tree(-4.2, -4.6, 0.56, 0.96, 'park', 31);
  b.streetLamp(3.8, -4.2, 0.56, 1.42, true);
  b.streetLamp(-2.0, -4.2, 0.56, 1.42, true);

  b.addLight(-3.3, 4.6, 5.6, 9.2, [126, 222, 255], 1.38);
  b.addLight(0.0, 0.4, 3.2, 7.6, [186, 230, 255], 1.05);
}

/* ============================================================================
 * TILE 2 (0, +1) — PUENTE DE PIEDRA & RÍO EBRO (LOS 4 LEONES + BUS ZAZ)
 * ============================================================================ */
function buildPuentePiedra(b) {
  b.baseSlab(6.0, 1.15, [202, 196, 184], [146, 138, 128], [92, 84, 76]);

  // RÍO EBRO CONTINUO (exactamente alineado con (-1,+1) y (+1,+1) a z = 0.18!)
  b.box(-6.0, -3.2, -0.35, 6.0, 3.6, 0.18, EBRO_WATER, { mat: MAT_WATER, group: 251 });
  // Ribera Sur (enlace directo con Plaza del Pilar) y Ribera Norte (Arrabal)
  b.box(-6.0, -6.0, 0.0, -1.65, -3.2, 0.56, [212, 204, 188], { mat: MAT_STONE, group: 5 });
  b.box( 1.65, -6.0, 0.0,  6.0, -3.2, 0.56, [212, 204, 188], { mat: MAT_STONE, group: 5 });
  b.box(-6.0,  3.6, 0.0, -1.65,  6.0, 0.56, [142, 172, 102], { mat: MAT_FOLIAGE, topColor: [154, 184, 112], group: 6 });
  b.box( 1.65,  3.6, 0.0,  6.0,  6.0, 0.56, [142, 172, 102], { mat: MAT_FOLIAGE, topColor: [154, 184, 112], group: 6 });

  // PUENTE DE PIEDRA (siglo XV · tajamares triangulares, 5 grandes arcos sobre el Ebro y 4 leones de bronce!)
  const gP = b.nextGroup();
  const stoneBridge = [208, 196, 176];
  const stoneDark = [174, 162, 144];
  // Rampas de acceso limpias al puente en ambos extremos (evitando coplanaridad con la calzada!)
  b.box(-1.65, -6.0, 0.0, 1.65, -3.2, 1.56, stoneBridge, { mat: MAT_STONE, group: gP });
  b.box(-1.65,  3.6, 0.0, 1.65,  6.0, 1.56, stoneBridge, { mat: MAT_STONE, group: gP });

  // Pilares con tajamares triangulares en el cauce del Ebro
  const piersY = [-3.0, -1.5, 0.0, 1.5, 3.0];
  for (const py of piersY) {
    b.box(-1.58, py - 0.36, -0.25, 1.58, py + 0.36, 1.48, stoneDark, { mat: MAT_STONE, group: gP });
    // Tajamar triangular aguas arriba (-x) y aguas abajo (+x)
    b.pyramid(-1.58, py, -0.1, 1.38, 0.42, 0.32, stoneDark, { mat: MAT_STONE, group: gP });
    b.pyramid( 1.58, py, -0.1, 1.38, 0.42, 0.32, stoneDark, { mat: MAT_STONE, group: gP });
  }
  // Arcos medievales conectando los pilares + tablero del puente (top en z = 1.56)
  for (let i = 0; i < piersY.length - 1; i++) {
    const cy = (piersY[i] + piersY[i + 1]) * 0.5;
    b.arch(0.0, cy, 0.22, 1.5, 2.95, 0.92, 1.34, 0.24, stoneBridge, { axis: 'y', group: gP });
  }
  b.box(-1.62, -3.2, 1.36, 1.62, 3.6, 1.56, stoneBridge, { mat: MAT_STONE, group: gP });
  // Calzada sobre el puente ELEVADA LIMPIAMENTE (zBot: 1.56, z: 1.64 -> CERO Z-fighting!)
  b.roadSegment(-0.96, -5.95, 0.96, 5.95, 'y', { zBot: 1.56, z: 1.64, curbs: false });
  // Pretiles laterales de piedra y farolas históricas sobre el Puente de Piedra
  b.box(-1.62, -5.9, 1.56, -1.36, 5.9, 1.98, [224, 214, 194], { mat: MAT_STONE, group: gP });
  b.box( 1.36, -5.9, 1.56,  1.62, 5.9, 1.98, [224, 214, 194], { mat: MAT_STONE, group: gP });
  for (const fy of [-1.5, 1.5]) {
    b.streetLamp(-1.48, fy, 1.98, 1.25, true);
    b.streetLamp( 1.48, fy, 1.98, 1.25, true);
  }

  // LOS 4 FAMOSOS LEONES DE BRONCE sobre columnas altas en los extremos del Puente de Piedra!
  for (const [lx, ly] of [[-1.56, -3.35], [1.56, -3.35], [-1.56, 3.75], [1.56, 3.75]]) {
    b.cylinder(lx, ly, 1.56, 3.35, 0.26, 0.22, 8, PILAR_STONE, { mat: MAT_STONE, group: gP });
    b.box(lx - 0.30, ly - 0.30, 3.35, lx + 0.30, ly + 0.30, 3.50, PILAR_STONE, { mat: MAT_STONE, group: gP });
    // León heráldico de bronce dorado
    b.box(lx - 0.16, ly - 0.26, 3.50, lx + 0.16, ly + 0.24, 3.86, [186, 138, 62], { mat: MAT_METAL, group: gP });
    b.box(lx - 0.14, ly - 0.14, 3.86, lx + 0.14, ly + 0.14, 4.10, [202, 152, 72], { mat: MAT_METAL, group: gP });
  }

  // Arbolado de ribera y bancos del Balcón de San Lázaro
  b.tree(-4.2,  4.8, 0.56, 1.0, 'park', 41);
  b.tree( 4.2,  4.8, 0.56, 1.0, 'park', 47);
  b.bench(-3.8, -4.4, 0.56, 'x');
  b.bench( 3.8, -4.4, 0.56, 'x');

  b.addLight(0.0, 0.0, 3.4, 8.2, [255, 218, 146], 1.12);
}

function animPuentePiedra(dyn, ox, oy, oz, t, boost, env) {
  // Autobús urbano rojo/blanco de Zaragoza cruzando el Puente de Piedra hacia el Arrabal
  const u1 = ((t * 0.11 + 0.15) % 1);
  const by1 = -5.2 + u1 * 10.4;
  dyn.vehicle(ox + 0.46, oy + by1, oz + 1.65, Math.PI * 0.5, 'zaz-bus', { ...env, emitLight: true });

  // Taxi blanco de Zaragoza volviendo hacia El Pilar
  const u2 = ((t * 0.14 + 0.62) % 1);
  const by2 = 5.2 - u2 * 10.4;
  dyn.vehicle(ox - 0.46, oy + by2, oz + 1.65, -Math.PI * 0.5, 'taxi', env);

  // Peatones paseando por las aceras del Puente de Piedra contemplando El Pilar
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const pu = ((t * 0.065 + i * 0.25) % 1);
    const py = -4.8 + (dir > 0 ? pu : 1 - pu) * 9.6;
    const px = i < 2 ? -1.16 : 1.16;
    dyn.pedestrian(ox + px, oy + py, oz + 1.57, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.0 + i, COATS[(i + 2) % COATS.length], [56, 60, 72], [62, 52, 42], env.weather);
  }
}

/* ============================================================================
 * TILE 3 (+1, +1) — PUENTE DEL TERCER MILENIO & RIBERA DEL EBRO
 * ============================================================================ */
function buildTercerMilenio(b) {
  b.baseSlab(6.0, 1.15, [196, 194, 186], [140, 136, 128], [88, 82, 76]);

  // RÍO EBRO CONTINUO (exactamente alineado con (-1,+1) y (0,+1) a z = 0.18!)
  b.box(-6.0, -3.2, -0.35, 6.0, 3.6, 0.18, EBRO_WATER, { mat: MAT_WATER, group: 251 });
  b.box(-6.0, -6.0, 0.0, 6.0, -3.2, 0.56, [188, 186, 176], { mat: MAT_STONE, group: 5 });
  b.box(-6.0,  3.6, 0.0, 6.0,  6.0, 0.56, [118, 158, 86], { mat: MAT_FOLIAGE, topColor: [134, 174, 96], group: 6 });

  // PUENTE DEL TERCER MILENIO (gran arco blanco parabólico atirantado de hormigón sobre el Ebro!)
  const gM = b.nextGroup();
  const whiteConc = [242, 244, 246];
  // Tablero limpio sobre el Ebro
  b.box(-1.55, -5.8, 1.38, 1.55, 5.8, 1.62, whiteConc, { mat: MAT_PLASTER, group: gM });
  b.roadSegment(-0.95, -5.8, 0.95, 5.8, 'y', { zBot: 1.62, z: 1.69, curbs: false });
  // Gran arco parabólico blanco (9 tramos suaves formando el arco monumental!)
  const archPts = 11;
  for (let i = 0; i < archPts; i++) {
    const u0 = i / archPts;
    const u1 = (i + 1) / archPts;
    const um = (u0 + u1) * 0.5;
    const y0 = -3.8 + u0 * 7.6;
    const y1 = -3.8 + u1 * 7.6;
    const zArc = 1.62 + Math.sin(um * Math.PI) * 3.85;
    b.box(-0.34, y0, zArc - 0.24, 0.34, y1, zArc + 0.24, whiteConc, { mat: MAT_PLASTER, group: gM });
    // Tirantes metálicos verticales desde el arco hasta el tablero
    if (i > 0 && i < archPts - 1) {
      const ym = (y0 + y1) * 0.5;
      b.box(-0.04, ym - 0.04, 1.62, 0.04, ym + 0.04, zArc - 0.20, [198, 206, 218], { mat: MAT_METAL, group: gM });
    }
  }
  // Banda LED blanca-azul iluminando el arco por la noche (reflejada en el Ebro!)
  b.box(-0.18, -1.6, 5.05, 0.18, 1.6, 5.26, [222, 242, 255], { mat: MAT_EMISSIVE, param: 0.55, group: gM });

  // Parque fluvial de la Ribera con arboleda, bancos y farolas
  b.tree(-3.8,  4.8, 0.56, 1.05, 'park', 61);
  b.tree( 3.6,  4.7, 0.56, 1.02, 'park', 67);
  b.tree( 3.8, -4.6, 0.56, 0.95, 'park', 73);
  b.bench(-3.6, -4.5, 0.56, 'x');
  b.streetLamp(-3.4, -3.7, 0.56, 1.4, true);
  b.streetLamp( 3.4, -3.7, 0.56, 1.4, true);

  b.addLight(0.0, 0.2, 4.6, 8.6, [212, 236, 255], 1.15);
}

/* ============================================================================
 * TILE 4 (-1, 0) — PALACIO DE LA ALJAFERÍA (FORTALEZA MUDÉJAR + PATIO)
 * ============================================================================ */
function buildAljaferia(b) {
  b.baseSlab(6.0, 1.15, [212, 202, 184], [150, 138, 122], [94, 84, 74]);

  // Foso ajardinado y pavimento del patio (hueco limpio para la alberca reflectante a z = 0.18!)
  b.box(-5.85, -5.85, 0.0, 5.85, 5.85, 0.08, [132, 164, 92], { mat: MAT_FOLIAGE, topColor: [148, 178, 104], group: 5 });
  b.box(-4.95, -4.95, 0.08,  4.95, -1.25, 0.24, [220, 208, 186], { mat: MAT_STONE, group: 6 });
  b.box(-4.95,  1.25, 0.08,  4.95,  4.95, 0.24, [220, 208, 186], { mat: MAT_STONE, group: 6 });
  b.box(-4.95, -1.25, 0.08, -1.45,  1.25, 0.24, [220, 208, 186], { mat: MAT_STONE, group: 6 });
  b.box( 1.45, -1.25, 0.08,  4.95,  1.25, 0.24, [220, 208, 186], { mat: MAT_STONE, group: 6 });

  const gA = b.nextGroup();
  const wallStone = [214, 194, 162];
  const wallLight = [228, 212, 184];
  // 4 lienzos de muralla almenada rodeando el Patio de Santa Isabel
  b.box(-4.4, -4.4, 0.26,  4.4, -3.6, 2.75, wallStone, { mat: MAT_STONE, group: gA });
  b.box(-4.4,  3.6, 0.26,  4.4,  4.4, 2.75, wallStone, { mat: MAT_STONE, group: gA });
  b.box(-4.4, -3.6, 0.26, -3.6,  3.6, 2.75, wallStone, { mat: MAT_STONE, group: gA });
  b.box( 3.6, -3.6, 0.26,  4.4,  3.6, 2.75, wallStone, { mat: MAT_STONE, group: gA });

  // Torres cilíndricas islámicas perimetrales (12 cubos ultrasiluetados!)
  const circTowers = [
    [-4.4, -4.4], [0.0, -4.4], [4.4, -4.4],
    [-4.4,  0.0],              [4.4,  0.0],
    [-4.4,  4.4], [0.0,  4.4], [4.4,  4.4],
  ];
  for (const [tx, ty] of circTowers) {
    b.cylinder(tx, ty, 0.26, 3.25, 0.72, 0.68, 10, wallLight, { mat: MAT_STONE, group: gA });
    b.cylinder(tx, ty, 3.25, 3.48, 0.76, 0.76, 10, wallStone, { mat: MAT_STONE, group: gA });
  }

  // TORRE DEL TROVADOR (torre rectangular islámica del siglo IX sobresaliendo en el ángulo norte!)
  b.box(-3.6, 2.0, 0.26, -1.2, 4.4, 5.85, [196, 174, 142], { mat: MAT_STONE, group: gA });
  b.box(-3.7, 1.9, 5.65, -1.1, 4.5, 5.95, wallLight, { mat: MAT_STONE, group: gA });
  b.windowsOnWall('y', 4.42, -3.2, -1.6, 2.2, 4.8, 2, 2, { side: 1, winW: 0.24, winH: 0.48, seed: 83, group: gA });

  // PATIO DE SANTA ISABEL interior con columnatas de arcos polilobulados, alberca y naranjos!
  b.colonnade(-2.8, -2.8, 2.8, -2.8, 0.26, 2.15, 6, [242, 232, 212], { colW: 0.16, group: gA });
  b.colonnade(-2.8,  2.8, 2.8,  2.8, 0.26, 2.15, 6, [242, 232, 212], { colW: 0.16, group: gA });
  // Estanque reflectante central (z = 0.18!) rodeado de naranjos
  b.box(-1.45, -1.25, 0.0, 1.45, 1.25, 0.18, [56, 166, 182], { mat: MAT_WATER, group: 251 });
  b.tree(-2.4, -1.9, 0.24, 0.65, 'olive', 11);
  b.tree( 2.4, -1.9, 0.24, 0.65, 'olive', 17);
  b.tree(-2.4,  1.9, 0.24, 0.65, 'olive', 23);
  b.tree( 2.4,  1.9, 0.24, 0.65, 'olive', 29);

  b.addLight(0.0, 0.0, 2.6, 7.2, [255, 216, 138], 1.18);
  b.addLight(-2.4, 3.2, 5.2, 6.2, [255, 210, 128], 0.96);
}

/* ============================================================================
 * TILE 5 (+1, 0) — CATEDRAL DE LA SEO & FUENTE DE LA HISPANIDAD
 * ============================================================================ */
function buildLaSeo(b) {
  b.baseSlab(6.0, 1.15, [216, 208, 192], [152, 142, 126], [94, 84, 74]);

  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.12, [218, 210, 194], { mat: MAT_STONE, group: 5 });

  // CATEDRAL DEL SALVADOR (LA SEO) — muro mudéjar de la Parroquieta + torre barroca altísima!
  const gS = b.nextGroup();
  b.box(-0.6, -4.6, 0.12, 5.0, 1.6, 3.45, MUDEJAR_BRICK, { mat: MAT_BRICK, group: gS });
  b.gableRoof(-0.65, -4.65, 5.05, 1.65, 3.45, 4.45, ARAGON_TILE, { axis: 'x', gableColor: MUDEJAR_BRICK, group: gS });
  // Cimborrio mudéjar octogonal de La Seo
  b.cylinder(2.2, -1.5, 4.25, 5.65, 1.18, 1.10, 8, MUDEJAR_BRICK, { mat: MAT_BRICK, group: gS });
  b.pyramid(2.2, -1.5, 5.65, 6.65, 1.12, 1.12, ARAGON_TILE, { mat: MAT_BRICK, group: gS });
  // Decoración cerámica verde/blanca mudéjar en la fachada de la Parroquieta
  for (let i = 0; i < 6; i++) {
    b.box(-0.66, -3.8 + i * 0.9, 1.4, -0.56, -3.4 + i * 0.9, 2.7, i % 2 === 0 ? [68, 152, 92] : [242, 236, 222], { mat: MAT_STONE, group: gS });
  }

  // TORRE BARROCA DE LA SEO (90 m · uno de los hitos del skyline zaragozano!)
  b.box(-0.8, 1.0, 0.12, 1.0, 2.8, 4.35, PILAR_STONE, { mat: MAT_STONE, group: gS });
  b.cylinder(0.1, 1.9, 4.35, 6.25, 0.82, 0.74, 8, PILAR_STONE, { mat: MAT_STONE, group: gS });
  b.box(-0.28, 1.12, 4.75, 0.48, 2.68, 5.85, [255, 224, 146], { mat: MAT_EMISSIVE, param: 0.68, group: gS });
  b.dome(0.1, 1.9, 6.25, 0.74, 0.92, 8, 3, SLATE_SPIRE, { mat: MAT_SLATE, group: gS });
  b.pyramid(0.1, 1.9, 7.12, 8.25, 0.34, 0.34, [242, 202, 76], { mat: MAT_METAL, group: gS });

  // FUENTE DE LA HISPANIDAD (cascada escalonada en forma de mapa de Latinoamérica + Bola del Mundo!)
  const gF = b.nextGroup();
  b.box(-5.3, -2.6, 0.0, -1.5, 3.6, 0.18, [54, 168, 198], { mat: MAT_WATER, group: 251 });
  b.staircase(-5.2, -2.5, -1.6, -0.4, 0.18, 1.35, 5, '-y', PILAR_STONE, { group: gF });
  // Bola del Mundo de piedra + 3 bloques escultóricos
  b.dome(-3.4, 2.5, 0.32, 0.68, 0.68, 10, 4, [236, 226, 206], { mat: MAT_STONE, group: gF });
  b.box(-4.8, 4.1, 0.12, -2.0, 4.6, 1.65, [228, 220, 204], { mat: MAT_STONE, group: gF });

  b.streetLamp(-4.8, -4.2, 0.12, 1.45, true);
  b.streetLamp( 4.2,  3.8, 0.12, 1.45, true);
  b.bench(-2.6, -4.4, 0.12, 'x');
  b.addLight(0.1, 1.9, 5.4, 7.6, [255, 222, 146], 1.15);
  b.addLight(-3.4, 0.6, 2.2, 6.2, [158, 228, 255], 0.95);
}

function animLaSeo(dyn, ox, oy, oz, t, boost) {
  dyn.fountainJets(ox - 3.4, oy + 0.4, oz + 0.20, t, 0.78, 0.92, 6, boost);
}

/* ============================================================================
 * TILE 6 (-1, -1) — MERCADO CENTRAL & MURALLA ROMANA DE CAESARAUGUSTA
 * ============================================================================ */
function buildMercadoCentral(b) {
  b.baseSlab(6.0, 1.15, [210, 202, 186], [148, 138, 124], [92, 82, 74]);
  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.10, [214, 206, 192], { mat: MAT_STONE, group: 5 });

  // MERCADO CENTRAL MODERNISTA (ladrillo, hierro forjado verde y gran bóveda acristalada!)
  const gM = b.nextGroup();
  b.box(-4.6, -3.6, 0.10, 2.8, 1.4, 2.45, MUDEJAR_BRICK, { mat: MAT_BRICK, group: gM });
  b.box(-4.4, -3.4, 2.45, 2.6, 1.2, 3.35, [156, 208, 228], { mat: MAT_CURTAIN_GLASS, param: 0.72, group: gM });
  b.gableRoof(-4.5, -3.5, 2.7, 1.3, 3.35, 4.15, [76, 118, 96], { axis: 'x', gableColor: [76, 118, 96], group: gM });
  b.colonnade(-4.2, 1.46, 2.4, 1.46, 0.10, 2.38, 6, [66, 98, 82], { colW: 0.14, mat: MAT_METAL, group: gM });

  // MURALLA ROMANA DE CAESARAUGUSTA (sillares de alabastro y torreones semicirculares!)
  const gR = b.nextGroup();
  b.box(-5.2, 3.2, 0.10, 4.8, 4.4, 2.25, [224, 212, 188], { mat: MAT_STONE, group: gR });
  for (const rx of [-3.6, -0.6, 2.4]) {
    b.cylinder(rx, 4.4, 0.10, 2.65, 0.78, 0.76, 10, [232, 220, 196], { mat: MAT_STONE, group: gR });
  }

  // Puestos de frutas y flores de la huerta del Ebro
  const canopies = [[224, 68, 56], [238, 182, 52], [68, 152, 88], [58, 128, 192]];
  for (let i = 0; i < 4; i++) {
    b.marketStall(-3.8 + i * 2.1, -4.8, 0.10, canopies[i]);
  }
  b.tree(4.4, -2.4, 0.10, 0.95, 'park', 71);
  b.streetLamp(4.2, 1.2, 0.10, 1.4, true);
  b.addLight(-0.9, -1.1, 3.4, 7.2, [255, 224, 154], 1.12);
}

/* ============================================================================
 * TILE 7 (0, -1) — PLAZA DE ESPAÑA & EL TUBO (CASCO HISTÓRICO + TAPAS)
 * ============================================================================ */
function buildPlazaEspanaZaz(b) {
  b.baseSlab(6.0, 1.15, [214, 206, 190], [150, 140, 126], [94, 84, 74]);

  // Aceras divididas alrededor de la avenida del Coso (CERO Z-fighting!)
  b.box(-5.9, -5.9, 0.0, 5.9, -1.25, 0.12, [218, 210, 194], { mat: MAT_STONE, group: 5 });
  b.box(-5.9,  1.25, 0.0, 5.9,  5.9, 0.12, [218, 210, 194], { mat: MAT_STONE, group: 5 });
  b.roadSegment(-5.95, -1.25, 5.95, 1.25, 'x', { zBot: 0.0, z: 0.08, curbs: false });

  // MONUMENTO A LOS MÁRTIRES (obelisco de bronce y piedra en el centro de Plaza de España)
  const gMon = b.nextGroup();
  b.cylinder(0.0, -3.4, 0.12, 0.55, 1.55, 1.45, 12, PILAR_STONE, { mat: MAT_STONE, group: gMon });
  b.box(-0.55, -3.95, 0.55, 0.55, -2.85, 2.35, PILAR_STONE, { mat: MAT_STONE, group: gMon });
  b.pyramid(0.0, -3.4, 2.35, 4.95, 0.42, 0.42, [176, 128, 62], { mat: MAT_METAL, group: gMon });

  // CASAS ARAGONESAS Y CALLEJÓN DE TAPAS DE "EL TUBO" (norte · guirnaldas cálidas!)
  const gT = b.nextGroup();
  const houses = [
    [-5.2, 2.0, -1.8, 5.2, 3.65, [212, 148, 108]],
    [ 1.8, 2.0,  5.2, 5.2, 3.85, [224, 178, 126]],
    [-5.2, -5.4, -2.4, -2.2, 3.25, [202, 134, 96]],
    [ 2.4, -5.4,  5.2, -2.2, 3.45, [226, 206, 176]],
  ];
  for (let i = 0; i < houses.length; i++) {
    const [x0, y0, x1, y1, h, rgb] = houses[i];
    b.box(x0, y0, 0.12, x1, y1, h, rgb, { mat: MAT_BRICK, group: gT });
    b.gableRoof(x0 - 0.06, y0 - 0.06, x1 + 0.06, y1 + 0.06, h, h + 0.85, ARAGON_TILE, { axis: 'x', gableColor: rgb, group: gT });
    b.windowsOnWall('y', y0, x0 + 0.35, x1 - 0.35, 0.9, h - 0.5, 3, 2, { side: -1, winW: 0.26, winH: 0.46, seed: 21 + i * 13, group: gT });
  }
  // Guirnaldas cálidas colgando sobre el callejón de El Tubo (entre x = -1.8 y x = +1.8)
  for (const gy of [2.5, 3.5, 4.5]) {
    for (let k = -2; k <= 2; k++) {
      b.box(k * 0.65 - 0.08, gy - 0.08, 2.45, k * 0.65 + 0.08, gy + 0.08, 2.61, [255, 212, 118], { mat: MAT_EMISSIVE, param: 0.92, group: gT });
    }
  }
  b.bench(-1.1, 3.2, 0.12, 'y');
  b.bench( 1.1, 3.8, 0.12, 'y');
  b.streetLamp(-2.0, -1.6, 0.12, 1.4, true);
  b.streetLamp( 2.0, -1.6, 0.12, 1.4, true);
  b.addLight(0.0, 3.5, 2.6, 7.4, [255, 198, 108], 1.25);
}

function animPlazaEspanaZaz(dyn, ox, oy, oz, t, boost, env) {
  // Tranvía moderno / bus de Zaragoza cruzando el Coso suavemente
  const u = (t * 0.11 + 0.35) % 1;
  dyn.vehicle(ox - 5.2 + u * 10.4, oy + 0.52, oz + 0.09, 0, 'zaz-bus', env);
  // Tapas y paseo en El Tubo
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const pu = (t * 0.07 + i * 0.24) % 1;
    const py = 1.8 + (dir > 0 ? pu : 1 - pu) * 3.4;
    dyn.pedestrian(ox + (i - 1.5) * 0.45, oy + py, oz + 0.13, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.4 + i, COATS[i % COATS.length], [56, 58, 68], [66, 52, 42], env.weather);
  }
}

/* ============================================================================
 * TILE 8 (+1, -1) — PARQUE GRANDE JOSÉ ANTONIO LABORDETA & ALFONSO I
 * ============================================================================ */
function buildParqueGrande(b) {
  b.baseSlab(6.0, 1.15, [132, 168, 94], [104, 134, 76], [76, 84, 66]);

  b.box(-5.9, -5.9, 0.0, 5.9, 5.9, 0.10, [118, 158, 86], { mat: MAT_FOLIAGE, topColor: [134, 174, 98], group: 5 });
  // Paseo monumental de San Sebastián (avenida central de albero y fuentes)
  b.box(-1.6, -5.8, 0.10, 1.6, 5.8, 0.14, [224, 212, 188], { mat: MAT_STONE, group: 6 });
  // Estanque central de las fuentes del Paseo de San Sebastián (z = 0.18!)
  b.box(-1.15, 1.0, 0.0, 1.15, 4.4, 0.18, [56, 172, 198], { mat: MAT_WATER, group: 251 });

  // ESCALINATA MONUMENTAL Y MONUMENTO AL REY ALFONSO I EL BATALLADOR (sobre el Cabezo de Buenavista!)
  const gK = b.nextGroup();
  b.box(-4.6, -5.4, 0.10, 4.6, -1.8, 1.85, [156, 176, 108], { mat: MAT_FOLIAGE, topColor: [168, 188, 118], group: gK });
  b.staircase(-1.65, -2.0, 1.65, 0.4, 0.14, 1.85, 7, '-y', PILAR_STONE, { group: gK });
  // Pedestal monumental + estatua de Alfonso I
  b.box(-1.1, -4.6, 1.85, 1.1, -2.6, 3.65, PILAR_STONE, { mat: MAT_STONE, group: gK });
  b.cylinder(0.0, -3.6, 3.65, 5.35, 0.56, 0.48, 8, PILAR_STONE, { mat: MAT_STONE, group: gK });
  b.box(-0.24, -3.84, 5.35, 0.24, -3.36, 6.45, [218, 176, 78], { mat: MAT_METAL, group: gK });

  // Cipreses y arboleda simétrica del Parque Grande
  for (const ty of [-0.6, 1.4, 3.2, 4.8]) {
    b.tree(-3.6, ty, 0.10, 0.96, 'cypress', Math.round(15 + ty * 7));
    b.tree( 3.6, ty, 0.10, 0.96, 'cypress', Math.round(35 + ty * 7));
  }
  b.bench(-2.3, 2.6, 0.10, 'y');
  b.bench( 2.3, 2.6, 0.10, 'y');
  b.streetLamp(-2.1, 4.6, 0.10, 1.4, true);
  b.streetLamp( 2.1, 4.6, 0.10, 1.4, true);
  b.addLight(0.0, -3.4, 5.0, 7.6, [255, 220, 146], 1.12);
}

function animParqueGrande(dyn, ox, oy, oz, t, boost) {
  dyn.fountainJets(ox, oy + 2.7, oz + 0.20, t, 0.68, 0.85, 6, boost);
}

/* ============================================================================
 * BARCOS EN EL EBRO CONTINUO Y AVES SOBRE LAS TORRES DEL PILAR
 * ============================================================================ */
function animateZaragozaCrossTile(dyn, t, assemble, env) {
  if (assemble < 0.78) return;
  // Vencejos planeando alrededor de las 4 torres y cúpulas de El Pilar
  dyn.birdFlock(0.0, 1.0, 10.6, 7.2, t, 6, 0.34, 0.9);
  // Barco fluvial EbroBus navegando de punta a punta del Río Ebro (pasa bajo los 3 puentes con estela!)
  const rx = -16.8 + ((t * 0.052) % 1) * 33.6;
  dyn.riverboat(rx, 12.0 + 0.72, 0.17, 0, t, [244, 246, 250], [212, 54, 48], env.nightFactor);
  // Piragua deportiva remando en dirección contraria junto a la ribera sur
  const kx = 16.5 - ((t * 0.068 + 0.4) % 1) * 33.0;
  dyn.rowboat(kx, 12.0 - 2.1, 0.17, Math.PI, t, [232, 168, 52]);
}

export const ZARAGOZA_CITY = {
  id: 'zaragoza',
  name: 'Zaragoza',
  short: 'ZAZ',
  coords: [41.65, -0.88],
  tileSize: TILE_SIZE,
  waterLevel: 0.18,
  mistBoost: 0.04,
  tiles: [
    { id: 'el-pilar', title: 'Basílica del Pilar', col: 0, row: 0, order: 0, build: buildElPilar, anim: animElPilar },
    { id: 'torre-agua', title: 'Torre del Agua & Pabellón', col: -1, row: 1, order: 1, build: buildTorreAgua },
    { id: 'puente-piedra', title: 'Puente de Piedra & Ebro', col: 0, row: 1, order: 2, build: buildPuentePiedra, anim: animPuentePiedra },
    { id: 'tercer-milenio', title: 'Puente Tercer Milenio', col: 1, row: 1, order: 3, build: buildTercerMilenio },
    { id: 'aljaferia', title: 'Palacio de la Aljafería', col: -1, row: 0, order: 4, build: buildAljaferia },
    { id: 'la-seo', title: 'La Seo & Hispanidad', col: 1, row: 0, order: 5, build: buildLaSeo, anim: animLaSeo },
    { id: 'mercado-central', title: 'Mercado Central & Muralla', col: -1, row: -1, order: 6, build: buildMercadoCentral },
    { id: 'plaza-espana-zaz', title: 'Plaza España & El Tubo', col: 0, row: -1, order: 7, build: buildPlazaEspanaZaz, anim: animPlazaEspanaZaz },
    { id: 'parque-grande', title: 'Parque Grande Labordeta', col: 1, row: -1, order: 8, build: buildParqueGrande, anim: animParqueGrande },
  ],
  animateCrossTile: animateZaragozaCrossTile,
};
