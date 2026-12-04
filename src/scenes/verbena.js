/**
 * Escena 5: Verbena — Plaza nocturna de fiestas, escenario con luces de colores,
 * guirnaldas y banderines, caseta-barra, gente bailando y fuegos artificiales.
 */

import { TAG_GROUND, TAG_SOLID, hash2, lerp, packRGB } from '../raster.js';
import { drawFirework, drawMiniPerson, drawPottedPlant, drawStringLights, drawWeather } from '../fx.js';

export const meta = {
  id: 'verbena',
  title: 'Verbena',
  subtitle: 'Guirnaldas, caseta, baile y fuegos artificiales',
  defaultStyle: 'noche-verbena',
  defaultWeather: 'clear',
  actionLabel: 'Fuegos Artificiales',
};

export function createScene() {
  const state = {
    fireworks: [],
    demoTimer: 1.5,
  };

  function spawnFirework(delay = 0) {
    const colors = [
      [255, 86, 118], [255, 212, 68], [68, 226, 255], [134, 246, 98], [238, 108, 255],
    ];
    state.fireworks.push({
      x: (Math.random() - 0.5) * 7.5,
      y: -3.2 + Math.random() * 4.5,
      z: 6.2 + Math.random() * 2.2,
      life: -delay,
      dur: 1.45,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  function trigger() {
    spawnFirework(0);
    spawnFirework(0.28);
    spawnFirework(0.58);
  }

  function update(dt, demo) {
    for (const fw of state.fireworks) fw.life += dt;
    state.fireworks = state.fireworks.filter(fw => fw.life < fw.dur);
    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 3.2) {
        state.demoTimer = 0;
        spawnFirework(0);
        spawnFirework(0.35);
      }
    }
  }

  function render(rc, time, weather) {
    // 1. Plaza empedrada de adoquines con estrella central
    rc.drawIsland(6.0, 5.6, 1.05, (x, y, ix, iy) => {
      if (Math.abs(x) > 6.0 || Math.abs(y) > 5.6) return null;
      const gx = (x + 10) * 1.15, gy = (y + 10) * 1.15;
      const seam = (gx % 1) < 0.06 || (gy % 1) < 0.06;
      const ring = Math.abs(Math.hypot(x, y - 0.6) - 2.3) < 0.16;
      const base = ring ? [146, 138, 128] : [92, 92, 104];
      const grain = seam ? -0.16 : (hash2(Math.floor(gx), Math.floor(gy)) - 0.5) * 0.1;
      return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, grain), tag: TAG_GROUND };
    }, [62, 60, 72]);

    // 2. ESCENARIO / TEMPLETE DE ORQUESTA (esquina norte-oeste)
    const sx0 = -4.6, sx1 = -0.2, sy0 = -4.8, sy1 = -1.6;
    rc.drawBox(sx0, sy0, 0, sx1, sy1, 0.78, [72, 64, 82], { topColor: [148, 104, 68], texture: 'wood' });
    // Estructura trasera del escenario con focos de colores parpadeantes!
    rc.drawBox(sx0, sy0, 0.78, sx1, sy0 + 0.35, 3.6, [38, 38, 52]);
    for (const px of [sx0 + 0.15, sx1 - 0.15]) {
      rc.drawCylinder(px, sy1 - 0.15, 0.78, 3.6, 0.09, 0.09, [64, 66, 78], { segments: 6 });
    }
    rc.drawSlopedRoof(sx0 - 0.2, sy0 - 0.2, sx1 + 0.2, sy1 + 0.1, 3.85, 3.55, [48, 52, 72]);

    // Luces disco del escenario (cambian de color al ritmo!)
    const discoCols = [[255, 72, 138], [64, 224, 255], [255, 206, 58], [116, 242, 108]];
    const beat = Math.floor(time * 3.2);
    for (let k = 0; k < 4; k++) {
      const lx = lerp(sx0 + 0.5, sx1 - 0.5, k / 3);
      const c = discoCols[(k + beat) % discoCols.length];
      rc.drawSphere(lx, sy1 - 0.1, 3.42, 0.16, c, { emissive: true, glow: 1.3 });
      if (k === 1 || k === 2) rc.addLight(lx, sy1 + 0.5, 2.5, 5.2, c, 0.95);
    }
    // Altavoces a ambos lados del escenario
    rc.drawBox(sx0 + 0.2, sy1 - 0.85, 0.78, sx0 + 0.85, sy1 - 0.2, 1.85, [30, 32, 42]);
    rc.drawBox(sx1 - 0.85, sy1 - 0.85, 0.78, sx1 - 0.2, sy1 - 0.2, 1.85, [30, 32, 42]);
    // Cantante en el escenario!
    drawMiniPerson(rc, -2.4, -2.8, 0.78, 1.4, {
      coat: [232, 62, 128], legs: [42, 42, 56], skin: [224, 178, 142], hair: [34, 26, 24],
    }, { scale: 0.92, bob: Math.abs(Math.sin(time * 6.5)) * 0.12, armR: 1.1 + Math.sin(time * 6.5) * 0.35 });

    // 3. CASETA / BARRA DE FERIA (lado derecho) con toldo rojiblanco
    const bx0 = 1.4, bx1 = 4.9, by0 = -4.6, by1 = -1.8;
    rc.drawBox(bx0, by0, 0, bx1, by1, 3.1, [232, 224, 208], {
      faceShader: (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
        if (face === 'south' && u > 0.12 && u < 0.88 && v > 0.34 && v < 0.82) {
          return packRGB(255, 214, 126);
        }
        return rc.shadeColor([224, 214, 196], nx, ny, nz, ix, iy, 0);
      },
    });
    rc.drawSlopedRoof(bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.85, 3.45, 2.75, [206, 54, 52], {
      stripes: 9,
      altColor: [246, 240, 226],
    });
    rc.drawBox(bx0 + 0.2, by1, 0, bx1 - 0.2, by1 + 0.55, 1.15, [156, 108, 66], { texture: 'wood' });
    rc.addLight(3.15, by1 + 0.6, 2.1, 4.8, [255, 204, 108], 1.0);

    // 4. POSTES Y GUIRNALDAS DE VERBENA CON BANDERINES DE COLORES CRUZANDO TODA LA PLAZA!
    const posts = [[-5.1, 4.7], [5.1, 4.7], [5.1, -4.7], [-5.1, -4.7]];
    for (const [px, py] of posts) {
      rc.drawCylinder(px, py, 0, 4.1, 0.10, 0.08, [56, 60, 72], { segments: 6 });
    }
    const partyCols = [[255, 92, 82], [255, 214, 68], [72, 214, 255], [116, 232, 104], [255, 128, 212]];
    drawStringLights(rc, [-5.1, 4.7, 3.95], [5.1, -4.7, 3.95], 0.85, 9, time, partyCols, 2, true);
    drawStringLights(rc, [5.1, 4.7, 3.95], [-5.1, -4.7, 3.95], 0.85, 9, time + 1.2, partyCols, 2, true);
    drawStringLights(rc, [-5.1, 4.7, 3.95], [5.1, 4.7, 3.95], 0.65, 7, time + 0.6, [[255, 216, 118]], 2, false);

    // 5. GENTE BAILANDO EN LA PLAZA!
    const dancers = [
      [-1.8, 1.2, -1.2, [238, 96, 84], [52, 62, 86]],
      [-0.4, 1.6, -1.9, [68, 158, 216], [48, 48, 62]],
      [1.2, 1.3, -2.2, [242, 194, 66], [56, 54, 68]],
      [-2.8, 2.7, -0.8, [122, 192, 98], [48, 56, 74]],
      [2.6, 2.4, -2.4, [218, 108, 178], [44, 46, 60]],
      [0.3, 3.1, -1.6, [242, 236, 224], [54, 68, 98]],
    ];
    dancers.forEach(([dx, dy, yaw, coat, legs], i) => {
      const bounce = Math.abs(Math.sin(time * 6.4 + i * 1.1)) * 0.14;
      drawMiniPerson(rc, dx, dy, 0, yaw + Math.sin(time * 2 + i) * 0.25, {
        coat, legs, skin: [224, 178, 142], hair: i % 2 ? [42, 30, 26] : [132, 96, 56],
      }, {
        scale: 0.9,
        bob: bounce,
        armR: 0.9 + Math.sin(time * 6.4 + i) * 0.5,
        armL: 0.6 - Math.sin(time * 6.4 + i) * 0.5,
      });
    });

    drawPottedPlant(rc, -4.4, 3.8, 0, time, [176, 94, 66], [68, 134, 76], [238, 64, 88]);
    drawPottedPlant(rc, 4.4, 3.8, 0, time + 1.3, [176, 94, 66], [68, 134, 76], [248, 198, 72]);

    // 6. Fuegos artificiales (también añaden luz real 3D a la plaza antes de applyLights!)
    for (const fw of state.fireworks) {
      if (fw.life > 0) drawFirework(rc, fw.x, fw.y, fw.z, fw.life / fw.dur, fw.color);
    }

    rc.applyLights();
    rc.applyOutlines();

    // Repinta las chispas brillantes por encima del outline para que resalten en el cielo
    for (const fw of state.fireworks) {
      if (fw.life > 0) drawFirework(rc, fw.x, fw.y, fw.z, fw.life / fw.dur, fw.color);
    }
    drawWeather(rc, weather, time, { areaX: 5.2, areaY: 5.0, splashes: 12 });
  }

  return { update, render, trigger, state };
}
