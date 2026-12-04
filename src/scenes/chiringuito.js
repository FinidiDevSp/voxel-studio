/**
 * Escena 3: Chiringuito — Playa mediterránea, olas turquesas, chiringuito de cañizo,
 * palmeras, sombrillas y barca de espetos con brasas naranjas y humo.
 */

import { TAG_GROUND, TAG_SOLID, TAG_WATER, clamp, hash2, lerp, packRGB, valueNoise } from '../raster.js';
import { drawPalmTree, drawSteam, drawStringLights, drawWeather } from '../fx.js';

export const meta = {
  id: 'chiringuito',
  title: 'Chiringuito',
  subtitle: 'Espetos a la brasa, arena y mar turquesa',
  defaultStyle: 'sol-agosto',
  defaultWeather: 'clear',
  actionLabel: 'Avivar Brasas',
};

export function createScene() {
  const state = {
    emberBoost: 0,
    demoTimer: 0,
  };

  function trigger() {
    state.emberBoost = 1.0;
  }

  function update(dt, demo) {
    state.emberBoost = Math.max(0, state.emberBoost - dt * 0.35);
    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 4.6) {
        state.demoTimer = 0;
        trigger();
      }
    }
  }

  function render(rc, time, weather) {
    // 1. Isla partida: arena dorada (norte/oeste) + mar turquesa con olas (sur/este)
    rc.drawIsland(6.2, 5.8, 1.15, (x, y, ix, iy) => {
      if (Math.abs(x) > 6.2 || Math.abs(y) > 5.8) return null;
      const shoreLine = 1.65 + Math.sin(x * 0.55) * 0.55 + Math.sin(time * 2.1 + x * 0.7) * 0.24;

      if (y > shoreLine) {
        const dist = y - shoreLine;
        const wave = Math.sin(y * 2.2 - time * 3.1 + Math.sin(x * 0.8)) * 0.5 + 0.5;
        const foam = dist < 0.42 || (wave > 0.86 && hash2(ix, iy) > 0.35);
        const depthT = clamp(dist / 3.8, 0, 1);
        const base = foam
          ? [234, 246, 248]
          : [lerp(76, 36, depthT), lerp(188, 128, depthT), lerp(196, 162, depthT)];
        const z = foam ? 0.06 : (wave - 0.5) * 0.12;
        return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, (hash2(ix, iy) - 0.5) * 0.08), z, tag: TAG_WATER };
      }

      // Arena húmeda cerca de la orilla, arena dorada seca detrás
      const wet = y > shoreLine - 0.65;
      const base = wet ? [196, 166, 118] : [234, 206, 148];
      const grain = (valueNoise(x * 1.4, y * 1.4) - 0.5) * 0.14 + (hash2(ix, iy) - 0.5) * 0.08;
      return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, grain), z: wet ? 0.04 : 0.14, tag: TAG_GROUND };
    }, [156, 134, 96]);

    // 2. CHIRINGUITO DE MADERA Y TECHO DE CAÑIZO
    const cx0 = -4.8, cx1 = 0.6, cy0 = -4.6, cy1 = -1.4;
    // Tarima de madera
    rc.drawBox(cx0 - 0.3, cy0 - 0.2, 0.12, cx1 + 0.3, cy1 + 1.0, 0.36, [158, 114, 72], { texture: 'wood', planks: 7 });
    // Postes de madera
    for (const px of [cx0, cx1]) {
      for (const py of [cy0, cy1 + 0.7]) {
        rc.drawBox(px - 0.12, py - 0.12, 0.36, px + 0.12, py + 0.12, 2.95, [126, 88, 54]);
      }
    }
    // Cabina trasera azul y blanca
    rc.drawBox(cx0 + 0.15, cy0 + 0.1, 0.36, cx1 - 0.15, cy0 + 1.55, 2.85, [238, 236, 228], {
      faceShader: (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
        if (face === 'south' && u > 0.15 && u < 0.85 && v > 0.35 && v < 0.82) {
          return rc.theme.nightFactor > 0.3 ? packRGB(255, 214, 132) : rc.shadeColor([62, 132, 184], nx, ny, nz, ix, iy, 0);
        }
        const stripe = ((wx + 10) * 2.4) % 1 < 0.12;
        return rc.shadeColor(stripe ? [52, 122, 178] : [238, 236, 228], nx, ny, nz, ix, iy, 0);
      },
    });
    // Barra de madera con bebidas + taburetes
    rc.drawBox(cx0 + 0.35, cy1 - 0.2, 0.36, cx1 - 0.35, cy1 + 0.35, 1.38, [172, 126, 78], { texture: 'wood', topColor: [228, 222, 208] });
    for (const sx of [-3.6, -2.3, -1.0]) {
      rc.drawCylinder(sx, cy1 + 0.72, 0.36, 1.0, 0.08, 0.08, [96, 68, 44], { segments: 6 });
      rc.drawCylinder(sx, cy1 + 0.72, 1.0, 1.12, 0.24, 0.24, [56, 138, 188], { segments: 8 });
    }
    // Techo de cañizo inclinado a dos aguas / visera
    rc.drawSlopedRoof(cx0 - 0.45, cy0 - 0.35, cx1 + 0.45, cy1 + 1.15, 3.45, 2.72, [198, 166, 102], {
      stripes: 14,
      altColor: [176, 144, 84],
    });
    // Guirnalda de bombillas bajo el chiringuito
    drawStringLights(rc, [cx0 - 0.2, cy1 + 0.9, 2.7], [cx1 + 0.2, cy1 + 0.9, 2.7], 0.22, 6, time, [[255, 218, 126]], 2);
    rc.addLight(-2.1, cy1 + 0.4, 2.2, 5.0, [255, 202, 114], 0.95);

    // 3. BARCA DE ESPETOS CON BRASAS NARANJAS Y HUMO! (Icono total de Málaga/Costa!)
    const bx = 2.65, by = -1.65;
    rc.drawBox(bx - 1.35, by - 0.55, 0.14, bx + 1.35, by + 0.55, 0.82, [58, 118, 178], { topColor: [212, 188, 144] });
    rc.drawBox(bx - 1.62, by - 0.32, 0.28, bx - 1.35, by + 0.32, 0.88, [236, 232, 222]);
    rc.drawBox(bx + 1.35, by - 0.32, 0.28, bx + 1.62, by + 0.32, 0.88, [236, 232, 222]);
    // Brasas encendidas palpitando + chispas
    const glow = 0.95 + 0.2 * Math.sin(time * 8) + state.emberBoost * 0.7;
    for (let k = -3; k <= 3; k++) {
      const ex = bx + k * 0.28;
      const ey = by + Math.sin(k * 2.1) * 0.12;
      const col = (k & 1) ? [255, 114, 34] : [255, 198, 62];
      rc.drawSphere(ex, ey, 0.92, 0.18, col, { emissive: true, glow });
      // Cañas de espetos inclinadas clavadas en la arena
      if (k % 2 === 0) {
        rc.drawLine3D([ex, ey - 0.28, 0.82], [ex + 0.08, ey + 0.22, 1.55], [216, 198, 148]);
      }
    }
    rc.addLight(bx, by, 1.25, 5.2 + state.emberBoost * 2.0, [255, 128, 42], 1.15 + state.emberBoost * 0.65);
    drawSteam(rc, bx, by, 1.35, time * 1.1, 7, 2.3, [226, 228, 234]);
    if (state.emberBoost > 0.08) {
      for (let k = 0; k < 12; k++) {
        const life = (time * 2.1 + k * 0.21) % 1;
        rc.drawSphere(
          bx + (hash2(k, 3.1) - 0.5) * 1.8,
          by + (hash2(k, 8.2) - 0.5) * 0.6,
          1.0 + life * 2.5,
          0.08, [255, 184, 52], { emissive: true, glow: 1.3 }
        );
      }
    }

    // 4. Sombrillas de playa a rayas + toallas
    const drawUmbrella = (ux, uy, colA, colB) => {
      // Toalla en la arena
      rc.drawBox(ux - 0.55, uy + 0.35, 0.14, ux + 0.55, uy + 1.25, 0.18, colA, { flat: true });
      rc.drawCylinder(ux, uy, 0.14, 1.85, 0.06, 0.06, [218, 212, 198], { segments: 6 });
      rc.drawCylinder(ux, uy, 1.55, 1.98, 1.05, 0.12, (v, ang) => {
        return (((ang * 4 / Math.PI) | 0) & 1) ? colA : colB;
      }, { segments: 12 });
    };
    drawUmbrella(-3.4, 0.35, [216, 62, 58], [246, 242, 232]);
    drawUmbrella(3.6, 0.35, [52, 128, 196], [246, 242, 232]);

    // 5. Palmeras meciéndose al viento
    drawPalmTree(rc, -5.2, -3.6, 0.14, 4.1, time, 0.45, 0.25);
    drawPalmTree(rc, 4.8, -3.8, 0.14, 4.4, time + 1.5, -0.4, 0.25);

    rc.applyLights();
    rc.applyOutlines();
    drawWeather(rc, weather, time, { areaX: 5.4, areaY: 5.2, splashes: 12 });
  }

  return { update, render, trigger, state };
}
