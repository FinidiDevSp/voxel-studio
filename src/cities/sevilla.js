/**
 * Voxel Studio v2.2 — Ciudad Modular #03: SEVILLA (3×3 · 9 Tiles Animados)
 *
 * Distribución fiel con el Río Guadalquivir continuo cruzando toda la primera fila:
 *   (-1,-1) Setas de Sevilla          | (0,-1) Real Alcázar & Santa Cruz  | (+1,-1) Plaza de España
 *   (-1, 0) Plaza de la Maestranza    | (0, 0) La Giralda & Catedral      | (+1, 0) Parque de María Luisa
 *   (-1,+1) Puente y Barrio de Triana | (0,+1) Torre del Oro & Paseo      | (+1,+1) Puente del Alamillo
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
  [224, 72, 66], [244, 192, 54], [62, 134, 206], [76, 162, 96],
  [212, 74, 132], [238, 128, 56], [242, 236, 224], [104, 84, 158],
];

/* ============================================================================
 * TILE 5 (0, 0) — LA GIRALDA & CATEDRAL DE SEVILLA (TILE PROTAGONISTA)
 * ============================================================================ */
function buildGiralda(b) {
  b.baseSlab(6.0, 1.15, [222, 208, 182], [156, 140, 118], [98, 84, 70]);

  // Avenida de la Constitución (Oeste–Este) + calle transversal norte para giro limpio de tráfico
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });
  b.roadSegment(-1.1, -6.0, 1.1, -4.85, 'y');
  b.roadSegment(-5.4, -5.85, 5.4, -4.75, 'x');

  // Plaza del Triunfo y Patio de los Naranjos
  b.box(-5.0, -4.5, 0.0, 5.0, 2.0, 0.06, [228, 214, 188], { mat: MAT_STONE, group: 10 });

  // CATEDRAL GÓTICA DE SEVILLA
  const gCat = b.nextGroup();
  const sand = [228, 206, 168];
  const sandWarm = [212, 184, 142];
  const ochre = [208, 152, 82];

  // Cuerpo principal de la Catedral con contrafuertes y pináculos góticos
  b.box(-4.2, -3.9, 0.06, 1.4, 0.45, 2.65, sand, { mat: MAT_STONE, group: gCat });
  b.box(-3.6, -3.4, 2.65, 0.9, -0.05, 3.35, sandWarm, { mat: MAT_STONE, group: gCat });
  // Portales góticos en fachada sur (+Y) y ventanales + rosetón
  b.arch(-2.8, 0.42, 0.06, 1.15, 0.35, 0.95, 1.45, 0.22, [242, 228, 198], { axis: 'x', group: gCat });
  b.arch(-1.4, 0.42, 0.06, 1.35, 0.40, 1.15, 1.78, 0.24, [242, 228, 198], { axis: 'x', group: gCat });
  b.arch(0.0,  0.42, 0.06, 1.15, 0.35, 0.95, 1.45, 0.22, [242, 228, 198], { axis: 'x', group: gCat });
  b.windowsOnWall('y', 0.46, -3.8, 1.0, 1.85, 2.55, 5, 1, { side: 1, winW: 0.28, winH: 0.48, seed: 11, group: gCat });
  b.windowsOnWall('x', 1.40, -3.5, 0.1, 1.05, 2.55, 4, 2, { side: 1, winW: 0.28, winH: 0.46, seed: 19, group: gCat });
  // Pináculos góticos sobre los contrafuertes
  for (let x = -3.8; x <= 1.0; x += 1.2) {
    b.pyramid(x, 0.35, 2.65, 3.45, 0.16, 0.16, [242, 226, 196], { mat: MAT_STONE, group: gCat });
    b.pyramid(x, -3.75, 2.65, 3.45, 0.16, 0.16, [242, 226, 196], { mat: MAT_STONE, group: gCat });
  }

  // LA GIRALDA (icónica torre almohade ocre-ladrillo + cuerpo de campanas + Giraldillo dorado!)
  const gGir = b.nextGroup();
  const gx = 2.45, gy = -1.65;
  // Caña principal almohade de ladrillo rosado-ocre con paños de sebka
  b.box(gx - 0.92, gy - 0.92, 0.06, gx + 0.92, gy + 0.92, 5.15, [216, 148, 96], { mat: MAT_BRICK, group: gGir });
  // Ventanitas ajimezadas en los 4 lados de la caña
  b.windowsOnWall('y', gy + 0.92, gx - 0.65, gx + 0.65, 1.5, 4.75, 2, 4, { side: 1, winW: 0.24, winH: 0.36, seed: 31, group: gGir });
  b.windowsOnWall('x', gx + 0.92, gy - 0.65, gy + 0.65, 1.5, 4.75, 2, 4, { side: 1, winW: 0.24, winH: 0.36, seed: 37, group: gGir });
  // Cornisa + cuerpo de campanas renacentista (arcos luminosos de noche!)
  b.box(gx - 1.02, gy - 1.02, 5.15, gx + 1.02, gy + 1.02, 5.38, [242, 228, 198], { mat: MAT_STONE, group: gGir });
  b.box(gx - 0.84, gy - 0.84, 5.38, gx + 0.84, gy + 0.84, 6.45, ochre, { mat: MAT_STONE, group: gGir });
  b.box(gx - 0.45, gy + 0.82, 5.55, gx + 0.45, gy + 0.88, 6.22, [255, 226, 146], { mat: MAT_EMISSIVE, param: 0.72, group: gGir });
  b.box(gx + 0.82, gy - 0.45, 5.55, gx + 0.88, gy + 0.45, 6.22, [255, 226, 146], { mat: MAT_EMISSIVE, param: 0.72, group: gGir });
  // Cuerpo de las azucenas + linterna + cúpula + El Giraldillo dorado!
  b.box(gx - 0.56, gy - 0.56, 6.45, gx + 0.56, gy + 0.56, 7.22, [238, 214, 168], { mat: MAT_STONE, group: gGir });
  b.dome(gx, gy, 7.22, 0.52, 0.58, 10, 3, [212, 164, 68], { mat: MAT_METAL, group: gGir });
  b.box(gx - 0.08, gy - 0.08, 7.78, gx + 0.08, gy + 0.08, 8.38, [255, 222, 92], { mat: MAT_EMISSIVE, param: 0.75, group: gGir });

  b.addLight(gx, gy + 1.1, 6.0, 6.4, [255, 214, 134], 1.15);
  b.addLight(-1.2, 1.4, 2.2, 5.5, [255, 218, 148], 0.95);

  // Naranjos sevillanos en la plaza y acera sur
  for (const [nx, ny] of [[-4.2, 1.3], [3.8, 1.2], [4.5, -3.2], [-4.2, 5.0], [4.2, 5.0]]) {
    b.tree(nx, ny, 0.06, 0.85, 'olive', nx + ny);
  }
  b.streetLamp(-2.2, 1.9, 0.06, 1.45, true);
  b.streetLamp(2.8, 1.9, 0.06, 1.45, true);
}

function animGiralda(dyn, ox, oy, oz, t, boost, env) {
  const weather = env?.weather || 'clear';
  // Destello dorado en El Giraldillo girando suavemente con el viento
  const gAng = t * (0.65 + boost * 2.0);
  dyn.box(ox + 2.45 - 0.22, oy - 1.65 - 0.05, oz + 8.02, ox + 2.45 + 0.22, oy - 1.65 + 0.05, oz + 8.32, [255, 224, 96], {
    mat: MAT_EMISSIVE, param: 0.72 + boost * 0.4, rotZ: gAng, group: 210,
  });
  // Peatones paseando por la Plaza del Triunfo y frente a la Catedral
  for (let i = 0; i < 8; i++) {
    const u = ((t * (0.18 + (i % 3) * 0.05) + i * 0.31) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = -4.2 + (dir > 0 ? u : 1 - u) * 8.4;
    const py = 1.05 + (i % 2) * 0.52;
    dyn.pedestrian(ox + px, oy + py, oz + 0.06, dir > 0 ? 0 : Math.PI, t * 6.8 + i * 1.6, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 1 (-1, -1) — SETAS DE SEVILLA (METROPOL PARASOL)
 * ============================================================================ */
function buildSetas(b) {
  b.baseSlab(6.0, 1.15, [216, 208, 194], [148, 140, 128], [92, 82, 72]);

  // Plaza de la Encarnación luminosa con escalinatas y palmeras
  b.box(-5.2, -5.2, 0.0, 5.2, 5.2, 0.06, [224, 218, 204], { mat: MAT_STONE, group: 20 });

  // SETAS DE SEVILLA (6 pilares escultóricos + gran parasoles reticulares de madera ondulada!)
  const gSetas = b.nextGroup();
  const wood = [224, 186, 134];
  const woodLight = [240, 208, 158];
  const cream = [238, 232, 218];

  const caps = [
    { x: -2.6, y: -1.8, r: 2.15, h: 3.15 },
    { x:  0.2, y: -2.2, r: 2.35, h: 3.45 },
    { x:  2.8, y: -1.5, r: 2.05, h: 3.05 },
    { x: -1.8, y:  1.4, r: 2.25, h: 3.25 },
    { x:  1.4, y:  1.5, r: 2.35, h: 3.35 },
  ];
  for (const c of caps) {
    // Pilar abocinado de hormigón claro/madera
    b.cylinder(c.x, c.y, 0.06, c.h - 0.55, 0.42, 0.92, 10, cream, { mat: MAT_STONE, group: gSetas });
    // Sombrerete reticular escalonado de madera ondulada
    b.cylinder(c.x, c.y, c.h - 0.55, c.h, 0.95, c.r, 12, wood, { mat: MAT_PLASTER, topColor: woodLight, group: gSetas });
    b.cylinder(c.x, c.y, c.h, c.h + 0.36, c.r, c.r * 0.88, 12, woodLight, { mat: MAT_PLASTER, group: gSetas });
  }
  // Pasarela mirador serpenteante coronando las Setas (con iluminación LED nocturna debajo!)
  b.box(-3.2, -1.8, 3.65, 3.0, -1.2, 3.88, [242, 238, 228], { mat: MAT_STONE, group: gSetas });
  b.box(-2.0, 1.1, 3.55, 2.0, 1.7, 3.78, [242, 238, 228], { mat: MAT_STONE, group: gSetas });
  b.box(-0.3, -1.6, 3.60, 0.4, 1.4, 3.82, [242, 238, 228], { mat: MAT_STONE, group: gSetas });

  // Luces nocturnas cálidas y magenta bajo la estructura de madera
  b.addLight(-1.2, -0.4, 2.3, 5.8, [255, 198, 128], 1.1);
  b.addLight(1.6, 0.4, 2.3, 5.4, [218, 128, 255], 0.85);

  b.tree(-4.6, 4.4, 0.06, 0.88, 'olive', 1);
  b.tree(4.6, 4.4, 0.06, 0.88, 'olive', 2);
  b.tree(-4.6, -4.4, 0.06, 0.86, 'park', 3);
  b.streetLamp(-4.2, 2.6, 0.06, 1.4, true);
  b.streetLamp(4.2, 2.6, 0.06, 1.4, true);
}

function animSetas(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // Gente caminando por la plaza inferior Y por la pasarela elevada arriba de las Setas!
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.17 + i * 0.21) % 1);
    const dir = i % 2 === 0 ? 1 : -1;
    const onTop = i < 3;
    const px = onTop ? (-2.6 + (dir > 0 ? u : 1 - u) * 5.2) : (-4.2 + (dir > 0 ? u : 1 - u) * 8.4);
    const py = onTop ? (i === 0 ? -1.5 : 1.4) : (3.4 + (i % 2) * 0.8);
    const pz = onTop ? 3.88 : 0.06;
    dyn.pedestrian(ox + px, oy + py, oz + pz, dir > 0 ? 0 : Math.PI, t * 6.4 + i, COATS[(i + 2) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 2 (0, -1) — REAL ALCÁZAR & BARRIO DE SANTA CRUZ
 * ============================================================================ */
function buildAlcazar(b) {
  b.baseSlab(6.0, 1.15, [224, 212, 186], [154, 138, 116], [96, 84, 70]);

  // Enlace viario norte–sur hacia la calle transversal de la Catedral
  b.roadSegment(-1.1, -6.0, 1.1, 6.0, 'y', { crosswalkStart: true, crosswalkEnd: true });

  // REAL ALCÁZAR (Oeste: muralla almenada ocre + Puerta del León roja + patio con naranjos y fuente)
  const gAlc = b.nextGroup();
  const muralla = [212, 174, 116];
  const rojoLeon = [184, 62, 52];
  b.box(-5.2, -4.6, 0.0, -1.75, -2.2, 3.05, muralla, { mat: MAT_BRICK, group: gAlc });
  b.gableRoof(-5.2, -4.6, -1.75, -2.2, 3.05, 3.72, [176, 82, 54], { axis: 'x', mat: MAT_SLATE, group: gAlc });
  b.windowsOnWall('y', -2.18, -4.8, -2.1, 1.0, 2.75, 3, 2, { side: 1, winW: 0.30, winH: 0.46, seed: 41, group: gAlc });
  // Muralla almenada + Puerta del León roja mirando a la calle (+X)
  b.box(-2.05, -2.2, 0.0, -1.65, 4.4, 2.25, rojoLeon, { mat: MAT_BRICK, group: gAlc });
  for (let y = -1.8; y <= 4.1; y += 0.72) {
    b.box(-2.08, y - 0.18, 2.25, -1.62, y + 0.18, 2.58, [232, 206, 158], { mat: MAT_STONE, group: gAlc });
  }
  // Patio interior con estanque turquesa y naranjos
  b.box(-4.6, -1.0, 0.0, -2.5, -0.78, 0.24, [232, 224, 208], { mat: MAT_STONE, group: gAlc });
  b.box(-4.6, 2.4, 0.0, -2.5, 2.62, 0.24, [232, 224, 208], { mat: MAT_STONE, group: gAlc });
  b.box(-4.6, -0.78, 0.0, -4.38, 2.4, 0.24, [232, 224, 208], { mat: MAT_STONE, group: gAlc });
  b.box(-2.72, -0.78, 0.0, -2.5, 2.4, 0.24, [232, 224, 208], { mat: MAT_STONE, group: gAlc });
  b.box(-4.38, -0.78, 0.02, -2.72, 2.4, 0.18, [46, 162, 198], { mat: MAT_WATER, group: gAlc });
  b.tree(-3.6, 3.6, 0.0, 0.88, 'olive', 10);

  // BARRIO DE SANTA CRUZ (Este: casas encaladas con zócalo ocre, rejas, tejas árabes y naranjos!)
  const gSC = b.nextGroup();
  b.box(1.85, -4.6, 0.0, 5.1, -0.5, 2.85, [246, 240, 228], { mat: MAT_PLASTER, group: gSC });
  b.box(1.83, -4.62, 0.0, 5.12, -0.48, 0.72, [218, 162, 62], { mat: MAT_PLASTER, group: gSC });
  b.gableRoof(1.85, -4.6, 5.1, -0.5, 2.85, 3.55, [182, 86, 54], { axis: 'y', mat: MAT_SLATE, group: gSC });
  b.windowsOnWall('x', 1.85, -4.2, -0.8, 0.95, 2.65, 3, 2, { side: -1, winW: 0.30, winH: 0.44, seed: 51, group: gSC });
  b.windowsOnWall('x', 5.10, -4.2, -0.8, 0.95, 2.65, 3, 2, { side: 1, winW: 0.30, winH: 0.44, seed: 53, group: gSC });
  b.windowsOnWall('y', -0.50, 2.1, 4.8, 0.95, 2.65, 3, 2, { side: 1, winW: 0.30, winH: 0.44, seed: 57, group: gSC });

  b.box(1.85, 0.8, 0.0, 5.1, 4.6, 2.45, [242, 232, 212], { mat: MAT_PLASTER, group: gSC });
  b.box(1.83, 0.78, 0.0, 5.12, 4.62, 0.68, [188, 72, 54], { mat: MAT_PLASTER, group: gSC });
  b.gableRoof(1.85, 0.8, 5.1, 4.6, 2.45, 3.12, [174, 80, 52], { axis: 'y', mat: MAT_SLATE, group: gSC });
  b.windowsOnWall('x', 5.10, 1.1, 4.3, 0.85, 2.25, 3, 2, { side: 1, winW: 0.30, winH: 0.44, seed: 61, group: gSC });
  b.windowsOnWall('y', 4.60, 2.1, 4.8, 0.85, 2.25, 3, 2, { side: 1, winW: 0.30, winH: 0.44, seed: 67, group: gSC });

  b.streetLamp(-1.35, -2.5, 0.0, 1.45, true);
  b.streetLamp(1.35, 2.5, 0.0, 1.45, true);
}

function animAlcazar(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.18 + i * 0.25) % 1);
    const py = -4.5 + (i % 2 === 0 ? u : 1 - u) * 9.0;
    const px = i < 2 ? -1.42 : 1.42;
    dyn.pedestrian(ox + px, oy + py, oz + 0.02, i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 6.8 + i, COATS[(i + 1) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 3 (+1, -1) — PLAZA DE ESPAÑA DE SEVILLA (SEMICÍRCULO, TORRES Y CANAL!)
 * ============================================================================ */
function buildPlazaEspana(b) {
  b.baseSlab(6.0, 1.15, [224, 212, 188], [154, 138, 116], [96, 82, 68]);

  const gPE = b.nextGroup();
  const brick = [188, 78, 54];
  const cream = [240, 228, 202];
  const azulejo = [54, 124, 198];

  // Gran semicírculo de edificios regionalistas de ladrillo rojo + galería porticada (arco norte-este!)
  const cx = 0.0, cy = 1.6;
  const segs = 11;
  for (let k = 0; k < segs; k++) {
    const a = Math.PI + (k / (segs - 1)) * Math.PI; // arco de Oeste (-X) pasando por Norte (-Y) a Este (+X)
    const ca = Math.cos(a), sa = Math.sin(a);
    const r = 4.65;
    const bx = cx + ca * r, by = cy + sa * r;
    const isCenter = (k === 5);
    const h = isCenter ? 3.15 : 2.15;
    b.box(bx - 0.68, by - 0.68, 0.0, bx + 0.68, by + 0.68, h, brick, {
      mat: MAT_BRICK, rotZ: a + Math.PI * 0.5, topColor: cream, group: gPE,
    });
    // Franja de cerámica azul de las provincias en el zócalo
    b.box(bx - 0.70, by - 0.70, 0.0, bx + 0.70, by + 0.70, 0.42, azulejo, {
      mat: MAT_PLASTER, rotZ: a + Math.PI * 0.5, group: gPE,
    });
  }

  // LAS DOS ICÓNICAS TORRES BARROCAS (Torre Norte y Torre Sur en los extremos del semicírculo!)
  for (const tx of [-4.65, 4.65]) {
    const gT = b.nextGroup();
    b.box(tx - 0.78, cy - 0.78, 0.0, tx + 0.78, cy + 0.78, 3.85, brick, { mat: MAT_BRICK, group: gT });
    b.box(tx - 0.86, cy - 0.86, 3.78, tx + 0.86, cy + 0.86, 4.02, cream, { mat: MAT_STONE, group: gT });
    b.box(tx - 0.62, cy - 0.62, 4.02, tx + 0.62, cy + 0.62, 5.15, cream, { mat: MAT_STONE, group: gT });
    b.box(tx - 0.42, cy - 0.42, 5.15, tx + 0.42, cy + 0.42, 5.85, azulejo, { mat: MAT_PLASTER, group: gT });
    b.pyramid(tx, cy, 5.85, 6.72, 0.48, 0.48, [176, 76, 52], { mat: MAT_SLATE, group: gT });
    b.windowsOnWall('y', cy + 0.78, tx - 0.5, tx + 0.5, 1.0, 3.4, 2, 3, { side: 1, winW: 0.24, winH: 0.40, seed: tx * 13, group: gT });
  }

  // CANAL SEMICIRCULAR AZUL DE LA PLAZA DE ESPAÑA (agua turquesa completa visible bajo la isla central!)
  b.cylinder(cx, cy, 0.04, 0.16, 3.62, 3.62, 24, [44, 158, 198], { mat: MAT_WATER, group: 32 });
  // Explanada delantera sur cerrando el semicírculo para dejar solo el canal curvo norte al descubierto
  b.box(-4.6, cy + 0.15, 0.04, 4.6, 5.5, 0.22, [224, 212, 188], { mat: MAT_STONE, group: 33 });
  b.cylinder(cx, cy, 0.04, 0.24, 2.05, 2.05, 20, [226, 212, 186], { mat: MAT_STONE, group: 33 });
  // Fuente central de la Plaza de España
  b.cylinder(cx, cy, 0.24, 0.42, 0.86, 0.86, 14, cream, { mat: MAT_STONE, noTop: true, doubleSided: true, group: 33 });
  b.cylinder(cx, cy, 0.24, 0.36, 0.76, 0.76, 14, [52, 166, 206], { mat: MAT_WATER, group: 33 });

  // Dos puentes de ladrillo y azulejo cruzando el canal
  for (const ang of [Math.PI * 1.28, Math.PI * 1.72]) {
    const px = cx + Math.cos(ang) * 2.8, py = cy + Math.sin(ang) * 2.8;
    b.box(px - 0.52, py - 0.88, 0.18, px + 0.52, py + 0.88, 0.58, brick, {
      mat: MAT_BRICK, topColor: azulejo, rotZ: ang + Math.PI * 0.5, group: 34,
    });
  }

  b.addLight(cx, cy - 1.5, 2.5, 6.2, [255, 212, 134], 1.15);
  b.tree(-4.6, 4.4, 0.0, 0.88, 'palm', 31);
  b.tree(4.6, 4.4, 0.0, 0.88, 'palm', 32);
  b.streetLamp(-2.5, 3.8, 0.0, 1.4, true);
  b.streetLamp(2.5, 3.8, 0.0, 1.4, true);
}

function animPlazaEspana(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  // 2 barquitas paseando por el canal semicircular de la Plaza de España!
  const a1 = Math.PI + 0.22 + (0.5 + 0.5 * Math.sin(t * 0.45)) * (Math.PI - 0.44);
  const bx = ox + Math.cos(a1) * 2.8, by = oy + 1.6 + Math.sin(a1) * 2.8;
  dyn.rowboat(bx, by, oz + 0.14, a1 + Math.PI * 0.5, t, [186, 78, 52]);

  // Chorro de agua central + visitantes paseando
  const h = 0.35 + Math.abs(Math.sin(t * 3.8)) * 0.25;
  dyn.box(ox - 0.08, oy + 1.52, oz + 0.36, ox + 0.08, oy + 1.68, oz + 0.36 + h, [212, 246, 255], { mat: MAT_EMISSIVE, param: 0.48, group: 215 });

  for (let i = 0; i < 4; i++) {
    const a = t * 0.35 + i * 1.57;
    dyn.pedestrian(ox + Math.cos(a) * 1.45, oy + 1.6 + Math.sin(a) * 1.45, oz + 0.24, a + Math.PI * 0.5, t * 6.5 + i, COATS[(i + 3) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 4 (-1, 0) — PLAZA DE TOROS DE LA REAL MAESTRANZA
 * ============================================================================ */
function buildMaestranza(b) {
  b.baseSlab(6.0, 1.15, [220, 208, 186], [152, 138, 120], [94, 82, 70]);

  // Avenida Oeste–Este al sur conectando con la Catedral (+X)
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });

  // REAL MAESTRANZA (fachada blanca encalada + ribetes albero dorado y carmesí — sello único de Sevilla!)
  const gM = b.nextGroup();
  const white = [246, 242, 232];
  const albero = [232, 194, 108];
  const crimson = [182, 42, 46];
  const mx = 0.0, my = -1.65;

  b.cylinder(mx, my, 0.0, 0.06, 2.15, 2.15, 20, albero, { mat: MAT_STONE, group: gM });
  b.cylinder(mx, my, 0.0, 0.34, 2.36, 2.36, 20, crimson, { mat: MAT_PLASTER, noTop: true, doubleSided: true, group: gM });

  const segs = 18;
  for (let k = 0; k < segs; k++) {
    const a = (k / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const isFrontCut = (ca + sa) > 0.80;
    const wallH = isFrontCut ? 1.15 : 2.35;
    b.box(mx + ca * 2.85 - 0.40, my + sa * 2.85 - 0.40, 0.06, mx + ca * 2.85 + 0.40, my + sa * 2.85 + 0.40, isFrontCut ? 0.65 : 1.35, [218, 188, 146], {
      mat: MAT_STONE, rotZ: a, group: gM,
    });
    const wx = mx + ca * 3.45, wy = my + sa * 3.45;
    b.box(wx - 0.46, wy - 0.46, 0.0, wx + 0.46, wy + 0.46, wallH, white, {
      mat: MAT_PLASTER, rotZ: a, topColor: [182, 84, 54], group: gM,
    });
    if (!isFrontCut) {
      b.box(wx - 0.48, wy - 0.48, 0.0, wx + 0.48, wy + 0.48, 0.48, albero, { mat: MAT_PLASTER, rotZ: a, group: gM });
      b.box(wx - 0.48, wy - 0.48, 1.85, wx + 0.48, wy + 0.48, 2.08, crimson, { mat: MAT_PLASTER, rotZ: a, group: gM });
    }
  }
  // Puerta del Príncipe barroca mirando hacia la avenida (+Y) con arco y balcones
  b.box(mx - 0.95, my + 3.25, 0.0, mx + 0.95, my + 3.85, 2.95, white, { mat: MAT_PLASTER, group: gM });
  b.box(mx - 0.98, my + 3.22, 2.65, mx + 0.98, my + 3.88, 2.95, albero, { mat: MAT_PLASTER, group: gM });
  b.box(mx - 0.36, my + 3.82, 0.06, mx + 0.36, my + 3.90, 1.35, [58, 42, 34], { mat: MAT_STONE, group: gM });
  b.windowsOnWall('y', my + 3.86, mx - 0.75, mx + 0.75, 1.55, 2.55, 2, 1, { side: 1, winW: 0.26, winH: 0.44, seed: 47, group: gM });

  b.addLight(mx, my, 2.4, 4.8, [255, 212, 134], 0.6);
  b.tree(-4.6, 1.2, 0.0, 0.88, 'olive', 41);
  b.tree(4.6, 1.2, 0.0, 0.88, 'olive', 42);
  b.streetLamp(-3.8, 1.9, 0.0, 1.4, true);
  b.streetLamp(3.8, 1.9, 0.0, 1.4, false);
}

function animMaestranza(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.19 + i * 0.25) % 1);
    const px = -4.6 + (i % 2 === 0 ? u : 1 - u) * 9.2;
    dyn.pedestrian(ox + px, oy + 4.85, oz + 0.02, i % 2 === 0 ? 0 : Math.PI, t * 6.8 + i, COATS[(i + 4) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 6 (+1, 0) — PARQUE DE MARÍA LUISA & GLORIETA DE BÉCQUER
 * ============================================================================ */
function buildMariaLuisa(b) {
  b.baseSlab(6.0, 1.15, [92, 148, 76], [134, 128, 102], [86, 78, 66]);

  // Avenida al sur continuando desde la Catedral (-X)
  b.roadSegment(-6.0, 2.2, 6.0, 4.4, 'x', { crosswalkStart: true, crosswalkEnd: true });

  // Senderos de albero en cruz + Estanque de los Lotos con pérgola andaluza de azulejos!
  b.box(-5.6, -1.6, 0.0, 5.6, -0.4, 0.05, [226, 198, 142], { mat: MAT_STONE, group: 60 });
  b.box(-0.7, -5.6, 0.0, 0.7, 2.0, 0.05, [226, 198, 142], { mat: MAT_STONE, group: 60 });

  // Estanque central de los Patos / Lotos (4 muros de borde + agua viva encima)
  const gPond = b.nextGroup();
  const rim = [232, 224, 206];
  b.box(-2.4, -3.6, 0.0, 2.4, -3.35, 0.24, rim, { mat: MAT_STONE, group: gPond });
  b.box(-2.4, -0.15, 0.0, 2.4, 0.1, 0.24, rim, { mat: MAT_STONE, group: gPond });
  b.box(-2.4, -3.35, 0.0, -2.15, -0.15, 0.24, rim, { mat: MAT_STONE, group: gPond });
  b.box(2.15, -3.35, 0.0, 2.4, -0.15, 0.24, rim, { mat: MAT_STONE, group: gPond });
  b.box(-2.15, -3.35, 0.02, 2.15, -0.15, 0.17, [44, 158, 196], { mat: MAT_WATER, group: gPond });
  // Pabellón morisco en el islote del estanque
  b.cylinder(0, -1.75, 0.16, 0.42, 0.78, 0.78, 8, [224, 212, 188], { mat: MAT_STONE, group: gPond });
  b.dome(0, -1.75, 0.95, 0.62, 0.58, 8, 3, [56, 126, 198], { mat: MAT_PLASTER, ribColor: [244, 238, 224], group: gPond });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI * 0.5 + 0.78;
    b.box(Math.cos(a) * 0.48 - 0.06, -1.75 + Math.sin(a) * 0.48 - 0.06, 0.42, Math.cos(a) * 0.48 + 0.06, -1.75 + Math.sin(a) * 0.48 + 0.06, 1.0, [242, 236, 224], { mat: MAT_STONE, group: gPond });
  }

  // Palmeras, naranjos y cipreses exuberantes del Parque de María Luisa
  b.tree(-4.3, -4.4, 0.0, 1.02, 'palm', 61);
  b.tree(4.3, -4.4, 0.0, 1.04, 'palm', 62);
  b.tree(-4.4, 0.9, 0.0, 0.95, 'olive', 63);
  b.tree(4.4, 0.9, 0.0, 0.95, 'autumn', 64);
  b.tree(-3.6, -2.5, 0.0, 0.86, 'cypress', 65);
  b.tree(3.6, -2.5, 0.0, 0.86, 'cypress', 66);
  b.bench(-3.2, 1.3, 0.0, 'x');
  b.bench(3.2, 1.3, 0.0, 'x');
  b.streetLamp(-2.6, 1.8, 0.0, 1.4, true);
  b.streetLamp(2.6, 1.8, 0.0, 1.4, true);
}

function animMariaLuisa(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.18 + i * 0.25) % 1);
    const px = -4.8 + (i % 2 === 0 ? u : 1 - u) * 9.6;
    dyn.pedestrian(ox + px, oy + 1.45, oz + 0.04, i % 2 === 0 ? 0 : Math.PI, t * 6.5 + i, COATS[(i + 5) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 7 (-1, +1) — PUENTE DE TRIANA & CALLE BETIS (RÍO GUADALQUIVIR CONTINUO!)
 * ============================================================================ */
function buildTriana(b) {
  b.baseSlab(6.0, 1.15, [218, 206, 184], [150, 138, 120], [88, 82, 74]);

  // Ribera norte (Paseo) + RÍO GUADALQUIVIR continuo (y ∈ [-0.8, +4.4], z=0.14) + Ribera de Triana (+Y)
  b.box(-6.0, -6.0, 0.0, 6.0, -0.8, 0.24, [216, 208, 192], { mat: MAT_STONE, group: 70 });
  b.box(-6.0, -0.8, 0.02, 6.0, 4.4, 0.14, [38, 148, 190], { mat: MAT_WATER, group: 71 });
  b.box(-6.0, 4.4, 0.0, 6.0, 6.0, 0.24, [224, 210, 184], { mat: MAT_STONE, group: 72 });

  // PUENTE DE TRIANA (Puente de Isabel II — 3 arcos metálicos verde-turquesa oscuros con círculos!)
  const gBr = b.nextGroup();
  const ironGreen = [46, 108, 92];
  const stonePier = [212, 198, 174];
  // Tablero de calzada cruzando de norte a sur sobre el Guadalquivir
  b.box(-1.35, -1.6, 1.38, 1.35, 5.0, 1.62, [82, 86, 94], { mat: MAT_ROAD, group: gBr });
  // Barandillas verdes del puente
  b.box(-1.42, -1.6, 1.62, -1.28, 5.0, 1.94, ironGreen, { mat: MAT_METAL, group: gBr });
  b.box(1.28, -1.6, 1.62, 1.42, 5.0, 1.94, ironGreen, { mat: MAT_METAL, group: gBr });
  // Rampas de acceso en ambas orillas
  b.gableRoof(-1.35, -3.2, 1.35, -1.5, 0.24, 1.48, [88, 92, 98], { axis: 'x', mat: MAT_ROAD, overhang: 0, group: gBr });
  // 2 pilares de piedra en el río + 3 arcos metálicos verdes debajo del tablero
  for (const py of [0.95, 2.75]) {
    b.box(-1.55, py - 0.30, 0.06, 1.55, py + 0.30, 1.42, stonePier, { mat: MAT_STONE, group: gBr });
  }
  for (const ay of [0.05, 1.85, 3.60]) {
    b.arch(0.0, ay, 0.24, 1.72, 2.65, 0.65, 1.38, 0.20, ironGreen, { axis: 'y', atticH: 0.04, mat: MAT_METAL, group: gBr });
  }

  // Fachadas coloridas de la Calle Betis y Capillita del Carmen (al norte-oeste!)
  const gBetis = b.nextGroup();
  const houseCols = [[228, 174, 62], [202, 74, 58], [244, 238, 224]];
  for (let i = 0; i < 3; i++) {
    const hx0 = -5.4 + i * 1.28;
    b.box(hx0, -4.8, 0.24, hx0 + 1.18, -2.0, 2.35 + (i % 2) * 0.45, houseCols[i], { mat: MAT_PLASTER, group: gBetis });
    b.windowsOnWall('y', -2.0, hx0 + 0.15, hx0 + 1.03, 0.85, 2.15, 2, 2, { side: 1, winW: 0.22, winH: 0.38, seed: 71 + i * 7, group: gBetis });
  }
  // Capillita del Carmen con cúpula de cerámica azul y amarilla junto al puente
  b.cylinder(3.2, -2.5, 0.24, 1.55, 0.82, 0.82, 8, [242, 234, 218], { mat: MAT_PLASTER, group: gBetis });
  b.dome(3.2, -2.5, 1.55, 0.88, 0.72, 8, 3, [54, 128, 198], { mat: MAT_PLASTER, ribColor: [244, 198, 54], group: gBetis });

  b.streetLamp(-1.35, 1.8, 1.62, 1.25, true);
  b.streetLamp(1.35, 1.8, 1.62, 1.25, true);
  b.tree(4.6, -4.2, 0.24, 0.90, 'palm', 71);
}

function animTriana(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.20 + i * 0.25) % 1);
    const py = -1.2 + (i % 2 === 0 ? u : 1 - u) * 5.8;
    dyn.pedestrian(ox + (i < 2 ? -1.05 : 1.05), oy + py, oz + 1.62, i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, t * 6.8 + i, COATS[(i + 6) % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 8 (0, +1) — TORRE DEL ORO & PASEO DE COLÓN (GUADALQUIVIR CONTINUO!)
 * ============================================================================ */
function buildTorreOro(b) {
  b.baseSlab(6.0, 1.15, [218, 206, 184], [150, 138, 120], [88, 82, 74]);

  // Ribera norte + RÍO GUADALQUIVIR continuo (y ∈ [-0.8, +4.4], z=0.14) + Orilla sur
  b.box(-6.0, -6.0, 0.0, 6.0, -0.8, 0.24, [218, 210, 194], { mat: MAT_STONE, group: 80 });
  b.box(-6.0, -0.8, 0.02, 6.0, 4.4, 0.14, [38, 148, 190], { mat: MAT_WATER, group: 81 });
  b.box(-6.0, 4.4, 0.0, 6.0, 6.0, 0.24, [118, 154, 86], { mat: MAT_FOLIAGE, group: 82 });

  // LA TORRE DEL ORO (torre albarrana dodecagonal almohade con almenas y cúpula dorada!)
  const gTO = b.nextGroup();
  const stone = [226, 204, 162];
  const gold = [242, 194, 58];
  const tx = -0.6, ty = -2.25;
  // Primer cuerpo dodecagonal ancho + anillo de almenas
  b.cylinder(tx, ty, 0.24, 3.35, 1.62, 1.56, 12, stone, { mat: MAT_STONE, group: gTO });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ax = tx + Math.cos(a) * 1.50, ay = ty + Math.sin(a) * 1.50;
    b.box(ax - 0.16, ay - 0.16, 3.35, ax + 0.16, ay + 0.16, 3.72, [238, 222, 188], { mat: MAT_STONE, rotZ: a, group: gTO });
  }
  // Segundo cuerpo dodecagonal más estrecho + almenas
  b.cylinder(tx, ty, 3.35, 4.85, 1.02, 0.98, 12, [236, 218, 180], { mat: MAT_STONE, group: gTO });
  // Tercer cuerpo circular rematado por la famosa CÚPULA DORADA brillante!
  b.cylinder(tx, ty, 4.85, 5.55, 0.62, 0.60, 12, [242, 228, 196], { mat: MAT_STONE, group: gTO });
  b.dome(tx, ty, 5.55, 0.66, 0.78, 12, 4, gold, { mat: MAT_METAL, ribColor: [255, 226, 108], group: gTO });
  b.box(tx - 0.06, ty - 0.06, 6.32, tx + 0.06, ty + 0.06, 6.72, [255, 232, 118], { mat: MAT_EMISSIVE, param: 0.75, group: gTO });

  // Embarcadero de madera junto a la Torre del Oro
  b.box(1.4, -0.9, 0.14, 4.2, 0.35, 0.28, [162, 116, 72], { mat: MAT_STONE, group: 84 });

  b.addLight(tx, ty + 1.4, 2.6, 6.0, [255, 216, 134], 1.1);
  b.tree(-4.4, -3.8, 0.24, 0.94, 'palm', 81);
  b.tree(3.8, -3.8, 0.24, 0.92, 'palm', 82);
  b.tree(-3.6, 5.1, 0.24, 0.88, 'olive', 83);
  b.tree(3.6, 5.1, 0.24, 0.88, 'olive', 84);
  b.streetLamp(-3.2, -1.3, 0.24, 1.4, true);
  b.streetLamp(2.8, -1.3, 0.24, 1.4, true);
}

function animTorreOro(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.19 + i * 0.26) % 1);
    const px = -4.8 + (i % 2 === 0 ? u : 1 - u) * 9.6;
    dyn.pedestrian(ox + px, oy - 4.4 + (i % 2) * 0.4, oz + 0.24, i % 2 === 0 ? 0 : Math.PI, t * 6.8 + i, COATS[i % COATS.length], undefined, undefined, weather);
  }
}

/* ============================================================================
 * TILE 9 (+1, +1) — PUENTE DEL ALAMILLO (PUENTE ATIRANTADO INCLINADO BLANCO!)
 * ============================================================================ */
function buildAlamillo(b) {
  b.baseSlab(6.0, 1.15, [118, 156, 86], [148, 138, 120], [88, 82, 74]);

  // Ribera norte + RÍO GUADALQUIVIR continuo (y ∈ [-0.8, +4.4], z=0.14) + Ribera Cartuja
  b.box(-6.0, -6.0, 0.0, 6.0, -0.8, 0.24, [116, 158, 84], { mat: MAT_FOLIAGE, group: 90 });
  b.box(-6.0, -0.8, 0.02, 6.0, 4.4, 0.14, [38, 148, 190], { mat: MAT_WATER, group: 91 });
  b.box(-6.0, 4.4, 0.0, 6.0, 6.0, 0.24, [116, 158, 84], { mat: MAT_FOLIAGE, group: 92 });

  // PUENTE DEL ALAMILLO (inconfundible pilono blanco inclinado 58° + arpa de tirantes!)
  const gAl = b.nextGroup();
  const white = [244, 246, 250];
  const steel = [212, 218, 226];
  // Tablero blanco elevado cruzando el Guadalquivir de norte a sur
  b.box(-1.15, -4.6, 1.32, 1.15, 5.2, 1.56, [82, 86, 94], { mat: MAT_ROAD, group: gAl });
  b.box(-1.26, -4.6, 1.24, 1.26, 5.2, 1.34, white, { mat: MAT_STONE, group: gAl });
  // Pilono inclinado hacia atrás (-Y) desde la orilla norte!
  b.box(-0.46, -2.6, 0.24, 0.46, -1.65, 6.95, white, {
    mat: MAT_STONE, skewY: -2.65, taper: 0.28, group: gAl,
  });
  // Arpa de 6 tirantes inclinados anclados exactamente desde el tablero (pyBot) hasta el pilono inclinado (pyTop)
  for (let i = 0; i < 6; i++) {
    const u = (i + 1) / 6;
    const pz = 2.4 + u * 4.1;
    const pyTop = -2.1 - u * 2.15;
    const pyBot = -0.3 + u * 4.7;
    b.box(-0.07, pyBot - 0.06, 1.55, 0.07, pyBot + 0.06, pz, steel, {
      mat: MAT_METAL, skewY: pyTop - pyBot, group: gAl,
    });
    b.box(-0.14, pyBot - 0.10, 1.56, 0.14, pyBot + 0.10, 1.72, [255, 232, 168], { mat: MAT_EMISSIVE, param: 0.55, group: gAl });
  }
  b.addLight(0.0, 0.5, 3.2, 6.0, [224, 238, 255], 0.95);

  b.tree(-4.2, -3.6, 0.24, 0.95, 'park', 91);
  b.tree(4.2, -3.6, 0.24, 0.95, 'olive', 92);
  b.tree(-4.2, 5.1, 0.24, 0.88, 'palm', 93);
  b.tree(4.2, 5.1, 0.24, 0.88, 'palm', 94);
}

function animAlamillo(dyn, ox, oy, oz, t, _boost, env) {
  const weather = env?.weather || 'clear';
  const nightFactor = env?.nightFactor || 0;
  // Taxi sevillano cruzando el Puente del Alamillo de sur a norte!
  const u = (t * 0.26) % 1;
  const py = -4.0 + u * 8.6;
  dyn.vehicle(ox + 0.45, oy + py, oz + 1.56, Math.PI * 0.5, 'sev-taxi', { weather, nightFactor, emitLight: true });
}

/* ============================================================================
 * RUTAS COHERENTES DE TRÁFICO Y BARCOS FLUVIALES EN SEVILLA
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

const SEV_EASTBOUND = buildPolyline([[-17.5, 3.82], [17.5, 3.82]]);
const SEV_WESTBOUND = buildPolyline([[17.5, 2.78], [-17.5, 2.78]]);
const SEV_NORTH_LOOP = buildPolyline([
  [-0.52, -17.3], [-0.52, -6.05], [-0.95, -5.58], [-4.65, -5.58],
  [-4.95, -5.30], [-4.65, -5.02], [4.55, -5.02], [4.85, -5.30],
  [4.55, -5.58], [0.95, -5.58], [0.52, -6.05], [0.52, -17.3],
  [0.00, -17.5], [-0.52, -17.3],
]);

export const SEVILLA_CITY = {
  id: 'sevilla',
  name: 'Sevilla',
  subtitle: '9 iconos desde La Giralda al Guadalquivir · Plaza de España, Setas, Triana y Torre del Oro',
  defaultStyle: 'hora-dorada',
  tileSize: TILE_SIZE,
  tiles: [
    { id: 'giralda',      title: 'La Giralda & Catedral',      col:  0, row:  0, order: 0, build: buildGiralda,     anim: animGiralda },
    { id: 'maestranza',   title: 'Plaza de la Maestranza',     col: -1, row:  0, order: 1, build: buildMaestranza,  anim: animMaestranza },
    { id: 'maria-luisa',  title: 'Parque de María Luisa',      col:  1, row:  0, order: 2, build: buildMariaLuisa,  anim: animMariaLuisa },
    { id: 'alcazar',      title: 'Alcázar & Santa Cruz',       col:  0, row: -1, order: 3, build: buildAlcazar,     anim: animAlcazar },
    { id: 'torre-oro',    title: 'Torre del Oro',              col:  0, row:  1, order: 4, build: buildTorreOro,    anim: animTorreOro },
    { id: 'setas',        title: 'Setas de Sevilla',           col: -1, row: -1, order: 5, build: buildSetas,       anim: animSetas },
    { id: 'plaza-espana', title: 'Plaza de España',            col:  1, row: -1, order: 6, build: buildPlazaEspana, anim: animPlazaEspana },
    { id: 'triana',       title: 'Puente y Barrio de Triana',  col: -1, row:  1, order: 7, build: buildTriana,      anim: animTriana },
    { id: 'alamillo',     title: 'Puente del Alamillo',        col:  1, row:  1, order: 8, build: buildAlamillo,    anim: animAlamillo },
  ],

  animateCrossTile(dyn, time, assembleProgress, env = {}) {
    if (assembleProgress < 0.88) return;
    const weather = env.weather || 'clear';
    const nightFactor = env.nightFactor || 0;

    // 1. Eje Este–Oeste: taxis blancos con franja amarilla, autobús naranja TUSSAM y Metrocentro!
    const eastCars = [
      { spd: 0.072, ph: 0.05, type: 'sev-taxi', emit: true },
      { spd: 0.066, ph: 0.38, type: 'sev-bus',  emit: true },
      { spd: 0.074, ph: 0.72, type: 'ochre',    emit: true },
    ];
    for (const c of eastCars) {
      const p = samplePolyline(SEV_EASTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    const westCars = [
      { spd: 0.062, ph: 0.16, type: 'tram',     emit: true },
      { spd: 0.074, ph: 0.54, type: 'sev-taxi', emit: true },
      { spd: 0.070, ph: 0.86, type: 'sev-taxi', emit: true },
    ];
    for (const c of westCars) {
      const p = samplePolyline(SEV_WESTBOUND, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 2. Eje Norte Alcázar/Santa Cruz ↔ calle transversal norte de la Catedral
    const northCars = [
      { spd: 0.058, ph: 0.10, type: 'sev-taxi', emit: true },
      { spd: 0.055, ph: 0.56, type: 'sev-bus',  emit: true },
    ];
    for (const c of northCars) {
      const p = samplePolyline(SEV_NORTH_LOOP, time * c.spd + c.ph);
      dyn.vehicle(p.x, p.y, 0.05, p.yaw, c.type, { weather, nightFactor, emitLight: c.emit });
    }

    // 3. BARCOS FLUVIALES navegando por TODO el Río Guadalquivir continuo (Triana ↔ Torre del Oro ↔ Alamillo)!
    const uB1 = (time * 0.048 + 0.12) % 1;
    const uB2 = (time * 0.042 + 0.65) % 1;
    dyn.riverboat(-16.8 + uB1 * 33.6, 13.85, 0.14, 0, time, [244, 244, 246], [218, 62, 54], nightFactor);
    dyn.riverboat(16.8 - uB2 * 33.6, 15.15, 0.14, Math.PI, time, [242, 238, 228], [58, 134, 198], nightFactor);
  },
};
