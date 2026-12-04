/**
 * Escena 4: Sagrada Familia — Fachada con 4 torres fusiformes acanaladas,
 * pináculos de colores, rosetón/vidriera luminosa, estrella central y grúa en obra.
 */

import { TAG_GROUND, TAG_SOLID, hash2, lerp, packRGB, valueNoise } from '../raster.js';
import { drawPalmTree, drawPottedPlant, drawWeather } from '../fx.js';

export const meta = {
  id: 'sagrada-familia',
  title: 'Sagrada Familia',
  subtitle: 'Torres modernistas, vidrieras y grúa en obra',
  defaultStyle: 'hora-dorada',
  defaultWeather: 'clear',
  actionLabel: 'Iluminar Vidrieras',
};

export function createScene() {
  const state = {
    glowBoost: 0,
    craneAngle: 0.3,
    demoTimer: 0,
  };

  function trigger() {
    state.glowBoost = 1.0;
  }

  function update(dt, demo) {
    state.glowBoost = Math.max(0, state.glowBoost - dt * 0.26);
    state.craneAngle = 0.25 + Math.sin(state.demoTimer * 0.55) * 0.55;
    state.demoTimer += dt;
    if (demo && state.demoTimer > 5.0) {
      state.demoTimer = 0;
      trigger();
    }
  }

  function render(rc, time, weather) {
    const glow = 0.9 + 0.12 * Math.sin(time * 2.6) + state.glowBoost * 0.85;

    // 1. Plaza de Barcelona con baldosas panot + estanque lateral reflejando el templo
    rc.drawIsland(6.0, 5.8, 1.1, (x, y, ix, iy) => {
      if (Math.abs(x) > 6.0 || Math.abs(y) > 5.8) return null;
      // Jardín lateral
      const inPark = y > 2.8 && x < -1.2;
      if (inPark) {
        const g = (valueNoise(x * 1.8, y * 1.8) - 0.5) * 0.16;
        return { color: rc.shadeColor([78, 134, 72], 0, 0, 1, ix, iy, g), tag: TAG_GROUND };
      }
      // Estanque pequeño en esquina delantera
      const inPond = y > 3.1 && x > 1.2 && x < 4.8 && y < 4.9;
      if (inPond) {
        const rip = Math.sin(x * 3 + time * 2.8) > 0.55;
        return { color: rc.shadeColor(rip ? [154, 214, 232] : [64, 132, 166], 0, 0, 1, ix, iy, 0), z: -0.04, tag: TAG_GROUND };
      }
      // Acera panot de Barcelona
      const gx = (x + 10) * 1.1, gy = (y + 10) * 1.1;
      const seam = (gx % 1) < 0.06 || (gy % 1) < 0.06;
      const grain = seam ? -0.15 : (hash2(Math.floor(gx), Math.floor(gy)) - 0.5) * 0.08;
      return { color: rc.shadeColor([196, 188, 174], 0, 0, 1, ix, iy, grain), tag: TAG_GROUND };
    }, [142, 132, 118]);

    // 2. NAVE CENTRAL Y FACHADA DE PIEDRA ARENISCA CÁLIDA
    const stone = [214, 186, 146];
    const stoneDark = [184, 152, 116];

    // Cuerpo principal de la nave
    rc.drawBox(-3.6, -3.5, 0, 3.6, 1.4, 3.45, stone, {
      faceShader: (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
        // Fachada delantera (+Y): pórtico gótico + gran rosetón de vidrieras de colores!
        if (face === 'south') {
          // 3 portales ojivales
          for (const px of [0.24, 0.5, 0.76]) {
            const dx = (u - px) * 5.2;
            const hPortal = px === 0.5 ? 0.48 : 0.34;
            if (Math.abs(dx) < 0.32 && v < hPortal - Math.abs(dx) * 0.6) {
              return rc.shadeColor([56, 44, 42], nx, ny, nz, ix, iy, 0);
            }
          }
          // Rosetón / vidriera polícroma central
          const rx = (u - 0.5) * 2.1;
          const ry = (v - 0.66) * 1.8;
          const rr = Math.hypot(rx, ry);
          if (rr < 0.28) {
            const ang = Math.atan2(ry, rx);
            const slice = ((Math.floor((ang + Math.PI) * 3) + Math.floor(rr * 8)) % 4);
            const palette = [[255, 92, 68], [255, 206, 62], [68, 198, 255], [142, 232, 92]];
            const c = palette[slice];
            return packRGB(c[0] * glow, c[1] * glow, c[2] * glow);
          }
        }
        // Vidrieras verticales en los costados
        if ((face === 'east' || face === 'west') && v > 0.25 && v < 0.85) {
          const slot = (u * 5) % 1;
          if (slot > 0.32 && slot < 0.68) {
            const col = v > 0.55 ? [255, 192, 76] : [78, 186, 255];
            return packRGB(col[0] * glow * 0.9, col[1] * glow * 0.9, col[2] * glow * 0.9);
          }
        }
        const grain = (valueNoise(wx * 2.6, wz * 2.6) - 0.5) * 0.14;
        return rc.shadeColor(stone, nx, ny, nz, ix, iy, grain);
      },
    });
    // Frontón triangular central
    rc.drawBox(-1.6, -2.8, 3.45, 1.6, 0.9, 4.45, stoneDark, { texture: 'brick', rows: 6, cols: 6 });

    // 3. LAS 4 TORRES FUSIFORMES ICÓNICAS DE LA FACHADA!
    const towers = [
      [-2.55, 0.85, 7.2, [238, 86, 64]],
      [-0.95, 0.95, 8.2, [246, 198, 56]],
      [0.95, 0.95, 8.2, [68, 178, 234]],
      [2.55, 0.85, 7.2, [238, 86, 64]],
    ];
    for (const [tx, ty, th, pinCol] of towers) {
      // Base cuadrada de la torre
      rc.drawBox(tx - 0.58, ty - 0.58, 0, tx + 0.58, ty + 0.58, 3.1, stoneDark, { texture: 'brick', rows: 8, cols: 3 });
      // Fuste fusiforme acanalado (con ventanales oscuros en celosía)
      rc.drawCylinder(tx, ty, 3.0, th - 0.8, 0.56, 0.30, (v, ang) => {
        const flute = Math.sin(ang * 8) > 0.25;
        const slot = ((v * 14) % 1) < 0.42 && flute;
        return slot ? [72, 56, 52] : (flute ? [224, 196, 154] : [196, 166, 126]);
      }, { segments: 12 });
      // Pináculo modernista de colores brillantes!
      rc.drawCylinder(tx, ty, th - 0.8, th + 0.15, 0.36, 0.12, pinCol, { segments: 10 });
      rc.drawSphere(tx, ty, th + 0.24, 0.16, [255, 224, 96], { emissive: true, glow: 0.9 + state.glowBoost * 0.4 });
    }

    // 4. TORRE CENTRAL DE LA VIRGEN MARÍA CON ESTRELLA LUMINOSA (al fondo)
    const cx = 0, cy = -2.25;
    rc.drawCylinder(cx, cy, 3.4, 8.6, 1.05, 0.42, (v, ang) => {
      const band = ((v * 12) % 1) < 0.25;
      return band ? [184, 156, 122] : [222, 196, 158];
    }, { segments: 12 });
    // Estrella luminosa de 12 puntas en lo alto!
    rc.drawSphere(cx, cy, 9.05, 0.36, [255, 242, 186], { emissive: true, glow: 1.25 + state.glowBoost * 0.6 });
    rc.addLight(cx, cy, 9.05, 6.2, [255, 232, 148], 1.1 + state.glowBoost * 0.6);

    // 5. LA CLÁSICA GRÚA EN OBRA (toque humorístico e inconfundible!)
    const gx = 3.55, gy = -2.35;
    rc.drawBox(gx - 0.18, gy - 0.18, 0, gx + 0.18, gy + 0.18, 7.6, [238, 178, 36], { texture: 'vent' });
    const cCos = Math.cos(state.craneAngle), cSin = Math.sin(state.craneAngle);
    rc.drawCapsule(
      [gx - cCos * 1.2, gy - cSin * 1.2, 7.55],
      [gx + cCos * 3.1, gy + cSin * 3.1, 7.55],
      0.13, 0.11, [242, 184, 40]
    );
    // Cable y bloque colgado
    const hx = gx + cCos * 2.1, hy = gy + cSin * 2.1;
    rc.drawLine3D([hx, hy, 7.45], [hx, hy, 5.8], [52, 54, 62]);
    rc.drawBox(hx - 0.2, hy - 0.2, 5.45, hx + 0.2, hy + 0.2, 5.8, [212, 194, 166]);

    // 6. Palmeras y luces de fachada
    drawPalmTree(rc, -4.4, 3.8, 0, 3.2, time, 0.3, -0.2);
    drawPottedPlant(rc, 4.4, 2.4, 0, time + 1.1, [172, 164, 152], [68, 132, 72]);

    // Luces puntuales desde las vidrieras y focos monumentales
    rc.addLight(0, 2.2, 2.4, 6.2, [255, 192, 92], 0.95 + state.glowBoost * 0.8);
    rc.addLight(4.1, -1.0, 2.2, 4.6, [92, 196, 255], 0.75 + state.glowBoost * 0.6);

    rc.applyLights();
    rc.applyOutlines();
    drawWeather(rc, weather, time, { areaX: 5.4, areaY: 5.2, splashes: 12 });
  }

  return { update, render, trigger, state };
}
