/**
 * Escena 7: Reyes Magos — Cabalgata nocturna de Navidad con carroza real iluminada,
 * Melchor, Gaspar y Baltasar con coronas y capas, estrella fugaz dorada y lluvia de caramelos.
 */

import { TAG_ACTOR, TAG_GROUND, TAG_SOLID, hash2, lerp, packRGB } from '../raster.js';
import { drawMiniPerson, drawStringLights, drawWeather } from '../fx.js';

export const meta = {
  id: 'reyes-magos',
  title: 'Reyes Magos',
  subtitle: 'Cabalgata nocturna, carroza real y lluvia de caramelos',
  defaultStyle: 'noche-verbena',
  defaultWeather: 'snow',
  actionLabel: 'Lluvia de Caramelos',
};

export function createScene() {
  const state = {
    candies: [],
    demoTimer: 0,
  };

  function spawnCandyBurst() {
    const palette = [
      [255, 76, 98], [255, 206, 56], [68, 214, 255], [116, 236, 96], [238, 108, 255], [255, 146, 56],
    ];
    for (let k = 0; k < 22; k++) {
      const side = (k % 2 === 0 ? 1 : -1);
      state.candies.push({
        x: (Math.random() - 0.5) * 4.2,
        y: (Math.random() - 0.5) * 1.4,
        z: 2.3 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 2.2,
        vy: side * (1.8 + Math.random() * 1.9),
        vz: 2.8 + Math.random() * 1.8,
        life: 0,
        color: palette[k % palette.length],
      });
    }
  }

  function trigger() {
    spawnCandyBurst();
  }

  function update(dt, demo) {
    for (const c of state.candies) {
      c.life += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vz -= 7.2 * dt;
      c.z = Math.max(0.12, c.z + c.vz * dt);
      if (c.z <= 0.12) { c.vx *= 0.6; c.vy *= 0.6; c.vz = 0; }
    }
    state.candies = state.candies.filter(c => c.life < 2.8);

    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 2.8) {
        state.demoTimer = 0;
        spawnCandyBurst();
      }
    }
  }

  function render(rc, time, weather) {
    // 1. Avenida navideña con aceras, vallas y caramelos en el suelo
    rc.drawIsland(6.2, 5.6, 1.05, (x, y, ix, iy) => {
      if (Math.abs(x) > 6.2 || Math.abs(y) > 5.6) return null;
      const onSidewalk = Math.abs(y) > 2.55;
      if (onSidewalk) {
        const gx = (x + 10) * 1.1, gy = (y + 10) * 1.1;
        const seam = (gx % 1) < 0.06 || (gy % 1) < 0.06;
        const grain = seam ? -0.15 : (hash2(Math.floor(gx), Math.floor(gy)) - 0.5) * 0.08;
        return { color: rc.shadeColor([124, 126, 142], 0, 0, 1, ix, iy, grain), z: 0.16, tag: TAG_GROUND };
      }
      const dash = Math.abs(y) < 0.14 && ((x + time * 1.6 + 20) % 2.0) < 0.9;
      const base = dash ? [232, 224, 198] : [54, 58, 72];
      return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, (hash2(ix, iy) - 0.5) * 0.08), tag: TAG_GROUND };
    }, [44, 46, 62]);

    // 2. Arcos de luces de Navidad sobre la avenida!
    for (const ax of [-4.4, 4.4]) {
      rc.drawCylinder(ax, -4.6, 0.16, 4.5, 0.10, 0.08, [58, 62, 76], { segments: 6 });
      rc.drawCylinder(ax, 4.6, 0.16, 4.5, 0.10, 0.08, [58, 62, 76], { segments: 6 });
      drawStringLights(rc, [ax, -4.6, 4.4], [ax, 4.6, 4.4], 0.55, 8, time + ax, [[255, 224, 122], [116, 214, 255]], 3);
    }
    // Árbol de Navidad iluminado en una esquina de la acera!
    const tx = -4.6, ty = -3.7;
    rc.drawCylinder(tx, ty, 0.16, 0.8, 0.16, 0.14, [112, 74, 46], { segments: 6 });
    rc.drawCylinder(tx, ty, 0.75, 1.85, 0.95, 0.35, [42, 118, 68], { segments: 10 });
    rc.drawCylinder(tx, ty, 1.65, 2.75, 0.75, 0.22, [48, 134, 76], { segments: 10 });
    rc.drawCylinder(tx, ty, 2.55, 3.45, 0.48, 0.06, [58, 148, 84], { segments: 10 });
    rc.drawSphere(tx, ty, 3.60, 0.18, [255, 226, 94], { emissive: true, glow: 1.3 });
    rc.addLight(tx, ty, 2.4, 3.8, [255, 212, 96], 0.85);

    // 3. GRAN CARROZA REAL DE LOS REYES MAGOS (centro de la calle!)
    const bob = Math.sin(time * 3.8) * 0.05;
    // Plataforma real azul noche + faldón dorado iluminado
    rc.drawBox(-2.9, -1.45, 0.32 + bob, 2.9, 1.45, 1.22 + bob, [36, 56, 128], {
      topColor: [184, 42, 56], // alfombra roja real
    });
    rc.drawBox(-3.0, -1.52, 1.08 + bob, 3.0, 1.52, 1.32 + bob, [238, 192, 64]);
    // Tira de bombillas doradas alrededor de la carroza
    for (let k = -2.6; k <= 2.6; k += 0.65) {
      rc.drawSphere(k, 1.54, 1.18 + bob, 0.09, [255, 226, 118], { emissive: true, glow: 1.25 });
      rc.drawSphere(k, -1.54, 1.18 + bob, 0.09, [255, 226, 118], { emissive: true, glow: 1.25 });
    }
    // 4 ruedas
    for (const wx of [-1.8, 1.8]) {
      for (const wy of [-1.42, 1.42]) {
        rc.drawSphere(wx, wy, 0.34, 0.32, [42, 40, 48]);
      }
    }

    // Arcada trasera + GRAN ESTRELLA DE ORIENTE DORADA!
    rc.drawBox(-2.85, -1.25, 1.25 + bob, -2.35, 1.25, 3.15 + bob, [234, 186, 62]);
    // Estrella luminosa gigante coronando la carroza
    const starGlow = 1.15 + 0.2 * Math.sin(time * 5.2);
    rc.drawSphere(-2.6, 0, 3.85 + bob, 0.52, [255, 232, 118], { emissive: true, glow: starGlow });
    rc.drawCapsule([-2.6, 0, 3.1 + bob], [-2.6, 0, 4.65 + bob], 0.14, 0.06, [255, 238, 152], { emissive: true, glow: starGlow });
    rc.drawCapsule([-2.6, -0.78, 3.85 + bob], [-2.6, 0.78, 3.85 + bob], 0.12, 0.12, [255, 238, 152], { emissive: true, glow: starGlow });
    rc.addLight(-2.4, 0, 3.85, 7.2, [255, 214, 92], 1.35 * starGlow);
    rc.addLight(0.5, 0, 2.2, 6.2, [255, 198, 108], 1.0);

    // Cofres de oro, incienso y mirra en la proa de la carroza
    rc.drawBox(1.85, -0.65, 1.22 + bob, 2.65, 0.65, 1.78 + bob, [218, 168, 52], { topColor: [248, 214, 86] });

    // 4. LOS 3 REYES MAGOS SALUDANDO CON SUS CORONAS Y CAPAS!
    const wave = Math.sin(time * 5.2) * 0.4;
    // Melchor (barba blanca, capa roja/oro)
    drawMiniPerson(rc, 0.95, 0, 1.22 + bob, 1.1, {
      coat: [198, 42, 52], legs: [152, 34, 44], skin: [228, 184, 148], hair: [244, 244, 248],
    }, { scale: 1.0, crown: [252, 206, 56], armR: 1.15 + wave, armL: 0.4 });
    // Gaspar (pelo castaño, capa verde esmeralda)
    drawMiniPerson(rc, -0.25, -0.72, 1.22 + bob, -1.2, {
      coat: [42, 138, 86], legs: [34, 102, 68], skin: [224, 178, 142], hair: [142, 86, 46],
    }, { scale: 1.0, crown: [252, 206, 56], armR: 1.1 - wave, armL: 0.4 });
    // Baltasar (capa azul real/púrpura y oro)
    drawMiniPerson(rc, -0.45, 0.72, 1.22 + bob, 1.3, {
      coat: [112, 52, 168], legs: [76, 38, 122], skin: [112, 74, 52], hair: [28, 24, 26],
    }, { scale: 1.0, crown: [252, 206, 56], armR: 1.2 + wave, armL: 0.5 });

    // 5. Público y niños saludando en ambas aceras!
    const crowd = [
      [-2.2, 3.6, -1.5, [232, 84, 78], 0.78],
      [-0.6, 3.8, -1.6, [68, 156, 214], 0.92],
      [1.1, 3.6, -1.7, [244, 198, 66], 0.75],
      [2.6, 3.8, -1.9, [84, 174, 106], 0.92],
      [-1.5, -3.7, 1.5, [218, 102, 168], 0.85],
      [1.4, -3.7, 1.6, [242, 148, 62], 0.80],
    ];
    crowd.forEach(([px, py, yaw, coat, sc], i) => {
      const jump = state.candies.length > 0 ? Math.abs(Math.sin(time * 9 + i)) * 0.14 : 0;
      drawMiniPerson(rc, px, py, 0.16, yaw, {
        coat, legs: [44, 48, 64], skin: [224, 180, 144], hair: i % 2 ? [48, 36, 28] : [148, 108, 62],
      }, { scale: sc, bob: jump, armR: 1.25 + Math.sin(time * 6 + i) * 0.35, armL: 1.1 });
    });

    // 6. LLUVIA DE CARAMELOS DE COLORES VOLANDO!
    for (const c of state.candies) {
      rc.drawSphere(c.x, c.y, c.z, 0.11, c.color, { emissive: true, glow: 1.05 });
    }

    rc.applyLights();
    rc.applyOutlines();
    drawWeather(rc, weather, time, { areaX: 5.4, areaY: 5.0, splashes: 10 });
  }

  return { update, render, trigger, state };
}
