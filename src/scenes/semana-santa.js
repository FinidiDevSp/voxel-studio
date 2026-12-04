/**
 * Escena 6: Semana Santa — Calle histórica empedrada al anochecer, paso dorado con palio
 * y candelería encendida en 3D, nazarenos con capirote e incienso subiendo.
 */

import { TAG_ACTOR, TAG_GROUND, TAG_SOLID, hash2, lerp, packRGB, valueNoise } from '../raster.js';
import { drawSteam, drawWeather } from '../fx.js';

export const meta = {
  id: 'semana-santa',
  title: 'Semana Santa',
  subtitle: 'Paso de palio, cirios encendidos, nazarenos e incienso',
  defaultStyle: 'noche-verbena',
  defaultWeather: 'clear',
  actionLabel: 'Levantá e Incienso',
};

export function createScene() {
  const state = {
    levanta: 0,
    march: 0,
    demoTimer: 0,
  };

  function trigger() {
    state.levanta = 1.0;
  }

  function update(dt, demo) {
    state.levanta = Math.max(0, state.levanta - dt * 0.35);
    state.march += dt * 0.65;
    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 5.0) {
        state.demoTimer = 0;
        trigger();
      }
    }
  }

  function drawNazareno(rc, x, y, yaw, robeRGB, hoodRGB, time, idx) {
    const bob = Math.abs(Math.sin(time * 2.6 + idx * 0.9)) * 0.04;
    const opts = { flat: true, tag: TAG_ACTOR };
    // Túnica larga
    rc.drawCylinder(x, y, 0.02 + bob, 1.32 + bob, 0.30, 0.22, robeRGB, { segments: 8, flat: true, tag: TAG_ACTOR });
    // Capa / hombros
    rc.drawSphere(x, y, 1.34 + bob, 0.24, hoodRGB, opts);
    // Capirote cónico alto característico!
    rc.drawCylinder(x, y, 1.44 + bob, 2.28 + bob, 0.19, 0.03, hoodRGB, { segments: 8, flat: true, tag: TAG_ACTOR });
    // Cirio encendido en la mano!
    const cx = x + Math.cos(yaw) * 0.32;
    const cy = y + Math.sin(yaw) * 0.32;
    rc.drawCylinder(cx, cy, 0.65 + bob, 1.62 + bob, 0.04, 0.04, [244, 236, 212], { segments: 6 });
    const flick = 0.92 + 0.16 * Math.sin(time * 9 + idx * 2.3);
    rc.drawSphere(cx, cy, 1.68 + bob, 0.08, [255, 206, 86], { emissive: true, glow: 1.2 * flick });
  }

  function render(rc, time, weather) {
    // 1. Calle empedrada histórica con aceras laterales y gotas de cera
    rc.drawIsland(6.2, 5.4, 1.1, (x, y, ix, iy) => {
      if (Math.abs(x) > 6.2 || Math.abs(y) > 5.4) return null;
      const onSidewalk = y < -2.6 || y > 3.2;
      const gx = (x + 10) * 1.4, gy = (y + 10) * 1.4;
      const seam = (gx % 1) < 0.08 || (gy % 1) < 0.08;
      const base = onSidewalk ? [138, 128, 118] : [88, 84, 92];
      const wax = !onSidewalk && hash2(ix, iy) > 0.992;
      const col = wax ? [232, 224, 198] : base;
      const grain = seam ? -0.18 : (hash2(Math.floor(gx), Math.floor(gy)) - 0.5) * 0.1;
      return { color: rc.shadeColor(col, 0, 0, 1, ix, iy, grain), z: onSidewalk ? 0.16 : 0, tag: TAG_GROUND };
    }, [64, 58, 66]);

    // 2. Fachada histórica andaluza/castellana con balcones de forja (auto-cutaway!)
    if (rc.viewY > -0.05) {
      rc.drawBox(-6.2, -5.4, 0.16, 6.2, -3.5, 5.4, [218, 186, 146], {
        topColor: [182, 92, 62],
        faceShader: (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
          if (face === 'south') {
            // 3 ventanales con balcones arriba
            for (const bx of [0.22, 0.50, 0.78]) {
              if (Math.abs(u - bx) < 0.08 && v > 0.45 && v < 0.84) {
                const warm = bx === 0.50;
                return warm ? packRGB(255, 204, 112) : rc.shadeColor([56, 48, 52], nx, ny, nz, ix, iy, 0);
              }
            }
            // Puerta de madera abajo
            if (u > 0.43 && u < 0.57 && v < 0.36) {
              return rc.shadeColor([96, 62, 42], nx, ny, nz, ix, iy, 0);
            }
          }
          return rc.shadeColor([214, 182, 142], nx, ny, nz, ix, iy, (valueNoise(wx * 2.2, wz * 2.2) - 0.5) * 0.1);
        },
      });
      // Balcones de forja y colgaduras burdeos
      for (const bx of [-3.4, 0.0, 3.4]) {
        rc.drawBox(bx - 1.0, -3.5, 2.35, bx + 1.0, -2.85, 2.52, [40, 42, 48]);
        rc.drawBox(bx - 0.75, -2.92, 1.85, bx + 0.75, -2.82, 2.42, [142, 32, 48], { topColor: [228, 188, 72] });
      }
      // Faroles clásicos de pared
      for (const fx of [-1.7, 1.7]) {
        rc.drawSphere(fx, -3.25, 3.25, 0.15, [255, 214, 118], { emissive: true, glow: 1.15 });
        rc.addLight(fx, -2.8, 3.0, 4.4, [255, 198, 104], 0.85);
      }
    } else {
      // Zócalo bajo de piedra en cutaway al ver la procesión desde atrás
      rc.drawBox(-6.2, -5.4, 0.16, 6.2, -3.5, 0.85, [196, 168, 134], { topColor: [164, 138, 110] });
    }

    // 3. PASO PROCESIONAL DE PALIO (centro de la calle!) con movimiento suave de costaleros
    const swayX = Math.sin(time * 2.1) * 0.08;
    const liftZ = Math.sin(state.levanta * Math.PI) * 0.55 + Math.abs(Math.sin(time * 2.1)) * 0.05;
    const px = -0.3 + swayX, py = 0.25;

    // Faldones burdeos aterciopelados
    rc.drawBox(px - 1.9, py - 1.15, 0.18 + liftZ, px + 1.9, py + 1.15, 1.38 + liftZ, [122, 26, 44], {
      topColor: [218, 174, 62],
    });
    // Respiraderos dorados labrados
    rc.drawBox(px - 2.02, py - 1.24, 1.24 + liftZ, px + 2.02, py + 1.24, 1.56 + liftZ, [224, 178, 62], {
      texture: 'noise',
    });

    // 8 Varales plateados sosteniendo el palio!
    for (const vx of [-1.85, -0.62, 0.62, 1.85]) {
      for (const vy of [-1.08, 1.08]) {
        rc.drawCylinder(px + vx, py + vy, 1.52 + liftZ, 3.72 + liftZ, 0.06, 0.05, [226, 230, 238], { segments: 6 });
      }
    }
    // Techo de palio burdeos con bordado y bambalinas doradas
    rc.drawBox(px - 2.05, py - 1.26, 3.68 + liftZ, px + 2.05, py + 1.26, 3.96 + liftZ, [132, 28, 48], {
      topColor: [152, 34, 54],
    });
    rc.drawBox(px - 2.08, py - 1.29, 3.55 + liftZ, px + 2.08, py + 1.29, 3.70 + liftZ, [232, 188, 66]);

    // Imagen central con manto bordado y corona dorada bajo el palio
    rc.drawCylinder(px - 0.55, py, 1.55 + liftZ, 2.88 + liftZ, 0.58, 0.26, [34, 56, 112], { segments: 10 });
    rc.drawSphere(px - 0.55, py, 3.04 + liftZ, 0.22, [232, 198, 168], { flat: true });
    rc.drawSphere(px - 0.55, py, 3.26 + liftZ, 0.28, [248, 206, 76], { emissive: true, glow: 0.95 });

    // CANDELERÍA DELANTERA: docenas de cirios encendidos iluminando todo el palio en 3D!
    const flicker = 0.9 + 0.14 * Math.sin(time * 8.5);
    for (let row = 0; row < 3; row++) {
      const cx = px + 0.35 + row * 0.45;
      const ch = 0.72 - row * 0.14;
      for (let col = -2; col <= 2; col++) {
        const cy = py + col * 0.36;
        rc.drawCylinder(cx, cy, 1.55 + liftZ, 1.55 + ch + liftZ, 0.045, 0.045, [246, 238, 214], { segments: 6 });
        rc.drawSphere(cx, cy, 1.60 + ch + liftZ, 0.08, [255, 208, 84], { emissive: true, glow: 1.25 * flicker });
      }
    }
    // Gran luz cálida de la candelería iluminando la calle y las fachadas
    rc.addLight(px + 0.9, py, 2.4 + liftZ, 6.8, [255, 188, 76], 1.35 * flicker);
    rc.addLight(px - 0.4, py, 2.8 + liftZ, 4.5, [255, 202, 102], 0.85 * flicker);

    // 4. NAZARENOS CON CAPIROTES Y CIRIOS delante y detrás del paso!
    const nazarenos = [
      [2.8, -1.25, [76, 36, 114], [238, 234, 224]],
      [2.8, 1.65, [76, 36, 114], [238, 234, 224]],
      [4.5, -1.25, [76, 36, 114], [238, 234, 224]],
      [4.5, 1.65, [76, 36, 114], [238, 234, 224]],
      [-3.7, -1.25, [76, 36, 114], [76, 36, 114]],
      [-3.7, 1.65, [76, 36, 114], [76, 36, 114]],
    ];
    nazarenos.forEach(([nx, ny, robe, hood], i) => {
      drawNazareno(rc, nx, ny, 0, robe, hood, time, i);
    });
    rc.addLight(3.6, 0.2, 1.8, 4.2, [255, 198, 88], 0.75);

    // 5. Nubes suaves de incienso delante del paso (se intensifica con Levantá!)
    const incenseCount = state.levanta > 0.1 ? 10 : 5;
    drawSteam(rc, px + 2.15, py - 0.4, 1.1, time * 0.85, incenseCount, 2.8 + state.levanta * 1.2, [218, 214, 232]);
    drawSteam(rc, px + 2.15, py + 0.6, 1.1, time * 0.85 + 1.3, incenseCount, 2.8 + state.levanta * 1.2, [218, 214, 232]);

    rc.applyLights();
    rc.applyOutlines();
    drawWeather(rc, weather, time, { areaX: 5.4, areaY: 4.8, splashes: 10 });
  }

  return { update, render, trigger, state };
}
