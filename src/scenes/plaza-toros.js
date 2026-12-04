/**
 * Escena 1: Plaza de Toros — Ruedo de albero, tendidos mudéjares, torero y toro bravo.
 */

import { TAG_ACTOR, TAG_GROUND, TAG_SOLID, clamp, hash2, lerp, packRGB, valueNoise } from '../raster.js';
import { drawMiniPerson, drawSteam, drawWeather } from '../fx.js';

export const meta = {
  id: 'plaza-toros',
  title: 'Plaza de Toros',
  subtitle: 'Albero, capote y tendidos de sol y sombra',
  defaultStyle: 'hora-dorada',
  defaultWeather: 'clear',
  actionLabel: '¡Olé! Pase',
};

export function createScene() {
  const state = {
    passBoost: 0,
    demoTimer: 0,
    chargeAngle: 0,
  };

  function trigger() {
    state.passBoost = 1.0;
  }

  function update(dt, demo) {
    state.passBoost = Math.max(0, state.passBoost - dt * 0.45);
    state.chargeAngle += dt * (1.25 + state.passBoost * 2.4);
    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 4.8) {
        state.demoTimer = 0;
        trigger();
      }
    }
  }

  function render(rc, time, weather) {
    // 1. Base circular de albero + callejón + muro exterior mudéjar
    rc.drawIsland(6.0, 6.0, 1.15, (x, y, ix, iy) => {
      const r = Math.hypot(x, y);
      if (r > 5.85) return null;

      // Ruedo de albero dorado con dos circunferencias concéntricas blancas
      if (r < 3.65) {
        const ring = Math.abs(r - 3.35) < 0.08 || Math.abs(r - 2.35) < 0.06;
        const base = ring ? [246, 240, 224] : [224, 186, 114];
        const grain = (valueNoise(x * 1.4, y * 1.4) - 0.5) * 0.16 + (hash2(ix, iy) - 0.5) * 0.08;
        return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, grain), tag: TAG_GROUND };
      }
      // Callejón
      if (r < 4.25) {
        return { color: rc.shadeColor([168, 134, 96], 0, 0, 1, ix, iy, (hash2(ix, iy) - 0.5) * 0.1), tag: TAG_GROUND };
      }
      // Suelo bajo tendidos
      return { color: rc.shadeColor([176, 120, 88], 0, 0, 1, ix, iy, 0), tag: TAG_GROUND };
    }, [152, 84, 62]);

    // 2. Barrera roja circular + tendidos escalonados (corte panorámico en el lado cámara)
    const segs = 28;
    const crowdColors = [
      [234, 92, 78], [244, 198, 72], [74, 132, 206], [242, 238, 228],
      [212, 74, 132], [86, 166, 108], [240, 146, 68], [94, 78, 148],
    ];

    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Barrera roja (alrededor de todo el ruedo)
      const bx = ca * 3.72, by = sa * 3.72;
      const isBurladero = k % 7 === 0;
      const barCol = isBurladero ? [136, 42, 38] : [188, 44, 42];
      rc.drawBox(bx - 0.44, by - 0.44, 0, bx + 0.44, by + 0.44, 0.72, barCol, { topColor: [238, 232, 218] });

      // Tendidos altos solo en el arco trasero (se adapta automáticamente a la cámara!)
      const dotCam = ca * rc.viewX + sa * rc.viewY;
      if (dotCam < 0.12) {
        // 3 filas de grada escalonada
        for (let row = 0; row < 3; row++) {
          const rad = 4.55 + row * 0.55;
          const gx = ca * rad, gy = sa * rad;
          const gz = 0.8 + row * 0.62;
          rc.drawBox(gx - 0.52, gy - 0.52, 0, gx + 0.52, gy + 0.52, gz, [186, 108, 76], { topColor: [212, 188, 152] });
          // Público animado en las gradas (se agita cuando hay pase!)
          const cheer = state.passBoost > 0.1 ? Math.abs(Math.sin(time * 12 + k * 2.1 + row)) * 0.18 * state.passBoost : 0;
          const cCol = crowdColors[(k * 3 + row * 5) % crowdColors.length];
          rc.drawSphere(gx, gy, gz + 0.24 + cheer, 0.19, cCol, { flat: true, tag: TAG_ACTOR });
          rc.drawSphere(gx, gy, gz + 0.46 + cheer, 0.12, [224, 178, 142], { flat: true, tag: TAG_ACTOR });
        }
        // Muro exterior neomudéjar con arcos
        const wx = ca * 5.95, wy = sa * 5.95;
        rc.drawBox(wx - 0.48, wy - 0.48, 0, wx + 0.48, wy + 0.48, 3.15, [176, 86, 62], {
          texture: 'brick',
          rows: 6,
          cols: 4,
          topColor: [222, 198, 160],
        });
        // Faroles del tendido
        if (k % 4 === 0) {
          rc.drawSphere(wx * 0.94, wy * 0.94, 3.35, 0.15, [255, 218, 128], { emissive: true, glow: 1.1 });
          rc.addLight(wx * 0.88, wy * 0.88, 2.8, 3.8, [255, 206, 118], 0.7);
        }
      }
    }

    // 3. Palco presidencial + bandera rojigualda en la parte posterior
    const px = -4.2, py = -4.2;
    if (px * rc.viewX + py * rc.viewY < 0.8) {
      rc.drawLine3D([px, py, 3.1], [px, py, 4.75], [220, 216, 204]);
      const flap = Math.sin(time * 6.5) * 0.14;
      rc.drawBox(px, py, 4.46, px + 0.85, py + 0.12 + flap, 4.65, [198, 36, 40], { flat: true });
      rc.drawBox(px, py, 4.24, px + 0.85, py + 0.12 + flap, 4.46, [242, 196, 36], { flat: true });
      rc.drawBox(px, py, 4.05, px + 0.85, py + 0.12 + flap, 4.24, [198, 36, 40], { flat: true });
    }

    // 4. TORERO en el centro del ruedo con traje de luces y capote fucsia/amarillo
    const tx = -0.35, ty = 0.2;
    const bullOrbit = state.chargeAngle;
    const bx = tx + Math.cos(bullOrbit) * 1.95;
    const by = ty + Math.sin(bullOrbit) * 1.95;
    const lookYaw = Math.atan2(by - ty, bx - tx);

    drawMiniPerson(rc, tx, ty, 0, lookYaw, {
      coat: [42, 92, 168], // traje de luces azul y oro
      legs: [228, 196, 84],
      skin: [226, 180, 142],
      hair: [28, 24, 26], // montera negra
    }, {
      scale: 0.98,
      armR: 0.95 + Math.sin(time * 5) * 0.22 + state.passBoost * 0.45,
      armL: 0.65,
    });

    // Capote ondeando delante del torero!
    const fx = Math.cos(lookYaw), fy = Math.sin(lookYaw);
    const rx = -fy, ry = fx;
    const wave = Math.sin(time * (6 + state.passBoost * 10)) * 0.35;
    const c1 = [tx + fx * 0.42 + rx * 0.3, ty + fy * 0.42 + ry * 0.3, 1.05];
    const c2 = [tx + fx * 1.22 + rx * (0.65 + wave), ty + fy * 1.22 + ry * (0.65 + wave), 0.95];
    const c3 = [tx + fx * 1.32 + rx * (0.45 + wave), ty + fy * 1.32 + ry * (0.45 + wave), 0.25];
    const c4 = [tx + fx * 0.55 + rx * 0.25, ty + fy * 0.55 + ry * 0.25, 0.32];
    const capeShader = (u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
      const col = v < 0.25 ? [242, 198, 56] : [216, 46, 126]; // forro amarillo + fucsia
      return rc.shadeColor(col, nx, ny, nz, ix, iy, 0, true);
    };
    rc.drawQuad3D(c1, c2, c3, c4, rx, ry, 0.35, capeShader, TAG_ACTOR, true);

    // 5. TORO BRAVO corriendo alrededor del torero!
    const bYaw = bullOrbit + Math.PI * 0.5;
    const bfx = Math.cos(bYaw), bfy = Math.sin(bYaw);
    const brx = -bfy, bry = bfx;
    const gallop = Math.abs(Math.sin(time * 11)) * 0.12;
    const bullCol = [30, 28, 34];
    const bullOpts = { flat: true, tag: TAG_ACTOR };

    // Cuerpo musculoso + cabeza + cuernos blancos
    rc.drawCapsule(
      [bx - bfx * 0.48, by - bfy * 0.48, 0.62 + gallop],
      [bx + bfx * 0.35, by + bfy * 0.35, 0.72 + gallop],
      0.30, 0.36, bullCol, bullOpts
    );
    const head = [bx + bfx * 0.68, by + bfy * 0.68, 0.66 + gallop * 0.5];
    rc.drawSphere(head[0], head[1], head[2], 0.24, bullCol, bullOpts);
    // Cuernos
    rc.drawCapsule(
      [head[0] + brx * 0.16, head[1] + bry * 0.16, head[2] + 0.12],
      [head[0] + brx * 0.38 + bfx * 0.2, head[1] + bry * 0.38 + bfy * 0.2, head[2] + 0.26],
      0.06, 0.03, [238, 232, 214], bullOpts
    );
    rc.drawCapsule(
      [head[0] - brx * 0.16, head[1] - bry * 0.16, head[2] + 0.12],
      [head[0] - brx * 0.38 + bfx * 0.2, head[1] - bry * 0.38 + bfy * 0.2, head[2] + 0.26],
      0.06, 0.03, [238, 232, 214], bullOpts
    );
    // Patas
    for (const sSide of [-0.18, 0.18]) {
      for (const fOff of [-0.36, 0.32]) {
        const lift = Math.sin(time * 11 + fOff * 4 + sSide * 5) * 0.12;
        rc.drawCapsule(
          [bx + bfx * fOff + brx * sSide, by + bfy * fOff + bry * sSide, 0.52],
          [bx + bfx * (fOff + lift) + brx * sSide, by + bfy * (fOff + lift) + bry * sSide, 0.08],
          0.08, 0.06, bullCol, bullOpts
        );
      }
    }
    // Polvo de albero levantado tras las pezuñas
    drawSteam(rc, bx - bfx * 0.65, by - bfy * 0.65, 0.15, time * 1.4, 4, 0.9, [234, 206, 148]);

    // Luz cálida central sobre el ruedo si es de noche
    rc.addLight(0, 0, 4.2, 8.0, [255, 224, 152], 0.95);

    rc.applyLights();
    rc.applyOutlines();
    drawWeather(rc, weather, time, { areaX: 5.2, areaY: 5.2, splashes: 12 });
  }

  return { update, render, trigger, state };
}
