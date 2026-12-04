/**
 * Escena 2: Patio Andaluz — Paredes encaladas, zócalo de azulejos, fuente animada,
 * naranjo, geranios en macetas azules y farolillos de forja.
 */

import { TAG_GROUND, TAG_SOLID, TAG_WATER, hash2, lerp, packRGB, valueNoise } from '../raster.js';
import { drawPottedPlant, drawStringLights, drawWeather } from '../fx.js';

export const meta = {
  id: 'patio-andaluz',
  title: 'Patio Andaluz',
  subtitle: 'Encalado, geranios, fuente y naranjos',
  defaultStyle: 'sol-agosto',
  defaultWeather: 'clear',
  actionLabel: 'Pétalos y Luz',
};

export function createScene() {
  const state = {
    petals: 0,
    demoTimer: 0,
  };

  function trigger() {
    state.petals = 1.0;
  }

  function update(dt, demo) {
    state.petals = Math.max(0, state.petals - dt * 0.28);
    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 5.0) {
        state.demoTimer = 0;
        trigger();
      }
    }
  }

  function render(rc, time, weather) {
    // 1. Suelo de empedrado granadino / baldosas con cenefa azul
    rc.drawIsland(5.6, 5.6, 1.1, (x, y, ix, iy) => {
      if (Math.abs(x) > 5.6 || Math.abs(y) > 5.6) return null;
      const gx = (x + 10) * 1.15;
      const gy = (y + 10) * 1.15;
      const tx = Math.floor(gx), ty = Math.floor(gy);
      const seam = (gx - tx) < 0.07 || (gy - ty) < 0.07;
      const border = Math.abs(Math.abs(x) - 3.6) < 0.24 || Math.abs(Math.abs(y) - 3.6) < 0.24;
      const check = ((tx + ty) & 1) === 0;
      let base = border ? [56, 108, 178] : check ? [226, 212, 188] : [202, 146, 110];
      const grain = seam ? -0.16 : (hash2(tx, ty) - 0.5) * 0.1;
      return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, grain), tag: TAG_GROUND };
    }, [184, 152, 118]);

    // 2. Paredes blancas encaladas en los 4 lados del patio:
    // Las 2 paredes traseras respecto a la cámara se levantan completas (con macetas, teja y farolillos)
    // y las 2 frontales hacen un cutaway elegante a media altura (zócalo de azulejos), así el patio NUNCA desaparece al girar 360°!
    const northBack = rc.viewY >= 0;
    const southBack = rc.viewY < 0;
    const westBack = rc.viewX >= 0;
    const eastBack = rc.viewX < 0;

    const wallShader = (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
      // Zócalo inferior de azulejos andaluces
      if (face !== 'top' && wz < 1.35) {
        const ax = Math.floor((wx + wy + 20) * 2.5);
        const az = Math.floor(wz * 2.5);
        const tileCol = ((ax + az) & 1) === 0 ? [48, 102, 176] : ((ax % 3 === 0) ? [238, 198, 66] : [238, 240, 244]);
        return rc.shadeColor(tileCol, nx, ny, nz, ix, iy, 0);
      }
      if (face === 'top') return rc.shadeColor([192, 102, 66], nx, ny, nz, ix, iy, 0);
      return rc.shadeColor([244, 240, 232], nx, ny, nz, ix, iy, (valueNoise(wx * 2.2, wz * 2.2) - 0.5) * 0.08);
    };

    // Pared NORTE (y = -5.6..-5.0)
    if (northBack) {
      rc.drawBox(-5.6, -5.6, 0, 5.6, -5.0, 4.9, [244, 240, 232], { faceShader: wallShader });
      rc.drawSlopedRoof(-5.7, -5.7, 5.7, -4.55, 5.35, 4.78, [196, 98, 62], { stripes: 18, altColor: [174, 82, 50] });
      rc.drawBox(-1.4, -5.0, 2.75, 1.4, -4.25, 2.95, [42, 46, 54]);
      rc.drawBox(-0.95, -5.12, 2.95, 0.95, -4.88, 4.45, [54, 96, 134], {
        faceShader: (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
          if (face === 'south' && u > 0.2 && u < 0.8 && v > 0.2 && v < 0.85) {
            return rc.theme.nightFactor > 0.35 ? packRGB(255, 212, 126) : rc.shadeColor([48, 86, 118], nx, ny, nz, ix, iy, 0);
          }
          return rc.shadeColor([42, 74, 102], nx, ny, nz, ix, iy, 0);
        },
      });
      for (const mx of [-4.2, -3.1, -2.1, 2.1, 3.2, 4.3]) {
        for (const mz of [1.8, 3.1]) {
          drawPottedPlant(rc, mx, -4.65, mz, time + mx, [46, 102, 184], [58, 134, 70], [224, 48, 66]);
        }
      }
      for (const fx of [-2.6, 2.6]) {
        rc.drawSphere(fx, -4.65, 3.85, 0.16, [255, 216, 124], { emissive: true, glow: 1.15 });
        rc.addLight(fx, -4.2, 3.6, 4.8, [255, 204, 112], 0.95);
      }
    } else {
      // Murete bajo de azulejos en cutaway
      rc.drawBox(-5.6, -5.6, 0, 5.6, -5.0, 0.72, [244, 240, 232], { faceShader: wallShader });
    }

    // Pared SUR (y = 5.0..5.6)
    if (southBack) {
      rc.drawBox(-5.6, 5.0, 0, 5.6, 5.6, 4.9, [244, 240, 232], { faceShader: wallShader });
      rc.drawSlopedRoof(-5.7, 4.55, 5.7, 5.7, 4.78, 5.35, [196, 98, 62], { stripes: 18, altColor: [174, 82, 50] });
      // Arco/puerta tradicional y macetas azules colgadas
      rc.drawBox(-1.1, 4.88, 0, 1.1, 5.12, 3.1, [118, 76, 48], { texture: 'wood', planks: 5 });
      for (const mx of [-4.1, -2.7, 2.7, 4.1]) {
        for (const mz of [1.8, 3.1]) {
          drawPottedPlant(rc, mx, 4.65, mz, time + mx, [46, 102, 184], [58, 134, 70], [224, 48, 66]);
        }
      }
      for (const fx of [-2.0, 2.0]) {
        rc.drawSphere(fx, 4.65, 3.85, 0.16, [255, 216, 124], { emissive: true, glow: 1.15 });
        rc.addLight(fx, 4.2, 3.6, 4.8, [255, 204, 112], 0.95);
      }
    }

    // Pared OESTE (x = -5.6..-5.0)
    if (westBack) {
      rc.drawBox(-5.6, -5.6, 0, -5.0, 5.6, 4.9, [244, 240, 232], { faceShader: wallShader });
      for (const my of [-3.4, -1.8, -0.2, 1.4, 3.0]) {
        drawPottedPlant(rc, -4.65, my, 2.35, time + my, [46, 102, 184], [58, 134, 70], [232, 54, 88]);
      }
      rc.drawSphere(-4.65, 0.6, 3.85, 0.16, [255, 216, 124], { emissive: true, glow: 1.15 });
      rc.addLight(-4.2, 0.6, 3.6, 4.6, [255, 204, 112], 0.9);
    } else {
      rc.drawBox(-5.6, -5.6, 0, -5.0, 5.6, 0.72, [244, 240, 232], { faceShader: wallShader });
    }

    // Pared ESTE (x = 5.0..5.6)
    if (eastBack) {
      rc.drawBox(5.0, -5.6, 0, 5.6, 5.6, 4.9, [244, 240, 232], { faceShader: wallShader });
      for (const my of [-3.2, -1.6, 0.0, 1.6, 3.2]) {
        drawPottedPlant(rc, 4.65, my, 2.35, time + my, [46, 102, 184], [58, 134, 70], [236, 62, 92]);
      }
      rc.drawSphere(4.65, -0.6, 3.85, 0.16, [255, 216, 124], { emissive: true, glow: 1.15 });
      rc.addLight(4.2, -0.6, 3.6, 4.6, [255, 204, 112], 0.9);
    }

    // 3. FUENTE CENTRAL OCTOGONAL CON AGUA ANIMADA Y CHORRO!
    rc.drawCylinder(0, 0, 0, 0.68, 1.55, 1.58, [206, 198, 184], { segments: 8 });
    // Agua turquesa chispeante dentro de la fuente
    rc.drawCylinder(0, 0, 0.56, 0.64, 1.32, 1.32, (v, a, wx, wy) => {
      const rip = Math.sin(Math.hypot(wx, wy) * 6 - time * 6) > 0.45;
      return rip ? [178, 236, 244] : [58, 166, 194];
    }, { segments: 8, tag: TAG_WATER });
    // Columna y copa central de la fuente
    rc.drawCylinder(0, 0, 0.6, 1.45, 0.24, 0.18, [212, 204, 190], { segments: 8 });
    rc.drawCylinder(0, 0, 1.42, 1.65, 0.55, 0.62, [218, 210, 196], { segments: 8 });
    // Chorros de agua animados cayendo en arco
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + 0.4;
      for (let s = 0; s < 5; s++) {
        const t = ((time * 2.2 + s * 0.2) % 1);
        const r = 0.22 + t * 0.85;
        const z = 1.68 + Math.sin(t * Math.PI) * 0.55 - t * 1.05;
        rc.drawSphere(Math.cos(ang) * r, Math.sin(ang) * r, Math.max(0.65, z), 0.08, [196, 242, 255], { flat: true });
      }
    }

    // 4. NARANJO ANDALUZ cargado de naranjas en la esquina derecha!
    const ox = 3.55, oy = -2.45;
    rc.drawCylinder(ox, oy, 0, 0.55, 0.65, 0.72, [186, 102, 68], { segments: 8 }); // macetón terracota
    rc.drawCapsule([ox, oy, 0.5], [ox, oy, 2.3], 0.18, 0.14, [118, 84, 56], { rough: true });
    const sway = Math.sin(((time * 8) | 0) * 0.4) * 0.08;
    const crownPts = [
      [0, 0, 2.95, 1.02], [-0.55, 0.35, 2.65, 0.72], [0.55, -0.3, 2.7, 0.72], [0.2, 0.55, 2.75, 0.68],
    ];
    for (const [dx, dy, dz, rad] of crownPts) {
      rc.drawSphere(ox + dx + sway, oy + dy, dz, rad, [56, 122, 62], { rough: true });
    }
    // Naranjas brillantes entre las hojas
    const oranges = [
      [0.45, 0.4, 2.85], [-0.45, 0.55, 2.7], [0.65, -0.1, 2.55], [-0.1, 0.72, 2.95], [0.25, -0.5, 3.1], [-0.55, -0.2, 2.9],
    ];
    for (const [dx, dy, dz] of oranges) {
      rc.drawSphere(ox + dx + sway, oy + dy, dz, 0.14, [246, 142, 28], { flat: true });
    }

    // 5. Macetas de suelo, mesa de mosaico y sillas
    drawPottedPlant(rc, -3.5, 3.5, 0, time, [46, 102, 184], [62, 134, 72], [234, 52, 74]);
    drawPottedPlant(rc, 3.8, 3.4, 0, time + 1.2, [46, 102, 184], [62, 134, 72], [244, 118, 162]);
    drawPottedPlant(rc, 3.8, 1.4, 0, time + 2.0, [186, 98, 66], [58, 126, 68], [242, 236, 224]);
    // Mesita de hierro y azulejo con jarra
    rc.drawCylinder(-2.6, 2.0, 0, 0.85, 0.08, 0.08, [44, 48, 56], { segments: 6 });
    rc.drawCylinder(-2.6, 2.0, 0.85, 0.96, 0.65, 0.65, [232, 236, 244], { segments: 10 });
    rc.drawCylinder(-2.5, 1.95, 0.96, 1.32, 0.12, 0.09, [196, 96, 64], { segments: 8 });

    // Guirnalda cálida cruzando el patio
    drawStringLights(rc, [-4.8, 4.4, 4.1], [4.6, -4.4, 4.1], 0.72, 7, time, [[255, 214, 118]], 2);

    // Pétalos de geranio flotando con la brisa al pulsar acción!
    if (state.petals > 0.05) {
      for (let k = 0; k < 18; k++) {
        const t = (time * 0.9 + k * 0.17) % 1;
        const px = (hash2(k, 2.3) - 0.5) * 8.5 + Math.sin(time * 3 + k) * 0.6;
        const py = (hash2(k, 7.1) - 0.5) * 8.5 + Math.cos(time * 2.5 + k) * 0.6;
        const pz = lerp(4.2, 0.15, t);
        rc.drawSphere(px, py, pz, 0.09, k % 2 ? [238, 54, 82] : [255, 182, 198], { flat: true });
      }
    }

    rc.applyLights();
    rc.applyOutlines();
    drawWeather(rc, weather, time, { areaX: 5.0, areaY: 5.0, splashes: 10 });
  }

  return { update, render, trigger, state };
}
