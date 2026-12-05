/**
 * Voxel Studio v2.1 — Ciudad Modular #02: BARCELONA (3×3 · 9 Tiles Animados)
 *
 * Distribución geográfica fiel (montaña al norte, costa mediterránea continua delante):
 *   (-1,-1) Park Güell                | (0,-1) Casa Batlló & Passeig Gràcia | (+1,-1) Torre Glòries (LED)
 *   (-1, 0) Plaça d'Espanya & Font    | (0, 0) Sagrada Familia (Inicio!)    | (+1, 0) Arc de Triomf & Ciutadella
 *   (-1,+1) Las Ramblas & Colón       | (0,+1) Port Vell & Teleférico       | (+1,+1) Barceloneta & Torre Vela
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
  [222, 74, 68], [58, 134, 208], [238, 184, 58], [72, 162, 102],
  [192, 78, 142], [236, 132, 62], [88, 92, 162], [238, 232, 220],
];

/* ============================================================================
 * TILE 5 (0, 0) — SAGRADA FAMILIA (TILE PROTAGONISTA · INICIO DE BARCELONA)
 * ============================================================================ */
function buildSagradaFamilia(b) {
  b.baseSlab(6.0, 1.15, [212, 204, 190], [148, 140, 128], [94, 84, 74]);

  // Gran avenida del Eixample al sur (y ∈ [2.2, 4.4]), calle transversal norte y enlace a Passeig de Gràcia
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });
  b.roadSegment(-1.1, -6.0, 1.1, -4.85, 'y');
  b.roadSegment(-5.4, -5.85, 5.4, -4.75, 'x');

  // Plazuela ajardinada y estanque reflectante de la Plaça de Gaudí (esquina SE)
  b.box(-4.8, -4.5, 0.0, 4.8, 2.0, 0.06, [216, 208, 194], { mat: MAT_STONE, group: 10 });
  b.box(2.1, -0.8, 0.04, 4.5, -0.58, 0.23, [214, 208, 196], { mat: MAT_STONE, group: 11 });
  b.box(2.1, 1.18, 0.04, 4.5, 1.4, 0.23, [214, 208, 196], { mat: MAT_STONE, group: 11 });
  b.box(2.1, -0.58, 0.04, 2.32, 1.18, 0.23, [214, 208, 196], { mat: MAT_STONE, group: 11 });
  b.box(4.28, -0.58, 0.04, 4.5, 1.18, 0.23, [214, 208, 196], { mat: MAT_STONE, group: 11 });
  b.box(2.32, -0.58, 0.04, 4.28, 1.18, 0.18, [44, 156, 198], { mat: MAT_WATER, group: 11 });

  // BASÍLICA DE LA SAGRADA FAMILIA
  const gSF = b.nextGroup();
  const sand = [226, 204, 168];
  const sandDark = [198, 174, 138];
  const cream = [242, 228, 200];

  // Nave principal y fachada del Nacimiento (+Y)
  b.box(-3.2, -3.8, 0.06, 2.0, 0.4, 2.75, sand, { mat: MAT_STONE, group: gSF });
  b.box(-2.8, -3.4, 2.75, 1.6, 0.0, 3.35, sandDark, { mat: MAT_STONE, group: gSF });
  // Portales gótico-modernistas + vidrieras luminosas de colores
  b.arch(-1.4, 0.32, 0.06, 1.15, 0.45, 0.95, 1.48, 0.20, cream, { axis: 'x', group: gSF });
  b.arch(-0.5, 0.32, 0.06, 1.25, 0.50, 1.10, 1.72, 0.22, cream, { axis: 'x', group: gSF });
  b.arch(0.4,  0.32, 0.06, 1.15, 0.45, 0.95, 1.48, 0.20, cream, { axis: 'x', group: gSF });

  // Vidrieras polícromas en fachadas +Y y +X (brillan con color al atardecer y de noche!)
  const stainColors = [[248, 158, 62], [68, 188, 232], [234, 86, 126], [116, 208, 92]];
  for (let i = 0; i < 4; i++) {
    const col = stainColors[i % stainColors.length];
    b.box(-2.65 + i * 1.15, 0.38, 1.75, -2.35 + i * 1.15, 0.46, 2.48, col, { mat: MAT_EMISSIVE, param: 0.52, group: gSF });
    b.box(1.98, -3.2 + i * 0.88, 1.05, 2.06, -2.9 + i * 0.88, 2.35, col, { mat: MAT_EMISSIVE, param: 0.48, group: gSF });
  }

  // 4 TORRES FUSIFORMES con pináculos de trencadís polícromo
  const towers = [
    { x: -2.2, y: 0.05, h: 6.1, pin: [228, 72, 62] },
    { x: -1.1, y: 0.15, h: 6.6, pin: [244, 194, 54] },
    { x:  0.0, y: 0.15, h: 6.6, pin: [64, 156, 224] },
    { x:  1.1, y: 0.05, h: 6.1, pin: [224, 96, 62] },
  ];
  for (const tw of towers) {
    b.cylinder(tw.x, tw.y, 2.65, tw.h, 0.44, 0.22, 10, sand, { mat: MAT_STONE, group: gSF });
    // Ranuras oscuras verticales características de las torres
    b.box(tw.x - 0.08, tw.y + 0.24, 3.2, tw.x + 0.08, tw.y + 0.38, tw.h - 0.35, [82, 70, 58], { mat: MAT_STONE, group: gSF });
    // Pináculo polícromo + esfera dorada
    b.pyramid(tw.x, tw.y, tw.h, tw.h + 1.05, 0.26, 0.26, tw.pin, { mat: MAT_PLASTER, group: gSF });
    b.box(tw.x - 0.09, tw.y - 0.09, tw.h + 1.02, tw.x + 0.09, tw.y + 0.09, tw.h + 1.20, [252, 224, 108], { mat: MAT_EMISSIVE, param: 0.65, group: gSF });
  }

  // TORRE CENTRAL DE LA VIRGEN MARÍA con la estrella luminosa de 12 puntas!
  b.cylinder(-0.55, -2.05, 3.2, 7.35, 0.78, 0.36, 12, cream, { mat: MAT_STONE, group: gSF });
  b.box(-0.82, -2.32, 7.35, -0.28, -1.78, 7.92, [255, 246, 198], { mat: MAT_EMISSIVE, param: 1.0, group: gSF });
  b.addLight(-0.55, -2.05, 7.65, 6.2, [255, 238, 178], 1.15);
  b.addLight(-0.55, 1.4, 2.2, 5.4, [255, 212, 148], 0.95);

  // Mástil vertical amarillo de la grúa en obra (¡el brazo gira animado en animSagradaFamilia!)
  const gCrane = b.nextGroup();
  b.box(-3.85, -2.65, 0.06, -3.45, -2.25, 6.85, [238, 186, 44], { mat: MAT_METAL, group: gCrane });

  // Palmeras, árboles del Eixample y farolas
  b.tree(-4.6, 1.2, 0.06, 0.90, 'park', 1);
  b.tree(4.8, -3.6, 0.06, 0.95, 'olive', 2);
  b.tree(-4.5, 5.0, 0.0, 0.86, 'park', 3);
  b.tree(4.5, 5.0, 0.0, 0.86, 'park', 4);
  b.streetLamp(-2.5, 1.9, 0.06, 1.45, true);
  b.streetLamp(2.5, 1.9, 0.06, 1.45, true);
}

function animSagradaFamilia(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Brazo de la grúa de la Sagrada Familia girando suavemente en obra!
  const craneAng = Math.sin(t * 0.45 + boost * 1.2) * 0.75 + 0.35;
  const cx = ox - 3.65, cy = oy - 2.45, cz = oz + 6.72;
  const cos = Math.cos(craneAng), sin = Math.sin(craneAng);
  dyn.box(cx - 0.14, cy - 0.14, cz, cx + 0.14, cy + 0.14, cz + 0.48, [242, 192, 46], { mat: MAT_METAL, rotZ: craneAng, group: 210 });
  // Pluma larga + contrapeso
  const bx = cx + cos * 1.15, by = cy + sin * 1.15;
  dyn.box(bx - 1.65, by - 0.10, cz + 0.08, bx + 1.65, by + 0.10, cz + 0.32, [242, 192, 46], { mat: MAT_METAL, rotZ: craneAng, group: 210 });
  // Cable y bloque de piedra colgando
  const hx = cx + cos * 2.25, hy = cy + sin * 2.25;
  dyn.box(hx - 0.03, hy - 0.03, cz - 1.45, hx + 0.03, hy + 0.03, cz + 0.08, [56, 62, 72], { mat: MAT_METAL, group: 210 });
  dyn.box(hx - 0.18, hy - 0.18, cz - 1.75, hx + 0.18, hy + 0.18, cz - 1.42, [232, 212, 178], { mat: MAT_STONE, group: 210 });

  // Visitantes haciendo fotos frente a la Sagrada Familia
  for (let i = 0; i < 8; i++) {
    const u = ((t * (0.18 + (i % 3) * 0.05) + i * 0.31) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -4.2 + (dir > 0 ? u : 1 - u) * 8.4;
    const py = 1.15 + (i % 2) * 0.52;
    dyn.pedestrian(ox + px, oy + py, oz + 0.06, dir > 0 ? 0 : Math.PI, t * 6.8 + i * 1.7, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, -1) — PARK GÜELL (ESCALINATA DEL DRAGÓN Y TRENCADÍS)
 * ============================================================================ */
function buildParkGuell(b) {
  // Base ajardinada mediterránea en terraza
  b.baseSlab(6.0, 1.15, [198, 184, 152], [142, 128, 106], [88, 78, 66]);

  const gPG = b.nextGroup();
  const stone = [218, 198, 166];
  const terra = [194, 96, 66];

  // Terraza superior (Sala Hipóstila + gran plaza panorámica elevada!)
  b.box(-4.8, -5.0, 0.0, 4.8, -0.8, 1.85, stone, { mat: MAT_STONE, topColor: [228, 214, 182], group: gPG });
  // Columnas dóricas de la Sala Hipóstila visibles bajo la terraza
  for (let x = -3.8; x <= 3.8; x += 1.25) {
    b.cylinder(x, -0.75, 0.0, 1.85, 0.22, 0.19, 8, [234, 224, 206], { mat: MAT_STONE, group: gPG });
  }
  // BANCO ONDULADO DE TRENCADÍS MULTICOLOR bordeando toda la terraza!
  const trencadis = [[62, 156, 224], [244, 196, 52], [224, 76, 64], [82, 174, 108], [244, 240, 228]];
  for (let i = 0; i < 12; i++) {
    const bx = -4.4 + i * 0.78;
    const waveY = -0.95 + Math.sin(i * 1.05) * 0.24;
    b.box(bx, waveY - 0.22, 1.85, bx + 0.74, waveY + 0.22, 2.38, trencadis[i % trencadis.length], { mat: MAT_PLASTER, group: gPG });
  }

  // Escalinata monumental central + El Dragón / Salamandra de trencadís azul y amarillo!
  for (let s = 0; s < 5; s++) {
    const zTop = 0.35 + s * 0.32;
    const y0 = 1.65 - s * 0.50;
    b.box(-1.25, y0 - 0.52, 0.0, 1.25, y0, zTop, stone, { mat: MAT_STONE, group: gPG });
  }
  // El Dragón de mosaico en el centro de la escalinata
  b.box(-0.34, 0.15, 0.85, 0.34, 0.95, 1.28, [56, 172, 216], { mat: MAT_PLASTER, topColor: [244, 202, 62], group: gPG });
  b.box(-0.22, 0.88, 1.05, 0.22, 1.18, 1.38, [228, 86, 62], { mat: MAT_PLASTER, group: gPG });

  // Dos casetas modernistas de Gaudí en la entrada (tejados con escamas + pináculos blancos/azules!)
  for (const [cx, roofCol, spireCol] of [[-3.7, terra, [64, 156, 224]], [3.7, [224, 168, 68], [236, 84, 68]]]) {
    const gC = b.nextGroup();
    b.box(cx - 1.1, 2.0, 0.0, cx + 1.1, 4.3, 1.75, [224, 214, 196], { mat: MAT_STONE, group: gC });
    b.windowsOnWall('y', 4.3, cx - 0.85, cx + 0.85, 0.55, 1.55, 2, 1, { side: 1, winW: 0.34, winH: 0.48, seed: cx * 17, group: gC });
    b.dome(cx, 3.15, 1.72, 1.22, 0.95, 10, 4, roofCol, { mat: MAT_SLATE, ribColor: [246, 242, 232], group: gC });
    b.cylinder(cx, 3.15, 2.65, 3.65, 0.24, 0.10, 8, spireCol, { mat: MAT_PLASTER, group: gC });
    b.box(cx - 0.16, 3.0, 3.62, cx + 0.16, 3.30, 3.92, [250, 246, 234], { mat: MAT_EMISSIVE, param: 0.42, group: gC });
  }

  b.addLight(0, 0.4, 2.6, 5.8, [255, 216, 146], 0.95);
  // Vegetación exuberante en la ladera
  b.tree(-4.5, -3.5, 1.85, 0.92, 'park', 11);
  b.tree(4.4, -3.4, 1.85, 0.95, 'olive', 12);
  b.tree(0.2, -3.8, 1.85, 0.85, 'palm', 13);
  b.tree(-4.8, 0.6, 0.0, 0.88, 'park', 14);
  b.tree(4.8, 0.6, 0.0, 0.88, 'autumn', 15);
  b.streetLamp(-1.9, 2.8, 0.0, 1.35, true);
  b.streetLamp(1.9, 2.8, 0.0, 1.35, false);
}

function animParkGuell(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Visitantes paseando por la terraza panorámica y junto a las casetas
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.16 + i * 0.21) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const onTerrace = i < 3;
    const px = -3.4 + (dir > 0 ? u : 1 - u) * 6.8;
    const py = onTerrace ? -2.2 + (i % 2) * 0.6 : 4.75;
    const pz = onTerrace ? 1.86 : 0.02;
    dyn.pedestrian(ox + px, oy + py, oz + pz, dir > 0 ? 0 : Math.PI, t * 6.4 + i, COATS[(i + 2) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 2 (0, -1) — CASA BATLLÓ & PASSEIG DE GRÀCIA
 * ============================================================================ */
function buildCasaBatllo(b) {
  b.baseSlab(6.0, 1.15, [202, 198, 190], [142, 138, 130], [88, 82, 76]);

  // Passeig de Gràcia bajando hacia Sagrada Familia / Eixample (+Y)
  b.roadSegment(-1.1, -6.0, 1.1, 6.0, 'y', { crosswalkStart: true, crosswalkEnd: true });

  // CASA BATLLÓ (Oeste del bulevar: fachada modernista multicolor + tejado de escamas de dragón!)
  const gCB = b.nextGroup();
  const baseWall = [226, 218, 206];
  b.box(-5.2, -3.2, 0.0, -1.85, 2.8, 4.35, baseWall, { mat: MAT_PLASTER, group: gCB });
  // Tribuna noble de piedra orgánica en planta baja/principal
  b.box(-1.88, -2.5, 0.0, -1.55, 2.1, 1.55, [238, 226, 204], { mat: MAT_STONE, group: gCB });
  // Mosaico pastel azul/verde/rosa en la fachada principal (+X mirando al Passeig de Gràcia!)
  const mosaic = [[98, 178, 218], [116, 196, 172], [238, 194, 92], [224, 128, 152]];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const my = -2.4 + c * 1.45;
      const mz = 1.75 + r * 0.82;
      b.box(-1.86, my, mz, -1.78, my + 0.92, mz + 0.54, mosaic[(r + c) % mosaic.length], { mat: MAT_PLASTER, group: gCB });
      // Ventana + balcón curvo tipo antifaz
      b.box(-1.84, my + 0.16, mz + 0.06, -1.72, my + 0.76, mz + 0.50, [62, 94, 132], { mat: MAT_GLASS, param: ((r * 4 + c) * 0.17) % 1, group: gCB });
      b.box(-1.74, my + 0.08, mz, -1.62, my + 0.84, mz + 0.16, [242, 238, 228], { mat: MAT_STONE, group: gCB });
    }
  }
  b.windowsOnWall('y', 2.8, -4.8, -2.2, 1.0, 4.0, 3, 3, { side: 1, winW: 0.34, winH: 0.48, seed: 81, group: gCB });

  // TEJADO LOMO DE DRAGÓN (escamas cerámicas azules, verdes y doradas + torre con cruz blanca!)
  const dragonCols = [[54, 146, 204], [72, 178, 142], [234, 182, 58], [218, 92, 68]];
  for (let i = 0; i < 6; i++) {
    const y0 = -3.1 + i * 0.98;
    const archH = 0.65 + Math.sin(((i + 0.5) / 6) * Math.PI) * 0.68;
    b.gableRoof(-5.15, y0, -1.85, y0 + 0.98, 4.35, 4.35 + archH, dragonCols[i % dragonCols.length], {
      axis: 'y', mat: MAT_SLATE, overhang: 0.04, group: gCB,
    });
  }
  // Torre bulbosa modernista + cruz de 4 brazos
  b.cylinder(-2.25, -2.35, 4.35, 5.75, 0.44, 0.32, 8, [238, 232, 218], { mat: MAT_STONE, group: gCB });
  b.box(-2.45, -2.42, 5.75, -2.05, -2.28, 6.28, [252, 246, 224], { mat: MAT_EMISSIVE, param: 0.65, group: gCB });

  // LA PEDRERA / CASA MILÀ (Este del bulevar: piedra crema ondulada con chimeneas escultóricas!)
  const gPed = b.nextGroup();
  const crema = [234, 224, 204];
  for (let layer = 0; layer < 4; layer++) {
    const z0 = layer * 1.02;
    const wave = Math.sin(layer * 1.5) * 0.14;
    b.box(1.85 + wave, -3.4, z0, 5.15, 2.9, z0 + 0.96, crema, { mat: MAT_STONE, group: gPed });
  }
  b.windowsOnWall('x', 1.85, -3.0, 2.5, 0.85, 3.85, 5, 3, { side: -1, winW: 0.34, winH: 0.48, seed: 112, group: gPed });
  b.windowsOnWall('x', 5.15, -3.0, 2.5, 0.85, 3.85, 5, 3, { side: 1, winW: 0.34, winH: 0.48, seed: 116, group: gPed });
  b.windowsOnWall('y', 2.9, 2.2, 4.8, 0.85, 3.85, 3, 3, { side: 1, winW: 0.34, winH: 0.48, seed: 119, group: gPed });
  // Guerreros/chimeneas escultóricas en la azotea de La Pedrera
  for (const [cx, cy] of [[2.5, -2.2], [4.2, -1.6], [2.7, 1.5], [4.3, 1.8]]) {
    b.cylinder(cx, cy, 4.05, 4.92, 0.24, 0.16, 6, [218, 208, 188], { mat: MAT_STONE, group: gPed });
  }

  // Farolas modernistas del Passeig de Gràcia + árboles
  b.tree(-2.4, 4.4, 0.0, 0.88, 'park', 21);
  b.tree(2.6, 4.4, 0.0, 0.88, 'park', 22);
  b.tree(-2.6, -4.6, 0.0, 0.88, 'park', 23);
  b.tree(2.6, -4.6, 0.0, 0.88, 'park', 24);
  b.streetLamp(-1.45, -1.5, 0.0, 1.45, true);
  b.streetLamp(1.45, 1.5, 0.0, 1.45, true);
}

function animCasaBatllo(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.19 + i * 0.25) % 1);
    const py = -4.5 + (i % 2 === 0 ? u : 1 - u) * 9.0;
    const px = i < 2 ? -1.48 : 1.48;
    dyn.pedestrian(ox + px, oy + py, oz + 0.02, i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.0 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 3 (+1, -1) — TORRE GLÒRIES (AGBAR · MATRIZ LED NOCTURNA AZUL Y MAGENTA!)
 * ============================================================================ */
function buildTorreGlories(b) {
  b.baseSlab(6.0, 1.15, [196, 198, 202], [138, 140, 146], [86, 84, 82]);

  // Parque urbano moderno alrededor de la torre + avenida lateral
  b.box(-5.2, -5.2, 0.0, 5.2, 5.2, 0.04, [198, 196, 190], { mat: MAT_STONE, group: 30 });
  b.box(-4.8, 1.8, 0.04, -1.2, 4.8, 0.10, [78, 144, 76], { mat: MAT_FOLIAGE, group: 31 });
  b.box(1.8, -4.8, 0.04, 4.8, -1.2, 0.10, [78, 144, 76], { mat: MAT_FOLIAGE, group: 31 });

  // TORRE GLÒRIES (silueta ojival / bala inconfundible en anillos azul, rojo y cristal!)
  const gTG = b.nextGroup();
  const baseRings = [
    { z0: 0.0,  z1: 1.5, r0: 2.05, r1: 2.02, col: [176, 54, 78] },
    { z0: 1.5,  z1: 3.0, r0: 2.02, r1: 1.98, col: [142, 62, 118] },
    { z0: 3.0,  z1: 4.5, r0: 1.98, r1: 1.88, col: [72, 96, 168] },
    { z0: 4.5,  z1: 6.0, r0: 1.88, r1: 1.62, col: [64, 134, 202] },
    { z0: 6.0,  z1: 7.3, r0: 1.62, r1: 1.12, col: [112, 178, 228] },
  ];
  for (let i = 0; i < baseRings.length; i++) {
    const rg = baseRings[i];
    b.cylinder(0.0, -0.3, rg.z0, rg.z1, rg.r0, rg.r1, 16, rg.col, {
      mat: MAT_CURTAIN_GLASS, param: 0.08 + i * 0.06, group: gTG,
    });
  }
  // Cúpula transparente superior ovalada
  b.dome(0.0, -0.3, 7.25, 1.12, 1.35, 16, 5, [156, 208, 242], { mat: MAT_CURTAIN_GLASS, param: 0.72, group: gTG });

  // Edificio de diseño / museo vecino en esquina sur-este con ventanales en ambas fachadas
  const gDis = b.nextGroup();
  b.box(1.9, 1.8, 0.0, 4.9, 4.7, 1.85, [118, 126, 138], { mat: MAT_METAL, group: gDis });
  b.windowsOnWall('y', 4.7, 2.2, 4.6, 0.55, 1.55, 3, 1, { side: 1, winW: 0.45, winH: 0.55, seed: 131, group: gDis });
  b.windowsOnWall('x', 4.9, 2.1, 4.4, 0.55, 1.55, 3, 1, { side: 1, winW: 0.45, winH: 0.55, seed: 137, group: gDis });

  b.addLight(0, -0.3, 4.2, 7.2, [196, 98, 255], 1.15);
  b.tree(-3.6, 3.2, 0.10, 0.92, 'park', 31);
  b.tree(-2.2, 3.8, 0.10, 0.84, 'autumn', 32);
  b.tree(3.4, -3.2, 0.10, 0.90, 'park', 33);
  b.streetLamp(-2.8, 0.8, 0.04, 1.45, true);
  b.streetLamp(2.8, 0.8, 0.04, 1.45, false);
}

function animTorreGlories(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  const night = env?.nightFactor || 0;
  // Bandas LED animadas recorriendo la Torre Glòries de noche (azul cian + magenta + rojo!)
  if (night > 0.25) {
    const wave = (t * (0.9 + boost * 1.4)) % 1;
    const ledBands = [
      { z: 1.6 + wave * 1.2, r: 2.04, col: [255, 62, 136] },
      { z: 3.4 + ((wave + 0.35) % 1) * 1.3, r: 1.94, col: [68, 212, 255] },
      { z: 5.2 + ((wave + 0.7) % 1) * 1.2, r: 1.72, col: [186, 96, 255] },
    ];
    for (const lb of ledBands) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + t * 0.25;
        const lx = ox + Math.cos(a) * lb.r;
        const ly = oy - 0.3 + Math.sin(a) * lb.r;
        dyn.box(lx - 0.16, ly - 0.16, oz + lb.z, lx + 0.16, ly + 0.16, oz + lb.z + 0.28, lb.col, {
          mat: MAT_EMISSIVE, param: 0.85 * night, rotZ: a, group: 225,
        });
      }
    }
  }
  // Peatones por la plaza de las Glòries
  for (let i = 0; i < 4; i++) {
    const a = t * 0.32 + i * 1.57;
    dyn.pedestrian(ox + Math.cos(a) * 3.1, oy - 0.3 + Math.sin(a) * 3.1, oz + 0.04, a + Math.PI * 0.5, t * 6.8 + i, COATS[(i + 5) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 4 (-1, 0) — PLAÇA D'ESPANYA, TORRES VENECIANES Y FONT MÀGICA
 * ============================================================================ */
function buildPlacaEspanya(b) {
  b.baseSlab(6.0, 1.15, [206, 200, 188], [146, 138, 128], [92, 84, 74]);

  // Gran Via continuando hacia Sagrada Familia (+X) con rotonda CENTRADA en (0.0, 3.3)!
  b.roadSegment(-6.0, 2.2, -2.4, 4.4, 'x', { crosswalkStart: true });
  b.roadSegment(2.4, 2.2, 6.0, 4.4, 'x', { crosswalkEnd: true });
  b.cylinder(0.0, 3.3, 0.0, 0.05, 3.25, 3.25, 24, [184, 180, 172], { mat: MAT_STONE, group: 253 });
  b.cylinder(0.0, 3.3, 0.0, 0.062, 3.08, 3.08, 24, [72, 76, 84], { mat: MAT_ROAD, group: 252 });

  // FUENTE MONUMENTAL CENTRADA en Plaça d'Espanya (0.0, 3.3)
  const gFnt = b.nextGroup();
  b.cylinder(0.0, 3.3, 0.05, 0.20, 1.58, 1.58, 18, [222, 214, 198], { mat: MAT_STONE, group: gFnt });
  b.cylinder(0.0, 3.3, 0.20, 0.34, 1.58, 1.58, 18, [226, 218, 204], { mat: MAT_STONE, noTop: true, doubleSided: true, group: gFnt });
  b.cylinder(0.0, 3.3, 0.20, 0.28, 1.44, 1.44, 18, [48, 166, 206], { mat: MAT_WATER, group: gFnt });
  // Obelisco/escultura clásica en el centro de la fuente
  b.cylinder(0.0, 3.3, 0.26, 1.45, 0.42, 0.22, 8, [238, 232, 216], { mat: MAT_STONE, group: gFnt });
  b.pyramid(0.0, 3.3, 1.45, 1.95, 0.24, 0.24, [238, 196, 82], { mat: MAT_METAL, group: gFnt });

  // LAS DOS TORRES VENECIANES (ladrillo rojo + galería blanca superior + tejado piramidal!)
  const brick = [184, 78, 56];
  const cream = [238, 232, 218];
  for (const tx of [-2.25, 2.25]) {
    const gT = b.nextGroup();
    b.box(tx - 0.62, -1.25, 0.0, tx + 0.62, -0.02, 0.85, cream, { mat: MAT_STONE, group: gT });
    b.box(tx - 0.54, -1.18, 0.85, tx + 0.54, -0.10, 3.85, brick, { mat: MAT_BRICK, group: gT });
    // Galería blanca con arcos arriba
    b.box(tx - 0.58, -1.22, 3.85, tx + 0.58, -0.06, 4.55, cream, { mat: MAT_STONE, group: gT });
    b.box(tx - 0.24, -0.06, 3.98, tx + 0.24, -0.01, 4.42, [46, 52, 66], { mat: MAT_GLASS, param: 0.2, group: gT });
    b.pyramid(tx, -0.64, 4.55, 5.55, 0.64, 0.64, [154, 72, 54], { mat: MAT_SLATE, group: gT });
  }

  // FONT MÀGICA DE MONTJUÏC + PALAU NACIONAL (al fondo norte del tile!)
  const gMNAC = b.nextGroup();
  // Estanque elíptico de la Font Màgica
  b.box(-2.4, -3.5, 0.0, 2.4, -1.8, 0.24, cream, { mat: MAT_STONE, group: gMNAC });
  b.box(-2.12, -3.22, 0.04, 2.12, -2.08, 0.26, [52, 164, 206], { mat: MAT_WATER, group: gMNAC });
  // Fachada y cúpula del Museu Nacional (MNAC) en la colina norte
  b.box(-3.8, -5.3, 0.0, 3.8, -3.9, 2.35, [224, 212, 192], { mat: MAT_STONE, group: gMNAC });
  b.dome(0.0, -4.6, 2.35, 1.15, 1.15, 12, 4, [126, 134, 146], { mat: MAT_SLATE, ribColor: cream, group: gMNAC });
  b.windowsOnWall('y', -3.88, -3.4, 3.4, 0.75, 2.05, 6, 2, { side: 1, winW: 0.28, winH: 0.44, seed: 61, group: gMNAC });

  b.addLight(0.0, -2.65, 1.3, 5.5, [255, 118, 218], 1.1);
  b.addLight(0.0, 3.3, 1.1, 4.8, [128, 218, 255], 0.9);
  b.tree(-4.7, -2.5, 0.0, 0.92, 'park', 41);
  b.tree(4.7, -2.5, 0.0, 0.92, 'park', 42);
  b.streetLamp(-4.2, 1.8, 0.0, 1.4, true);
  b.streetLamp(4.2, 1.8, 0.0, 1.4, false);
}

function animPlacaEspanya(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // Chorros luminosos multicolor de la Font Màgica de Montjuïc!
  const colors = [[255, 108, 196], [88, 224, 255], [255, 214, 92], [164, 124, 255]];
  for (let k = 0; k < 6; k++) {
    const phase = (t * 2.1 + k * 0.18) % 1;
    const x = ox - 1.5 + k * 0.6;
    const h = (0.55 + Math.sin(phase * Math.PI) * (0.65 + boost * 0.45));
    const col = colors[(k + Math.floor(t * 0.8)) % colors.length];
    dyn.box(x - 0.09, oy - 2.74, oz + 0.26, x + 0.09, oy - 2.56, oz + 0.26 + h, col, {
      mat: MAT_EMISSIVE, param: 0.55 + nightFactor * 0.45, group: 230,
    });
  }
  // Taxi de Barcelona rodeando la rotonda centrada de Plaça d'Espanya (0.0, 3.3)
  const carA = -t * 0.76;
  const rx = ox + Math.cos(carA) * 2.34;
  const ry = oy + 3.3 + Math.sin(carA) * 2.34;
  dyn.vehicle(rx, ry, oz + 0.065, carA - Math.PI * 0.5, 'bcn-taxi', { weather, nightFactor, emitLight: true });

  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.18 + i * 0.25) % 1);
    const px = -3.8 + (i % 2 === 0 ? u : 1 - u) * 7.6;
    dyn.pedestrian(ox + px, oy - 1.55, oz + 0.02, i % 2 === 0 ? 0 : Math.PI, t * 6.5 + i, COATS[(i + 3) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 6 (+1, 0) — ARC DE TRIOMF & PARC DE LA CIUTADELLA
 * ============================================================================ */
function buildArcTriomf(b) {
  b.baseSlab(6.0, 1.15, [212, 198, 176], [148, 136, 120], [92, 82, 72]);

  // Gran avenida Eixample al sur (y ∈ [2.2, 4.4])
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });

  // Paseo de Lluís Companys de ladrillo/tierra flanqueado por palmeras
  b.box(-2.1, -5.6, 0.0, 2.1, 2.0, 0.05, [224, 206, 174], { mat: MAT_STONE, group: 60 });

  // ARC DE TRIOMF (ladrillo rojo neomudéjar icónico con gran arco central + remates cerámicos!)
  const gArc = b.nextGroup();
  const brick = [188, 76, 54];
  const cream = [238, 228, 208];
  const py = -1.6;
  b.arch(0.0, py, 0.05, 3.85, 1.55, 2.35, 3.65, 0.92, brick, { axis: 'x', atticH: 0.72, mat: MAT_BRICK, group: gArc });
  // Friso esculpido en piedra crema + corona de almenas mudéjares
  b.box(-2.05, py - 0.84, 3.65, 2.05, py + 0.84, 4.02, cream, { mat: MAT_STONE, group: gArc });
  b.box(-1.95, py - 0.78, 4.02, 1.95, py + 0.78, 4.48, brick, { mat: MAT_BRICK, group: gArc });
  // Escudo central dorado + 4 torretas de esquina
  b.box(-0.34, py + 0.72, 3.72, 0.34, py + 0.90, 4.35, [238, 196, 76], { mat: MAT_METAL, group: gArc });
  for (const dx of [-1.75, 1.75]) {
    b.box(dx - 0.24, py - 0.65, 4.48, dx + 0.24, py + 0.65, 4.92, brick, { mat: MAT_BRICK, group: gArc });
    b.pyramid(dx, py, 4.92, 5.42, 0.30, 0.30, [62, 134, 198], { mat: MAT_PLASTER, group: gArc });
  }
  b.addLight(0, py + 1.2, 2.6, 5.8, [255, 212, 138], 1.05);

  // Jardines laterales del Parc de la Ciutadella + cascada ornamental
  b.box(-5.3, -4.8, 0.0, -2.5, 1.5, 0.08, [78, 142, 74], { mat: MAT_FOLIAGE, group: 62 });
  b.box(2.5, -4.8, 0.0, 5.3, 1.5, 0.08, [78, 142, 74], { mat: MAT_FOLIAGE, group: 62 });
  for (const ty of [-4.2, -0.4, 0.9]) {
    b.tree(-3.6, ty, 0.08, 0.90, 'palm', ty + 1);
    b.tree(3.6, ty, 0.08, 0.90, 'palm', ty + 5);
  }
  b.streetLamp(-2.1, 0.6, 0.05, 1.45, true);
  b.streetLamp(2.1, 0.6, 0.05, 1.45, true);
  b.bench(-2.1, -3.5, 0.05, 'y');
  b.bench(2.1, -3.5, 0.05, 'y');
}

function animArcTriomf(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Gente paseando bajo el Arc de Triomf
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.20 + i * 0.19) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const py = -4.8 + (dir > 0 ? u : 1 - u) * 6.4;
    const px = -0.75 + (i % 3) * 0.75;
    dyn.pedestrian(ox + px, oy + py, oz + 0.05, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.2 + i, COATS[(i + 1) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 7 (-1, +1) — LAS RAMBLAS & MONUMENTO A COLÓN
 * ============================================================================ */
function buildRamblasColon(b) {
  b.baseSlab(6.0, 1.15, [198, 192, 182], [142, 136, 126], [88, 82, 74]);

  // Bulevar central peatonal de Las Ramblas (norte → sur hasta la rotonda de Colón)
  b.box(-1.55, -5.8, 0.0, 1.55, 0.2, 0.08, [218, 210, 196], { mat: MAT_STONE, group: 70 });
  // Calzadas laterales bajando por Las Ramblas
  b.roadSegment(-2.75, -5.8, -1.65, 1.5, 'y');
  b.roadSegment(1.65, -5.8, 2.75, 1.5, 'y');

  // ROTONDA CENTRADA DEL MONUMENTO A COLÓN en (0.0, 2.6)
  b.cylinder(0.0, 2.6, 0.0, 0.05, 3.05, 3.05, 22, [184, 180, 172], { mat: MAT_STONE, group: 253 });
  b.cylinder(0.0, 2.6, 0.0, 0.062, 2.88, 2.88, 22, [72, 76, 84], { mat: MAT_ROAD, group: 252 });

  // MONUMENTO A COLÓN (pedestal octogonal con leones + columna corintia de hierro + estatua dorada!)
  const gCol = b.nextGroup();
  b.cylinder(0.0, 2.6, 0.06, 0.72, 1.18, 0.92, 8, [214, 206, 192], { mat: MAT_STONE, group: gCol });
  b.cylinder(0.0, 2.6, 0.72, 1.25, 0.72, 0.56, 8, [86, 76, 68], { mat: MAT_METAL, group: gCol });
  b.cylinder(0.0, 2.6, 1.25, 5.15, 0.28, 0.22, 10, [68, 74, 84], { mat: MAT_METAL, group: gCol });
  b.cylinder(0.0, 2.6, 5.15, 5.48, 0.42, 0.36, 10, [222, 184, 78], { mat: MAT_METAL, group: gCol });
  b.box(-0.14, 2.46, 5.48, 0.14, 2.74, 6.18, [242, 204, 86], { mat: MAT_EMISSIVE, param: 0.45, group: gCol });

  // Edificios clásicos modernistas y coloridos flanqueando Las Ramblas (lado oeste para no tapar vista)
  const gFac = b.nextGroup();
  b.box(-5.2, -5.2, 0.0, -3.1, -1.5, 3.25, [224, 178, 128], { mat: MAT_PLASTER, group: gFac });
  b.gableRoof(-5.2, -5.2, -3.1, -1.5, 3.25, 3.85, [164, 78, 56], { axis: 'y', mat: MAT_SLATE, group: gFac });
  b.windowsOnWall('x', -3.1, -4.9, -1.8, 0.85, 3.0, 3, 3, { side: 1, winW: 0.30, winH: 0.46, seed: 141, group: gFac });

  b.box(-5.2, -1.3, 0.0, -3.1, 2.4, 2.85, [206, 106, 84], { mat: MAT_BRICK, group: gFac });
  b.windowsOnWall('x', -3.1, -1.0, 2.1, 0.75, 2.6, 3, 2, { side: 1, winW: 0.30, winH: 0.46, seed: 152, group: gFac });

  // Puestos de flores coloridos en el paseo central de Las Ramblas!
  for (const [fy, col] of [[-4.0, [232, 74, 96]], [-1.6, [246, 198, 54]]]) {
    b.box(-0.55, fy - 0.42, 0.08, 0.55, fy + 0.42, 0.58, [74, 146, 82], { mat: MAT_FOLIAGE, topColor: col, group: 74 });
    b.box(-0.62, fy - 0.48, 0.88, 0.62, fy + 0.48, 1.02, [244, 238, 224], { mat: MAT_PLASTER, group: 74 });
  }

  b.tree(-1.05, -2.8, 0.08, 0.82, 'park', 71);
  b.tree(1.05, -2.8, 0.08, 0.82, 'park', 72);
  b.tree(4.2, -3.8, 0.0, 0.90, 'palm', 73);
  b.tree(4.4, -0.6, 0.0, 0.90, 'palm', 74);
  b.streetLamp(1.2, -0.5, 0.08, 1.4, true);
  b.streetLamp(-1.2, -4.8, 0.08, 1.4, true);
  b.addLight(0, 2.6, 1.8, 5.2, [255, 218, 148], 0.95);
}

function animRamblasColon(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // Taxis de Barcelona girando en la rotonda del Monumento a Colón
  for (let k = 0; k < 2; k++) {
    const a = -t * 0.74 + k * Math.PI;
    const rx = ox + Math.cos(a) * 2.15;
    const ry = oy + 2.6 + Math.sin(a) * 2.15;
    dyn.vehicle(rx, ry, oz + 0.065, a - Math.PI * 0.5, k === 0 ? 'bcn-taxi' : 'bcn-bus', { weather, nightFactor, emitLight: true });
  }
  // Peatones paseando por Las Ramblas
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.21 + i * 0.17) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const py = -5.2 + (dir > 0 ? u : 1 - u) * 5.0;
    const px = -0.85 + (i % 3) * 0.85;
    dyn.pedestrian(ox + px, oy + py, oz + 0.08, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.2 + i, COATS[(i + 4) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 8 (0, +1) — PORT VELL & TELEFÉRICO DEL PUERTO (MAR CONTINUO + CABINA!)
 * ============================================================================ */
function buildPortVell(b) {
  // Base costera con piedra de muelle al norte y MAR MEDITERRÁNEO continuo al sur/este!
  b.baseSlab(6.0, 1.15, [42, 146, 192], [142, 138, 130], [74, 86, 98]);

  // Muelle norte del Moll de la Fusta (z = 0.24)
  b.box(-6.0, -6.0, 0.0, 6.0, -1.6, 0.24, [212, 204, 190], { mat: MAT_STONE, group: 80 });
  // Superficie de MAR MEDITERRÁNEO vivo (y ∈ [-1.6, +6.0], conecta exacto con la Barceloneta en x=+6!)
  b.box(-6.0, -1.6, 0.02, 6.0, 6.0, 0.14, [36, 144, 194], { mat: MAT_WATER, group: 81 });

  // Pasarela de madera ondulada de la Rambla de Mar sobre el puerto
  b.box(-3.6, -1.8, 0.16, -2.3, 2.8, 0.28, [166, 118, 74], { mat: MAT_STONE, group: 82 });
  b.box(-2.3, 1.6, 0.16, 1.8, 2.8, 0.28, [166, 118, 74], { mat: MAT_STONE, group: 82 });

  // TORRE METÁLICA DEL TELEFÉRICO DEL PUERTO (Torre de Jaume I, hierro rojo/gris icónico!)
  const gPy = b.nextGroup();
  const iron = [156, 62, 54];
  const steel = [64, 72, 84];
  b.box(1.4, -1.4, 0.14, 3.0, 0.2, 0.55, [196, 190, 178], { mat: MAT_STONE, group: gPy });
  // 4 patas en celosía convergiendo hacia lo alto
  for (const [dx, dy] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    b.box(2.2 + dx - 0.10, -0.6 + dy - 0.10, 0.55, 2.2 + dx + 0.10, -0.6 + dy + 0.10, 5.25, iron, {
      mat: MAT_METAL, skewX: -dx * 0.52, skewY: -dy * 0.52, group: gPy,
    });
  }
  b.box(1.65, -1.15, 5.15, 2.75, -0.05, 5.45, steel, { mat: MAT_METAL, group: gPy });
  b.box(1.95, -0.85, 5.45, 2.45, -0.35, 6.25, iron, { mat: MAT_METAL, group: gPy });
  b.box(2.08, -0.72, 6.25, 2.32, -0.48, 6.52, [255, 86, 78], { mat: MAT_EMISSIVE, param: 0.9, group: gPy });

  // Cable aéreo del teleférico extendiéndose desde la torre hacia el oeste (-X) y hacia la Barceloneta (+X)
  b.box(-5.8, -0.64, 5.28, 6.0, -0.56, 5.36, [44, 48, 56], { mat: MAT_METAL, group: gPy });

  // Palmeras del Moll de la Fusta y farolas marítimas
  for (const px of [-4.6, -1.2, 4.4]) {
    b.tree(px, -3.6, 0.24, 0.92, 'palm', px + 10);
  }
  b.streetLamp(-3.2, -2.1, 0.24, 1.4, true);
  b.streetLamp(3.8, -2.1, 0.24, 1.4, true);
  b.bench(-0.2, -2.6, 0.24, 'x');
}

function animPortVell(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // CABINA ROJA DEL TELEFÉRICO DEL PUERTO cruzando suavemente por el cable aéreo!
  const u = 0.5 + 0.5 * Math.sin(t * 0.52);
  const cx = ox - 4.8 + u * 9.8;
  const cy = oy - 0.60;
  const cz = oz + 4.35;
  dyn.box(cx - 0.05, cy - 0.05, cz + 0.52, cx + 0.05, cy + 0.05, cz + 0.96, [48, 54, 64], { mat: MAT_METAL, group: 238 });
  dyn.box(cx - 0.36, cy - 0.24, cz, cx + 0.36, cy + 0.24, cz + 0.52, [216, 46, 48], { mat: MAT_ACTOR, group: 238 });
  dyn.box(cx - 0.28, cy - 0.26, cz + 0.22, cx + 0.28, cy + 0.26, cz + 0.44, [255, 232, 162], {
    mat: MAT_EMISSIVE, param: 0.45 + nightFactor * 0.55, group: 238,
  });

  // 2 veleros amarrados / navegando en Port Vell
  dyn.sailboat(ox - 4.4, oy + 3.6 + Math.sin(t * 0.7) * 0.4, oz + 0.13, 0.35, t, [242, 244, 248], [250, 246, 236]);
  dyn.sailboat(ox + 3.6 + Math.cos(t * 0.45) * 0.9, oy + 3.8 + Math.sin(t * 0.45) * 0.6, oz + 0.13, Math.atan2(Math.cos(t * 0.45) * 0.6, -Math.sin(t * 0.45) * 0.9), t, [68, 128, 186], [250, 244, 230]);

  // Paseantes por la Rambla de Mar
  for (let i = 0; i < 4; i++) {
    const pu = ((t * 0.19 + i * 0.26) % 1);
    const px = -4.8 + (i % 2 === 0 ? pu : 1 - pu) * 9.6;
    dyn.pedestrian(ox + px, oy - 2.9 + (i % 2) * 0.5, oz + 0.24, i % 2 === 0 ? 0 : Math.PI, t * 6.8 + i, COATS[(i + 5) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 9 (+1, +1) — PLAYA DE LA BARCELONETA & TORRE VELA (COSTA MEDITERRÁNEA)
 * ============================================================================ */
function buildBarceloneta(b) {
  b.baseSlab(6.0, 1.15, [232, 206, 152], [148, 138, 122], [86, 82, 74]);

  // Paseo marítimo de piedra al norte + ARENA DORADA + MAR MEDITERRÁNEO continuo con Port Vell!
  b.box(-6.0, -6.0, 0.0, 6.0, -3.8, 0.24, [212, 206, 194], { mat: MAT_STONE, group: 90 });
  b.box(-6.0, -3.8, 0.0, 6.0, -1.6, 0.18, [236, 210, 152], { mat: MAT_STONE, group: 91 });
  // Mar Mediterráneo exactamente a la misma cota (y ∈ [-1.6, +6.0], z = 0.14) que Port Vell!
  b.box(-6.0, -1.6, 0.02, 6.0, 6.0, 0.14, [36, 144, 194], { mat: MAT_WATER, group: 92 });
  // Espuma blanca de la orilla
  b.box(-6.0, -1.68, 0.14, 6.0, -1.32, 0.17, [234, 246, 252], { mat: MAT_PLASTER, group: 92 });

  // Torre de Sant Sebastià (anclaje del teleférico del puerto conectando el cable desde Port Vell!)
  const gSS = b.nextGroup();
  b.box(-5.65, -1.05, 0.14, -4.65, -0.15, 0.48, [196, 190, 178], { mat: MAT_STONE, group: gSS });
  for (const [dx, dy] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) {
    b.box(-5.15 + dx - 0.08, -0.60 + dy - 0.08, 0.48, -5.15 + dx + 0.08, -0.60 + dy + 0.08, 5.25, [156, 62, 54], {
      mat: MAT_METAL, skewX: -dx * 0.48, skewY: -dy * 0.48, group: gSS,
    });
  }
  b.box(-5.52, -0.98, 5.15, -4.78, -0.22, 5.42, [64, 72, 84], { mat: MAT_METAL, group: gSS });
  b.box(-6.0, -0.64, 5.28, -5.15, -0.56, 5.36, [44, 48, 56], { mat: MAT_METAL, group: gSS });

  // Sombrillas playeras de colores en la arena de la Barceloneta
  const umbCols = [[224, 68, 62], [62, 156, 218], [244, 194, 54], [74, 174, 108]];
  for (let i = 0; i < 4; i++) {
    const ux = -4.2 + i * 2.15;
    const uy = -2.65 + (i % 2) * 0.45;
    b.box(ux - 0.03, uy - 0.03, 0.18, ux + 0.03, uy + 0.03, 0.85, [186, 168, 140], { mat: MAT_STONE, group: 93 });
    b.pyramid(ux, uy, 0.80, 1.12, 0.56, 0.56, umbCols[i], { mat: MAT_PLASTER, group: 93 });
  }

  // TORRE VELA (icónica silueta curva acristalada plateada-azul sobre el espigón del mar!)
  const gVela = b.nextGroup();
  // Espigón de piedra adentrándose en el Mediterráneo
  b.box(1.4, -1.8, 0.04, 5.2, 4.4, 0.28, [202, 196, 186], { mat: MAT_STONE, group: gVela });
  // Base podio acristalado
  b.box(2.0, -0.6, 0.28, 4.6, 3.4, 0.95, [224, 228, 234], { mat: MAT_STONE, group: gVela });
  // Silueta de vela curva en 7 niveles decrecientes hacia lo alto (muro cortina con oficinas/habitaciones iluminadas!)
  const levels = 7;
  for (let k = 0; k < levels; k++) {
    const u = k / levels;
    const z0 = 0.95 + k * 0.82;
    const z1 = z0 + 0.82;
    const lenY = 3.4 * (1 - u * 0.72);
    const y0 = 0.15 + u * 0.35;
    const y1 = y0 + lenY;
    b.box(2.75, y0, z0, 3.85, y1, z1, [142, 186, 218], {
      mat: MAT_CURTAIN_GLASS, param: 0.06 + k * 0.05, group: gVela,
    });
    // Filo plateado curvado de la vela
    b.box(2.70, y0 - 0.08, z0, 3.90, y0 + 0.06, z1, [226, 232, 240], { mat: MAT_METAL, group: gVela });
  }
  b.addLight(3.3, 1.4, 3.6, 5.8, [164, 214, 255], 0.95);

  // Palmeras en el paseo marítimo de la Barceloneta
  for (const px of [-4.6, -1.6, 1.4, 4.5]) {
    b.tree(px, -4.8, 0.24, 0.92, 'palm', px + 25);
  }
  b.streetLamp(-3.2, -4.1, 0.24, 1.4, true);
  b.streetLamp(2.8, -4.1, 0.24, 1.4, false);
}

function animBarceloneta(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Veleros deslizándose por el mar Mediterráneo frente a la Barceloneta
  const a1 = t * 0.38;
  dyn.sailboat(ox - 2.4 + Math.cos(a1) * 1.8, oy + 2.6 + Math.sin(a1) * 1.2, oz + 0.13, Math.atan2(Math.cos(a1) * 1.2, -Math.sin(a1) * 1.8), t, [242, 244, 248], [248, 92, 82]);
  dyn.sailboat(ox - 0.5 - Math.sin(t * 0.32) * 1.4, oy + 4.4, oz + 0.13, Math.cos(t * 0.32) > 0 ? Math.PI : 0, t, [244, 240, 232], [250, 246, 236]);

  // Paseantes / corredores por el Paseo Marítimo
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.22 + i * 0.25) % 1);
    const px = -5.0 + (i % 2 === 0 ? u : 1 - u) * 10.0;
    dyn.pedestrian(ox + px, oy - 4.7 + (i % 2) * 0.4, oz + 0.24, i % 2 === 0 ? 0 : Math.PI, t * 7.8 + i, COATS[(i + 6) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * RUTAS COHERENTES DE TRÁFICO EN BARCELONA (0 choques, taxis negros y amarillos!)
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

// Arco suave alrededor de Plaça d'Espanya centrada en mundo (-12.0, 3.3) con radio 2.34
function makeEspanyaArc(eastbound) {
  const pts = [];
  const cx = -12.0, cy = 3.3, r = 2.34;
  const steps = 10;
  if (eastbound) {
    const a0 = Math.PI - 0.22, a1 = 0.22;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  } else {
    const a0 = -0.22, a1 = -Math.PI + 0.22;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

// 1. Eje Este-Oeste Gran Via / Eixample (sentido Este): Plaça Espanya (arco sur) → Sagrada Familia → Arc de Triomf
const BCN_EASTBOUND = buildPolyline([
  [-17.5, 3.82],
  [-14.8, 3.82],
  ...makeEspanyaArc(true),
  [-9.2, 3.82],
  [17.5, 3.82],
]);

// 2. Eje Este-Oeste (sentido Oeste): Arc de Triomf → Sagrada Familia → Plaça Espanya (arco norte)
const BCN_WESTBOUND = buildPolyline([
  [17.5, 2.78],
  [-9.2, 2.78],
  ...makeEspanyaArc(false),
  [-14.8, 2.78],
  [-17.5, 2.78],
]);

// 3. Eje Norte Passeig de Gràcia ↔ Calle transversal detrás de Sagrada Familia (giro en T limpio!)
const BCN_GRACIA_LOOP = buildPolyline([
  [-0.52, -17.3],
  [-0.52, -6.05],
  [-0.95, -5.58],
  [-4.65, -5.58],
  [-4.95, -5.30],
  [-4.65, -5.02],
  [4.55, -5.02],
  [4.85, -5.30],
  [4.55, -5.58],
  [0.95, -5.58],
  [0.52, -6.05],
  [0.52, -17.3],
  [0.00, -17.5],
  [-0.52, -17.3],
]);

/* ============================================================================
 * DEFINICIÓN COMPLETA DE LA CIUDAD MODULAR: BARCELONA (3×3)
 * ============================================================================ */

export const BARCELONA_CITY = {
  id: 'barcelona',
  name: 'Barcelona',
  subtitle: '9 iconos conectados desde la Sagrada Familia · Costa, teleférico y taxis en vivo',
  defaultStyle: 'hora-dorada',
  tileSize: TILE_SIZE,
  tiles: [
    { id: 'sagrada-familia', title: 'Sagrada Familia',            col:  0, row:  0, order: 0, build: buildSagradaFamilia, anim: animSagradaFamilia },
    { id: 'placa-espanya',   title: "Plaça d'Espanya & Font",     col: -1, row:  0, order: 1, build: buildPlacaEspanya,   anim: animPlacaEspanya },
    { id: 'arc-triomf',      title: 'Arc de Triomf & Ciutadella', col:  1, row:  0, order: 2, build: buildArcTriomf,      anim: animArcTriomf },
    { id: 'casa-batllo',     title: 'Casa Batlló & Pedrera',      col:  0, row: -1, order: 3, build: buildCasaBatllo,     anim: animCasaBatllo },
    { id: 'port-vell',       title: 'Port Vell & Teleférico',     col:  0, row:  1, order: 4, build: buildPortVell,       anim: animPortVell },
    { id: 'park-guell',      title: 'Park Güell',                 col: -1, row: -1, order: 5, build: buildParkGuell,      anim: animParkGuell },
    { id: 'torre-glories',   title: 'Torre Glòries',              col:  1, row: -1, order: 6, build: buildTorreGlories,   anim: animTorreGlories },
    { id: 'ramblas-colon',   title: 'Las Ramblas & Colón',        col: -1, row:  1, order: 7, build: buildRamblasColon,   anim: animRamblasColon },
    { id: 'barceloneta',     title: 'Barceloneta & Torre Vela',   col:  1, row:  1, order: 8, build: buildBarceloneta,    anim: animBarceloneta },
  ],

  animateCrossTile(dyn, time, assembleProgress, env = {}) {
    if (assembleProgress < 0.88) return;
    const weather = env.weather || 'clear';
    const nightFactor = env.nightFactor || 0;

    // 1. Eje Este-Oeste Gran Via / Eixample: taxis negros-amarillos + autobús rojo TMB
    const eastCars = [
      { spd: 0.072, ph: 0.06, type: 'bcn-taxi', emit: true },
      { spd: 0.068, ph: 0.39, type: 'bcn-bus',  emit: true },
      { spd: 0.075, ph: 0.72, type: 'navy',     emit: true },
    ];
    for (const c of eastCars) {
      const p = samplePolyline(BCN_EASTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    const westCars = [
      { spd: 0.074, ph: 0.18, type: 'bcn-taxi', emit: true },
      { spd: 0.070, ph: 0.52, type: 'ochre',    emit: true },
      { spd: 0.076, ph: 0.85, type: 'bcn-taxi', emit: true },
    ];
    for (const c of westCars) {
      const p = samplePolyline(BCN_WESTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 2. Eje Norte Passeig de Gràcia (Casa Batlló / Pedrera) ↔ calle detrás de Sagrada Familia
    const northCars = [
      { spd: 0.058, ph: 0.12, type: 'bcn-taxi', emit: true },
      { spd: 0.055, ph: 0.48, type: 'bcn-bus',  emit: true },
      { spd: 0.060, ph: 0.80, type: 'red',      emit: true },
    ];
    for (const c of northCars) {
      const p = samplePolyline(BCN_GRACIA_LOOP, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 3. Gaviotas mediterráneas sobrevolando el puerto y la Sagrada Familia
    if (weather !== 'rain') {
      for (let k = 0; k < 5; k++) {
        const a = time * 0.46 + k * 1.25;
        const rad = 8.2 + Math.sin(time * 0.65 + k) * 3.0;
        const bx = Math.cos(a) * rad + 2.0;
        const by = Math.sin(a) * rad + 3.5;
        const bz = 8.8 + Math.sin(time * 2.1 + k * 1.7) * 0.45;
        const flap = Math.sin(time * 12 + k * 2.4) * 0.14;
        dyn.box(bx - 0.18, by - 0.04, bz + flap, bx + 0.18, by + 0.04, bz + 0.08 + flap, [248, 248, 246], {
          mat: MAT_ACTOR, rotZ: a + Math.PI * 0.5, group: 245,
        });
      }
    }
  },
};
