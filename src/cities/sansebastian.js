/**
 * Voxel Studio v4.0 — Ciudad Modular #07: SAN SEBASTIÁN / DONOSTIA (3×3 · 9 Tiles Animados)
 *
 * Distribución fiel a la bahía y el Río Urumea:
 *   (-1,-1) Monte Urgull & Parte Vieja  | (0,-1) Catedral del Buen Pastor | (+1,-1) Teatro Victoria Eugenia
 *   (-1, 0) Ayuntamiento & Alderdi Eder | (0, 0) Bahía de La Concha       | (+1, 0) Puente de María Cristina
 *   (-1,+1) Peine del Viento & Igueldo  | (0,+1) Playa de Ondarreta       | (+1,+1) Cubos del Kursaal & Zurriola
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
  [224, 68, 64], [52, 138, 208], [244, 192, 52], [62, 162, 108],
  [216, 84, 138], [238, 132, 54], [242, 238, 228], [94, 88, 164],
];

const CANTABRIAN_SEA = [32, 134, 178];
const SAND_CONCHA = [238, 218, 172];
const SANDSTONE = [228, 206, 170];
const WHITE_RAIL = [246, 248, 252];

/* ============================================================================
 * TILE 5 (0, 0) — BAHÍA DE LA CONCHA & ISLA DE SANTA CLARA (PROTAGONISTA)
 * ============================================================================ */
function buildLaConcha(b) {
  b.baseSlab(6.0, 1.15, [218, 212, 196], [150, 144, 130], [92, 86, 76]);

  // Mar Cantábrico reflectante (z = 0.18 exacto para reflejos planares 3D!)
  b.box(-6.0, -2.1, 0.0, 6.0, 6.0, 0.18, CANTABRIAN_SEA, { mat: MAT_WATER, group: 5 });
  // Arena dorada en media luna + Paseo de La Concha + avenida norte sin solapes
  b.box(-6.0, -3.5, 0.0, 6.0, -2.0, 0.16, SAND_CONCHA, { mat: MAT_PLASTER, group: 6 });
  b.box(-6.0, -4.45, 0.0, 6.0, -3.45, 0.36, [232, 228, 218], { mat: MAT_STONE, group: 7 });
  b.roadSegment(-6.0, -5.85, 6.0, -4.59, 'x', { z: 0.04, zBot: 0.0 });

  // Icónica Barandilla blanca de La Concha con sus farolas elegantes
  const gR = b.nextGroup();
  for (let x = -5.6; x <= 5.6; x += 0.72) {
    b.box(x - 0.06, -3.58, 0.36, x + 0.06, -3.46, 0.68, WHITE_RAIL, { mat: MAT_METAL, group: gR });
  }
  b.box(-5.9, -3.58, 0.62, 5.9, -3.46, 0.72, WHITE_RAIL, { mat: MAT_METAL, group: gR });
  b.streetLamp(-3.8, -3.72, 0.36, 1.45, true);
  b.streetLamp(0.0, -3.72, 0.36, 1.45, true);
  b.streetLamp(3.8, -3.72, 0.36, 1.45, true);

  // ISLA DE SANTA CLARA en el centro de la Bahía (roca + vegetación verde + Faro blanco!)
  const gI = b.nextGroup();
  b.cylinder(0.2, 2.2, 0.12, 0.85, 2.65, 2.15, 12, [118, 122, 132], { mat: MAT_STONE, group: gI });
  b.cylinder(0.2, 2.2, 0.85, 1.85, 2.10, 1.35, 12, [74, 136, 72], { mat: MAT_FOLIAGE, group: gI });
  b.cylinder(0.2, 2.2, 1.85, 2.55, 1.30, 0.78, 10, [86, 148, 78], { mat: MAT_FOLIAGE, group: gI });
  // Pequeño embarcadero de la isla
  b.box(-0.6, -0.5, 0.18, 0.4, 0.25, 0.34, [172, 158, 134], { mat: MAT_STONE, group: gI });
  // Faro blanco de Santa Clara arriba
  b.box(-0.22, 1.78, 2.45, 0.62, 2.62, 3.25, [246, 244, 238], { mat: MAT_PLASTER, group: gI });
  b.cylinder(0.2, 2.2, 3.25, 4.15, 0.32, 0.28, 10, [246, 246, 242], { mat: MAT_PLASTER, group: gI });
  b.cylinder(0.2, 2.2, 4.15, 4.55, 0.26, 0.26, 10, [255, 238, 148], { mat: MAT_EMISSIVE, param: 0.92, group: gI });
  b.dome(0.2, 2.2, 4.55, 0.28, 0.25, 8, 3, [196, 54, 48], { mat: MAT_METAL, group: gI });

  b.addLight(0.2, 2.2, 4.4, 7.6, [255, 232, 148], 1.25);
  b.addLight(0.0, -3.5, 1.8, 6.0, [255, 224, 162], 0.95);
}

function animLaConcha(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Olas suaves rompiendo en la arena de La Concha
  dyn.waveSplash(ox - 2.6, oy - 1.9, oz + 0.19, t, 0, -1, 3.6, boost);
  dyn.waveSplash(ox + 2.6, oy - 1.9, oz + 0.19, t + 0.42, 0, -1, 3.6, boost);

  // Haz rotatorio del Faro de Santa Clara de noche
  if ((env?.nightFactor ?? 0) > 0.35) {
    const a = t * 1.15;
    const bx = ox + 0.2 + Math.cos(a) * 1.4;
    const by = oy + 2.2 + Math.sin(a) * 1.4;
    dyn.box(bx - 0.95, by - 0.12, oz + 4.22, bx + 0.95, by + 0.12, oz + 4.42, [255, 244, 178], {
      mat: MAT_EMISSIVE, param: 0.65 * env.nightFactor, rotZ: a, group: 215,
    });
  }

  // Velero rodeando la Isla de Santa Clara con estela animada!
  const sa = t * 0.32;
  const sx = ox + 0.2 + Math.cos(sa) * 4.2;
  const sy = oy + 2.2 + Math.sin(sa) * 2.7;
  dyn.sailboat(sx, sy, oz + 0.17, sa + Math.PI * 0.5, t, [244, 246, 250], [255, 248, 230]);

  // Paseantes junto a la Barandilla de La Concha
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.14 + (i % 3) * 0.04) + i * 0.27) % 1;
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -4.8 + (dir > 0 ? u : 1 - u) * 9.6;
    dyn.pedestrian(ox + px, oy - 3.95, oz + 0.36, dir > 0 ? 0 : Math.PI, t * 6.4 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, +1) — PEINE DEL VIENTO & MONTE IGUELDO (OLAS + FUNICULAR)
 * ============================================================================ */
function buildPeineIgueldo(b) {
  b.baseSlab(6.0, 1.15, [186, 192, 184], [126, 132, 126], [82, 86, 82]);
  // Mar Cantábrico rompiendo contra el acantilado de Igueldo
  b.box(-6.0, -6.0, 0.0, 6.0, 6.0, 0.18, CANTABRIAN_SEA, { mat: MAT_WATER, group: 10 });

  // Acantilado rocoso escalonado + Monte Igueldo verde al oeste
  const gM = b.nextGroup();
  b.box(-5.8, -4.8, 0.0, 0.8, 4.6, 1.35, [112, 116, 126], { mat: MAT_STONE, group: gM });
  b.box(-5.6, -4.2, 1.35, -1.2, 3.8, 3.25, [76, 134, 72], { mat: MAT_FOLIAGE, group: gM });
  b.box(-5.2, -3.4, 3.25, -2.0, 2.4, 4.85, [86, 146, 78], { mat: MAT_FOLIAGE, group: gM });

  // TORREÓN DEL MONTE IGUELDO (icónica torre blanca mirador arriba!)
  const gT = b.nextGroup();
  b.box(-4.6, -1.8, 4.85, -2.6, 0.4, 7.25, [242, 238, 226], { mat: MAT_PLASTER, group: gT });
  b.box(-4.75, -1.95, 7.05, -2.45, 0.55, 7.38, [224, 214, 194], { mat: MAT_STONE, group: gT });
  b.windowsOnWall('x', -2.6, -1.5, 0.1, 5.4, 6.8, 2, 2, { side: 1, winW: 0.24, winH: 0.38, seed: 17, group: gT });
  // Carril del Funicular de Igueldo bajando por la ladera
  b.box(-2.4, -0.8, 1.35, 0.5, -0.2, 4.85, [154, 142, 128], { mat: MAT_STONE, skewX: -0.65, group: gM });

  // PEINE DEL VIENTO (terraza de granito rosado + las 3 esculturas curvas de acero Corten!)
  const gP = b.nextGroup();
  b.box(0.2, -2.6, 0.18, 2.8, 1.8, 0.68, [212, 184, 168], { mat: MAT_STONE, group: gP });
  // Escultura 1 y 2 sobre la roca y Escultura 3 en el islote frontal
  const corten = [132, 66, 42];
  for (const [cx, cy, cz] of [[2.6, -1.2, 0.68], [2.7, 0.9, 0.68], [4.4, 2.6, 0.35]]) {
    if (cx > 3.5) {
      b.cylinder(cx, cy, 0.0, 0.42, 0.85, 0.68, 8, [104, 108, 118], { mat: MAT_STONE, group: gP });
    }
    // Garras curvas de hierro mirando al mar
    b.box(cx - 0.18, cy - 0.18, cz, cx + 0.18, cy + 0.18, cz + 1.15, corten, { mat: MAT_METAL, group: gP });
    b.box(cx - 0.14, cy - 0.14, cz + 0.95, cx + 0.72, cy + 0.14, cz + 1.24, corten, { mat: MAT_METAL, group: gP });
    b.box(cx - 0.14, cy - 0.14, cz + 0.48, cx + 0.64, cy + 0.14, cz + 0.72, corten, { mat: MAT_METAL, group: gP });
  }

  b.addLight(-3.6, -0.7, 7.6, 6.2, [255, 224, 152], 1.10);
  b.addLight(2.4, 0.0, 1.6, 5.2, [255, 212, 146], 0.85);
}

function animPeineIgueldo(dyn, ox, oy, oz, t, boost) {
  // Olas espectaculares rompiendo contra las garras del Peine del Viento!
  dyn.waveSplash(ox + 3.4, oy + 0.2, oz + 0.20, t, -1, 0, 3.8, boost + 0.25);
  dyn.waveSplash(ox + 4.8, oy + 2.8, oz + 0.20, t + 0.45, -0.8, -0.5, 2.4, boost + 0.35);

  // Funicular rojo de Monte Igueldo subiendo y bajando suavemente por la ladera
  const f = 0.5 + 0.5 * Math.sin(t * 0.65);
  const fx = ox + 0.1 - f * 2.1;
  const fz = oz + 1.55 + f * 3.1;
  dyn.box(fx - 0.38, oy - 0.78, fz, fx + 0.38, oy - 0.22, fz + 0.54, [206, 52, 46], { mat: MAT_ACTOR, group: 222 });
  dyn.box(fx - 0.32, oy - 0.80, fz + 0.26, fx + 0.32, oy - 0.20, fz + 0.44, [255, 232, 168], { mat: MAT_EMISSIVE, param: 0.55, group: 222 });
}

/* ============================================================================
 * TILE 2 (0, +1) — PLAYA DE ONDARRETA & CASETAS DE LA CONCHA
 * ============================================================================ */
function buildOndarreta(b) {
  b.baseSlab(6.0, 1.15, [222, 214, 194], [154, 146, 128], [94, 88, 76]);
  // Mar Cantábrico continuo al norte (-Y) + arena dorada y paseo al sur (+Y)
  b.box(-6.0, -6.0, 0.0, 6.0, 1.2, 0.18, CANTABRIAN_SEA, { mat: MAT_WATER, group: 14 });
  b.box(-6.0, 1.1, 0.0, 6.0, 3.8, 0.16, SAND_CONCHA, { mat: MAT_PLASTER, group: 15 });
  b.box(-6.0, 3.8, 0.0, 6.0, 6.0, 0.36, [232, 226, 214], { mat: MAT_STONE, group: 16 });
  // Barandilla blanca mirando a la bahía
  for (let x = -5.6; x <= 5.6; x += 0.8) {
    b.box(x - 0.05, 3.80, 0.36, x + 0.05, 3.92, 0.68, WHITE_RAIL, { mat: MAT_METAL, group: 16 });
  }
  b.box(-5.9, 3.80, 0.62, 5.9, 3.92, 0.72, WHITE_RAIL, { mat: MAT_METAL, group: 16 });

  // Casetas clásicas a rayas azules y blancas de Ondarreta/La Concha
  const gT = b.nextGroup();
  for (let i = 0; i < 5; i++) {
    const tx = -4.2 + i * 2.1;
    b.box(tx - 0.48, 2.2, 0.16, tx + 0.48, 3.1, 0.92, i % 2 === 0 ? [48, 126, 204] : [244, 246, 250], { mat: MAT_ACTOR, group: gT });
    b.pyramid(tx, 2.65, 0.92, 1.32, 0.54, 0.52, i % 2 === 0 ? [244, 246, 250] : [48, 126, 204], { mat: MAT_ACTOR, group: gT });
  }
  for (const [px, py] of [[-4.4, 5.0], [0.0, 5.0], [4.4, 5.0]]) {
    b.tree(px, py, 0.36, 0.86, 'olive', px + py);
  }
  b.streetLamp(-2.4, 4.1, 0.36, 1.35, true);
  b.streetLamp(2.4, 4.1, 0.36, 1.35, true);
}

function animOndarreta(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  dyn.waveSplash(ox - 2.4, oy + 1.0, oz + 0.19, t + 0.18, 0, 1, 3.4, boost);
  dyn.waveSplash(ox + 2.4, oy + 1.0, oz + 0.19, t + 0.62, 0, 1, 3.4, boost);
  // Velero cruzando frente a Ondarreta con estela
  const sx = -4.8 + ((t * 0.11) % 1) * 9.6;
  dyn.sailboat(ox + sx, oy - 2.4, oz + 0.17, 0, t, [242, 244, 248], [244, 202, 62]);
  for (let i = 0; i < 5; i++) {
    const u = (t * (0.14 + (i % 2) * 0.04) + i * 0.24) % 1;
    dyn.pedestrian(ox - 4.6 + u * 9.2, oy + 4.6, oz + 0.36, 0, t * 6.4 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 3 (+1, +1) — CUBOS DEL KURSAAL & PLAYA DE ZURRIOLA (SURFISTAS + REFLEJOS)
 * ============================================================================ */
function buildKursaalZurriola(b) {
  b.baseSlab(6.0, 1.15, [218, 214, 204], [150, 146, 136], [92, 88, 82]);
  // Mar Cantábrico + Playa de Zurriola + Espigón del Kursaal
  b.box(-6.0, -6.0, 0.0, 6.0, 6.0, 0.18, CANTABRIAN_SEA, { mat: MAT_WATER, group: 20 });
  b.box(-5.6, -5.4, 0.0, 2.2, 2.8, 0.36, [224, 222, 214], { mat: MAT_STONE, group: 21 });
  b.box(2.0, -5.2, 0.0, 5.6, 1.8, 0.16, SAND_CONCHA, { mat: MAT_PLASTER, group: 22 });

  // LOS DOS CUBOS DEL KURSAAL (cristal translúcido inclinado brillando espectacularmente de noche!)
  const gK = b.nextGroup();
  // Cubo Grande (Auditorio)
  b.box(-4.8, -4.4, 0.36, -1.6, -1.2, 3.75, [212, 232, 242], {
    mat: MAT_CURTAIN_GLASS, param: 0.78, skewX: 0.28, skewY: 0.18, rotZ: 0.18, group: gK,
  });
  // Marco luminoso interior del cubo grande
  b.box(-4.2, -3.8, 1.1, -2.2, -1.8, 3.1, [255, 226, 152], { mat: MAT_EMISSIVE, param: 0.45, group: gK });

  // Cubo Pequeño (Palacio de Congresos)
  b.box(-1.2, -1.4, 0.36, 1.6, 1.8, 2.95, [206, 228, 242], {
    mat: MAT_CURTAIN_GLASS, param: 0.78, skewX: -0.22, skewY: 0.24, rotZ: -0.15, group: gK,
  });
  b.box(-0.7, -0.9, 0.9, 1.1, 1.3, 2.4, [154, 224, 255], { mat: MAT_EMISSIVE, param: 0.45, group: gK });

  b.addLight(-3.2, -2.8, 3.4, 7.6, [255, 222, 152], 1.25);
  b.addLight(0.2, 0.2, 2.8, 6.8, [132, 218, 255], 1.15);
}

function animKursaalZurriola(dyn, ox, oy, oz, t, boost, env) {
  // Iluminación icónica nocturna translúcida en las caras exteriores de los 2 Cubos del Kursaal!
  const nf = env?.nightFactor ?? 0;
  if (nf > 0.30) {
    const k = Math.min(1.0, (nf - 0.25) * 1.35);
    const pulse = 0.88 + 0.12 * Math.sin(t * 1.8);
    // Bandas horizontales cálidas en el Cubo Grande y azul-plata en el Cubo Pequeño
    for (const zBand of [1.25, 2.15, 3.05]) {
      dyn.box(ox - 4.86, oy - 4.46, oz + zBand, ox - 1.54, oy - 1.14, oz + zBand + 0.26, [255, 214, 134], {
        mat: MAT_EMISSIVE, param: 0.58 * k * pulse, skewX: 0.28, skewY: 0.18, rotZ: 0.18, group: 226,
      });
    }
    for (const zBand of [1.05, 1.85, 2.55]) {
      dyn.box(ox - 1.26, oy - 1.46, oz + zBand, ox + 1.66, oy + 1.86, oz + zBand + 0.24, [156, 224, 255], {
        mat: MAT_EMISSIVE, param: 0.56 * k * pulse, skewX: -0.22, skewY: 0.24, rotZ: -0.15, group: 226,
      });
    }
  }
  // Olas de Zurriola + 2 surfistas deslizándose sobre la espuma!
  dyn.waveSplash(ox + 3.6, oy + 2.4, oz + 0.19, t, 0, -1, 3.4, boost + 0.2);
  dyn.waveSplash(ox - 1.2, oy + 4.4, oz + 0.19, t + 0.5, 0, -1, 3.6, boost + 0.15);
  const s1 = ((t * 0.28) % 1);
  const s2 = ((t * 0.24 + 0.52) % 1);
  dyn.surfer(ox + 2.8 + Math.sin(s1 * Math.PI) * 0.8, oy + 4.8 - s1 * 2.8, oz + 0.19, -Math.PI * 0.5, t, [246, 198, 48]);
  dyn.surfer(ox + 4.4 - Math.sin(s2 * Math.PI) * 0.7, oy + 4.6 - s2 * 2.6, oz + 0.19, -Math.PI * 0.5, t + 1.1, [232, 74, 68]);
}

/* ============================================================================
 * TILE 4 (-1, 0) — AYUNTAMIENTO & TIOVIVO DE ALDERDI EDER
 * ============================================================================ */
function buildAlderdiEder(b) {
  b.baseSlab(6.0, 1.15, [222, 214, 196], [154, 146, 130], [94, 88, 76]);
  b.roadSegment(-6.0, -5.85, 6.0, -4.59, 'x', { z: 0.04, zBot: 0.0 });
  b.box(-5.6, -4.35, 0.0, 5.6, 5.6, 0.08, [228, 220, 202], { mat: MAT_STONE, group: 26 });

  // AYUNTAMIENTO DE SAN SEBASTIÁN (antiguo Gran Casino Belle Époque con 2 torres)
  const gA = b.nextGroup();
  b.box(-4.6, -3.8, 0.08, 4.6, -0.4, 2.85, [244, 236, 218], { mat: MAT_PLASTER, group: gA });
  b.gableRoof(-4.65, -3.85, 4.65, -0.35, 2.85, 3.55, [76, 92, 114], { axis: 'x', gableColor: [244, 236, 218], group: gA });
  for (const tx of [-3.6, 3.6]) {
    b.box(tx - 0.85, -3.6, 2.85, tx + 0.85, -1.6, 4.35, [244, 236, 218], { mat: MAT_STONE, group: gA });
    b.dome(tx, -2.6, 4.35, 0.82, 0.95, 10, 4, [72, 138, 122], { mat: MAT_METAL, group: gA });
  }
  b.windowsOnWall('y', -0.40, -4.2, 4.2, 0.65, 2.45, 7, 2, { side: 1, winW: 0.30, winH: 0.50, seed: 31, group: gA });

  // Jardines de Alderdi Eder (parterres verdes + base del Tiovivo clásico!)
  b.box(-4.8, 1.2, 0.08, -1.4, 4.6, 0.20, [74, 146, 78], { mat: MAT_FOLIAGE, group: 28 });
  b.cylinder(2.2, 2.8, 0.08, 0.34, 1.85, 1.85, 12, [232, 218, 192], { mat: MAT_STONE, group: 29 });

  for (const [px, py] of [[-4.2, 2.0], [-2.2, 3.8], [4.6, 4.4]]) {
    b.tree(px, py, 0.20, 0.90, 'olive', px + py);
  }
  b.streetLamp(-0.4, 1.0, 0.08, 1.4, true);
  b.addLight(2.2, 2.8, 2.4, 6.4, [255, 214, 128], 1.15);
}

function animAlderdiEder(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // TIOVIVO VINTAGE DE ALDERDI EDER girando con carpa roja/blanca y luces cálidas!
  const cx = ox + 2.2, cy = oy + 2.8;
  const spin = t * (0.95 + boost * 1.6);
  dyn.box(cx - 0.16, cy - 0.16, oz + 0.34, cx + 0.16, cy + 0.16, oz + 1.85, [238, 196, 72], { mat: MAT_METAL, group: 231 });
  dyn.pyramid(cx, cy, oz + 1.72, oz + 2.55, 1.55, 1.55, [212, 54, 52], { mat: MAT_ACTOR, group: 231 });
  for (let i = 0; i < 6; i++) {
    const a = spin + (i / 6) * Math.PI * 2;
    const hx = cx + Math.cos(a) * 1.12;
    const hy = cy + Math.sin(a) * 1.12;
    const bob = Math.sin(t * 4.5 + i * 1.4) * 0.12;
    dyn.box(hx - 0.14, hy - 0.14, oz + 0.65 + bob, hx + 0.14, hy + 0.14, oz + 1.05 + bob, i % 2 === 0 ? [246, 240, 224] : [244, 188, 62], {
      mat: MAT_ACTOR, rotZ: a, group: 231,
    });
    // Bombillas del borde de la carpa
    const lx = cx + Math.cos(a) * 1.48;
    const ly = cy + Math.sin(a) * 1.48;
    dyn.box(lx - 0.08, ly - 0.08, oz + 1.66, lx + 0.08, ly + 0.08, oz + 1.80, [255, 232, 134], { mat: MAT_EMISSIVE, param: 0.85, group: 231 });
  }
  for (let i = 0; i < 5; i++) {
    const u = (t * (0.15 + (i % 2) * 0.04) + i * 0.25) % 1;
    dyn.pedestrian(ox - 3.8 + u * 7.6, oy + 0.45, oz + 0.08, 0, t * 6.4 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 6 (+1, 0) — PUENTE DE MARÍA CRISTINA & RÍO URUMEA (4 OBELISCOS DORADOS)
 * ============================================================================ */
function buildMariaCristina(b) {
  b.baseSlab(6.0, 1.15, [218, 212, 196], [150, 144, 130], [92, 86, 76]);
  // Río Urumea reflectante cruzando de Norte (-Y) a Sur (+Y)
  b.box(-2.8, -6.0, 0.0, 2.8, 6.0, 0.18, CANTABRIAN_SEA, { mat: MAT_WATER, group: 32 });
  // Riberas arboladas a Oeste y Este
  b.box(-6.0, -6.0, 0.0, -2.7, 6.0, 0.52, [224, 218, 204], { mat: MAT_STONE, group: 33 });
  b.box(2.7, -6.0, 0.0, 6.0, 6.0, 0.52, [224, 218, 204], { mat: MAT_STONE, group: 33 });

  // PUENTE DE MARÍA CRISTINA (tablero limpio sobre el agua + 4 obeliscos con esculturas doradas!)
  const gB = b.nextGroup();
  b.box(-6.0, -1.65, 0.52, 6.0, 1.65, 0.94, SANDSTONE, { mat: MAT_STONE, group: gB });
  b.roadSegment(-6.0, -1.15, 6.0, 1.15, 'x', { z: 1.00, zBot: 0.94 });
  // Pilares del puente en el río
  for (const px of [-1.2, 1.2]) {
    b.box(px - 0.35, -1.75, 0.0, px + 0.35, 1.75, 0.92, [206, 186, 152], { mat: MAT_STONE, group: gB });
  }
  // 4 Obeliscos monumentales Belle Époque con grupos escultóricos dorados arriba!
  for (const [ox, oy] of [[-3.1, -1.72], [-3.1, 1.72], [3.1, -1.72], [3.1, 1.72]]) {
    b.box(ox - 0.44, oy - 0.44, 0.52, ox + 0.44, oy + 0.44, 2.35, SANDSTONE, { mat: MAT_STONE, group: gB });
    b.box(ox - 0.28, oy - 0.28, 2.35, ox + 0.28, oy + 0.28, 4.35, [238, 218, 182], { mat: MAT_STONE, taper: 0.25, group: gB });
    b.box(ox - 0.22, oy - 0.22, 4.35, ox + 0.22, oy + 0.22, 4.92, [252, 210, 74], { mat: MAT_EMISSIVE, param: 0.62, group: gB });
  }

  for (const [tx, ty] of [[-4.6, -4.0], [-4.6, 4.0], [4.6, -4.0], [4.6, 4.0]]) {
    b.tree(tx, ty, 0.52, 0.92, 'olive', tx + ty);
  }
  b.addLight(0, 0, 3.6, 7.2, [255, 218, 138], 1.15);
}

function animMariaCristina(dyn, ox, oy, oz, t, boost, env) {
  // Dbus azul/verde y taxi cruzando el Puente de María Cristina!
  const u1 = (t * 0.16) % 1;
  const u2 = (t * 0.19 + 0.48) % 1;
  dyn.vehicle(ox - 5.2 + u1 * 10.4, oy - 0.52, oz + 1.01, 0, 'dbus', { ...env, emitLight: true });
  dyn.vehicle(ox + 5.2 - u2 * 10.4, oy + 0.52, oz + 1.01, Math.PI, 'val-taxi', { ...env, emitLight: true });
  // Barquita remando por el Urumea con estela
  const ry = -4.6 + ((t * 0.12) % 1) * 9.2;
  dyn.rowboat(ox, oy + ry, oz + 0.17, Math.PI * 0.5, t, [188, 92, 54]);
}

/* ============================================================================
 * TILE 7 (-1, -1) — MONTE URGULL & PARTE VIEJA
 * ============================================================================ */
function buildUrgullParteVieja(b) {
  b.baseSlab(6.0, 1.15, [204, 198, 182], [142, 136, 122], [88, 84, 74]);
  b.box(-5.8, -5.8, 0.0, 5.8, 5.8, 0.12, [216, 208, 192], { mat: MAT_STONE, group: 36 });

  // Monte Urgull verde coronado por el Castillo de la Mota
  const gU = b.nextGroup();
  b.box(-5.4, -5.4, 0.12, 1.8, 0.4, 2.25, [76, 134, 72], { mat: MAT_FOLIAGE, group: gU });
  b.box(-4.6, -4.6, 2.25, 0.4, -0.8, 4.15, [86, 146, 78], { mat: MAT_FOLIAGE, group: gU });
  b.box(-3.6, -3.8, 4.15, -0.8, -1.6, 5.65, [196, 182, 158], { mat: MAT_STONE, group: gU });
  // Estatua del Sagrado Corazón silueteada sobre el castillo
  b.box(-2.4, -2.9, 5.65, -2.0, -2.5, 6.75, [238, 234, 224], { mat: MAT_STONE, group: gU });
  b.box(-2.72, -2.82, 6.28, -1.68, -2.58, 6.46, [238, 234, 224], { mat: MAT_STONE, group: gU });

  // Casas señoriales de la Parte Vieja con bares de pintxos iluminados abajo
  const houses = [
    [-4.4, 2.8, 2.2, 2.4, 2.2, [234, 214, 178]],
    [-1.6, 3.0, 2.4, 2.2, 2.5, [224, 188, 148]],
    [1.6,  2.8, 2.6, 2.4, 2.4, [240, 224, 196]],
    [3.8, -1.4, 2.4, 3.4, 2.6, [232, 204, 166]],
  ];
  let idx = 0;
  for (const [hx, hy, w, d, h, col] of houses) {
    const g = b.nextGroup();
    b.box(hx - w * 0.5, hy - d * 0.5, 0.12, hx + w * 0.5, hy + d * 0.5, 0.12 + h, col, { mat: MAT_PLASTER, group: g });
    b.gableRoof(hx - w * 0.52, hy - d * 0.52, hx + w * 0.52, hy + d * 0.52, 0.12 + h, 0.12 + h + 0.65, [186, 98, 68], { axis: 'x', gableColor: col, group: g });
    b.windowsOnWall('y', hy + d * 0.5, hx - w * 0.35, hx + w * 0.35, 0.9, 0.12 + h - 0.3, 2, 2, { side: 1, winW: 0.26, winH: 0.42, seed: 20 + idx * 11, group: g });
    // Escaparate cálido de bar de pintxos en planta baja
    b.box(hx - w * 0.32, hy + d * 0.5 - 0.04, 0.18, hx + w * 0.32, hy + d * 0.5 + 0.05, 0.72, [255, 216, 134], { mat: MAT_EMISSIVE, param: 0.48, group: g });
    idx++;
  }
  b.addLight(0.0, 3.2, 2.0, 6.2, [255, 206, 126], 1.05);
}

/* ============================================================================
 * TILE 8 (0, -1) — CATEDRAL DEL BUEN PASTOR (AGUJA NEOGÓTICA DE 75 M)
 * ============================================================================ */
function buildBuenPastor(b) {
  b.baseSlab(6.0, 1.15, [220, 212, 194], [152, 144, 128], [94, 88, 76]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.08, [228, 220, 202], { mat: MAT_STONE, group: 42 });

  // CATEDRAL DEL BUEN PASTOR (gran nave neogótica + esbelta aguja apuntada!)
  const gC = b.nextGroup();
  b.box(-2.4, -4.4, 0.08, 2.4, 2.0, 3.15, SANDSTONE, { mat: MAT_STONE, group: gC });
  b.gableRoof(-2.45, -4.45, 2.45, 2.05, 3.15, 4.35, [76, 86, 102], { axis: 'y', gableColor: SANDSTONE, group: gC });
  // Crucero transversal
  b.box(-4.2, -2.4, 0.08, 4.2, 0.2, 2.95, SANDSTONE, { mat: MAT_STONE, group: gC });
  b.gableRoof(-4.25, -2.45, 4.25, 0.25, 2.95, 3.95, [76, 86, 102], { axis: 'x', gableColor: SANDSTONE, group: gC });
  // Torre campanario y aguja neogótica icónica de San Sebastián!
  b.box(-1.1, 0.6, 0.08, 1.1, 2.6, 5.65, [234, 214, 178], { mat: MAT_STONE, group: gC });
  b.pyramid(0.0, 1.6, 5.65, 9.15, 1.08, 1.08, [222, 198, 162], { mat: MAT_STONE, group: gC });
  b.arch(0.0, 2.58, 0.08, 1.55, 0.42, 1.25, 2.15, 0.24, [242, 228, 198], { axis: 'x', group: gC });
  // Rosetón luminoso
  b.cylinder(0.0, 2.62, 2.85, 3.05, 0.48, 0.48, 10, [255, 224, 138], { mat: MAT_EMISSIVE, param: 0.62, group: gC });

  for (const [tx, ty] of [[-4.4, 4.0], [4.4, 4.0], [-4.4, -4.0], [4.4, -4.0]]) {
    b.tree(tx, ty, 0.08, 0.90, 'olive', tx + ty);
  }
  b.streetLamp(-2.6, 3.6, 0.08, 1.4, true);
  b.streetLamp(2.6, 3.6, 0.08, 1.4, true);
  b.addLight(0.0, 2.4, 6.2, 7.2, [255, 220, 146], 1.15);
}

/* ============================================================================
 * TILE 9 (+1, -1) — TEATRO VICTORIA EUGENIA & HOTEL MARÍA CRISTINA
 * ============================================================================ */
function buildVictoriaEugenia(b) {
  b.baseSlab(6.0, 1.15, [220, 212, 194], [152, 144, 128], [94, 88, 76]);
  // Prolongación del Río Urumea al borde oeste/este + jardines Okendo
  b.box(-2.8, -6.0, 0.0, 2.8, 6.0, 0.18, CANTABRIAN_SEA, { mat: MAT_WATER, group: 46 });
  b.box(-6.0, -6.0, 0.0, -2.7, 6.0, 0.42, [228, 220, 204], { mat: MAT_STONE, group: 47 });
  b.box(2.7, -6.0, 0.0, 6.0, 6.0, 0.42, [228, 220, 204], { mat: MAT_STONE, group: 47 });

  // Teatro Victoria Eugenia (palacio neorrenacentista de arenisca dorada)
  const gV = b.nextGroup();
  b.box(-5.6, -4.4, 0.42, -3.0, 3.6, 3.25, SANDSTONE, { mat: MAT_STONE, group: gV });
  b.gableRoof(-5.65, -4.45, -2.95, 3.65, 3.25, 4.05, [76, 88, 108], { axis: 'y', gableColor: SANDSTONE, group: gV });
  b.windowsOnWall('x', -3.0, -4.0, 3.2, 0.9, 2.9, 5, 2, { side: 1, winW: 0.30, winH: 0.48, seed: 61, group: gV });
  // Hotel María Cristina frente al río
  b.box(3.0, -4.2, 0.42, 5.6, 3.4, 3.45, [242, 232, 212], { mat: MAT_PLASTER, group: gV });
  b.dome(4.3, -0.4, 3.45, 0.95, 0.92, 10, 4, [72, 86, 108], { mat: MAT_SLATE, group: gV });
  b.windowsOnWall('x', 3.0, -3.8, 3.0, 0.9, 3.1, 5, 2, { side: -1, winW: 0.30, winH: 0.48, seed: 73, group: gV });

  b.streetLamp(-2.9, 4.4, 0.42, 1.35, true);
  b.streetLamp(2.9, 4.4, 0.42, 1.35, true);
  b.addLight(0, 0, 2.8, 6.6, [255, 218, 146], 1.10);
}

/* ============================================================================
 * TRÁFICO DBUS & GAVIOTAS DE LA BAHÍA DE LA CONCHA
 * ============================================================================ */
function animateDonostiaCrossTile(dyn, t, assemble, env) {
  if (assemble < 0.78) return;
  // Avenida de La Concha (Oeste-Este en y = -5.22 de x = -17.5 a +5.5)
  const laneE = -5.48;
  const laneW = -4.96;
  const u1 = (t * 0.056) % 1;
  const u2 = (t * 0.068 + 0.46) % 1;
  dyn.vehicle(-17.4 + u1 * 22.8, laneE, 0.048, 0, 'dbus', { ...env, emitLight: true });
  dyn.vehicle(5.4 - u2 * 22.8, laneW, 0.048, Math.PI, 'val-taxi', { ...env, emitLight: true });

  // Bandadas de gaviotas sobre la Isla de Santa Clara y el Peine del Viento
  dyn.birdFlock(0.0, 3.0, 7.6, 6.8, t, 5, 0.35, 0.8);
  dyn.birdFlock(-9.5, 10.5, 7.2, 4.6, t, 3, 0.42, 2.3);
}

export const SANSEBASTIAN_CITY = {
  id: 'sansebastian',
  name: 'San Sebastián',
  short: 'DON',
  tileSize: TILE_SIZE,
  waterLevel: 0.18,
  mistBoost: 0.05,
  tiles: [
    { id: 'la-concha', title: 'Bahía de La Concha', col: 0, row: 0, order: 0, build: buildLaConcha, anim: animLaConcha },
    { id: 'peine-igueldo', title: 'Peine del Viento & Igueldo', col: -1, row: 1, order: 1, build: buildPeineIgueldo, anim: animPeineIgueldo },
    { id: 'ondarreta', title: 'Playa de Ondarreta', col: 0, row: 1, order: 2, build: buildOndarreta, anim: animOndarreta },
    { id: 'kursaal-zurriola', title: 'Kursaal & Zurriola', col: 1, row: 1, order: 3, build: buildKursaalZurriola, anim: animKursaalZurriola },
    { id: 'alderdi-eder', title: 'Ayuntamiento & Tiovivo', col: -1, row: 0, order: 4, build: buildAlderdiEder, anim: animAlderdiEder },
    { id: 'maria-cristina', title: 'Puente María Cristina', col: 1, row: 0, order: 5, build: buildMariaCristina, anim: animMariaCristina },
    { id: 'urgull-parte-vieja', title: 'Monte Urgull & Parte Vieja', col: -1, row: -1, order: 6, build: buildUrgullParteVieja },
    { id: 'buen-pastor', title: 'Catedral del Buen Pastor', col: 0, row: -1, order: 7, build: buildBuenPastor },
    { id: 'victoria-eugenia', title: 'Victoria Eugenia & Urumea', col: 1, row: -1, order: 8, build: buildVictoriaEugenia },
  ],
  animateCrossTile: animateDonostiaCrossTile,
};
