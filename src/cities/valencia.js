/**
 * Voxel Studio v3.0 — Ciudad Modular #05: VALENCIA (3×3 · 9 Tiles Animados)
 *
 * Diseñada para lucir los reflejos planares 3D en agua, aves, fuentes y fuegos artificiales:
 *   (-1,-1) Mercado Central & Lonja     | (0,-1) Catedral & El Miguelete  | (+1,-1) Plaza Ayuntamiento & Falla
 *   (-1, 0) Torres de Serranos          | (0, 0) L'Hemisfèric (Lago)      | (+1, 0) Playa de la Malvarrosa
 *   (-1,+1) Palau de les Arts           | (0,+1) L'Albufera & Barraca     | (+1,+1) Puente Assut & Museu Ciències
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
  [234, 82, 64], [248, 196, 52], [52, 146, 218], [68, 174, 104],
  [226, 92, 146], [244, 142, 48], [244, 240, 228], [118, 92, 174],
];

const WHITE_CAL = [244, 246, 250];
const WHITE_SHADE = [222, 230, 240];
const TURQUOISE_POOL = [46, 178, 212];
const MED_SEA = [36, 146, 198];
const SAND_VAL = [234, 212, 166];

/* ============================================================================
 * TILE 5 (0, 0) — L'HEMISFÈRIC & LAGO DE LA CIUDAD DE LAS ARTES (PROTAGONISTA)
 * ============================================================================ */
function buildHemisferic(b) {
  b.baseSlab(6.0, 1.15, [224, 222, 214], [156, 152, 144], [94, 90, 84]);

  // Gran lámina de agua turquesa espejada (z = 0.18 exacto para reflejos planares 3D!)
  b.box(-5.5, -4.05, 0.0, 5.5, 5.6, 0.18, TURQUOISE_POOL, { mat: MAT_WATER, group: 5 });
  // Avenida norte limpia sin solape + pretil blanco separando la calzada del lago
  b.roadSegment(-6.0, -5.85, 6.0, -4.55, 'x', { z: 0.04 });
  b.box(-6.0, -4.40, 0.0, 6.0, -4.00, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 6 });
  b.box(-6.0, -4.00, 0.0, -5.5, 6.0, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 6 });
  b.box(5.5, -4.00, 0.0, 6.0, 6.0, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 6 });
  // Pasarela blanca de acceso al Hemisfèric
  b.box(-1.1, -4.10, 0.20, 1.1, -1.8, 0.30, WHITE_CAL, { mat: MAT_PLASTER, group: 7 });

  // L'HEMISFÈRIC (icónico ojo blanco de Calatrava reflejado entero en el agua!)
  const gH = b.nextGroup();
  // Plataforma blanca limpia flotando sobre el estanque turquesa
  b.cylinder(0, 0.4, 0.18, 0.34, 3.65, 3.65, 20, WHITE_CAL, { mat: MAT_PLASTER, group: gH });

  // Esfera central del planetario (vidrio azulado + banda ecuatorial luminosa turquesa)
  b.dome(0, 0.4, 0.34, 1.62, 1.82, 16, 6, [118, 178, 226], { mat: MAT_CURTAIN_GLASS, param: 0.74, group: gH });
  b.cylinder(0, 0.4, 0.96, 1.24, 1.66, 1.66, 16, [108, 228, 255], { mat: MAT_EMISSIVE, param: 0.72, group: gH });

  // Cubierta aerodinámica curva en forma de ojo / párpado (arcos limpios y cresta continua blanca)
  for (let i = -5; i <= 5; i++) {
    const t = i / 5;
    const xPos = t * 4.05;
    const c = Math.cos(t * Math.PI * 0.46);
    const arcH = 2.95 * c + 0.45;
    const spanY = 2.25 * c + 0.25;
    // Costillas finas de apoyo a ambos lados de la esfera
    b.box(xPos - 0.14, 0.4 - spanY, 0.28, xPos + 0.14, 0.4 - spanY + 0.22, arcH * 0.62, WHITE_CAL, { mat: MAT_PLASTER, group: gH });
    b.box(xPos - 0.14, 0.4 + spanY - 0.22, 0.28, xPos + 0.14, 0.4 + spanY, arcH * 0.62, WHITE_CAL, { mat: MAT_PLASTER, group: gH });
    // Cascarón superior suave y continuo
    b.box(xPos - 0.42, 0.4 - spanY * 0.72, arcH * 0.58, xPos + 0.42, 0.4 + spanY * 0.72, arcH * 0.86, WHITE_SHADE, {
      mat: MAT_PLASTER, topColor: WHITE_CAL, taper: 0.24, group: gH,
    });
    b.box(xPos - 0.38, 0.4 - spanY * 0.34, arcH * 0.84, xPos + 0.38, 0.4 + spanY * 0.34, arcH + 0.16, WHITE_CAL, {
      mat: MAT_PLASTER, group: gH,
    });
  }

  // Palmeras mediterráneas en los bordes del paseo
  for (const [px, py] of [[-4.8, -4.20], [4.8, -4.20], [-5.75, 2.2], [5.75, 2.2]]) {
    b.tree(px, py, 0.24, 0.95, 'palm', px * 3 + py);
  }
  b.streetLamp(-2.6, -4.22, 0.24, 1.35, true);
  b.streetLamp(2.6, -4.22, 0.24, 1.35, true);

  // Luces nocturnas turquesa y cálidas que se reflejarán espectacularmente en el agua
  b.addLight(0, 0.4, 2.4, 7.6, [112, 224, 255], 1.20);
  b.addLight(0, 3.2, 1.2, 5.4, [255, 220, 152], 0.85);
}

function animHemisferic(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Chorros de agua parabólicos en las esquinas del estanque
  dyn.fountainJets(ox - 4.1, oy + 3.6, oz + 0.20, t, 0.75, 1.05, 5, boost);
  dyn.fountainJets(ox + 4.1, oy + 3.6, oz + 0.20, t + 0.5, 0.75, 1.05, 5, boost);

  // Barquitas transparentes / kayaks deslizándose por el estanque del Hemisfèric
  const kAng = t * 0.45;
  const kx = ox + Math.cos(kAng) * 3.1;
  const ky = oy + 3.8 + Math.sin(kAng) * 0.95;
  dyn.rowboat(kx, ky, oz + 0.17, kAng + Math.PI * 0.5, t, [242, 124, 48]);

  // Peatones paseando por la pasarela y borde norte
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.16 + (i % 3) * 0.04) + i * 0.29) % 1;
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -4.6 + (dir > 0 ? u : 1 - u) * 9.2;
    dyn.pedestrian(ox + px, oy - 4.2, oz + 0.24, dir > 0 ? 0 : Math.PI, t * 6.5 + i * 1.4, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, +1) — PALAU DE LES ARTS REINA SOFÍA
 * ============================================================================ */
function buildPalauArts(b) {
  b.baseSlab(6.0, 1.15, [222, 220, 212], [154, 150, 142], [92, 88, 82]);
  // Lago reflectante continuo con el Hemisfèric
  b.box(-5.5, -5.8, 0.0, 6.0, 5.4, 0.18, TURQUOISE_POOL, { mat: MAT_WATER, group: 10 });
  b.box(-6.0, -6.0, 0.0, -5.3, 6.0, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 11 });
  b.box(-6.0, 5.2, 0.0, 6.0, 6.0, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 11 });

  // PALAU DE LES ARTS (casco escultórico blanco con gran pluma voladiza + muros de trencadís azul)
  const gP = b.nextGroup();
  // Base escalonada
  b.cylinder(0.2, 0.0, 0.18, 0.55, 3.8, 2.3, 14, WHITE_CAL, { mat: MAT_PLASTER, group: gP });
  // Cuerpo central acristalado + trencadís azul cobalto
  b.box(-2.4, -1.6, 0.55, 2.6, 1.6, 2.95, [54, 118, 198], { mat: MAT_CURTAIN_GLASS, param: 0.62, group: gP });
  // Dos valvas blancas envolventes laterales
  b.box(-3.2, -2.05, 0.45, 3.2, -1.45, 3.45, WHITE_CAL, { mat: MAT_PLASTER, taper: 0.16, group: gP });
  b.box(-3.2, 1.45, 0.45, 3.2, 2.05, 3.45, WHITE_CAL, { mat: MAT_PLASTER, taper: 0.16, group: gP });
  // Gran "pluma" metálica blanca en voladizo característica del Palau de les Arts
  b.box(-4.2, -0.85, 3.65, 4.4, 0.85, 4.35, WHITE_CAL, { mat: MAT_PLASTER, skewX: 0.55, taper: 0.35, group: gP });
  b.box(-4.8, -0.32, 4.20, 4.8, 0.32, 4.62, WHITE_SHADE, { mat: MAT_METAL, skewX: 0.42, group: gP });
  // Pilar inclinado trasero que sostiene la pluma
  b.box(-3.9, -0.55, 0.45, -2.9, 0.55, 3.85, WHITE_CAL, { mat: MAT_PLASTER, skewX: -0.5, group: gP });

  // Franja luminosa interior del vestíbulo
  b.box(-2.1, 1.56, 1.25, 2.2, 1.66, 2.35, [255, 224, 148], { mat: MAT_EMISSIVE, param: 0.62, group: gP });
  b.addLight(0.2, 2.2, 2.6, 6.8, [120, 212, 255], 1.05);
  b.addLight(0.2, 0.0, 4.8, 5.2, [255, 224, 162], 0.85);

  for (const [px, py] of [[-5.6, -3.5], [-5.6, 2.5], [3.5, 5.6], [-2.5, 5.6]]) {
    b.tree(px, py, 0.24, 0.92, 'palm', px + py);
  }
}

function animPalauArts(dyn, ox, oy, oz, t, boost) {
  dyn.fountainJets(ox + 3.8, oy - 3.6, oz + 0.20, t + 0.3, 0.62, 0.95, 4, boost);
}

/* ============================================================================
 * TILE 2 (+1, +1) — PUENTE DE L'ASSUT DE L'OR & MUSEU DE LES CIÈNCIES
 * ============================================================================ */
function buildAssutMuseu(b) {
  b.baseSlab(6.0, 1.15, [222, 220, 212], [154, 150, 142], [92, 88, 82]);
  // Lago reflectante continuo
  b.box(-6.0, -5.8, 0.0, 5.5, 5.4, 0.18, TURQUOISE_POOL, { mat: MAT_WATER, group: 14 });
  b.box(5.3, -6.0, 0.0, 6.0, 6.0, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 15 });
  b.box(-6.0, 5.2, 0.0, 6.0, 6.0, 0.24, [232, 230, 222], { mat: MAT_STONE, group: 15 });

  // MUSEU DE LES CIÈNCIES (esqueleto arquitectónico blanco con costillas repetidas + vidrio)
  const gM = b.nextGroup();
  b.box(-5.2, -5.0, 0.18, 1.6, -1.6, 2.95, [152, 206, 238], { mat: MAT_CURTAIN_GLASS, param: 0.58, group: gM });
  for (let x = -5.0; x <= 1.4; x += 1.05) {
    // Costillas blancas diagonales icónicas del Museu
    b.box(x - 0.16, -1.75, 0.18, x + 0.16, -1.32, 3.22, WHITE_CAL, { mat: MAT_PLASTER, skewY: -0.22, group: gM });
    b.box(x - 0.16, -5.12, 0.18, x + 0.16, -4.72, 3.22, WHITE_CAL, { mat: MAT_PLASTER, skewY: 0.22, group: gM });
  }
  b.box(-5.3, -5.15, 2.95, 1.7, -1.45, 3.28, WHITE_CAL, { mat: MAT_PLASTER, group: gM });

  // PUENTE DE L'ASSUT DE L'OR (pilono curvo blanco de 125 m + arpa de tirantes sobre el lago!)
  const gA = b.nextGroup();
  // Tablero del puente cruzando el lago (calzada separada en z para cero Z-fighting!)
  b.box(-5.4, 1.5, 0.72, 5.4, 3.2, 1.00, WHITE_SHADE, { mat: MAT_STONE, group: gA });
  b.roadSegment(-5.4, 1.72, 5.4, 2.98, 'x', { z: 1.06, zBot: 1.00 });
  // Pilono curvo inclinado hacia atrás (silueta de arpa inconfundible)
  b.box(1.9, 1.9, 0.18, 2.75, 2.8, 3.2, WHITE_CAL, { mat: MAT_PLASTER, skewX: 0.8, group: gA });
  b.box(2.55, 1.98, 3.2, 3.28, 2.72, 6.4, WHITE_CAL, { mat: MAT_PLASTER, skewX: 0.9, taper: 0.18, group: gA });
  b.box(3.32, 2.08, 6.4, 3.88, 2.62, 8.95, WHITE_CAL, { mat: MAT_PLASTER, skewX: 0.55, taper: 0.35, group: gA });
  // Tirantes blancos tensados en abanico desde el pilono al tablero
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    const xDeck = -4.2 + u * 5.2;
    const zTop = 3.8 + u * 4.5;
    const xTop = 2.65 + u * 0.95;
    const steps = 6;
    for (let s = 0; s < steps; s++) {
      const f = (s + 0.5) / steps;
      const cx = xDeck + (xTop - xDeck) * f;
      const cz = 1.05 + (zTop - 1.05) * f;
      b.box(cx - 0.05, 2.30, cz - 0.05, cx + 0.05, 2.40, cz + 0.05, [236, 242, 248], { mat: MAT_EMISSIVE, param: 0.42, group: gA });
    }
  }

  b.addLight(3.2, 2.3, 6.2, 7.2, [196, 232, 255], 1.15);
  b.addLight(-1.8, -1.2, 2.4, 5.8, [142, 224, 255], 0.95);
}

function animAssutMuseu(dyn, ox, oy, oz, t, boost, env) {
  // Coche y taxi cruzando suavemente por el Puente de l'Assut de l'Or
  const u1 = (t * 0.16) % 1;
  const u2 = (t * 0.14 + 0.52) % 1;
  dyn.vehicle(ox - 4.8 + u1 * 9.6, oy + 2.08, oz + 1.07, 0, 'val-taxi', { ...env, emitLight: true });
  dyn.vehicle(ox + 4.8 - u2 * 9.6, oy + 2.62, oz + 1.07, Math.PI, 'val-bus', { ...env, emitLight: false });
}

/* ============================================================================
 * TILE 3 (0, +1) — L'ALBUFERA & BARRACA VALENCIANA
 * ============================================================================ */
function buildAlbufera(b) {
  b.baseSlab(6.0, 1.15, [196, 206, 172], [134, 146, 114], [82, 92, 70]);
  // Laguna serena de la Albufera (z = 0.18 para reflejos cristalinos de la barraca y atardecer!)
  b.box(-6.0, -6.0, 0.0, 6.0, 6.0, 0.18, [44, 154, 168], { mat: MAT_WATER, group: 18 });

  // Isleta de cañaverales y embarcadero de madera
  b.box(-5.4, 1.2, 0.0, -0.4, 5.4, 0.28, [122, 162, 86], { mat: MAT_FOLIAGE, group: 19 });
  b.box(-0.6, 1.8, 0.20, 2.8, 2.9, 0.34, [154, 108, 66], { mat: MAT_STONE, group: 20 });
  // Pilotes del embarcadero
  for (const px of [0.2, 1.3, 2.4]) {
    b.box(px - 0.1, 1.72, 0.0, px + 0.1, 1.92, 0.62, [118, 78, 44], { mat: MAT_STONE, group: 20 });
    b.box(px - 0.1, 2.78, 0.0, px + 0.1, 2.98, 0.62, [118, 78, 44], { mat: MAT_STONE, group: 20 });
  }

  // BARRACA VALENCIANA tradicional (fachada blanca, tejado muy empinado de paja/caña y cruz)
  const gB = b.nextGroup();
  b.box(-4.4, 2.0, 0.28, -1.6, 4.6, 1.48, [246, 242, 232], { mat: MAT_PLASTER, group: gB });
  b.gableRoof(-4.5, 1.95, -1.5, 4.65, 1.48, 3.55, [196, 164, 96], { axis: 'x', gableColor: [246, 242, 232], group: gB });
  // Puerta de madera azulada + ventanucos cálidos
  b.box(-1.62, 2.95, 0.28, -1.54, 3.65, 1.18, [54, 108, 152], { mat: MAT_STONE, group: gB });
  b.box(-1.62, 2.25, 0.72, -1.54, 2.65, 1.12, [255, 220, 138], { mat: MAT_GLASS, param: 0.25, group: gB });
  b.box(-1.62, 3.95, 0.72, -1.54, 4.35, 1.12, [255, 220, 138], { mat: MAT_GLASS, param: 0.25, group: gB });
  // Cruz tradicional en el vértice de la barraca
  b.box(-1.58, 3.24, 3.55, -1.48, 3.36, 4.02, [132, 86, 48], { mat: MAT_STONE, group: gB });
  b.box(-1.58, 3.10, 3.74, -1.48, 3.50, 3.84, [132, 86, 48], { mat: MAT_STONE, group: gB });

  // Cañaverales y arrozales verdes en esquinas
  for (const [rx, ry] of [[4.2, 4.4], [4.9, 3.6], [3.5, 4.9], [-4.8, -4.4], [-4.1, -4.9]]) {
    b.box(rx - 0.35, ry - 0.35, 0.16, rx + 0.35, ry + 0.35, 0.82, [104, 156, 74], { mat: MAT_FOLIAGE, group: 22 });
  }
  b.tree(-4.7, 4.5, 0.28, 0.92, 'palm', 11);
  b.streetLamp(2.3, 2.35, 0.34, 1.15, true);
  b.addLight(2.3, 2.35, 1.55, 5.2, [255, 212, 136], 0.95);
}

function animAlbufera(dyn, ox, oy, oz, t) {
  // Barca tradicional albuferenca navegando en círculo sereno por el lago
  const ang = t * 0.28;
  const bx = ox + 1.4 + Math.cos(ang) * 3.0;
  const by = oy - 2.1 + Math.sin(ang) * 1.9;
  dyn.albuferaBoat(bx, by, oz + 0.17, ang + Math.PI * 0.5, t);
}

/* ============================================================================
 * TILE 4 (-1, 0) — TORRES DE SERRANOS
 * ============================================================================ */
function buildSerranos(b) {
  b.baseSlab(6.0, 1.15, [218, 206, 184], [150, 138, 118], [94, 84, 70]);
  b.roadSegment(-6.0, -5.85, 6.0, -4.55, 'x', { z: 0.04 });
  b.roadSegment(-5.85, -4.40, -4.55, 6.0, 'y', { z: 0.04 });

  // Jardín del Turia verde al sur + plaza empedrada
  b.box(-4.3, 2.8, 0.0, 5.6, 5.6, 0.12, [116, 166, 86], { mat: MAT_FOLIAGE, group: 25 });
  b.box(-4.3, -4.3, 0.0, 5.6, 2.8, 0.06, [224, 214, 192], { mat: MAT_STONE, group: 26 });

  // TORRES DE SERRANOS (dos torres poligonales góticas almenadas + cuerpo central con arco)
  const gS = b.nextGroup();
  const stone = [218, 196, 158];
  const stoneHi = [234, 214, 178];

  // Torre Oeste y Torre Este (macizas, con matacanes y almenas)
  for (const tx of [-2.2, 2.4]) {
    b.box(tx - 1.35, -1.65, 0.06, tx + 1.35, 1.55, 4.95, stone, { mat: MAT_STONE, group: gS });
    b.box(tx - 1.50, -1.80, 4.65, tx + 1.50, 1.70, 5.05, stoneHi, { mat: MAT_STONE, group: gS });
    // Almenas en corona
    for (let ax = -1.25; ax <= 1.25; ax += 0.62) {
      b.box(tx + ax - 0.16, 1.44, 5.05, tx + ax + 0.16, 1.70, 5.42, stoneHi, { mat: MAT_STONE, group: gS });
      b.box(tx + ax - 0.16, -1.80, 5.05, tx + ax + 0.16, -1.54, 5.42, stoneHi, { mat: MAT_STONE, group: gS });
    }
    // Saeteras/ventanas góticas
    b.windowsOnWall('y', 1.55, tx - 0.85, tx + 0.85, 1.8, 4.1, 2, 2, { side: 1, winW: 0.26, winH: 0.54, seed: tx > 0 ? 11 : 23, group: gS });
  }
  // Cuerpo central con gran puerta en arco y galería gótica superior
  b.box(-0.9, -1.1, 2.2, 1.1, 1.1, 4.35, stone, { mat: MAT_STONE, group: gS });
  b.arch(0.1, 0.0, 0.06, 2.0, 2.1, 1.65, 2.4, 0.34, stoneHi, { axis: 'x', group: gS });
  // Senyera ondeando en la torre este
  b.box(2.4 - 0.04, 0.0 - 0.04, 5.05, 2.4 + 0.04, 0.0 + 0.04, 6.45, [196, 198, 206], { mat: MAT_METAL, group: gS });
  b.box(2.44, -0.05, 5.88, 3.22, 0.05, 6.38, [238, 194, 42], { mat: MAT_ACTOR, group: gS });
  b.box(2.44, -0.06, 6.02, 3.22, 0.06, 6.12, [212, 42, 42], { mat: MAT_ACTOR, group: gS });
  b.box(2.44, -0.06, 6.20, 3.22, 0.06, 6.30, [212, 42, 42], { mat: MAT_ACTOR, group: gS });

  for (const [nx, ny] of [[-3.2, 4.2], [0.2, 4.4], [3.6, 4.1], [4.5, -2.6]]) {
    b.tree(nx, ny, 0.12, 0.90, 'olive', nx * 2 + ny);
  }
  b.streetLamp(-3.5, 2.3, 0.06, 1.4, true);
  b.streetLamp(3.8, 2.3, 0.06, 1.4, true);
  b.addLight(0.1, 1.6, 3.2, 6.4, [255, 214, 138], 1.15);
}

function animSerranos(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.17 + (i % 3) * 0.04) + i * 0.25) % 1;
    const py = -3.6 + u * 6.8;
    dyn.pedestrian(ox + 0.1 + (i % 2 === 0 ? -0.35 : 0.35), oy + py, oz + 0.06, Math.PI * 0.5, t * 6.5 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 6 (+1, 0) — PLAYA DE LA MALVARROSA & MAR MEDITERRÁNEO
 * ============================================================================ */
function buildMalvarrosa(b) {
  b.baseSlab(6.0, 1.15, [226, 212, 182], [156, 144, 120], [96, 86, 70]);
  b.roadSegment(-6.0, -5.85, 6.0, -4.55, 'x', { z: 0.04 });
  // Paseo marítimo de palmeras (separado del bordillo norte sin solape)
  b.box(-6.0, -4.40, 0.0, 6.0, -2.5, 0.22, [232, 224, 206], { mat: MAT_STONE, group: 30 });
  // Arena dorada de la Malvarrosa
  b.box(-6.0, -2.5, 0.0, 6.0, 1.4, 0.16, SAND_VAL, { mat: MAT_PLASTER, group: 31 });
  // Mar Mediterráneo (z = 0.18 para reflejos de veleros y sol!)
  b.box(-6.0, 1.3, 0.0, 6.0, 6.0, 0.18, MED_SEA, { mat: MAT_WATER, group: 32 });

  // Chiringuito de madera + sombrillas coloridas en la arena
  const gC = b.nextGroup();
  b.box(-4.2, -1.9, 0.16, -1.6, -0.3, 1.32, [242, 238, 226], { mat: MAT_PLASTER, group: gC });
  b.gableRoof(-4.35, -2.0, -1.45, -0.2, 1.32, 1.98, [202, 168, 96], { axis: 'x', gableColor: [242, 238, 226], group: gC });
  b.box(-4.0, -0.32, 0.65, -1.8, -0.24, 1.15, [255, 222, 142], { mat: MAT_EMISSIVE, param: 0.55, group: gC });

  const umbCols = [[232, 68, 62], [52, 152, 218], [244, 194, 48], [66, 174, 112], [238, 124, 52]];
  let ui = 0;
  for (const [ux, uy] of [[0.4, -0.8], [2.4, -0.9], [4.2, -0.7], [1.4, 0.3], [3.4, 0.4]]) {
    b.box(ux - 0.04, uy - 0.04, 0.16, ux + 0.04, uy + 0.04, 0.96, [186, 164, 128], { mat: MAT_STONE, group: 34 });
    b.pyramid(ux, uy, 0.88, 1.24, 0.56, 0.56, umbCols[ui++ % umbCols.length], { mat: MAT_ACTOR, group: 34 });
  }
  for (let px = -4.6; px <= 4.6; px += 2.3) {
    b.tree(px, -3.3, 0.22, 1.02, 'palm', px * 4);
  }
  b.streetLamp(-2.8, -3.8, 0.22, 1.35, true);
  b.streetLamp(2.8, -3.8, 0.22, 1.35, true);
  b.addLight(-2.9, -0.2, 1.4, 5.2, [255, 214, 134], 0.95);
}

function animMalvarrosa(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Veleros navegando frente a la Malvarrosa
  const s1 = -4.6 + ((t * 0.11) % 1) * 9.2;
  const s2 = 4.6 - ((t * 0.09 + 0.45) % 1) * 9.2;
  dyn.sailboat(ox + s1, oy + 3.4, oz + 0.17, 0, t, [242, 244, 248], [255, 246, 224]);
  dyn.sailboat(ox + s2, oy + 4.7, oz + 0.17, Math.PI, t + 1.2, [224, 72, 64], [250, 248, 240]);

  for (let i = 0; i < 5; i++) {
    const u = (t * (0.15 + (i % 2) * 0.05) + i * 0.22) % 1;
    const px = -4.8 + u * 9.6;
    dyn.pedestrian(ox + px, oy - 3.6 + (i % 2) * 0.45, oz + 0.22, 0, t * 6.5 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 7 (-1, -1) — MERCADO CENTRAL & LONJA DE LA SEDA
 * ============================================================================ */
function buildMercadoLonja(b) {
  b.baseSlab(6.0, 1.15, [222, 210, 188], [154, 142, 122], [94, 84, 70]);
  b.roadSegment(-5.85, -6.0, -4.55, 6.0, 'y');
  b.box(-4.3, -5.6, 0.0, 5.8, 5.8, 0.06, [226, 216, 194], { mat: MAT_STONE, group: 40 });

  // MERCADO CENTRAL (cúpula modernista de cerámica verde y ocre + fachadas de cristal)
  const gMC = b.nextGroup();
  b.box(-3.6, -4.2, 0.06, 1.2, 1.4, 2.25, [238, 224, 194], { mat: MAT_PLASTER, group: gMC });
  b.gableRoof(-3.65, -4.25, 1.25, 1.45, 2.25, 2.95, [202, 108, 72], { axis: 'y', gableColor: [238, 224, 194], group: gMC });
  b.windowsOnWall('y', 1.40, -3.2, 0.8, 0.55, 2.05, 4, 2, { side: 1, winW: 0.34, winH: 0.48, seed: 41, group: gMC });
  // Gran cúpula modernista central con cerámica verde esmeralda y dorada
  b.cylinder(-1.2, -1.4, 2.25, 2.85, 1.55, 1.55, 12, [242, 228, 196], { mat: MAT_STONE, group: gMC });
  b.dome(-1.2, -1.4, 2.85, 1.48, 1.65, 12, 4, [66, 152, 118], { mat: MAT_METAL, group: gMC });
  b.box(-1.32, -1.52, 4.48, -1.08, -1.28, 5.15, [238, 196, 72], { mat: MAT_EMISSIVE, param: 0.65, group: gMC });

  // LONJA DE LA SEDA (UNESCO: torre gótica almenada + Patio de los Naranjos)
  const gL = b.nextGroup();
  b.box(2.1, -3.8, 0.06, 5.2, 0.4, 2.65, [222, 198, 160], { mat: MAT_STONE, group: gL });
  b.box(2.6, -3.4, 2.65, 4.7, -1.2, 4.75, [214, 188, 148], { mat: MAT_STONE, group: gL });
  b.box(2.48, -3.52, 4.75, 4.82, -1.08, 5.02, [234, 214, 178], { mat: MAT_STONE, group: gL });
  b.windowsOnWall('y', 0.40, 2.4, 4.9, 0.75, 2.3, 3, 2, { side: 1, winW: 0.30, winH: 0.56, seed: 51, group: gL });

  for (const [nx, ny] of [[2.8, 2.4], [4.4, 2.4], [-2.8, 3.6], [0.2, 3.6]]) {
    b.tree(nx, ny, 0.06, 0.84, 'olive', nx + ny);
  }
  b.streetLamp(1.5, 2.2, 0.06, 1.35, true);
  b.addLight(-1.2, -1.4, 4.8, 5.8, [255, 216, 142], 0.95);
}

/* ============================================================================
 * TILE 8 (0, -1) — CATEDRAL DE VALENCIA & EL MIGUELETE
 * ============================================================================ */
function buildMiguelete(b) {
  b.baseSlab(6.0, 1.15, [222, 210, 186], [154, 142, 120], [94, 84, 70]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.06, [228, 216, 192], { mat: MAT_STONE, group: 44 });

  // CATEDRAL DE VALENCIA + CIMBORRIO GÓTICO
  const gC = b.nextGroup();
  const stone = [232, 212, 176];
  const stoneWarm = [214, 188, 148];
  b.box(-4.2, -4.4, 0.06, 1.4, 1.2, 2.85, stone, { mat: MAT_STONE, group: gC });
  b.gableRoof(-4.25, -4.45, 1.45, 1.25, 2.85, 3.65, [192, 114, 78], { axis: 'y', gableColor: stone, group: gC });
  // Cimborrio octogonal luminoso
  b.cylinder(-1.4, -1.6, 3.25, 4.55, 1.35, 1.35, 8, stoneWarm, { mat: MAT_STONE, group: gC });
  b.dome(-1.4, -1.6, 4.55, 1.32, 0.72, 8, 3, [188, 108, 72], { mat: MAT_SLATE, group: gC });
  b.arch(-1.4, 1.18, 0.06, 1.65, 0.45, 1.3, 2.15, 0.28, [242, 228, 198], { axis: 'x', group: gC });
  b.windowsOnWall('y', 1.20, -3.6, 0.9, 1.75, 2.65, 4, 1, { side: 1, winW: 0.28, winH: 0.50, seed: 61, group: gC });

  // EL MIGUELETE (icónica torre campanario octogonal valenciana de 51 m!)
  const gM = b.nextGroup();
  const mx = 2.85, my = 0.25;
  b.cylinder(mx, my, 0.06, 5.85, 1.28, 1.28, 8, [224, 198, 154], { mat: MAT_STONE, group: gM });
  b.cylinder(mx, my, 5.85, 6.18, 1.40, 1.40, 8, [242, 226, 194], { mat: MAT_STONE, group: gM });
  // Cuerpo de campanas luminoso + espadaña metálica superior
  b.cylinder(mx, my, 6.18, 7.15, 1.16, 1.16, 8, [255, 226, 152], { mat: MAT_EMISSIVE, param: 0.58, group: gM });
  b.cylinder(mx, my, 7.15, 7.42, 1.24, 1.24, 8, [236, 218, 184], { mat: MAT_STONE, group: gM });
  b.box(mx - 0.14, my - 0.14, 7.42, mx + 0.14, my + 0.14, 8.35, [96, 102, 114], { mat: MAT_METAL, group: gM });

  // Fuente de Plaza de la Virgen
  b.cylinder(-1.4, 3.6, 0.06, 0.36, 1.35, 1.35, 12, [236, 228, 210], { mat: MAT_STONE, group: 47 });
  b.cylinder(-1.4, 3.6, 0.18, 0.32, 1.12, 1.12, 12, TURQUOISE_POOL, { mat: MAT_WATER, group: 47 });

  for (const [nx, ny] of [[-4.4, 3.8], [4.4, 3.8], [4.6, -3.6]]) {
    b.tree(nx, ny, 0.06, 0.88, 'olive', nx + ny);
  }
  b.streetLamp(0.8, 3.4, 0.06, 1.4, true);
  b.addLight(mx, my + 1.0, 6.6, 6.8, [255, 218, 140], 1.20);
}

function animMiguelete(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  dyn.fountainJets(ox - 1.4, oy + 3.6, oz + 0.32, t + 0.2, 0.65, 0.85, 5, boost);
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.16 + (i % 3) * 0.04) + i * 0.28) % 1;
    const px = -3.8 + u * 7.6;
    dyn.pedestrian(ox + px, oy + 2.3 + (i % 2) * 0.55, oz + 0.06, 0, t * 6.5 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 9 (+1, -1) — PLAZA DEL AYUNTAMIENTO & FALLA VALENCIANA
 * ============================================================================ */
function buildAyuntamientoFalla(b) {
  b.baseSlab(6.0, 1.15, [224, 214, 194], [156, 146, 128], [96, 88, 74]);
  b.box(-5.6, -5.6, 0.0, 5.6, 5.6, 0.06, [230, 222, 204], { mat: MAT_STONE, group: 50 });

  // AYUNTAMIENTO DE VALENCIA (fachada monumental neobarroca + torre del reloj + cúpula)
  const gA = b.nextGroup();
  b.box(-4.6, -4.6, 0.06, 4.6, -1.6, 2.75, [242, 232, 212], { mat: MAT_PLASTER, group: gA });
  b.box(-1.3, -4.75, 2.75, 1.3, -1.45, 4.25, [246, 238, 220], { mat: MAT_STONE, group: gA });
  // Reloj luminoso + cúpula pizarra azulada
  b.box(-0.42, -1.46, 3.25, 0.42, -1.40, 4.02, [255, 240, 186], { mat: MAT_EMISSIVE, param: 0.82, group: gA });
  b.dome(0, -3.1, 4.25, 0.96, 1.05, 10, 4, [66, 82, 108], { mat: MAT_SLATE, group: gA });
  b.dome(-3.6, -3.1, 2.75, 0.72, 0.78, 8, 3, [66, 82, 108], { mat: MAT_SLATE, group: gA });
  b.dome(3.6, -3.1, 2.75, 0.72, 0.78, 8, 3, [66, 82, 108], { mat: MAT_SLATE, group: gA });
  b.windowsOnWall('y', -1.60, -4.2, 4.2, 0.65, 2.45, 8, 2, { side: 1, winW: 0.30, winH: 0.48, seed: 71, group: gA });

  // MONUMENTO FALLERO (escultura colorida de Fallas en el centro de la plaza!)
  const gF = b.nextGroup();
  b.cylinder(0, 1.9, 0.06, 0.45, 1.95, 1.95, 12, [238, 226, 200], { mat: MAT_STONE, group: gF });
  b.box(-0.95, 0.95, 0.45, 0.95, 2.85, 1.55, [226, 66, 58], { mat: MAT_ACTOR, taper: 0.14, group: gF });
  b.box(-0.75, 1.15, 1.55, 0.75, 2.65, 2.75, [248, 196, 48], { mat: MAT_ACTOR, taper: 0.18, group: gF });
  b.box(-0.55, 1.35, 2.75, 0.55, 2.45, 3.95, [54, 148, 222], { mat: MAT_ACTOR, taper: 0.24, group: gF });
  // Corona escultórica dorada arriba de la Falla
  b.pyramid(0, 1.9, 3.95, 5.15, 0.58, 0.58, [255, 212, 68], { mat: MAT_EMISSIVE, param: 0.58, group: gF });
  // Ninots de colores rodeando la base
  const nCols = [[238, 114, 48], [68, 178, 114], [224, 78, 148], [244, 206, 62]];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5 + 0.4;
    const nx = Math.cos(a) * 1.25, ny = 1.9 + Math.sin(a) * 1.25;
    b.box(nx - 0.28, ny - 0.28, 0.45, nx + 0.28, ny + 0.28, 1.25, nCols[i], { mat: MAT_ACTOR, group: gF });
  }

  for (const [px, py] of [[-4.4, 4.2], [4.4, 4.2], [-4.4, 0.4], [4.4, 0.4]]) {
    b.tree(px, py, 0.06, 0.90, 'palm', px * 3 + py);
  }
  b.streetLamp(-2.8, 3.8, 0.06, 1.4, true);
  b.streetLamp(2.8, 3.8, 0.06, 1.4, true);
  b.addLight(0, 1.9, 3.4, 7.2, [255, 186, 82], 1.25);
}

function animAyuntamientoFalla(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Llamaradas suaves o brillos festivos en lo alto de la Falla cuando es de noche o se activa ⚡
  if ((env?.nightFactor ?? 0) > 0.30 || boost > 0.1) {
    const flick = 0.28 + Math.sin(t * 11.0) * 0.08 + boost * 0.25;
    dyn.box(ox - flick, oy + 1.9 - flick, oz + 4.95, ox + flick, oy + 1.9 + flick, oz + 5.65 + flick, [255, 168, 42], {
      mat: MAT_EMISSIVE, param: 0.95, group: 230,
    });
  }
  for (let i = 0; i < 8; i++) {
    const a = t * (0.42 + (i % 3) * 0.1) + i * 0.78;
    const r = 2.6 + (i % 2) * 0.65;
    dyn.pedestrian(ox + Math.cos(a) * r, oy + 1.9 + Math.sin(a) * r, oz + 0.06, a + Math.PI * 0.5, t * 6.8 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TRÁFICO COHERENTE, GAVIOTAS & FUEGOS ARTIFICIALES DE VALENCIA
 * ============================================================================ */
function animateValenciaCrossTile(dyn, t, assemble, env) {
  if (assemble < 0.78) return;
  const night = env?.nightFactor ?? 0;

  // 1. Avenida transversal Oeste-Este (-18..+18 en y = -5.2) conectando Serranos -> Hemisfèric -> Malvarrosa
  const laneE = -5.45;
  const laneW = -4.92;
  const vEast = [
    { type: 'val-bus', speed: 0.048, off: 0.08, emitLight: true },
    { type: 'val-taxi', speed: 0.062, off: 0.42, emitLight: true },
    { type: 'red', speed: 0.056, off: 0.76, emitLight: false },
  ];
  for (const v of vEast) {
    const u = (t * v.speed + v.off) % 1;
    dyn.vehicle(-17.4 + u * 34.8, laneE, 0.048, 0, v.type, { ...env, emitLight: v.emitLight });
  }
  const vWest = [
    { type: 'val-taxi', speed: 0.060, off: 0.22, emitLight: true },
    { type: 'navy', speed: 0.052, off: 0.58, emitLight: false },
    { type: 'val-bus', speed: 0.046, off: 0.90, emitLight: false },
  ];
  for (const v of vWest) {
    const u = (t * v.speed + v.off) % 1;
    dyn.vehicle(17.4 - u * 34.8, laneW, 0.048, Math.PI, v.type, { ...env, emitLight: v.emitLight });
  }

  // 2. Bandadas de gaviotas sobrevolando L'Hemisfèric, la Malvarrosa y L'Albufera
  dyn.birdFlock(0.5, 4.5, 7.2, 6.5, t, 5, 0.36, 0.4);
  dyn.birdFlock(11.5, 2.5, 6.4, 4.2, t, 3, 0.44, 2.1);

  // 3. Fuegos artificiales de Nit del Foc sobre el Ayuntamiento y la Ciudad de las Artes (solo de noche o en modo Fiesta!)
  if (night > 0.55 || env?.fireworks) {
    const fInt = env?.fireworks ? Math.max(0.85, night) : night;
    dyn.fireworks(t, [
      { x: 11.5, y: -10.5, z0: 4.5, zPeak: 10.6, radius: 3.1, period: 3.2, offset: 0.2 },
      { x: -1.5, y: 1.5, z0: 3.0, zPeak: 9.8, radius: 2.9, period: 3.6, offset: 1.4 },
      { x: -11.0, y: 11.0, z0: 3.5, zPeak: 10.2, radius: 2.8, period: 3.8, offset: 2.5 },
      { x: 10.5, y: 10.0, z0: 3.5, zPeak: 10.8, radius: 3.0, period: 3.4, offset: 0.9 },
    ], fInt);
  }
}

export const VALENCIA_CITY = {
  id: 'valencia',
  name: 'Valencia',
  short: 'VLC',
  tileSize: TILE_SIZE,
  waterLevel: 0.18,
  mistBoost: 0.02,
  tiles: [
    { id: 'hemisferic', title: "L'Hemisfèric", col: 0, row: 0, order: 0, build: buildHemisferic, anim: animHemisferic },
    { id: 'palau-arts', title: 'Palau de les Arts', col: -1, row: 1, order: 1, build: buildPalauArts, anim: animPalauArts },
    { id: 'assut-museu', title: "Assut de l'Or & Museu", col: 1, row: 1, order: 2, build: buildAssutMuseu, anim: animAssutMuseu },
    { id: 'albufera', title: "L'Albufera", col: 0, row: 1, order: 3, build: buildAlbufera, anim: animAlbufera },
    { id: 'serranos', title: 'Torres de Serranos', col: -1, row: 0, order: 4, build: buildSerranos, anim: animSerranos },
    { id: 'malvarrosa', title: 'Playa Malvarrosa', col: 1, row: 0, order: 5, build: buildMalvarrosa, anim: animMalvarrosa },
    { id: 'mercado-lonja', title: 'Mercado & La Lonja', col: -1, row: -1, order: 6, build: buildMercadoLonja },
    { id: 'miguelete', title: 'El Miguelete', col: 0, row: -1, order: 7, build: buildMiguelete, anim: animMiguelete },
    { id: 'ayuntamiento-falla', title: 'Ayuntamiento & Falla', col: 1, row: -1, order: 8, build: buildAyuntamientoFalla, anim: animAyuntamientoFalla },
  ],
  animateCrossTile: animateValenciaCrossTile,
};
