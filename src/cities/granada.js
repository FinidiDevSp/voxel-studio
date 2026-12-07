/**
 * Voxel Studio v3.0 — Ciudad Modular #06: GRANADA (3×3 · 9 Tiles Animados)
 *
 * Composición escalonada fiel al relieve real de Granada (de Sierra Nevada al Río Darro):
 *   (-1,-1) Sierra Nevada (Veleta)      | (0,-1) Sierra Nevada (Mulhacén) | (+1,-1) Jardines del Generalife
 *   (-1, 0) Alcazaba & Carlos V         | (0, 0) La Alhambra (Nazaríes)   | (+1, 0) Barrio del Sacromonte
 *   (-1,+1) Albaicín & San Nicolás      | (0,+1) Carrera del Darro        | (+1,+1) Catedral & Plaza Nueva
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
  [218, 68, 62], [242, 188, 52], [58, 134, 202], [68, 158, 96],
  [208, 76, 128], [234, 122, 54], [242, 236, 224], [108, 86, 156],
];

const RED_ALHAMBRA = [194, 114, 82];
const RED_DARK = [166, 92, 66];
const TERRACOTTA = [196, 102, 66];
const WHITE_CAL = [246, 242, 232];
const SNOW_PEAK = [244, 248, 255];
const SIERRA_ROCK = [122, 126, 142];
const CYPRESS_GREEN = [48, 96, 52];

function cypress(b, x, y, z, h = 1.9, group) {
  const g = group ?? b.nextGroup();
  b.box(x - 0.08, y - 0.08, z, x + 0.08, y + 0.08, z + 0.35, [96, 68, 46], { mat: MAT_STONE, group: g });
  b.pyramid(x, y, z + 0.30, z + h, 0.32, 0.32, CYPRESS_GREEN, { mat: MAT_FOLIAGE, group: g });
}

/* ============================================================================
 * TILE 5 (0, 0) — LA ALHAMBRA (PALACIOS NAZARÍES, COMARES & PATIO DE LOS LEONES)
 * ============================================================================ */
function buildAlhambra(b) {
  b.baseSlab(6.0, 1.15, [196, 178, 152], [138, 116, 94], [86, 72, 58]);

  // Colina de la Sabika cubierta de bosque verde y murallas rojizas
  const gHill = b.nextGroup();
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.95, [126, 142, 84], { mat: MAT_FOLIAGE, topColor: [148, 162, 96], group: gHill });
  // Muralla roja perimetral de la Alhambra sobre la ladera
  b.box(-5.2, -5.0, 0.95, 5.2, 4.4, 1.95, RED_ALHAMBRA, { mat: MAT_BRICK, topColor: [218, 200, 172], group: gHill });
  // Contrafuertes de la muralla sur mirando hacia el Darro
  for (let bx = -4.5; bx <= 4.5; bx += 1.8) {
    b.box(bx - 0.32, 4.35, 0.45, bx + 0.32, 4.78, 1.95, RED_DARK, { mat: MAT_BRICK, group: gHill });
  }

  // TORRE DE COMARES (imponente torre cuadrada rojiza reflejada en el Patio de los Arrayanes)
  const gA = b.nextGroup();
  b.box(-4.2, -4.2, 1.95, -0.6, -0.8, 6.25, RED_ALHAMBRA, { mat: MAT_BRICK, group: gA });
  b.box(-4.32, -4.32, 5.95, -0.48, -0.68, 6.32, [224, 186, 148], { mat: MAT_STONE, group: gA });
  // Almenas nazaríes en corona de Comares
  for (let a = -4.0; a <= -0.8; a += 0.64) {
    b.box(a - 0.16, -0.92, 6.32, a + 0.16, -0.68, 6.66, RED_ALHAMBRA, { mat: MAT_BRICK, group: gA });
    b.box(a - 0.16, -4.32, 6.32, a + 0.16, -4.08, 6.66, RED_ALHAMBRA, { mat: MAT_BRICK, group: gA });
  }
  b.windowsOnWall('y', -0.80, -3.7, -1.1, 2.8, 5.5, 3, 2, { side: 1, winW: 0.28, winH: 0.46, seed: 11, group: gA });
  b.windowsOnWall('x', -0.60, -3.7, -1.3, 2.8, 5.5, 3, 2, { side: 1, winW: 0.28, winH: 0.46, seed: 19, group: gA });

  // PATIO DE LOS ARRAYANES (estanque alargado turquesa bordeado de arrayán verde!)
  b.box(-3.6, -0.5, 1.95, -1.2, 3.6, 2.04, [238, 228, 206], { mat: MAT_STONE, group: 12 });
  b.box(-3.05, 0.0, 2.00, -1.75, 3.1, 2.12, [48, 174, 188], { mat: MAT_WATER, group: 12 });
  // Setos de arrayán recortados
  b.box(-3.45, 0.0, 2.04, -3.12, 3.1, 2.38, CYPRESS_GREEN, { mat: MAT_FOLIAGE, group: 12 });
  b.box(-1.68, 0.0, 2.04, -1.35, 3.1, 2.38, CYPRESS_GREEN, { mat: MAT_FOLIAGE, group: 12 });

  // PATIO DE LOS LEONES & PABELLONES NAZARÍES (arcos, tejados de teja árabe y fuente central!)
  const gL = b.nextGroup();
  // Pabellón Norte y Este con tejados a cuatro aguas
  b.box(0.4, -3.8, 1.95, 4.4, -1.6, 3.55, [238, 218, 186], { mat: MAT_PLASTER, group: gL });
  b.gableRoof(0.35, -3.85, 4.45, -1.55, 3.55, 4.38, TERRACOTTA, { axis: 'x', gableColor: [238, 218, 186], group: gL });
  b.box(2.9, -1.6, 1.95, 4.5, 3.2, 3.45, [238, 218, 186], { mat: MAT_PLASTER, group: gL });
  b.gableRoof(2.85, -1.65, 4.55, 3.25, 3.45, 4.22, TERRACOTTA, { axis: 'y', gableColor: [238, 218, 186], group: gL });
  // Galería de arcos del Patio de los Leones
  b.arch(1.4, -1.58, 1.95, 1.1, 0.35, 0.85, 1.32, 0.18, [244, 232, 206], { axis: 'x', group: gL });
  b.arch(2.4, -1.58, 1.95, 1.1, 0.35, 0.85, 1.32, 0.18, [244, 232, 206], { axis: 'x', group: gL });
  // Fuente de los Leones (taza de mármol blanco sobre leones estilizados en el centro del patio!)
  b.cylinder(1.2, 1.0, 1.95, 2.32, 0.88, 0.88, 12, [244, 238, 224], { mat: MAT_STONE, group: gL });
  b.cylinder(1.2, 1.0, 2.32, 2.66, 0.56, 0.56, 10, [248, 244, 234], { mat: MAT_STONE, group: gL });
  b.cylinder(1.2, 1.0, 2.60, 2.70, 0.44, 0.44, 10, [68, 194, 214], { mat: MAT_WATER, group: gL });

  // Cipreses altos clásicos de la Alhambra en las laderas
  for (const [cx, cy, cz] of [[-4.9, 4.8, 0.95], [4.9, 4.8, 0.95], [0.0, 4.8, 0.95], [-4.8, -4.9, 0.95], [4.8, -4.6, 0.95], [2.4, 4.7, 0.95]]) {
    cypress(b, cx, cy, cz, 2.35);
  }
  b.addLight(-2.4, 0.5, 4.4, 7.2, [255, 198, 118], 1.25);
  b.addLight(1.6, 1.0, 3.6, 6.2, [255, 206, 132], 1.10);
}

function animAlhambra(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Chorros de agua reales en la Fuente de los Leones!
  dyn.fountainJets(ox + 1.2, oy + 1.0, oz + 2.70, t, 0.55, 0.72, 6, boost);
  // Visitantes paseando por el Patio de los Arrayanes
  for (let i = 0; i < 4; i++) {
    const u = (t * (0.14 + (i % 2) * 0.05) + i * 0.3) % 1;
    const py = -0.2 + u * 3.4;
    dyn.pedestrian(ox + (i % 2 === 0 ? -3.4 : -1.0), oy + py, oz + 2.04, Math.PI * 0.5, t * 6.0 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, 0) — LA ALCAZABA (TORRE DE LA VELA) & PALACIO DE CARLOS V
 * ============================================================================ */
function buildAlcazabaCarlosV(b) {
  b.baseSlab(6.0, 1.15, [196, 178, 152], [138, 116, 94], [86, 72, 58]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.95, [122, 140, 82], { mat: MAT_FOLIAGE, group: 20 });
  b.box(-5.0, -4.8, 0.95, 5.4, 4.4, 1.85, RED_ALHAMBRA, { mat: MAT_BRICK, topColor: [212, 192, 162], group: 20 });

  // TORRE DE LA VELA (gran torre vigía rojiza con espadaña y campana histórica!)
  const gV = b.nextGroup();
  b.box(-4.4, 0.4, 1.85, -1.6, 3.4, 6.85, RED_ALHAMBRA, { mat: MAT_BRICK, group: gV });
  b.box(-4.55, 0.25, 6.58, -1.45, 3.55, 6.95, RED_DARK, { mat: MAT_BRICK, group: gV });
  // Espadaña de la campana de la Vela arriba
  b.box(-3.5, 1.65, 6.95, -2.5, 2.15, 7.95, [238, 218, 186], { mat: MAT_STONE, group: gV });
  b.box(-3.14, 1.76, 7.25, -2.86, 2.04, 7.62, [218, 174, 72], { mat: MAT_EMISSIVE, param: 0.45, group: gV });
  b.windowsOnWall('y', 3.40, -4.0, -2.0, 3.0, 5.8, 2, 2, { side: 1, winW: 0.26, winH: 0.46, seed: 29, group: gV });

  // PALACIO DE CARLOS V (icónico cuadrado renacentista con gran patio circular interior!)
  const gCV = b.nextGroup();
  const sandC = [226, 200, 158];
  // 4 alas alrededor del patio circular central (centro en x=2.2, y=-1.0)
  b.box(-0.4, -3.8, 1.85, 4.8, -2.4, 4.25, sandC, { mat: MAT_STONE, group: gCV });
  b.box(-0.4, 0.4, 1.85, 4.8, 1.8, 4.25, sandC, { mat: MAT_STONE, group: gCV });
  b.box(-0.4, -2.4, 1.85, 0.9, 0.4, 4.25, sandC, { mat: MAT_STONE, group: gCV });
  b.box(3.5, -2.4, 1.85, 4.8, 0.4, 4.25, sandC, { mat: MAT_STONE, group: gCV });
  // Anillo interior circular de columnas renacentistas + tejado rojo
  b.cylinder(2.2, -1.0, 1.85, 2.02, 1.48, 1.48, 14, [238, 226, 200], { mat: MAT_STONE, group: gCV });
  b.box(-0.45, -3.85, 4.25, 4.85, -2.35, 4.55, TERRACOTTA, { mat: MAT_SLATE, group: gCV });
  b.box(-0.45, 0.35, 4.25, 4.85, 1.85, 4.55, TERRACOTTA, { mat: MAT_SLATE, group: gCV });
  b.box(-0.45, -2.4, 4.25, 0.95, 0.4, 4.55, TERRACOTTA, { mat: MAT_SLATE, group: gCV });
  b.box(3.45, -2.4, 4.25, 4.85, 0.4, 4.55, TERRACOTTA, { mat: MAT_SLATE, group: gCV });
  b.windowsOnWall('y', 1.80, 0.0, 4.4, 2.25, 3.95, 5, 2, { side: 1, winW: 0.28, winH: 0.46, seed: 33, group: gCV });

  for (const [cx, cy] of [[-4.8, -3.6], [-2.5, -3.8], [4.2, 3.8], [0.4, 4.6]]) {
    cypress(b, cx, cy, 0.95, 2.25);
  }
  b.addLight(-3.0, 2.4, 6.2, 6.8, [255, 202, 126], 1.15);
  b.addLight(2.2, -1.0, 3.6, 5.8, [255, 214, 148], 0.95);
}

/* ============================================================================
 * TILE 2 (0, -1) — SIERRA NEVADA · PICO MULHACÉN (TELÓN NEVADO TRAS LA ALHAMBRA)
 * ============================================================================ */
function buildSierraMulhacen(b) {
  b.baseSlab(6.0, 1.15, [154, 162, 174], [108, 114, 128], [72, 76, 88]);
  // Laderas boscosas bajas -> roca alpina -> gran cresta nevada del Mulhacén!
  const gS = b.nextGroup();
  b.box(-6.0, -6.0, 0.0, 6.0, 6.0, 1.35, [94, 126, 78], { mat: MAT_FOLIAGE, group: gS });
  // Base rocosa escalonada + casquetes de nieve alpina ajustados a ras (sin voladizo!)
  b.pyramid(-0.5, -0.8, 1.2, 9.6, 5.6, 5.2, [106, 112, 128], { mat: MAT_STONE, group: gS });
  b.pyramid(-3.4, -1.8, 1.2, 7.6, 3.6, 3.4, [114, 120, 136], { mat: MAT_STONE, group: gS });
  b.pyramid(3.4, -1.2, 1.2, 8.2, 3.8, 3.6, [114, 120, 136], { mat: MAT_STONE, group: gS });
  // Cumbres nevadas perfectamente acopladas a la pendiente rocosa
  b.pyramid(-0.5, -0.8, 5.2, 10.6, 3.1, 2.9, [252, 254, 255], { mat: MAT_PLASTER, group: gS });
  b.pyramid(-3.4, -1.8, 4.4, 8.2, 2.0, 1.9, [246, 250, 255], { mat: MAT_PLASTER, group: gS });
  b.pyramid(3.4, -1.2, 4.6, 8.9, 2.1, 2.0, [246, 250, 255], { mat: MAT_PLASTER, group: gS });
  // Pinos alpinos en la falda sur
  for (const [px, py] of [[-4.5, 4.2], [-2.1, 4.6], [0.8, 4.5], [3.5, 4.3], [4.8, 3.6]]) {
    cypress(b, px, py, 1.35, 1.85);
  }
}

/* ============================================================================
 * TILE 3 (-1, -1) — SIERRA NEVADA · PICO VELETA & ESTACIÓN DE ESQUÍ
 * ============================================================================ */
function buildSierraVeleta(b) {
  b.baseSlab(6.0, 1.15, [154, 162, 174], [108, 114, 128], [72, 76, 88]);
  const gV = b.nextGroup();
  b.box(-6.0, -6.0, 0.0, 6.0, 6.0, 1.25, [96, 128, 80], { mat: MAT_FOLIAGE, group: gV });
  // Silueta afilada del Pico Veleta con nieve acoplada sin voladizo
  b.pyramid(0.4, -1.4, 1.1, 8.8, 5.2, 4.8, [106, 112, 128], { mat: MAT_STONE, group: gV });
  b.pyramid(0.4, -1.4, 4.8, 9.8, 2.8, 2.6, [252, 254, 255], { mat: MAT_PLASTER, group: gV });
  b.pyramid(-3.4, 0.2, 1.1, 6.2, 3.2, 3.2, [114, 120, 136], { mat: MAT_STONE, group: gV });
  b.pyramid(-3.4, 0.2, 3.6, 6.8, 1.7, 1.7, [246, 250, 255], { mat: MAT_PLASTER, group: gV });
  // Refugio / Observatorio astronómico blanco de Sierra Nevada con cúpula plateada
  b.box(2.4, 2.6, 1.25, 4.2, 4.1, 2.35, [238, 232, 220], { mat: MAT_PLASTER, group: gV });
  b.dome(3.3, 3.35, 2.35, 0.68, 0.72, 10, 4, [212, 222, 234], { mat: MAT_METAL, group: gV });
  b.windowsOnWall('y', 4.10, 2.7, 3.9, 1.5, 2.15, 2, 1, { side: 1, winW: 0.28, winH: 0.38, seed: 41, group: gV });
  for (const [px, py] of [[-4.4, 4.4], [-2.0, 4.6], [0.4, 4.5]]) {
    cypress(b, px, py, 1.25, 1.75);
  }
  b.addLight(3.3, 4.2, 2.5, 4.8, [255, 218, 152], 0.90);
}

/* ============================================================================
 * TILE 4 (+1, -1) — JARDINES DEL GENERALIFE & PATIO DE LA ACEQUIA
 * ============================================================================ */
function buildGeneralife(b) {
  b.baseSlab(6.0, 1.15, [196, 182, 156], [138, 122, 98], [86, 76, 60]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 1.05, [118, 148, 78], { mat: MAT_FOLIAGE, group: 26 });
  b.box(-4.8, -4.6, 1.05, 4.8, 4.4, 1.65, [216, 198, 168], { mat: MAT_STONE, group: 26 });

  // PABELLÓN BLANCO DEL GENERALIFE (arcos nazaríes + galería mirador)
  const gG = b.nextGroup();
  b.box(-3.6, -4.2, 1.65, 3.6, -1.8, 3.85, WHITE_CAL, { mat: MAT_PLASTER, group: gG });
  b.gableRoof(-3.7, -4.3, 3.7, -1.7, 3.85, 4.78, TERRACOTTA, { axis: 'x', gableColor: WHITE_CAL, group: gG });
  b.arch(-1.6, -1.78, 1.65, 1.35, 0.38, 1.0, 1.55, 0.22, [248, 244, 234], { axis: 'x', group: gG });
  b.arch(0.0,  -1.78, 1.65, 1.35, 0.38, 1.0, 1.55, 0.22, [248, 244, 234], { axis: 'x', group: gG });
  b.arch(1.6,  -1.78, 1.65, 1.35, 0.38, 1.0, 1.55, 0.22, [248, 244, 234], { axis: 'x', group: gG });

  // PATIO DE LA ACEQUIA (canal largo de agua turquesa con chorros cruzados y cipreses!)
  b.box(-1.1, -1.5, 1.65, 1.1, 3.8, 1.82, [52, 178, 196], { mat: MAT_WATER, group: 28 });
  // Parterres florales con rosales rojos/amarillos a los lados
  for (const sx of [-2.4, 2.4]) {
    b.box(sx - 0.9, -1.3, 1.65, sx + 0.9, 3.6, 1.98, [74, 134, 62], { mat: MAT_FOLIAGE, group: 29 });
    for (let fy = -0.8; fy <= 3.1; fy += 1.25) {
      b.box(sx - 0.35, fy - 0.2, 1.98, sx + 0.35, fy + 0.2, 2.18, fy > 1.0 ? [232, 74, 82] : [248, 196, 58], { mat: MAT_ACTOR, group: 29 });
    }
  }
  // Paseo de los Cipreses
  for (const [cx, cy] of [[-4.2, -1.0], [-4.2, 1.5], [-4.2, 3.6], [4.2, -1.0], [4.2, 1.5], [4.2, 3.6]]) {
    cypress(b, cx, cy, 1.65, 2.55);
  }
  b.addLight(0, 0.8, 3.2, 6.6, [255, 212, 140], 1.15);
}

function animGeneralife(dyn, ox, oy, oz, t, boost) {
  // Chorros cruzados icónicos del Patio de la Acequia del Generalife!
  dyn.fountainJets(ox, oy + 0.2, oz + 1.82, t, 0.72, 0.85, 4, boost);
  dyn.fountainJets(ox, oy + 2.2, oz + 1.82, t + 0.45, 0.72, 0.85, 4, boost);
}

/* ============================================================================
 * TILE 6 (+1, 0) — BARRIO DEL SACROMONTE (CASAS-CUEVA BLANCAS EN LADERA)
 * ============================================================================ */
function buildSacromonte(b) {
  b.baseSlab(6.0, 1.15, [202, 186, 158], [142, 126, 102], [88, 76, 62]);
  // Ladera aterrazada soleada con chumberas y casas-cueva blancas
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.65, [186, 164, 126], { mat: MAT_STONE, group: 34 });
  b.box(-5.4, -5.4, 0.65, 5.4, 1.4, 1.55, [172, 152, 114], { mat: MAT_STONE, group: 34 });
  b.box(-5.0, -5.2, 1.55, 5.0, -2.0, 2.45, [156, 142, 108], { mat: MAT_STONE, group: 34 });

  // Casas-cueva escalonadas de cal blanca con puertas arqueadas cálidas (zambras flamencas!)
  const caves = [
    [-3.6, -3.6, 2.45, 2.2, 1.6], [0.2, -3.4, 2.45, 2.4, 1.6], [3.2, -3.5, 2.45, 1.8, 1.5],
    [-3.2, -0.4, 1.55, 2.4, 1.7], [0.6, -0.2, 1.55, 2.6, 1.7], [3.5, -0.4, 1.55, 1.8, 1.6],
    [-2.4, 2.8, 0.65, 2.5, 1.6], [1.6, 2.9, 0.65, 2.4, 1.6],
  ];
  let seed = 10;
  for (const [cx, cy, cz, w, d] of caves) {
    const g = b.nextGroup();
    b.box(cx - w * 0.5, cy - d * 0.5, cz, cx + w * 0.5, cy + d * 0.5, cz + 1.35, WHITE_CAL, { mat: MAT_PLASTER, group: g });
    b.gableRoof(cx - w * 0.52, cy - d * 0.52, cx + w * 0.52, cy + d * 0.52, cz + 1.35, cz + 1.92, TERRACOTTA, { axis: 'x', gableColor: WHITE_CAL, group: g });
    // Puerta luminosa de zambra por la noche
    b.box(cx - 0.28, cy + d * 0.5 - 0.04, cz + 0.06, cx + 0.28, cy + d * 0.5 + 0.05, cz + 0.96, [255, 206, 122], {
      mat: MAT_GLASS, param: 0.22, group: g,
    });
    seed += 7;
  }

  for (const [cx, cy, cz] of [[-4.6, 3.8, 0.65], [4.4, 3.8, 0.65], [-0.4, 3.6, 0.65], [4.5, -1.6, 1.55]]) {
    cypress(b, cx, cy, cz, 2.0);
  }
  b.streetLamp(-0.5, 4.4, 0.65, 1.3, true);
  b.streetLamp(2.8, 1.2, 1.55, 1.3, true);
  b.addLight(0.4, 1.4, 2.6, 6.8, [255, 198, 114], 1.15);
}

/* ============================================================================
 * TILE 7 (-1, +1) — EL ALBAICÍN & MIRADOR DE SAN NICOLÁS
 * ============================================================================ */
function buildAlbaicin(b) {
  b.baseSlab(6.0, 1.15, [212, 200, 178], [148, 136, 116], [92, 82, 68]);
  // Callejuelas empedradas escalonadas + Mirador de San Nicolás (la mejor vista de la Alhambra!)
  b.box(-5.8, -5.8, 0.0, 5.8, 5.8, 0.24, [214, 204, 184], { mat: MAT_STONE, group: 40 });
  b.box(-5.4, -5.4, 0.24, 2.8, 2.2, 0.92, [218, 208, 190], { mat: MAT_STONE, group: 40 });

  // Cármenes blancos del Albaicín con patios de cipreses y tejados de teja roja
  const houses = [
    [-4.2, -3.6, 0.92, 2.2, 2.1, 1.95], [-1.2, -3.8, 0.92, 2.5, 2.0, 2.25], [1.6, -3.6, 0.92, 2.0, 2.0, 1.85],
    [-4.2, -0.4, 0.92, 2.2, 2.2, 1.75], [-1.2, 0.0, 0.92, 2.3, 1.9, 1.65],
    [-4.2, 3.2, 0.24, 2.3, 2.2, 1.90], [-0.8, 3.4, 0.24, 2.4, 2.0, 1.75],
  ];
  let idx = 0;
  for (const [hx, hy, hz, w, d, h] of houses) {
    const g = b.nextGroup();
    b.box(hx - w * 0.5, hy - d * 0.5, hz, hx + w * 0.5, hy + d * 0.5, hz + h, WHITE_CAL, { mat: MAT_PLASTER, group: g });
    b.gableRoof(hx - w * 0.52, hy - d * 0.52, hx + w * 0.52, hy + d * 0.52, hz + h, hz + h + 0.62, TERRACOTTA, { axis: idx % 2 === 0 ? 'x' : 'y', gableColor: WHITE_CAL, group: g });
    b.windowsOnWall('y', hy + d * 0.5, hx - w * 0.35, hx + w * 0.35, hz + 0.5, hz + h - 0.25, 2, 1, { side: 1, winW: 0.26, winH: 0.42, seed: 13 + idx * 9, group: g });
    idx++;
  }

  // Iglesia de San Nicolás + plazoleta del Mirador con barandilla y farol granadino
  const gSN = b.nextGroup();
  b.box(2.2, 1.6, 0.24, 4.8, 4.4, 2.25, WHITE_CAL, { mat: MAT_PLASTER, group: gSN });
  b.gableRoof(2.15, 1.55, 4.85, 4.45, 2.25, 2.95, TERRACOTTA, { axis: 'y', gableColor: WHITE_CAL, group: gSN });
  b.box(3.8, 1.8, 2.25, 4.75, 2.75, 4.25, [226, 178, 134], { mat: MAT_BRICK, group: gSN });
  b.pyramid(4.28, 2.28, 4.25, 5.05, 0.55, 0.55, TERRACOTTA, { mat: MAT_SLATE, group: gSN });

  for (const [cx, cy, cz] of [[1.4, -0.6, 0.92], [3.6, -1.2, 0.24], [1.2, 3.6, 0.24], [-2.5, 1.6, 0.92]]) {
    cypress(b, cx, cy, cz, 2.1);
  }
  b.streetLamp(1.5, 0.8, 0.92, 1.35, true);
  b.streetLamp(1.4, 4.6, 0.24, 1.35, true);
  b.addLight(2.4, 0.8, 2.4, 6.2, [255, 212, 138], 1.05);
}

function animAlbaicin(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 5; i++) {
    const u = (t * (0.14 + (i % 3) * 0.04) + i * 0.26) % 1;
    const py = -2.2 + u * 5.8;
    dyn.pedestrian(ox + 1.45 + (i % 2) * 0.4, oy + py, oz + 0.24, Math.PI * 0.5, t * 6.2 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 8 (0, +1) — CARRERA DEL DARRO & PASEO DE LOS TRISTES (RÍO + PUENTES)
 * ============================================================================ */
function buildCarreraDarro(b) {
  b.baseSlab(6.0, 1.15, [212, 200, 180], [148, 136, 118], [92, 84, 70]);
  // Cauce del Río Darro (z = 0.18 exacto para reflejos planares 3D!) cruzando el valle
  b.box(-6.0, -2.0, 0.0, 6.0, 1.8, 0.18, [44, 152, 174], { mat: MAT_WATER, group: 44 });
  // Muros de piedra de la ribera y aceras separadas (sin solape coplanar con la calzada!)
  b.box(-6.0, -6.0, 0.0, 6.0, -1.9, 0.55, [218, 206, 184], { mat: MAT_STONE, group: 45 });
  b.box(-6.0, 1.7, 0.0, 6.0, 2.16, 0.55, [218, 206, 184], { mat: MAT_STONE, group: 45 });
  b.box(-6.0, 4.44, 0.0, 6.0, 6.0, 0.55, [218, 206, 184], { mat: MAT_STONE, group: 45 });
  b.roadSegment(-6.0, 2.3, 6.0, 4.3, 'x', { z: 0.52, zBot: 0.0 });

  // Dos puentecitos antiguos de piedra arqueados sobre el Darro (Puente del Aljibillo y Cabrera!)
  const gBr = b.nextGroup();
  for (const bx of [-2.8, 2.6]) {
    b.box(bx - 0.85, -2.1, 0.55, bx + 0.85, 1.9, 0.92, [216, 198, 168], { mat: MAT_STONE, group: gBr });
    b.box(bx - 0.90, -2.1, 0.92, bx - 0.72, 1.9, 1.24, [196, 176, 146], { mat: MAT_STONE, group: gBr });
    b.box(bx + 0.72, -2.1, 0.92, bx + 0.90, 1.9, 1.24, [196, 176, 146], { mat: MAT_STONE, group: gBr });
  }

  // Casas señoriales mudéjares y teterías en la ribera norte (reflejándose en el Río Darro!)
  const gH = b.nextGroup();
  b.box(-5.2, -5.2, 0.55, -1.0, -2.2, 3.15, [242, 224, 192], { mat: MAT_PLASTER, group: gH });
  b.gableRoof(-5.25, -5.25, -0.95, -2.15, 3.15, 3.85, TERRACOTTA, { axis: 'x', gableColor: [242, 224, 192], group: gH });
  b.windowsOnWall('y', -2.20, -4.8, -1.4, 1.1, 2.85, 3, 2, { side: 1, winW: 0.28, winH: 0.44, seed: 52, group: gH });

  b.box(0.2, -5.0, 0.55, 4.8, -2.2, 3.45, [224, 176, 134], { mat: MAT_BRICK, group: gH });
  b.gableRoof(0.15, -5.05, 4.85, -2.15, 3.45, 4.15, TERRACOTTA, { axis: 'x', gableColor: [224, 176, 134], group: gH });
  b.windowsOnWall('y', -2.20, 0.6, 4.4, 1.1, 3.1, 4, 2, { side: 1, winW: 0.28, winH: 0.46, seed: 63, group: gH });

  // Fuente del Paseo de los Tristes
  b.cylinder(0.0, 4.9, 0.55, 0.85, 0.95, 0.95, 10, [234, 224, 204], { mat: MAT_STONE, group: 48 });
  b.cylinder(0.0, 4.9, 0.72, 0.82, 0.72, 0.72, 10, [62, 184, 206], { mat: MAT_WATER, group: 48 });

  for (const [tx, ty] of [[-4.8, 4.9], [4.6, 4.9], [-0.4, -3.5]]) {
    b.tree(tx, ty, 0.55, 0.88, 'olive', tx * 3 + ty);
  }
  b.streetLamp(-2.6, 1.9, 0.55, 1.35, true);
  b.streetLamp(2.6, 1.9, 0.55, 1.35, true);
  b.addLight(0.0, -0.2, 2.2, 6.8, [255, 210, 134], 1.15);
}

function animCarreraDarro(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  dyn.fountainJets(ox, oy + 4.9, oz + 0.82, t + 0.25, 0.52, 0.72, 4, boost);
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.16 + (i % 2) * 0.04) + i * 0.24) % 1;
    const px = -4.6 + u * 9.2;
    dyn.pedestrian(ox + px, oy + 1.95, oz + 0.55, 0, t * 6.5 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 9 (+1, +1) — CATEDRAL DE GRANADA & PLAZA NUEVA
 * ============================================================================ */
function buildCatedralGranada(b) {
  b.baseSlab(6.0, 1.15, [220, 210, 190], [154, 144, 126], [96, 88, 74]);
  b.roadSegment(-6.0, 2.3, 6.0, 4.3, 'x', { z: 0.52, zBot: 0.0, crosswalkStart: true, crosswalkEnd: true });
  b.box(-6.0, -6.0, 0.0, 6.0, 2.16, 0.55, [228, 218, 198], { mat: MAT_STONE, group: 50 });
  b.box(-6.0, 4.44, 0.0, 6.0, 6.0, 0.55, [228, 218, 198], { mat: MAT_STONE, group: 50 });

  // CATEDRAL RENACENTISTA DE GRANADA (fachada monumental de tres grandes arcos de Alonso Cano!)
  const gCat = b.nextGroup();
  const whiteStone = [238, 228, 206];
  const warmStone = [222, 208, 182];
  b.box(-4.4, -4.4, 0.55, 2.6, 1.2, 4.15, whiteStone, { mat: MAT_STONE, group: gCat });
  b.gableRoof(-4.45, -4.45, 2.65, 1.25, 4.15, 4.95, TERRACOTTA, { axis: 'y', gableColor: whiteStone, group: gCat });
  // Tres grandes arcos de triunfo en fachada sur
  b.arch(-2.8, 1.18, 0.55, 1.45, 0.45, 1.25, 2.45, 0.28, [246, 238, 220], { axis: 'x', group: gCat });
  b.arch(-0.9, 1.18, 0.55, 1.65, 0.48, 1.45, 2.95, 0.30, [246, 238, 220], { axis: 'x', group: gCat });
  b.arch(1.0,  1.18, 0.55, 1.45, 0.45, 1.25, 2.45, 0.28, [246, 238, 220], { axis: 'x', group: gCat });
  // Gran cúpula blanca de la Capilla Mayor + Torre renacentista
  b.cylinder(-0.9, -1.8, 4.35, 5.45, 1.55, 1.55, 12, warmStone, { mat: MAT_STONE, group: gCat });
  b.dome(-0.9, -1.8, 5.45, 1.52, 1.38, 12, 4, [232, 224, 204], { mat: MAT_STONE, group: gCat });
  // Torre campanario oeste
  b.box(-4.4, -0.4, 4.15, -2.7, 1.2, 6.45, warmStone, { mat: MAT_STONE, group: gCat });
  b.box(-4.5, -0.5, 6.25, -2.6, 1.3, 6.58, whiteStone, { mat: MAT_STONE, group: gCat });
  b.windowsOnWall('y', 1.20, -4.1, -3.0, 4.5, 6.0, 2, 2, { side: 1, winW: 0.24, winH: 0.42, seed: 74, group: gCat });

  // Edificio histórico de Plaza Nueva (Real Chancillería) al este
  const gCh = b.nextGroup();
  b.box(3.2, -3.8, 0.55, 5.4, 1.2, 3.05, [232, 186, 134], { mat: MAT_PLASTER, group: gCh });
  b.gableRoof(3.15, -3.85, 5.45, 1.25, 3.05, 3.68, TERRACOTTA, { axis: 'y', gableColor: [232, 186, 134], group: gCh });
  b.windowsOnWall('y', 1.20, 3.5, 5.1, 1.0, 2.75, 2, 2, { side: 1, winW: 0.28, winH: 0.45, seed: 82, group: gCh });

  for (const [nx, ny] of [[-4.4, 5.1], [0.0, 5.1], [4.2, 5.1]]) {
    b.tree(nx, ny, 0.55, 0.88, 'olive', nx + ny);
  }
  b.streetLamp(-2.4, 1.9, 0.55, 1.4, true);
  b.streetLamp(2.8, 1.9, 0.55, 1.4, true);
  b.addLight(-0.9, 2.0, 3.4, 6.8, [255, 216, 146], 1.15);
}

function animCatedralGranada(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.16 + (i % 3) * 0.04) + i * 0.27) % 1;
    const px = -4.2 + u * 8.4;
    dyn.pedestrian(ox + px, oy + 1.85, oz + 0.55, 0, t * 6.5 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TRÁFICO GRANADINO COHERENTE (LAC ROJO + TAXIS VERDE/BLANCO) & VENCEJOS
 * ============================================================================ */
function animateGranadaCrossTile(dyn, t, assemble, env) {
  if (assemble < 0.78) return;

  // 1. Tráfico urbano en la Gran Vía / Paseo de los Tristes (fila sur y = +15.3 en z = 0.55, de x = -6 a +17.5)
  const laneE = 12.0 + 2.85;
  const laneW = 12.0 + 3.72;
  const vEast = [
    { type: 'grx-bus', speed: 0.055, off: 0.12, emitLight: true },
    { type: 'grx-taxi', speed: 0.072, off: 0.56, emitLight: true },
  ];
  for (const v of vEast) {
    const u = (t * v.speed + v.off) % 1;
    dyn.vehicle(-5.5 + u * 23.0, laneE, 0.54, 0, v.type, { ...env, emitLight: v.emitLight });
  }
  const vWest = [
    { type: 'grx-taxi', speed: 0.068, off: 0.28, emitLight: true },
    { type: 'ochre', speed: 0.060, off: 0.78, emitLight: false },
  ];
  for (const v of vWest) {
    const u = (t * v.speed + v.off) % 1;
    dyn.vehicle(17.5 - u * 23.0, laneW, 0.54, Math.PI, v.type, { ...env, emitLight: v.emitLight });
  }

  // 2. Bandada de vencejos sobrevolando la Torre de Comares, el Generalife y el valle del Darro
  dyn.birdFlock(0.0, -1.0, 8.8, 6.2, t, 5, 0.34, 1.1);
  dyn.birdFlock(-2.0, 9.5, 6.4, 4.6, t, 3, 0.42, 3.2);

  // 3. Fuegos opcionales si el usuario activa Modo Fiesta (🎆)
  if (env?.fireworks) {
    dyn.fireworks(t, [
      { x: 0.0, y: 0.0, z0: 6.5, zPeak: 11.8, radius: 3.1, period: 3.3, offset: 0.3 },
      { x: -10.5, y: 9.5, z0: 4.0, zPeak: 10.4, radius: 2.8, period: 3.7, offset: 1.7 },
      { x: 11.0, y: -9.5, z0: 5.0, zPeak: 11.2, radius: 2.9, period: 3.5, offset: 2.6 },
    ], Math.max(0.85, env?.nightFactor ?? 0.9));
  }
}

export const GRANADA_CITY = {
  id: 'granada',
  name: 'Granada',
  short: 'GRX',
  tileSize: TILE_SIZE,
  waterLevel: 0.18,
  mistBoost: 0.08, // Bruma alpina sutil realzando Sierra Nevada tras la Alhambra
  tiles: [
    { id: 'alhambra', title: 'La Alhambra', col: 0, row: 0, order: 0, build: buildAlhambra, anim: animAlhambra },
    { id: 'alcazaba-carlosv', title: 'Alcazaba & Carlos V', col: -1, row: 0, order: 1, build: buildAlcazabaCarlosV },
    { id: 'sierra-mulhacen', title: 'Sierra Nevada · Mulhacén', col: 0, row: -1, order: 2, build: buildSierraMulhacen },
    { id: 'sierra-veleta', title: 'Sierra Nevada · Veleta', col: -1, row: -1, order: 3, build: buildSierraVeleta },
    { id: 'generalife', title: 'El Generalife', col: 1, row: -1, order: 4, build: buildGeneralife, anim: animGeneralife },
    { id: 'sacromonte', title: 'Sacromonte', col: 1, row: 0, order: 5, build: buildSacromonte },
    { id: 'albaicin', title: 'Albaicín & San Nicolás', col: -1, row: 1, order: 6, build: buildAlbaicin, anim: animAlbaicin },
    { id: 'carrera-darro', title: 'Carrera del Darro', col: 0, row: 1, order: 7, build: buildCarreraDarro, anim: animCarreraDarro },
    { id: 'catedral-granada', title: 'Catedral & Plaza Nueva', col: 1, row: 1, order: 8, build: buildCatedralGranada, anim: animCatedralGranada },
  ],
  animateCrossTile: animateGranadaCrossTile,
};
