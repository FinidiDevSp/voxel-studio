/**
 * Voxel Studio v2.0 — Ciudad Modular #01: MADRID (3×3 · 9 Tiles Animados)
 *
 * Distribución coherente (cada tile mide 12×12 u, conectados por Gran Vía–Sol–Alcalá y Castellana–Sol–Atocha):
 *   (-1,-1) Palacio Real & Sabatini   | (0,-1) Torres KIO (Castellana)   | (+1,-1) Las Ventas
 *   (-1, 0) Gran Vía & Metrópolis     | (0, 0) Puerta del Sol (Km 0)     | (+1, 0) Puerta de Alcalá & Cibeles
 *   (-1,+1) Plaza Mayor               | (0,+1) Estación de Atocha        | (+1,+1) Parque del Retiro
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
  VoxelMeshBuilder,
} from '../webgl-voxel.js';

export const TILE_SIZE = 12.0;

const COATS = [
  [216, 72, 66], [64, 126, 204], [234, 178, 56], [76, 158, 96],
  [186, 78, 138], [234, 128, 64], [92, 86, 156], [236, 232, 222],
];

/* ============================================================================
 * TILE 5 (0, 0) — PUERTA DEL SOL (KM 0 · TILE PROTAGONISTA)
 * ============================================================================ */
function buildSol(b) {
  // Base de granito claro madrileño
  b.baseSlab(6.0, 1.15, [208, 202, 192], [148, 140, 130], [92, 82, 74]);

  // Eje Este-Oeste (Calle Mayor / Alcalá), entronque norte con Castellana (calle transversal) y sur hacia Atocha
  b.roadSegment(-6.0, 0.9, 6.0, 3.1, 'x', { crosswalkStart: true, crosswalkEnd: true });
  b.roadSegment(-1.1, -6.0, 1.1, -4.85, 'y');
  b.roadSegment(-5.4, -5.85, 5.4, -4.75, 'x');
  b.roadSegment(-1.1, 3.1, 1.1, 6.0, 'y', { crosswalkEnd: true });

  // Pavimento semicircular empedrado de la plaza (granito cálido + abanico central)
  b.box(-5.4, -4.6, 0.0, 5.4, 0.85, 0.06, [218, 212, 198], { mat: MAT_STONE, group: 10 });
  b.cylinder(0, -0.8, 0.0, 0.075, 2.75, 2.75, 20, [196, 188, 176], { mat: MAT_STONE, group: 11 });
  // Placa dorada del KILÓMETRO CERO justo ante la entrada principal
  b.box(-0.48, -0.35, 0.06, 0.48, 0.45, 0.11, [238, 194, 72], { mat: MAT_METAL, group: 12 });
  b.box(-0.34, -0.22, 0.11, 0.34, 0.32, 0.135, [255, 224, 118], { mat: MAT_EMISSIVE, param: 0.45, group: 12 });

  // REAL CASA DE CORREOS (fachada icónica rojiza/terracota + piedra blanca + torre del reloj)
  const gCasa = b.nextGroup();
  const terra = [196, 98, 72];
  const cream = [234, 226, 210];
  const slate = [58, 66, 82];

  // Zócalo de piedra blanca y cuerpo principal
  b.box(-4.2, -4.6, 0.06, 4.2, -1.65, 0.82, cream, { mat: MAT_STONE, group: gCasa });
  b.box(-4.15, -4.55, 0.82, 4.15, -1.7, 3.05, terra, { mat: MAT_BRICK, group: gCasa });
  // Esquinas de sillería blanca y cornisa superior
  for (const sx of [-4.22, 3.88]) {
    b.box(sx, -4.62, 0.82, sx + 0.34, -1.64, 3.1, cream, { mat: MAT_STONE, group: gCasa });
  }
  b.box(-4.3, -4.7, 3.05, 4.3, -1.58, 3.24, cream, { mat: MAT_STONE, group: gCasa });
  // Tejado abuhardillado de pizarra oscura
  b.gableRoof(-4.2, -4.6, 4.2, -1.65, 3.24, 4.05, slate, { axis: 'x', gableColor: terra, group: gCasa });

  // Cuerpo central saliente + frontón triangular
  b.box(-1.35, -1.75, 0.06, 1.35, -1.35, 3.35, cream, { mat: MAT_STONE, group: gCasa });
  b.arch(0, -1.48, 0.06, 1.25, 0.35, 0.85, 1.28, 0.22, [176, 168, 156], { axis: 'x', group: gCasa });
  b.box(-0.36, -1.62, 0.06, 0.36, -1.42, 1.15, [62, 44, 34], { mat: MAT_STONE, group: gCasa });
  b.pyramid(0, -1.55, 3.35, 3.92, 1.45, 0.28, cream, { mat: MAT_STONE, group: gCasa });

  // Ventanas y balcones de la Casa de Correos (fachada principal +Y y lateral este +X)
  b.windowsOnWall('y', -1.68, -3.9, -1.5, 1.05, 2.85, 3, 2, { side: 1, winW: 0.34, winH: 0.56, seed: 11, group: gCasa });
  b.windowsOnWall('y', -1.68, 1.5, 3.9, 1.05, 2.85, 3, 2, { side: 1, winW: 0.34, winH: 0.56, seed: 29, group: gCasa });
  b.windowsOnWall('y', -1.33, -1.05, 1.05, 1.55, 2.95, 3, 1, { side: 1, winW: 0.36, winH: 0.64, seed: 41, group: gCasa });
  b.windowsOnWall('x', 4.16, -4.25, -1.95, 1.05, 2.85, 3, 2, { side: 1, winW: 0.32, winH: 0.54, seed: 47, group: gCasa });
  b.windowsOnWall('x', -4.16, -4.25, -1.95, 1.05, 2.85, 3, 2, { side: -1, winW: 0.32, winH: 0.54, seed: 53, group: gCasa });

  // TORRE DEL RELOJ DE PUERTA DEL SOL (estructura metálica + esfera cálida legible + bola dorada)
  const gClock = b.nextGroup();
  b.box(-0.78, -2.55, 3.55, 0.78, -1.42, 4.95, cream, { mat: MAT_STONE, group: gClock });
  // Marco oscuro + esfera ámbar suave para que las agujas se lean perfectas incluso de noche
  b.box(-0.52, -1.42, 3.79, 0.52, -1.36, 4.78, [68, 56, 42], { mat: MAT_METAL, group: gClock });
  b.box(-0.44, -1.37, 3.87, 0.44, -1.33, 4.70, [242, 224, 174], { mat: MAT_EMISSIVE, param: 0.38, group: gClock });
  b.addLight(0, -0.9, 4.35, 4.8, [255, 218, 138], 0.95);
  // Templete metálico calado sobre el reloj
  const iron = [54, 62, 74];
  for (const [px, py] of [[-0.55, -2.35], [0.55, -2.35], [-0.55, -1.55], [0.55, -1.55]]) {
    b.box(px - 0.07, py - 0.07, 4.95, px + 0.07, py + 0.07, 5.88, iron, { mat: MAT_METAL, group: gClock });
  }
  b.box(-0.66, -2.46, 5.85, 0.66, -1.46, 6.02, iron, { mat: MAT_METAL, group: gClock });
  // Campana interior dorada
  b.cylinder(0, -1.96, 5.18, 5.72, 0.28, 0.16, 10, [206, 166, 76], { mat: MAT_METAL, group: gClock });
  // Pináculo + bola dorada de Nochevieja
  b.pyramid(0, -1.96, 6.02, 6.68, 0.46, 0.46, slate, { mat: MAT_SLATE, group: gClock });
  b.box(-0.04, -2.0, 6.68, 0.04, -1.92, 7.28, iron, { mat: MAT_METAL, group: gClock });

  // ESTATUA DEL OSO Y EL MADROÑO (este de la plaza, pedestal de granito + oso + árbol)
  const gOso = b.nextGroup();
  const ox = 4.25, oy = -0.25;
  b.box(ox - 0.55, oy - 0.55, 0.06, ox + 0.55, oy + 0.55, 0.72, [168, 164, 158], { mat: MAT_STONE, group: gOso });
  const bronze = [72, 64, 58];
  // Oso apoyado en el madroño
  b.box(ox - 0.28, oy - 0.14, 0.72, ox - 0.02, oy + 0.16, 1.38, bronze, { mat: MAT_METAL, group: gOso });
  b.box(ox - 0.22, oy - 0.10, 1.38, ox + 0.02, oy + 0.10, 1.62, bronze, { mat: MAT_METAL, group: gOso });
  // Árbol del madroño en bronce con frutos rojos
  b.box(ox + 0.10, oy - 0.08, 0.72, ox + 0.24, oy + 0.08, 1.56, bronze, { mat: MAT_METAL, group: gOso });
  b.box(ox - 0.10, oy - 0.30, 1.52, ox + 0.44, oy + 0.30, 2.02, [68, 88, 66], { mat: MAT_METAL, group: gOso });
  b.box(ox + 0.18, oy + 0.24, 1.68, ox + 0.30, oy + 0.34, 1.80, [216, 56, 52], { mat: MAT_ACTOR, group: gOso });

  // BOCA DE METRO DE SOL (templete de cristal translúcido curvado + entrada iluminada interior)
  const gMetro = b.nextGroup();
  const mx = -3.85, my = -0.35;
  b.box(mx - 0.95, my - 0.65, 0.06, mx + 0.95, my + 0.65, 0.28, [166, 170, 178], { mat: MAT_METAL, group: gMetro });
  b.dome(mx, my, 0.28, 0.92, 0.78, 12, 4, [132, 188, 224], { mat: MAT_CURTAIN_GLASS, param: 0.76, group: gMetro });
  b.box(mx - 0.52, my + 0.45, 0.14, mx + 0.52, my + 0.68, 0.74, [255, 224, 154], { mat: MAT_EMISSIVE, param: 0.72, group: gMetro });
  // Tótem romboidal estilizado de metro (sin marcas comerciales)
  b.box(mx + 1.05, my + 0.32, 0.06, mx + 1.15, my + 0.42, 1.65, [62, 70, 82], { mat: MAT_METAL, group: gMetro });
  b.box(mx + 0.88, my + 0.30, 1.55, mx + 1.32, my + 0.44, 1.92, [218, 48, 52], { mat: MAT_EMISSIVE, param: 0.65, group: gMetro });
  b.addLight(mx, my + 0.7, 0.85, 3.8, [180, 226, 255], 0.75);

  // Acera sur con quiosco castizo y árboles
  b.box(-5.5, 3.35, 0.0, -1.45, 5.55, 0.08, [206, 198, 186], { mat: MAT_STONE, group: 14 });
  b.box(1.45, 3.35, 0.0, 5.5, 5.55, 0.08, [206, 198, 186], { mat: MAT_STONE, group: 14 });
  // Quiosco de prensa madrileño verde clásico con escaparate cálido y remate dorado
  const gKiosk = b.nextGroup();
  b.cylinder(-3.3, 4.4, 0.08, 1.28, 0.72, 0.72, 8, [46, 98, 68], { mat: MAT_METAL, group: gKiosk });
  b.box(-3.65, 4.95, 0.42, -2.95, 5.14, 1.02, [246, 216, 138], { mat: MAT_EMISSIVE, param: 0.42, group: gKiosk });
  b.box(-2.74, 4.05, 0.42, -2.56, 4.75, 1.02, [246, 216, 138], { mat: MAT_EMISSIVE, param: 0.42, group: gKiosk });
  b.cylinder(-3.3, 4.4, 1.24, 1.36, 0.84, 0.80, 8, [34, 68, 50], { mat: MAT_METAL, group: gKiosk });
  b.dome(-3.3, 4.4, 1.34, 0.78, 0.48, 8, 3, [44, 86, 62], { mat: MAT_METAL, ribColor: [212, 182, 92], group: gKiosk });
  b.box(-3.34, 4.36, 1.80, -3.26, 4.44, 2.08, [232, 194, 78], { mat: MAT_METAL, group: gKiosk });

  // Farolas fernandinas y bancos
  b.streetLamp(-2.1, 0.55, 0.06, 1.45, true);
  b.streetLamp(2.1, 0.55, 0.06, 1.45, true);
  b.streetLamp(3.8, 3.55, 0.08, 1.45, true);
  b.bench(-2.1, -0.5, 0.06, 'x');
  b.bench(2.1, -0.5, 0.06, 'x');
  b.tree(4.6, 4.6, 0.08, 0.92, 'park', 1);
  b.tree(-4.8, 4.6, 0.08, 0.88, 'park', 2);
}

function animSol(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Bola dorada del reloj (sube y destella cuando se activa Acción / campanadas)
  const chime = boost > 0.05 ? Math.sin(t * 14) * 0.5 + 0.5 : 0;
  const ballZ = 7.05 - Math.min(1, boost) * 0.25;
  dyn.box(ox - 0.14, oy - 2.10, oz + ballZ, ox + 0.14, oy - 1.82, oz + ballZ + 0.28, [255, 218, 88], {
    mat: MAT_EMISSIVE, param: 0.95 + chime * 0.6, group: 210,
  });
  // Agujas del reloj bien contrastadas delante de la esfera
  const angM = t * 0.8 + boost * 4.0;
  const hx = Math.sin(angM) * 0.25, hz = Math.cos(angM) * 0.25;
  dyn.box(ox - 0.045, oy - 1.33, oz + 4.24, ox + 0.045, oy - 1.24, oz + 4.33, [26, 28, 36], { mat: MAT_ACTOR, group: 211 });
  dyn.box(ox + hx - 0.04, oy - 1.33, oz + 4.28 + hz - 0.04, ox + hx + 0.04, oy - 1.24, oz + 4.28 + hz + 0.04, [26, 28, 36], { mat: MAT_ACTOR, group: 211 });
  dyn.box(ox - 0.035, oy - 1.33, oz + 4.28, ox + 0.035, oy - 1.25, oz + 4.54, [26, 28, 36], { mat: MAT_ACTOR, group: 211 });

  // Peatones paseando por la zona peatonal de la Puerta del Sol (siempre en acera, nunca en calzada)
  for (let i = 0; i < 9; i++) {
    const u = ((t * (0.20 + (i % 3) * 0.05) + i * 0.37) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -3.8 + (dir > 0 ? u : 1 - u) * 7.6;
    const py = -1.05 + (i % 3) * 0.48 + Math.sin(u * Math.PI * 2 + i) * 0.18;
    dyn.pedestrian(ox + px, oy + py, oz + 0.07, dir > 0 ? 0 : Math.PI, t * 7.2 + i * 2.1, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 4 (-1, 0) — GRAN VÍA & EDIFICIO METRÓPOLIS
 * ============================================================================ */
function buildGranVia(b) {
  b.baseSlab(6.0, 1.15, [196, 192, 186], [142, 136, 128], [88, 80, 74]);
  // Gran Vía continuando hacia Puerta del Sol al este (+X)
  b.roadSegment(-6.0, 0.9, 6.0, 3.1, 'x', { crosswalkStart: true, crosswalkEnd: true });

  // EDIFICIO METRÓPOLIS (esquina noreste: rotonda clásica + cúpula negra y oro!)
  const gMet = b.nextGroup();
  const cream = [238, 232, 218];
  const gold = [234, 188, 68];
  const slate = [44, 52, 68];

  // Alas del edificio en L + torre circular de esquina
  b.box(-1.6, -5.2, 0.0, 3.6, -1.6, 3.85, cream, { mat: MAT_STONE, group: gMet });
  b.box(1.2, -5.2, 0.0, 4.4, -0.4, 3.85, cream, { mat: MAT_STONE, group: gMet });
  b.cylinder(2.9, -1.2, 0.0, 4.15, 1.55, 1.55, 14, cream, { mat: MAT_STONE, group: gMet });
  // Columnas clásicas y ventanales entre columnas alrededor de la rotonda del Metrópolis
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    b.cylinder(2.9 + Math.cos(a) * 1.58, -1.2 + Math.sin(a) * 1.58, 0.95, 3.72, 0.11, 0.11, 6, [248, 242, 230], { mat: MAT_STONE, group: gMet });
    const aMid = a + Math.PI / 10;
    const wx = 2.9 + Math.cos(aMid) * 1.54, wy = -1.2 + Math.sin(aMid) * 1.54;
    b.box(wx - 0.12, wy - 0.12, 1.35, wx + 0.12, wy + 0.12, 2.25, [66, 98, 134], { mat: MAT_GLASS, param: (k * 0.17) % 1, rotZ: aMid, group: gMet });
    b.box(wx - 0.12, wy - 0.12, 2.55, wx + 0.12, wy + 0.12, 3.45, [66, 98, 134], { mat: MAT_GLASS, param: (k * 0.23 + 0.3) % 1, rotZ: aMid, group: gMet });
  }
  // Cornisas horizontales de piedra + Cúpula de pizarra con nervios dorados + Victoria alada dorada
  b.box(-1.68, -5.28, 3.75, 4.48, -0.34, 3.96, [246, 240, 226], { mat: MAT_STONE, group: gMet });
  b.cylinder(2.9, -1.2, 4.05, 4.28, 1.72, 1.66, 14, gold, { mat: MAT_METAL, group: gMet });
  b.dome(2.9, -1.2, 4.25, 1.52, 1.72, 14, 5, slate, { mat: MAT_SLATE, ribColor: gold, group: gMet });
  b.cylinder(2.9, -1.2, 5.95, 6.55, 0.24, 0.12, 8, gold, { mat: MAT_METAL, group: gMet });
  // Escultura alada dorada coronando la cúpula
  b.box(2.74, -1.28, 6.55, 3.06, -1.12, 7.08, [252, 212, 88], { mat: MAT_EMISSIVE, param: 0.55, group: gMet });
  // Ventanas en TODAS las fachadas visibles del Metrópolis (+Y y +X)
  b.windowsOnWall('y', -1.58, -1.35, 1.35, 0.9, 3.55, 4, 3, { side: 1, winW: 0.30, winH: 0.50, seed: 71, group: gMet });
  b.windowsOnWall('x', 4.40, -4.85, -2.55, 0.9, 3.55, 3, 3, { side: 1, winW: 0.30, winH: 0.50, seed: 79, group: gMet });
  b.windowsOnWall('x', 1.22, -1.45, -0.55, 0.9, 3.55, 1, 3, { side: -1, winW: 0.30, winH: 0.50, seed: 83, group: gMet });

  // EDIFICIO ART DÉCO / CINE DE GRAN VÍA (noroeste, con marquesina y neón pixelado genérico)
  const gCine = b.nextGroup();
  b.box(-5.3, -5.0, 0.0, -2.1, -0.35, 4.95, [224, 214, 198], { mat: MAT_STONE, group: gCine });
  b.box(-4.8, -4.5, 4.95, -2.6, -0.85, 5.75, [212, 200, 182], { mat: MAT_STONE, group: gCine });
  b.windowsOnWall('y', -0.33, -5.05, -2.35, 1.35, 4.65, 4, 4, { side: 1, winW: 0.32, winH: 0.46, seed: 93, group: gCine });
  // Marquesina luminosa del cine + panel de neón vertical multicolor (sin marcas)
  b.box(-5.2, -0.45, 0.92, -2.2, 0.28, 1.24, [42, 48, 62], { mat: MAT_METAL, group: gCine });
  b.box(-5.05, 0.24, 0.96, -2.35, 0.32, 1.20, [255, 224, 118], { mat: MAT_EMISSIVE, param: 1.0, group: gCine });
  b.box(-2.42, -0.35, 1.55, -2.02, 0.08, 4.45, [36, 42, 58], { mat: MAT_METAL, group: gCine });
  b.box(-2.36, 0.04, 1.75, -2.08, 0.14, 2.55, [255, 92, 146], { mat: MAT_EMISSIVE, param: 1.0, group: gCine });
  b.box(-2.36, 0.04, 2.72, -2.08, 0.14, 3.48, [88, 228, 255], { mat: MAT_EMISSIVE, param: 1.0, group: gCine });
  b.box(-2.36, 0.04, 3.65, -2.08, 0.14, 4.30, [255, 206, 84], { mat: MAT_EMISSIVE, param: 1.0, group: gCine });
  b.addLight(-3.6, 0.65, 1.45, 5.2, [255, 186, 128], 1.15);
  b.addLight(-2.2, 0.55, 3.2, 4.6, [120, 222, 255], 0.85);

  // Acera sur con dos edificios madrileños clásicos con balcones, tejado a dos aguas y cafés
  const gSouth = b.nextGroup();
  b.box(-5.2, 3.75, 0.0, -0.6, 5.45, 2.25, [218, 174, 132], { mat: MAT_PLASTER, group: gSouth });
  b.gableRoof(-5.2, 3.75, -0.6, 5.45, 2.25, 2.85, [156, 76, 58], { axis: 'x', mat: MAT_SLATE, group: gSouth });
  b.windowsOnWall('y', 3.75, -4.9, -0.9, 0.75, 2.05, 5, 2, { side: -1, winW: 0.30, winH: 0.42, seed: 52, group: gSouth });
  b.windowsOnWall('y', 5.45, -4.9, -0.9, 0.75, 2.05, 5, 2, { side: 1, winW: 0.30, winH: 0.42, seed: 55, group: gSouth });
  b.windowsOnWall('x', -0.6, 4.0, 5.2, 0.75, 2.05, 1, 2, { side: 1, winW: 0.34, winH: 0.42, seed: 57, group: gSouth });
  // Toldo rojo de cafetería
  b.box(-4.6, 3.38, 0.72, -1.4, 3.78, 0.84, [198, 56, 52], { mat: MAT_PLASTER, group: gSouth });

  const gSouth2 = b.nextGroup();
  b.box(0.5, 3.85, 0.0, 5.1, 5.45, 2.15, [224, 198, 166], { mat: MAT_BRICK, group: gSouth2 });
  b.box(0.44, 3.79, 2.12, 5.16, 5.51, 2.28, [238, 232, 218], { mat: MAT_STONE, group: gSouth2 });
  b.gableRoof(0.5, 3.85, 5.1, 5.45, 2.28, 2.88, [62, 68, 84], { axis: 'x', mat: MAT_SLATE, group: gSouth2 });
  b.windowsOnWall('y', 3.85, 0.8, 4.8, 0.75, 1.95, 5, 2, { side: -1, winW: 0.28, winH: 0.42, seed: 64, group: gSouth2 });
  b.windowsOnWall('y', 5.45, 0.8, 4.8, 0.75, 1.95, 5, 2, { side: 1, winW: 0.28, winH: 0.42, seed: 67, group: gSouth2 });
  b.windowsOnWall('x', 5.1, 4.1, 5.2, 0.75, 1.95, 1, 2, { side: 1, winW: 0.32, winH: 0.42, seed: 69, group: gSouth2 });
  // Escaparate cálido en planta baja hacia el este
  b.box(5.08, 4.15, 0.14, 5.16, 5.15, 0.68, [246, 208, 128], { mat: MAT_EMISSIVE, param: 0.38, group: gSouth2 });

  b.streetLamp(-4.8, 0.62, 0.0, 1.45, false);
  b.streetLamp(0.4, 0.62, 0.0, 1.45, true);
  b.streetLamp(4.8, 0.62, 0.0, 1.45, false);
  b.tree(0.0, 4.4, 0.0, 0.82, 'park', 5);
}

function animGranVia(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Peatones por las aceras de Gran Vía (adaptados a lluvia/nieve)
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.20 + i * 0.19) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -5.0 + (dir > 0 ? u : 1 - u) * 10.0;
    const py = i < 3 ? 0.38 : 3.46;
    dyn.pedestrian(ox + px, oy + py, oz + 0.04, dir > 0 ? 0 : Math.PI, t * 7.0 + i * 1.9, COATS[(i + 2) % COATS.length], undefined, undefined, weather);
  }
  // Rótulo luminoso superior animado en el cine
  const blink = Math.sin(t * 5.0) > -0.2 ? 1.0 : 0.35;
  dyn.box(ox - 4.7, oy - 0.85, oz + 5.75, ox - 2.7, oy - 0.65, oz + 6.18, [255, 148, 86], {
    mat: MAT_EMISSIVE, param: blink, group: 215,
  });
}

/* ============================================================================
 * TILE 6 (+1, 0) — PUERTA DE ALCALÁ & FUENTE DE CIBELES
 * ============================================================================ */
function buildAlcalaCibeles(b) {
  b.baseSlab(6.0, 1.15, [202, 198, 188], [142, 136, 128], [90, 82, 74]);

  // Calzada entrando desde Sol (-X) hacia la glorieta de Cibeles y saliendo hacia Alcalá (+X)
  b.roadSegment(-6.0, 0.9, -2.7, 3.1, 'x', { crosswalkStart: true });
  b.roadSegment(2.7, 0.9, 6.0, 3.1, 'x', { crosswalkEnd: true });
  // Rotonda circular de asfalto CENTRADA exactamente en (0.0, 2.0) con anillo exterior de granito
  b.cylinder(0.0, 2.0, 0.0, 0.05, 3.60, 3.60, 24, [184, 180, 172], { mat: MAT_STONE, group: 253 });
  b.cylinder(0.0, 2.0, 0.0, 0.062, 3.42, 3.42, 24, [72, 76, 84], { mat: MAT_ROAD, group: 252 });

  // FUENTE DE CIBELES CENTRADA exactamente en el centro de la rotonda (0.0, 2.0)!
  const gCib = b.nextGroup();
  const cx = 0.0, cy = 2.0;
  b.cylinder(cx, cy, 0.05, 0.22, 1.82, 1.82, 20, [218, 212, 200], { mat: MAT_STONE, group: gCib });
  b.cylinder(cx, cy, 0.22, 0.36, 1.82, 1.82, 20, [224, 218, 206], { mat: MAT_STONE, noTop: true, doubleSided: true, group: gCib });
  // Agua turquesa por encima del fondo del pilón (z = 0.29)
  b.cylinder(cx, cy, 0.22, 0.29, 1.68, 1.68, 20, [44, 162, 204], { mat: MAT_WATER, group: gCib });
  // Pedestal central y escultura de la diosa Cibeles + leones en mármol claro
  b.cylinder(cx, cy, 0.24, 0.78, 0.68, 0.54, 12, [232, 228, 218], { mat: MAT_STONE, group: gCib });
  b.box(cx - 0.30, cy - 0.20, 0.78, cx + 0.30, cy + 0.20, 1.24, [246, 244, 238], { mat: MAT_STONE, group: gCib });
  b.box(cx - 0.15, cy - 0.13, 1.24, cx + 0.15, cy + 0.13, 1.66, [248, 246, 240], { mat: MAT_STONE, group: gCib });
  // Dos leones flanqueando el carro
  b.box(cx + 0.28, cy - 0.26, 0.65, cx + 0.64, cy - 0.06, 0.96, [242, 238, 228], { mat: MAT_STONE, group: gCib });
  b.box(cx + 0.28, cy + 0.06, 0.65, cx + 0.64, cy + 0.26, 0.96, [242, 238, 228], { mat: MAT_STONE, group: gCib });
  // Iluminación nocturna de la fuente
  b.addLight(cx, cy, 0.95, 4.8, [124, 218, 255], 0.95);

  // PUERTA DE ALCALÁ (en la explanada norte con amplio margen sobre la rotonda de Cibeles)
  const gPuerta = b.nextGroup();
  const granite = [222, 212, 194];
  const trim = [240, 234, 220];
  const px = 0.0, py = -3.35;
  // Jardín elíptico alrededor de la Puerta de Alcalá
  b.box(px - 4.7, py - 1.75, 0.0, px + 4.7, py + 1.55, 0.12, [82, 142, 74], { mat: MAT_FOLIAGE, group: 24 });
  b.box(px - 4.2, py - 1.15, 0.08, px + 4.2, py + 1.10, 0.18, [208, 200, 186], { mat: MAT_STONE, group: 25 });

  // 3 arcos centrales de medio punto
  b.arch(px - 1.45, py, 0.18, 1.42, 0.95, 1.45, 2.25, 0.24, granite, { axis: 'x', atticH: 0.45, group: gPuerta });
  b.arch(px,        py, 0.18, 1.62, 1.02, 1.55, 2.45, 0.26, granite, { axis: 'x', atticH: 0.35, group: gPuerta });
  b.arch(px + 1.45, py, 0.18, 1.42, 0.95, 1.45, 2.25, 0.24, granite, { axis: 'x', atticH: 0.45, group: gPuerta });
  // 2 vanos laterales adintelados
  for (const dx of [-2.85, 2.85]) {
    b.box(px + dx - 0.62, py - 0.46, 0.18, px + dx - 0.34, py + 0.46, 2.68, granite, { mat: MAT_STONE, group: gPuerta });
    b.box(px + dx + 0.34, py - 0.46, 0.18, px + dx + 0.62, py + 0.46, 2.68, granite, { mat: MAT_STONE, group: gPuerta });
    b.box(px + dx - 0.62, py - 0.46, 1.85, px + dx + 0.62, py + 0.46, 2.68, granite, { mat: MAT_STONE, group: gPuerta });
  }
  // Cornisa continua + Frontón triangular central + Ático esculpido
  b.box(px - 3.62, py - 0.56, 2.68, px + 3.62, py + 0.56, 2.94, trim, { mat: MAT_STONE, group: gPuerta });
  b.box(px - 1.65, py - 0.48, 2.94, px + 1.65, py + 0.48, 3.62, granite, { mat: MAT_STONE, group: gPuerta });
  b.pyramid(px, py, 3.62, 4.35, 1.75, 0.52, trim, { mat: MAT_STONE, group: gPuerta });
  // Focos arquitectónicos que iluminan los arcos de noche
  b.box(px - 1.6, py + 0.85, 0.18, px - 1.35, py + 1.05, 0.32, [255, 224, 148], { mat: MAT_EMISSIVE, param: 0.85, group: gPuerta });
  b.box(px + 1.35, py + 0.85, 0.18, px + 1.6, py + 1.05, 0.32, [255, 224, 148], { mat: MAT_EMISSIVE, param: 0.85, group: gPuerta });
  b.addLight(px, py + 1.2, 1.8, 5.8, [255, 214, 138], 1.05);

  // Arbolado de Paseo del Prado y farolas
  b.tree(-4.7, -4.4, 0.0, 0.95, 'park', 11);
  b.tree(4.8, -4.4, 0.0, 0.95, 'park', 12);
  b.tree(4.7, 4.6, 0.0, 0.90, 'autumn', 13);
  b.tree(-4.8, 4.6, 0.0, 0.88, 'park', 14);
  b.streetLamp(3.6, 0.4, 0.0, 1.45, true);
  b.streetLamp(-4.6, 0.5, 0.0, 1.45, false);
}

function animAlcalaCibeles(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // Chorros de agua 3D animados centrados en la Fuente de Cibeles (0.0, 2.0)
  const cx = ox + 0.0, cy = oy + 2.0;
  const jetH = 0.65 + boost * 0.45;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + t * 0.6;
    const phase = (t * 2.4 + k * 0.25) % 1;
    const rad = 0.34 + phase * 1.05;
    const pz = 0.35 + Math.sin(phase * Math.PI) * jetH;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    dyn.box(x - 0.07, y - 0.07, oz + pz, x + 0.07, y + 0.07, oz + pz + 0.14, [212, 244, 255], {
      mat: MAT_EMISSIVE, param: 0.48, group: 220,
    });
  }
  // Taxi girando limpiamente por el anillo de la rotonda centrada en (0.0, 2.0)
  const carA = -t * 0.72; // sentido antihorario (circulación por la derecha en España)
  const rx = cx + Math.cos(carA) * 2.62;
  const ry = cy + Math.sin(carA) * 2.62;
  dyn.vehicle(rx, ry, oz + 0.065, carA - Math.PI * 0.5, 'taxi', { weather, nightFactor, emitLight: true });

  // Visitantes paseando frente a la Puerta de Alcalá
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.17 + i * 0.27) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -3.8 + (dir > 0 ? u : 1 - u) * 7.6;
    dyn.pedestrian(ox + px, oy - 1.65 + (i % 2) * 0.25, oz + 0.06, dir > 0 ? 0 : Math.PI, t * 6.5 + i, COATS[(i + 4) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, -1) — PALACIO REAL & JARDINES DE SABATINI
 * ============================================================================ */
function buildPalacioReal(b) {
  b.baseSlab(6.0, 1.15, [212, 206, 194], [148, 140, 130], [92, 82, 74]);

  // Fachada monumental de piedra blanca de Colmenar (Palacio Real en el fondo norte)
  const gPal = b.nextGroup();
  const whiteStone = [242, 238, 228];
  const creamStone = [226, 220, 208];
  const slate = [64, 72, 88];

  // Cuerpo principal y pabellones laterales simétricos
  b.box(-4.8, -5.0, 0.0, 4.8, -1.6, 3.65, whiteStone, { mat: MAT_STONE, group: gPal });
  b.box(-5.1, -4.8, 0.0, -3.1, -1.0, 3.95, whiteStone, { mat: MAT_STONE, group: gPal });
  b.box(3.1, -4.8, 0.0, 5.1, -1.0, 3.95, whiteStone, { mat: MAT_STONE, group: gPal });
  // Pórtico central sobresaliente con columnas y frontón real
  b.box(-1.6, -1.75, 0.0, 1.6, -1.15, 4.15, whiteStone, { mat: MAT_STONE, group: gPal });
  for (let i = -3; i <= 3; i++) {
    b.cylinder(i * 0.46, -1.12, 0.95, 3.72, 0.10, 0.10, 6, [250, 246, 238], { mat: MAT_STONE, group: gPal });
  }
  // Balaustrada superior + tejado de pizarra con lucarnas
  b.box(-5.15, -5.05, 3.65, 5.15, -0.95, 3.92, creamStone, { mat: MAT_STONE, group: gPal });
  b.gableRoof(-4.7, -4.9, 4.7, -1.7, 3.92, 4.55, slate, { axis: 'x', mat: MAT_SLATE, group: gPal });
  b.pyramid(-4.1, -2.9, 3.95, 4.92, 1.05, 1.9, slate, { mat: MAT_SLATE, group: gPal });
  b.pyramid(4.1, -2.9, 3.95, 4.92, 1.05, 1.9, slate, { mat: MAT_SLATE, group: gPal });
  // Corona/escudo real sobre el cuerpo central
  b.pyramid(0, -1.42, 4.15, 4.78, 1.55, 0.35, whiteStone, { mat: MAT_STONE, group: gPal });

  // Filas ordenadas de ventanas del Palacio Real
  b.windowsOnWall('y', -1.58, -3.0, -1.7, 0.85, 3.35, 2, 3, { side: 1, winW: 0.30, winH: 0.48, seed: 101, group: gPal });
  b.windowsOnWall('y', -1.58, 1.7, 3.0, 0.85, 3.35, 2, 3, { side: 1, winW: 0.30, winH: 0.48, seed: 109, group: gPal });
  b.windowsOnWall('y', -0.98, -4.85, -3.35, 0.85, 3.45, 2, 3, { side: 1, winW: 0.32, winH: 0.50, seed: 121, group: gPal });
  b.windowsOnWall('y', -0.98, 3.35, 4.85, 0.85, 3.45, 2, 3, { side: 1, winW: 0.32, winH: 0.50, seed: 133, group: gPal });

  // Focos monumentales iluminando la fachada blanca
  b.addLight(0, 0.4, 2.2, 6.2, [255, 224, 158], 1.05);

  // JARDINES DE SABATINI (estanque geométrico con borde de piedra en 4 lados + agua turquesa viva!)
  const gSab = b.nextGroup();
  b.box(-2.45, 0.85, 0.0, 2.45, 1.12, 0.26, creamStone, { mat: MAT_STONE, group: gSab });
  b.box(-2.45, 3.68, 0.0, 2.45, 3.95, 0.26, creamStone, { mat: MAT_STONE, group: gSab });
  b.box(-2.45, 1.12, 0.0, -2.18, 3.68, 0.26, creamStone, { mat: MAT_STONE, group: gSab });
  b.box(2.18, 1.12, 0.0, 2.45, 3.68, 0.26, creamStone, { mat: MAT_STONE, group: gSab });
  b.box(-2.18, 1.12, 0.02, 2.18, 3.68, 0.18, [46, 152, 196], { mat: MAT_WATER, group: gSab });

  // Setos geométricos simétricos a izquierda y derecha del estanque
  const hedge = [54, 118, 62];
  for (const sx of [-4.15, 4.15]) {
    b.box(sx - 1.15, 0.85, 0.0, sx + 1.15, 3.95, 0.42, hedge, { mat: MAT_FOLIAGE, group: gSab });
    b.box(sx - 0.72, 1.35, 0.12, sx + 0.72, 3.45, 0.48, [196, 174, 132], { mat: MAT_STONE, group: gSab });
    b.tree(sx, 2.4, 0.45, 0.82, 'cypress', sx);
  }
  // Hilera de cipreses y estatuas clásicas
  b.tree(-4.9, 4.85, 0.0, 0.86, 'cypress', 3);
  b.tree(4.9, 4.85, 0.0, 0.86, 'cypress', 4);
  b.streetLamp(-2.8, 0.45, 0.0, 1.4, true);
  b.streetLamp(2.8, 0.45, 0.0, 1.4, false);
}

function animPalacioReal(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Dos pequeños surtidores en el estanque de Sabatini
  for (const sx of [-1.1, 1.1]) {
    const h = 0.28 + Math.abs(Math.sin(t * 4.2 + sx)) * 0.22;
    dyn.box(ox + sx - 0.07, oy + 2.33, oz + 0.20, ox + sx + 0.07, oy + 2.47, oz + 0.20 + h, [216, 246, 255], {
      mat: MAT_EMISSIVE, param: 0.45, group: 224,
    });
  }
  // Visitantes paseando por la explanada frente al Palacio
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.16 + i * 0.25) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -3.8 + (dir > 0 ? u : 1 - u) * 7.6;
    const py = i < 2 ? 0.18 : 4.65;
    dyn.pedestrian(ox + px, oy + py, oz + 0.02, dir > 0 ? 0 : Math.PI, t * 6.2 + i, COATS[(i + 5) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 2 (0, -1) — TORRES KIO (PUERTA DE EUROPA) & PASEO DE LA CASTELLANA
 * ============================================================================ */
function buildTorresKio(b) {
  b.baseSlab(6.0, 1.15, [196, 198, 202], [138, 140, 146], [86, 84, 82]);

  // Paseo de la Castellana bajando recto hacia Puerta del Sol (+Y)
  b.roadSegment(-1.1, -6.0, 1.1, 6.0, 'y', { crosswalkStart: true, crosswalkEnd: true });

  // LAS DOS TORRES INCLINADAS 15° FRENTE A FRENTE (inconfundible skyline norte de Madrid!)
  const buildTower = (cx, skewDir) => {
    const g = b.nextGroup();
    const glass = [84, 126, 168];
    const steel = [52, 62, 78];
    const redAccent = [196, 56, 54];
    const totalH = 7.4;
    const totalSkew = skewDir * 1.95; // ~15° reales inclinados hacia la Castellana

    // Base sólida + 6 módulos escalonados con muro cortina de oficinas iluminadas aleatoriamente
    const segs = 6;
    for (let s = 0; s < segs; s++) {
      const z0 = (s / segs) * totalH;
      const z1 = ((s + 1) / segs) * totalH;
      const xShift0 = (s / segs) * totalSkew;
      const dxSeg = totalSkew / segs;
      b.box(cx - 1.25 + xShift0, -1.35, z0, cx + 1.25 + xShift0, 1.35, z1, glass, {
        mat: MAT_CURTAIN_GLASS, param: (s * 0.07 + (skewDir > 0 ? 0.05 : 0.22)), skewX: dxSeg, group: g,
      });
      // Forjado horizontal metálico gris entre plantas
      b.box(cx - 1.32 + xShift0 + dxSeg, -1.42, z1 - 0.12, cx + 1.32 + xShift0 + dxSeg, 1.42, z1 + 0.04, steel, {
        mat: MAT_METAL, group: g,
      });
    }
    // Pilares laterales rojos icónicos siguiendo la inclinación
    b.box(cx - 1.34, -0.22, 0.0, cx - 1.16, 0.22, totalH, redAccent, { mat: MAT_METAL, skewX: totalSkew, group: g });
    b.box(cx + 1.16, -0.22, 0.0, cx + 1.34, 0.22, totalH, redAccent, { mat: MAT_METAL, skewX: totalSkew, group: g });

    // Helipuerto en la azotea inclinada
    const topX = cx + totalSkew;
    b.box(topX - 1.18, -1.18, totalH, topX + 1.18, 1.18, totalH + 0.22, [104, 110, 122], { mat: MAT_METAL, group: g });
    b.cylinder(topX, 0, totalH + 0.22, totalH + 0.28, 0.78, 0.78, 12, [218, 222, 228], { mat: MAT_STONE, group: g });
  };

  buildTower(-4.15, 1);  // Torre Oeste inclinada hacia +X
  buildTower(4.15, -1);  // Torre Este inclinada hacia -X

  // Obelisco dorado de Plaza de Castilla al sur de las torres
  const gOb = b.nextGroup();
  b.cylinder(2.65, 3.6, 0.0, 0.28, 0.92, 0.92, 12, [192, 188, 180], { mat: MAT_STONE, group: gOb });
  b.cylinder(2.65, 3.6, 0.28, 4.15, 0.22, 0.14, 10, [224, 184, 76], { mat: MAT_METAL, group: gOb });

  // Arboleda urbana moderna y farolas de la Castellana
  b.tree(-3.2, 4.1, 0.0, 0.92, 'park', 21);
  b.tree(-4.8, 4.1, 0.0, 0.85, 'park', 22);
  b.tree(4.6, 4.2, 0.0, 0.88, 'park', 23);
  b.tree(-3.8, -4.4, 0.0, 0.90, 'park', 24);
  b.tree(3.8, -4.4, 0.0, 0.90, 'park', 25);
  b.streetLamp(-1.45, -3.2, 0.0, 1.5, true);
  b.streetLamp(1.45, 2.2, 0.0, 1.5, true);
}

function animTorresKio(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Balizas rojas parpadeantes en las azoteas de las dos Torres KIO
  const pulse = Math.sin(t * 4.2) > 0.1 ? 1.0 : 0.2;
  for (const tx of [-2.20, 2.20]) {
    dyn.box(ox + tx - 0.12, oy - 0.12, oz + 7.62, ox + tx + 0.12, oy + 0.12, oz + 7.92, [255, 62, 58], {
      mat: MAT_EMISSIVE, param: pulse, group: 226,
    });
  }
  // Peatones por las aceras de Plaza de Castilla
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.20 + i * 0.28) % 1);
    const py = -4.5 + (i % 2 === 0 ? u : 1 - u) * 9.0;
    const px = i < 2 ? -1.65 : 1.65;
    dyn.pedestrian(ox + px, oy + py, oz + 0.02, i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 7.0 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 3 (+1, -1) — PLAZA DE TOROS DE LAS VENTAS (NEOMUDÉJAR)
 * ============================================================================ */
function buildLasVentas(b) {
  b.baseSlab(6.0, 1.15, [208, 198, 182], [148, 134, 120], [96, 82, 72]);

  const gV = b.nextGroup();
  const brick = [184, 78, 56];
  const albero = [228, 192, 118];
  const barrera = [182, 42, 42];
  const azulejo = [56, 118, 188];

  // Ruedo circular de albero dorado + callejón + barrera carmesí
  b.cylinder(0, -0.2, 0.0, 0.06, 2.55, 2.55, 22, albero, { mat: MAT_STONE, group: gV });
  b.cylinder(0, -0.2, 0.0, 0.36, 2.78, 2.78, 22, barrera, { mat: MAT_PLASTER, noTop: true, doubleSided: true, group: gV });

  // Tendidos escalonados + fachada circular neomudéjar (con ligero rebaje en frente +X/+Y para ver el ruedo!)
  const segs = 20;
  for (let k = 0; k < segs; k++) {
    const a = (k / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const isFrontCut = (ca + sa) > 0.78; // corte panorámico suave hacia cámara para ver la arena interior
    const wallH = isFrontCut ? 1.15 : 2.55;

    // Gradas escalonadas
    b.box(ca * 3.15 - 0.42, -0.2 + sa * 3.15 - 0.42, 0.06, ca * 3.15 + 0.42, -0.2 + sa * 3.15 + 0.42, isFrontCut ? 0.55 : 1.05, [202, 174, 138], {
      mat: MAT_STONE, rotZ: a, group: gV,
    });
    b.box(ca * 3.68 - 0.42, -0.2 + sa * 3.68 - 0.42, 0.06, ca * 3.68 + 0.42, -0.2 + sa * 3.68 + 0.42, isFrontCut ? 0.85 : 1.65, [192, 152, 118], {
      mat: MAT_STONE, rotZ: a, group: gV,
    });
    // Muro exterior neomudéjar de ladrillo rojo con banda de azulejo azul
    const wx = ca * 4.25, wy = -0.2 + sa * 4.25;
    b.box(wx - 0.48, wy - 0.48, 0.0, wx + 0.48, wy + 0.48, wallH, brick, {
      mat: MAT_BRICK, rotZ: a, topColor: [222, 198, 162], group: gV,
    });
    if (!isFrontCut) {
      b.box(wx - 0.50, wy - 0.50, 1.85, wx + 0.50, wy + 0.50, 2.08, azulejo, { mat: MAT_PLASTER, rotZ: a, group: gV });
    }
  }

  // 4 torretas mudéjares con cúpulas de cerámica azul y blanca
  for (let q = 0; q < 4; q++) {
    const a = q * Math.PI * 0.5 + Math.PI * 0.75;
    if (Math.cos(a) + Math.sin(a) > 0.85) continue;
    const tx = Math.cos(a) * 4.55, ty = -0.2 + Math.sin(a) * 4.55;
    b.cylinder(tx, ty, 0.0, 2.95, 0.52, 0.52, 8, brick, { mat: MAT_BRICK, group: gV });
    b.dome(tx, ty, 2.95, 0.58, 0.72, 8, 3, azulejo, { mat: MAT_SLATE, ribColor: [244, 240, 230], group: gV });
  }

  b.addLight(0, -0.2, 2.6, 4.6, [255, 206, 128], 0.52);
  b.tree(-4.8, 4.6, 0.0, 0.88, 'olive', 31);
  b.tree(4.8, 4.6, 0.0, 0.88, 'olive', 32);
  b.streetLamp(-4.5, 3.6, 0.0, 1.4, true);
}

function animLasVentas(dyn, ox, oy, oz, t, boost) {
  // Movimiento animado dentro del ruedo + bandera rojigualda ondeando en lo alto
  const a = t * (1.3 + boost * 1.8);
  const bx = ox + Math.cos(a) * 1.15, by = oy - 0.2 + Math.sin(a) * 1.15;
  dyn.box(bx - 0.22, by - 0.14, oz + 0.08, bx + 0.22, by + 0.14, oz + 0.36, [34, 30, 30], { mat: MAT_ACTOR, rotZ: a + Math.PI * 0.5, group: 230 });
  dyn.pedestrian(ox - 0.2, oy - 0.2, oz + 0.06, a, t * 5.0, [218, 58, 118], [52, 92, 178]);
  // Bandera ondeando en el arco trasero
  const flap = Math.sin(t * 6.0) * 0.09;
  dyn.box(ox - 3.1, oy - 3.3, oz + 2.55, ox - 3.04, oy - 3.24, oz + 3.85, [224, 220, 210], { mat: MAT_METAL, group: 231 });
  dyn.box(ox - 3.04, oy - 3.26, oz + 3.64, ox - 2.38, oy - 3.18 + flap, oz + 3.82, [202, 38, 42], { mat: MAT_ACTOR, group: 231 });
  dyn.box(ox - 3.04, oy - 3.26, oz + 3.44, ox - 2.38, oy - 3.18 + flap, oz + 3.64, [244, 198, 42], { mat: MAT_ACTOR, group: 231 });
  dyn.box(ox - 3.04, oy - 3.26, oz + 3.26, ox - 2.38, oy - 3.18 + flap, oz + 3.44, [202, 38, 42], { mat: MAT_ACTOR, group: 231 });
}

/* ============================================================================
 * TILE 7 (-1, +1) — PLAZA MAYOR DE MADRID
 * ============================================================================ */
function buildPlazaMayor(b) {
  b.baseSlab(6.0, 1.15, [196, 190, 180], [142, 134, 124], [90, 82, 74]);

  // Empedrado rectangular interior clásico de Plaza Mayor
  b.box(-4.2, -4.0, 0.0, 4.2, 4.0, 0.06, [186, 180, 170], { mat: MAT_STONE, group: 40 });
  b.box(-3.1, -2.9, 0.04, 3.1, 2.9, 0.08, [204, 196, 184], { mat: MAT_STONE, group: 41 });

  const gPM = b.nextGroup();
  const redFacade = [188, 66, 54];
  const stoneArc = [212, 204, 190];
  const slate = [52, 60, 76];

  // Ala Norte (Casa de la Panadería — con las dos torres y chapiteles de pizarra!)
  b.box(-4.9, -4.95, 0.06, 4.9, -3.25, 2.95, redFacade, { mat: MAT_BRICK, group: gPM });
  b.box(-4.9, -3.55, 0.06, 4.9, -3.15, 0.92, stoneArc, { mat: MAT_STONE, group: gPM });
  // Soportales norte (arcos oscuros profundos)
  for (let x = -4.0; x <= 4.0; x += 1.0) {
    b.box(x - 0.30, -3.26, 0.06, x + 0.30, -3.08, 0.78, [46, 40, 38], { mat: MAT_STONE, group: gPM });
  }
  b.gableRoof(-4.9, -4.95, 4.9, -3.25, 2.95, 3.65, slate, { axis: 'x', gableColor: redFacade, group: gPM });
  b.windowsOnWall('y', -3.23, -4.5, 4.5, 1.12, 2.78, 9, 2, { side: 1, winW: 0.28, winH: 0.44, seed: 141, group: gPM });

  // Dos torres gemelas de la Casa de la Panadería con chapiteles puntiagudos
  for (const tx of [-1.75, 1.75]) {
    b.box(tx - 0.65, -4.75, 2.95, tx + 0.65, -3.22, 4.05, redFacade, { mat: MAT_BRICK, group: gPM });
    b.pyramid(tx, -3.98, 4.05, 5.45, 0.72, 0.78, slate, { mat: MAT_SLATE, group: gPM });
    b.box(tx - 0.04, -4.02, 5.45, tx + 0.04, -3.94, 5.88, [236, 198, 78], { mat: MAT_METAL, group: gPM });
  }

  // Ala Oeste (cerrando la plaza por la izquierda sin tapar el patio al espectador)
  b.box(-4.95, -3.25, 0.06, -3.25, 4.6, 2.85, redFacade, { mat: MAT_BRICK, group: gPM });
  b.box(-3.55, -3.25, 0.06, -3.15, 4.6, 0.92, stoneArc, { mat: MAT_STONE, group: gPM });
  for (let y = -2.4; y <= 3.8; y += 1.0) {
    b.box(-3.26, y - 0.30, 0.06, -3.08, y + 0.30, 0.78, [46, 40, 38], { mat: MAT_STONE, group: gPM });
  }
  b.gableRoof(-4.95, -3.25, -3.25, 4.6, 2.85, 3.55, slate, { axis: 'y', gableColor: redFacade, group: gPM });
  b.windowsOnWall('x', -3.23, -2.9, 4.2, 1.12, 2.68, 7, 2, { side: 1, winW: 0.28, winH: 0.44, seed: 163, group: gPM });

  // Pabellón bajo sur-este (Arco de Cuchilleros sugerido en corte panorámico para lucir la plaza!)
  b.arch(2.9, 4.15, 0.06, 2.1, 1.15, 1.05, 1.65, 0.32, redFacade, { axis: 'x', mat: MAT_BRICK, group: gPM });

  // Estatua ecuestre central de Felipe III en bronce sobre pedestal
  const gStat = b.nextGroup();
  b.box(-0.52, -0.52, 0.08, 0.52, 0.52, 0.88, [186, 180, 170], { mat: MAT_STONE, group: gStat });
  b.box(-0.34, -0.18, 0.88, 0.34, 0.18, 1.38, [68, 62, 56], { mat: MAT_METAL, group: gStat });
  b.box(-0.14, -0.14, 1.38, 0.14, 0.14, 1.82, [68, 62, 56], { mat: MAT_METAL, group: gStat });

  // Terrazas con sombrillas crema frente a los soportales
  for (const [ux, uy] of [[-1.95, -1.95], [1.95, -1.95], [-1.95, 1.95], [1.95, 1.95]]) {
    b.box(ux - 0.04, uy - 0.04, 0.08, ux + 0.04, uy + 0.04, 0.92, [118, 86, 58], { mat: MAT_STONE, group: 44 });
    b.pyramid(ux, uy, 0.88, 1.18, 0.62, 0.62, [244, 236, 218], { mat: MAT_PLASTER, group: 44 });
  }

  // Farolas clásicas en las 4 esquinas del patio
  b.streetLamp(-2.2, -2.5, 0.08, 1.4, true);
  b.streetLamp(2.2, -2.5, 0.08, 1.4, true);
  b.streetLamp(-2.2, 2.5, 0.08, 1.4, false);
  b.streetLamp(2.2, 2.5, 0.08, 1.4, true);
}

function animPlazaMayor(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Ambiente animado de gente paseando en círculo por la Plaza Mayor (con paraguas si llueve o abrigos si nieva!)
  for (let i = 0; i < 8; i++) {
    const a = t * (0.36 + (i % 3) * 0.08) * (i % 2 === 0 ? 1 : -1) + i * 0.85;
    const rad = 1.25 + (i % 3) * 0.55;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    dyn.pedestrian(ox + px, oy + py, oz + 0.08, a + (i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5), t * 6.8 + i * 1.4, COATS[(i + 1) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 8 (0, +1) — ESTACIÓN DE ATOCHA (BÓVEDA DE CRISTAL + TREN ANIMADO!)
 * ============================================================================ */
function buildAtocha(b) {
  b.baseSlab(6.0, 1.15, [196, 192, 186], [142, 136, 128], [88, 82, 76]);

  // Enlace norte con Sol + pequeña rotonda de acceso para taxis frente a Atocha
  b.roadSegment(-1.1, -6.0, 1.1, -3.1, 'y', { crosswalkStart: true });
  b.cylinder(0.0, -3.1, 0.0, 0.036, 1.55, 1.55, 16, [72, 76, 84], { mat: MAT_ROAD, group: 252 });
  // Explanada peatonal frente a la estación
  b.box(-4.8, -2.55, 0.0, 4.8, -1.8, 0.06, [206, 200, 190], { mat: MAT_STONE, group: 50 });

  // GRAN NAVE HISTÓRICA DE ATOCHA (muros laterales de ladrillo + bóveda de hierro y cristal)
  const gAt = b.nextGroup();
  const brick = [184, 86, 66];
  const iron = [54, 62, 74];
  const glass = [148, 198, 224];

  // Pabellones laterales de ladrillo rojo con ventanales en fachadas norte, sur y laterales
  b.box(-4.35, -1.9, 0.0, -2.85, 3.6, 2.55, brick, { mat: MAT_BRICK, group: gAt });
  b.box(2.85, -1.9, 0.0, 4.35, 3.6, 2.55, brick, { mat: MAT_BRICK, group: gAt });
  b.windowsOnWall('y', -1.88, -4.15, -3.05, 0.75, 2.25, 2, 2, { side: -1, winW: 0.30, winH: 0.44, seed: 181, group: gAt });
  b.windowsOnWall('y', -1.88, 3.05, 4.15, 0.75, 2.25, 2, 2, { side: -1, winW: 0.30, winH: 0.44, seed: 187, group: gAt });
  b.windowsOnWall('x', 4.35, -1.5, 3.2, 0.75, 2.25, 5, 2, { side: 1, winW: 0.32, winH: 0.46, seed: 193, group: gAt });
  b.windowsOnWall('x', -4.35, -1.5, 3.2, 0.75, 2.25, 5, 2, { side: -1, winW: 0.32, winH: 0.46, seed: 197, group: gAt });
  b.windowsOnWall('y', 3.60, -4.15, -3.05, 0.75, 2.25, 2, 2, { side: 1, winW: 0.30, winH: 0.44, seed: 201, group: gAt });
  b.windowsOnWall('y', 3.60, 3.05, 4.15, 0.75, 2.25, 2, 2, { side: 1, winW: 0.30, winH: 0.44, seed: 207, group: gAt });

  // Bóveda acristalada de cañón (costillas de hierro + paneles de cristal)
  const vaultSegs = 8;
  const rVault = 2.95;
  for (let i = 0; i < vaultSegs; i++) {
    const a0 = (i / vaultSegs) * Math.PI;
    const a1 = ((i + 1) / vaultSegs) * Math.PI;
    const x0 = -Math.cos(a0) * rVault, z0 = 2.15 + Math.sin(a0) * 2.15;
    const x1 = -Math.cos(a1) * rVault, z1 = 2.15 + Math.sin(a1) * 2.15;
    // Panel de cristal acanalado con brillo nocturno interior suave (MAT_CURTAIN_GLASS param > 0.5)
    b.quad([x0, -1.8, z0], [x1, -1.8, z1], [x1, 3.5, z1], [x0, 3.5, z0], glass, MAT_CURTAIN_GLASS, 0.82, gAt);
    // Arcos de hierro transversales (fachada frontal, centro y trasera)
    for (const ry of [-1.85, 0.85, 3.55]) {
      b.box(Math.min(x0, x1) - 0.08, ry - 0.12, Math.min(z0, z1) - 0.08, Math.max(x0, x1) + 0.08, ry + 0.12, Math.max(z0, z1) + 0.10, iron, {
        mat: MAT_METAL, group: gAt,
      });
    }
  }
  // Reloj frontal sobre la entrada de Atocha
  b.box(-0.34, -2.02, 3.68, 0.34, -1.86, 4.30, [255, 242, 198], { mat: MAT_EMISSIVE, param: 0.85, group: gAt });
  b.addLight(0, 0.8, 2.2, 6.2, [255, 212, 146], 1.1);

  // Jardín tropical interior visible bajo la bóveda + andenes
  b.box(-2.8, -1.6, 0.02, -1.1, 3.4, 0.24, [186, 182, 174], { mat: MAT_STONE, group: 52 });
  b.tree(-1.95, -0.35, 0.24, 0.82, 'palm', 41);
  b.tree(-1.95, 1.45, 0.24, 0.88, 'palm', 42);

  // VÍAS FÉRREAS saliendo hacia el sur (+Y) para el tren animado!
  b.box(-0.85, -1.5, 0.0, 2.65, 5.95, 0.05, [118, 110, 102], { mat: MAT_ROAD, group: 53 });
  for (const trackX of [0.15, 1.65]) {
    b.box(trackX - 0.34, -1.4, 0.05, trackX - 0.26, 5.95, 0.11, [156, 162, 172], { mat: MAT_METAL, group: 53 });
    b.box(trackX + 0.26, -1.4, 0.05, trackX + 0.34, 5.95, 0.11, [156, 162, 172], { mat: MAT_METAL, group: 53 });
    for (let y = -1.2; y <= 5.7; y += 0.55) {
      b.box(trackX - 0.44, y - 0.07, 0.04, trackX + 0.44, y + 0.07, 0.08, [104, 82, 62], { mat: MAT_STONE, group: 53 });
    }
  }

  b.streetLamp(-3.2, -3.0, 0.0, 1.45, true);
  b.streetLamp(3.2, -3.0, 0.0, 1.45, false);
  b.tree(-4.8, -4.4, 0.0, 0.88, 'park', 43);
  b.tree(4.8, -4.4, 0.0, 0.88, 'park', 44);
}

function animAtocha(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // TREN DE ALTA VELOCIDAD / CERCANÍAS entrando y saliendo suavemente de Atocha!
  const cycle = (t * (0.22 + boost * 0.15)) % 2.0;
  let ty;
  if (cycle < 0.75) {
    const u = cycle / 0.75;
    ty = 4.6 - (u * u * (3 - 2 * u)) * 4.1;
  } else if (cycle < 1.25) {
    ty = 0.5;
  } else {
    const u = (cycle - 1.25) / 0.75;
    ty = 0.5 + (u * u * (3 - 2 * u)) * 4.1;
  }

  const tx = ox + 1.65;
  const gTrain = 235;
  const roofCol = weather === 'snow' ? [242, 248, 255] : [242, 244, 248];
  dyn.box(tx - 0.42, oy + ty - 1.55, oz + 0.12, tx + 0.42, oy + ty + 1.25, oz + 0.84, roofCol, { mat: MAT_ACTOR, group: gTrain });
  dyn.box(tx - 0.43, oy + ty - 1.45, oz + 0.24, tx + 0.43, oy + ty + 1.15, oz + 0.36, [136, 48, 128], { mat: MAT_ACTOR, group: gTrain });
  dyn.box(tx - 0.43, oy + ty - 1.25, oz + 0.44, tx + 0.43, oy + ty + 0.95, oz + 0.68, [255, 232, 168], { mat: MAT_EMISSIVE, param: 0.72, group: gTrain });
  // Faro delantero brillante + haz luminoso sobre las vías de noche
  dyn.box(tx - 0.26, oy + ty + 1.22, oz + 0.22, tx + 0.26, oy + ty + 1.32, oz + 0.38, [255, 248, 206], { mat: MAT_EMISSIVE, param: 1.0, group: gTrain });
  if (nightFactor > 0.22) {
    dyn.box(tx - 0.34, oy + ty + 1.32, oz + 0.09, tx + 0.34, oy + ty + 2.55, oz + 0.16, [255, 242, 186], { mat: MAT_EMISSIVE, param: 0.36 * nightFactor, group: gTrain });
    dyn.addLight(tx, oy + ty + 2.1, oz + 0.45, 4.2, [255, 238, 182], 0.95 * nightFactor);
  }

  // Viajeros caminando frente a Atocha
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.21 + i * 0.26) % 1);
    const px = -3.8 + (i % 2 === 0 ? u : 1 - u) * 7.6;
    dyn.pedestrian(ox + px, oy - 2.20 + (i % 2) * 0.22, oz + 0.06, i % 2 === 0 ? 0 : Math.PI, t * 7.2 + i, COATS[(i + 3) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 9 (+1, +1) — PARQUE DEL RETIRO (ESTANQUE, ALFONSO XII & BARQUITAS!)
 * ============================================================================ */
function buildRetiro(b) {
  // Base de parque con césped verde intenso y senderos de albero
  b.baseSlab(6.0, 1.15, [86, 146, 74], [122, 118, 96], [82, 76, 66]);

  // Senderos perimetrales de tierra/albero del Retiro
  b.box(-5.6, -5.6, 0.0, 5.6, -4.35, 0.04, [218, 194, 148], { mat: MAT_STONE, group: 60 });
  b.box(-5.6, -5.6, 0.0, -4.35, 5.6, 0.04, [218, 194, 148], { mat: MAT_STONE, group: 60 });
  b.box(-5.6, 4.35, 0.0, 5.6, 5.6, 0.04, [218, 194, 148], { mat: MAT_STONE, group: 60 });

  // GRAN ESTANQUE DEL RETIRO (4 muros de borde de piedra + agua azul-turquesa viva visible!)
  const gPond = b.nextGroup();
  const rimCol = [212, 206, 194];
  b.box(-3.8, -2.5, 0.0, 3.6, -2.18, 0.24, rimCol, { mat: MAT_STONE, group: gPond });
  b.box(-3.8, 3.38, 0.0, 3.6, 3.7, 0.24, rimCol, { mat: MAT_STONE, group: gPond });
  b.box(-3.8, -2.18, 0.0, -3.48, 3.38, 0.24, rimCol, { mat: MAT_STONE, group: gPond });
  b.box(3.28, -2.18, 0.0, 3.6, 3.38, 0.24, rimCol, { mat: MAT_STONE, group: gPond });
  b.box(-3.48, -2.18, 0.02, 3.28, 3.38, 0.16, [40, 152, 196], { mat: MAT_WATER, group: gPond });

  // MONUMENTO A ALFONSO XII (en la orilla norte del estanque: columnata semicircular + torre ecuestre!)
  const gMon = b.nextGroup();
  const marble = [238, 234, 224];
  const bronze = [64, 60, 54];
  const mx = -0.1, my = -2.55;
  // Escalinata bajando al agua
  b.box(mx - 2.65, my - 0.15, 0.06, mx + 2.65, my + 0.85, 0.32, marble, { mat: MAT_STONE, group: gMon });
  b.box(mx - 2.25, my - 0.45, 0.32, mx + 2.25, my + 0.55, 0.56, marble, { mat: MAT_STONE, group: gMon });

  // Columnata semicircular abierta hacia el estanque
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI + (k / 8) * Math.PI;
    const cx = mx + Math.cos(a) * 2.55;
    const cy = my + 0.25 + Math.sin(a) * 1.45;
    b.cylinder(cx, cy, 0.52, 1.98, 0.14, 0.13, 6, marble, { mat: MAT_STONE, group: gMon });
    // Entablamento curvo superior conectando columnas
    if (k < 8) {
      const aNext = Math.PI + ((k + 1) / 8) * Math.PI;
      const nx = mx + Math.cos(aNext) * 2.55;
      const ny = my + 0.25 + Math.sin(aNext) * 1.45;
      b.box(Math.min(cx, nx) - 0.18, Math.min(cy, ny) - 0.18, 1.98, Math.max(cx, nx) + 0.18, Math.max(cy, ny) + 0.18, 2.24, marble, {
        mat: MAT_STONE, group: gMon,
      });
    }
  }
  // Torre central del monumento + estatua ecuestre de bronce en lo alto
  b.box(mx - 0.68, my - 0.85, 0.52, mx + 0.68, my + 0.35, 3.25, marble, { mat: MAT_STONE, group: gMon });
  b.box(mx - 0.36, my - 0.52, 3.25, mx + 0.36, my + 0.04, 3.85, bronze, { mat: MAT_METAL, group: gMon });
  b.box(mx - 0.16, my - 0.38, 3.85, mx + 0.16, my - 0.08, 4.35, bronze, { mat: MAT_METAL, group: gMon });
  b.addLight(mx, my + 0.8, 1.85, 5.4, [255, 224, 152], 0.95);

  // Pequeño embarcadero de madera en la orilla oeste
  b.box(-3.65, -0.45, 0.16, -2.85, 1.55, 0.26, [154, 108, 68], { mat: MAT_STONE, group: 64 });

  // Arboleda frondosa del Retiro (mezcla de verdes y tonos dorados/otoñales!)
  b.tree(-4.8, -4.6, 0.0, 1.05, 'park', 51);
  b.tree(4.7, -4.5, 0.0, 1.02, 'autumn', 52);
  b.tree(4.8, -1.6, 0.0, 0.96, 'park', 53);
  b.tree(4.7, 1.5, 0.0, 1.08, 'autumn', 54);
  b.tree(4.6, 4.4, 0.0, 0.94, 'park', 55);
  b.tree(-4.8, 3.4, 0.0, 0.98, 'autumn', 56);
  b.tree(-4.8, -1.8, 0.0, 0.90, 'park', 57);
  b.bench(-4.15, 2.0, 0.04, 'y');
  b.streetLamp(-4.2, 4.1, 0.04, 1.4, true);
  b.streetLamp(3.9, 4.1, 0.04, 1.4, false);
}

function animRetiro(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // 3 BARQUITAS DE REMOS navegando suavemente por el estanque del Retiro!
  const boats = [
    { cx: -1.1, cy: 0.7, rx: 1.4, ry: 1.1, spd: 0.42, ph: 0.0, col: [186, 84, 52] },
    { cx: 1.15, cy: 1.1, rx: 1.25, ry: 1.2, spd: -0.36, ph: 2.1, col: [66, 128, 178] },
    { cx: -0.2, cy: 2.1, rx: 1.8, ry: 0.65, spd: 0.30, ph: 4.2, col: [198, 146, 58] },
  ];
  for (const bt of boats) {
    const a = t * bt.spd + bt.ph;
    const x = bt.cx + Math.cos(a) * bt.rx;
    const y = bt.cy + Math.sin(a) * bt.ry;
    const dx = -Math.sin(a) * bt.rx * bt.spd;
    const dy = Math.cos(a) * bt.ry * bt.spd;
    dyn.rowboat(ox + x, oy + y, oz + 0.14, Math.atan2(dy, dx), t, bt.col);
  }
  // Corredores y paseantes por los senderos del Retiro (con paraguas o gorro/abrigo según clima)
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.22 + i * 0.25) % 1);
    const px = -4.9 + u * 9.8;
    dyn.pedestrian(ox + px, oy + 4.95, oz + 0.04, 0, t * 8.2 + i, COATS[(i + 6) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * RUTAS COHERENTES DE TRÁFICO (0 choques con edificios, giros reales en rotonda y T)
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

// Arco suave alrededor de la rotonda de Cibeles centrada en mundo (12.0, 2.0) con radio 2.62
function makeCibelesArc(eastbound) {
  const pts = [];
  const cx = 12.0, cy = 2.0, r = 2.62;
  const steps = 10;
  if (eastbound) {
    // Entra por (9.43, 2.52) -> rodea por el arco SUR (+Y) -> sale por (14.57, 2.52)
    const a0 = Math.PI - 0.20;
    const a1 = 0.20;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  } else {
    // Entra por (14.57, 1.48) -> rodea por el arco NORTE (-Y) -> sale por (9.43, 1.48)
    const a0 = -0.20;
    const a1 = -Math.PI + 0.20;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

// 1. Eje Este-Oeste (sentido Este): Gran Vía → Sol → Arco Sur de Cibeles → Alcalá
const PATH_EASTBOUND = buildPolyline([
  [-17.5, 2.52],
  [8.6, 2.52],
  ...makeCibelesArc(true),
  [15.4, 2.52],
  [17.5, 2.52],
]);

// 2. Eje Este-Oeste (sentido Oeste): Alcalá → Arco Norte de Cibeles → Sol → Gran Vía
const PATH_WESTBOUND = buildPolyline([
  [17.5, 1.48],
  [15.4, 1.48],
  ...makeCibelesArc(false),
  [8.6, 1.48],
  [-17.5, 1.48],
]);

// 3. Eje Norte Castellana ↔ Calle transversal detrás de Casa de Correos (giro en T limpio, 0 choques!)
const PATH_CASTELLANA_LOOP = buildPolyline([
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

// 4. Eje Sur Sol ↔ Rotonda de Estación de Atocha (ida y vuelta por calzada real!)
const PATH_ATOCHA_SHUTTLE = buildPolyline([
  [-0.52, 2.85],
  [-0.52, 8.25],
  [-0.85, 8.95],
  [-0.45, 9.65],
  [0.45, 9.65],
  [0.85, 8.95],
  [0.52, 8.25],
  [0.52, 2.85],
  [0.00, 2.52],
  [-0.52, 2.85],
]);

/* ============================================================================
 * DEFINICIÓN COMPLETA DE LA CIUDAD MODULAR: MADRID (3×3)
 * ============================================================================ */

export const MADRID_CITY = {
  id: 'madrid',
  name: 'Madrid',
  subtitle: '9 monumentos conectados desde el Km 0 · Tráfico, metro, tren y barcas en vivo',
  defaultStyle: 'hora-dorada',
  tileSize: TILE_SIZE,
  // Orden de ensamblado: primero el centro (Km 0), luego los ejes cardinales y finalmente las 4 esquinas
  tiles: [
    { id: 'sol',            title: 'Puerta del Sol (Km 0)',     col:  0, row:  0, order: 0, build: buildSol,            anim: animSol },
    { id: 'gran-via',       title: 'Gran Vía & Metrópolis',     col: -1, row:  0, order: 1, build: buildGranVia,        anim: animGranVia },
    { id: 'alcala-cibeles', title: 'Puerta de Alcalá & Cibeles',col:  1, row:  0, order: 2, build: buildAlcalaCibeles,  anim: animAlcalaCibeles },
    { id: 'torres-kio',     title: 'Torres KIO (Castellana)',   col:  0, row: -1, order: 3, build: buildTorresKio,      anim: animTorresKio },
    { id: 'atocha',         title: 'Estación de Atocha',        col:  0, row:  1, order: 4, build: buildAtocha,         anim: animAtocha },
    { id: 'palacio-real',   title: 'Palacio Real & Sabatini',   col: -1, row: -1, order: 5, build: buildPalacioReal,    anim: animPalacioReal },
    { id: 'las-ventas',     title: 'Plaza de Las Ventas',       col:  1, row: -1, order: 6, build: buildLasVentas,      anim: animLasVentas },
    { id: 'plaza-mayor',    title: 'Plaza Mayor',               col: -1, row:  1, order: 7, build: buildPlazaMayor,     anim: animPlazaMayor },
    { id: 'retiro',         title: 'Parque del Retiro',         col:  1, row:  1, order: 8, build: buildRetiro,         anim: animRetiro },
  ],

  /**
   * Tráfico continuo 100 % coherente entre tiles (rodea Cibeles, gira en T en la Castellana,
   * baja hasta la rotonda de Atocha) con faros reales de noche y techo nevado en invierno.
   */
  animateCrossTile(dyn, time, assembleProgress, env = {}) {
    if (assembleProgress < 0.88) return;
    const weather = env.weather || 'clear';
    const nightFactor = env.nightFactor || 0;

    // 1. Eje Gran Vía → Sol → Arco Sur de Cibeles → Alcalá (sentido Este)
    const eastCars = [
      { spd: 0.072, ph: 0.04, type: 'taxi', emit: true },
      { spd: 0.068, ph: 0.36, type: 'bus',  emit: true },
      { spd: 0.075, ph: 0.70, type: 'red',  emit: true },
    ];
    for (const c of eastCars) {
      const p = samplePolyline(PATH_EASTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 2. Eje Alcalá → Arco Norte de Cibeles → Sol → Gran Vía (sentido Oeste)
    const westCars = [
      { spd: 0.074, ph: 0.16, type: 'taxi', emit: true },
      { spd: 0.069, ph: 0.50, type: 'navy', emit: true },
      { spd: 0.076, ph: 0.84, type: 'taxi', emit: true },
    ];
    for (const c of westCars) {
      const p = samplePolyline(PATH_WESTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 3. Eje Norte Castellana ↔ Calle transversal norte de Sol (0 choques contra Casa de Correos!)
    const northCars = [
      { spd: 0.058, ph: 0.08, type: 'taxi',  emit: true },
      { spd: 0.055, ph: 0.42, type: 'bus',   emit: true },
      { spd: 0.060, ph: 0.74, type: 'ochre', emit: true },
    ];
    for (const c of northCars) {
      const p = samplePolyline(PATH_CASTELLANA_LOOP, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 4. Lanzadera Sol ↔ Rotonda de Estación de Atocha
    const southCars = [
      { spd: 0.11, ph: 0.10, type: 'taxi', emit: true },
      { spd: 0.11, ph: 0.60, type: 'taxi', emit: true },
    ];
    for (const c of southCars) {
      const p = samplePolyline(PATH_ATOCHA_SHUTTLE, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 5. Bandada de pájaros sobrevolando el cielo de Madrid (descansan si llueve fuerte)
    if (weather !== 'rain') {
      for (let k = 0; k < 5; k++) {
        const a = time * 0.48 + k * 1.25;
        const rad = 7.5 + Math.sin(time * 0.7 + k) * 3.5;
        const bx = Math.cos(a) * rad;
        const by = Math.sin(a) * rad;
        const bz = 8.4 + Math.sin(time * 2.2 + k * 1.9) * 0.45;
        const flap = Math.sin(time * 12 + k * 2.5) * 0.14;
        dyn.box(bx - 0.18, by - 0.04, bz + flap, bx + 0.18, by + 0.04, bz + 0.08 + flap, [242, 240, 232], {
          mat: MAT_ACTOR, rotZ: a + Math.PI * 0.5, group: 245,
        });
      }
    }
  },
};

export const CITY_LIST = [MADRID_CITY];
export const CITY_MAP = Object.fromEntries(CITY_LIST.map(c => [c.id, c]));
