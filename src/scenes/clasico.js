/**
 * Escena 8: El Clásico — Mini estadio isométrico con césped a rayas, 4 torres de focos
 * en 3D, gradas azulgranas vs blancas, partido en vivo y celebración de ¡GOL!.
 */

import { TAG_ACTOR, TAG_GROUND, TAG_SOLID, hash2, lerp, packRGB } from '../raster.js';
import { drawFirework, drawMiniPerson, drawWeather } from '../fx.js';

export const meta = {
  id: 'clasico',
  title: 'El Clásico',
  subtitle: 'Azulgrana vs Blanco · Focos de estadio y ¡GOL!',
  defaultStyle: 'noche-verbena',
  defaultWeather: 'clear',
  actionLabel: '¡GOL! y Fuegos',
};

export function createScene() {
  const state = {
    goalCelebration: 0,
    scoreA: 2,
    scoreB: 2,
    ballPhase: 0,
    fireworks: [],
    demoTimer: 0,
  };

  function trigger() {
    state.goalCelebration = 1.0;
    if (Math.random() > 0.5) state.scoreA = (state.scoreA + 1) % 6;
    else state.scoreB = (state.scoreB + 1) % 6;
    state.fireworks.push(
      { x: -3.2, y: -2.8, z: 6.4, life: 0, dur: 1.35, color: [62, 134, 255] },
      { x: 3.2, y: -2.8, z: 6.6, life: -0.22, dur: 1.35, color: [255, 72, 108] },
      { x: 0.0, y: -3.4, z: 7.0, life: -0.42, dur: 1.35, color: [255, 224, 88] }
    );
  }

  function update(dt, demo) {
    state.goalCelebration = Math.max(0, state.goalCelebration - dt * 0.34);
    state.ballPhase += dt * (1.6 + state.goalCelebration * 1.4);
    for (const fw of state.fireworks) fw.life += dt;
    state.fireworks = state.fireworks.filter(fw => fw.life < fw.dur);

    if (demo) {
      state.demoTimer += dt;
      if (state.demoTimer > 4.6) {
        state.demoTimer = 0;
        trigger();
      }
    }
  }

  function render(rc, time, weather) {
    const PX = 4.9, PY = 3.25;

    // 1. Terreno de juego con césped a rayas segadas y líneas blancas exactas!
    rc.drawIsland(6.2, 5.2, 1.1, (x, y, ix, iy) => {
      if (Math.abs(x) > 6.2 || Math.abs(y) > 5.2) return null;
      const inPitch = Math.abs(x) <= PX && Math.abs(y) <= PY;
      if (!inPitch) {
        return { color: rc.shadeColor([68, 72, 86], 0, 0, 1, ix, iy, (hash2(ix, iy) - 0.5) * 0.08), tag: TAG_GROUND };
      }

      // Líneas blancas del campo (bandas, medio campo, círculo central, áreas)
      const onOuter = Math.abs(Math.abs(x) - PX) < 0.11 || Math.abs(Math.abs(y) - PY) < 0.11;
      const onMid = Math.abs(x) < 0.09;
      const onCircle = Math.abs(Math.hypot(x, y) - 1.15) < 0.10;
      const inBoxX = Math.abs(x) > PX - 1.35;
      const onBox = (Math.abs(Math.abs(x) - (PX - 1.35)) < 0.09 && Math.abs(y) <= 1.75) ||
                    (inBoxX && Math.abs(Math.abs(y) - 1.75) < 0.09);

      if (onOuter || onMid || onCircle || onBox) {
        return { color: rc.shadeColor([244, 246, 242], 0, 0, 1, ix, iy, 0), tag: TAG_GROUND };
      }

      // Rayas alternas de césped segado
      const stripe = (Math.floor((x + 10) * 0.95) & 1) === 0;
      const base = stripe ? [62, 148, 68] : [76, 166, 78];
      return { color: rc.shadeColor(base, 0, 0, 1, ix, iy, (hash2(ix, iy) - 0.5) * 0.08), tag: TAG_GROUND };
    }, [52, 56, 72]);

    // 2. PORTERÍAS CON POSTES BLANCOS Y RED EN AMBOS EXTREMOS
    for (const side of [-1, 1]) {
      const gx = side * PX;
      const back = side * (PX + 0.55);
      // Postes y larguero
      rc.drawCapsule([gx, -0.95, 0], [gx, -0.95, 1.12], 0.06, 0.06, [246, 246, 248], { flat: true });
      rc.drawCapsule([gx, 0.95, 0], [gx, 0.95, 1.12], 0.06, 0.06, [246, 246, 248], { flat: true });
      rc.drawCapsule([gx, -0.95, 1.12], [gx, 0.95, 1.12], 0.06, 0.06, [246, 246, 248], { flat: true });
      // Red trasera sutil con líneas
      for (let ny = -0.9; ny <= 0.9; ny += 0.36) {
        rc.drawLine3D([gx, ny, 1.12], [back, ny, 0.05], [206, 212, 222]);
      }
      rc.drawLine3D([back, -0.95, 0.05], [back, 0.95, 0.05], [206, 212, 222]);
    }

    // 3. GRADAS CON AFICIÓN AZULGRANA (izquierda) VS BLANCA (derecha) — auto-cutaway!
    if (rc.viewY > -0.05) {
      for (let row = 0; row < 3; row++) {
        const y0 = -3.75 - row * 0.48;
        const y1 = y0 + 0.46;
        const zTop = 0.55 + row * 0.55;
        rc.drawBox(-5.6, y0, 0, 5.6, y1, zTop, [72, 76, 94], { topColor: [98, 102, 122] });
        // Aficionados animados (botan cuando hay ¡GOL!)
        for (let fx = -5.1; fx <= 5.1; fx += 0.62) {
          const isBlueRed = fx < 0;
          const fanCol = isBlueRed
            ? (((Math.floor(fx * 3) + row) & 1) ? [178, 32, 68] : [36, 76, 168])
            : (((Math.floor(fx * 3) + row) & 1) ? [244, 244, 248] : [224, 198, 86]);
          const jump = state.goalCelebration > 0.1 ? Math.abs(Math.sin(time * 13 + fx * 2 + row)) * 0.24 * state.goalCelebration : 0;
          rc.drawSphere(fx, y0 + 0.22, zTop + 0.20 + jump, 0.16, fanCol, { flat: true, tag: TAG_ACTOR });
          rc.drawSphere(fx, y0 + 0.22, zTop + 0.38 + jump, 0.10, [224, 178, 142], { flat: true, tag: TAG_ACTOR });
        }
      }
      // Marcador electrónico luminoso en lo alto de la grada central!
      rc.drawBox(-1.65, -5.25, 2.35, 1.65, -4.85, 3.45, [24, 28, 40], {
        faceShader: (face, u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
          if (face === 'south' && u > 0.08 && u < 0.92 && v > 0.15 && v < 0.85) {
            if (u < 0.36) return packRGB(184, 38, 86); // bloque azulgrana
            if (u > 0.64) return packRGB(242, 244, 250); // bloque blanco
            const flash = state.goalCelebration > 0.1 && (((time * 8) | 0) & 1);
            return flash ? packRGB(255, 224, 66) : packRGB(42, 226, 152);
          }
          return rc.shadeColor([34, 38, 52], nx, ny, nz, ix, iy, 0);
        },
      });
      rc.addLight(0, -4.4, 2.9, 4.4, [255, 214, 118], 0.75 + state.goalCelebration * 0.6);
    } else {
      // Grada baja en cutaway al girar el estadio 180°
      rc.drawBox(-5.6, -5.2, 0, 5.6, -3.75, 0.62, [72, 76, 94], { topColor: [98, 102, 122] });
    }

    // 4. LAS 4 TORRES DE FOCOS DE ESTADIO ILUMINANDO EL CÉSPED EN 3D REAL!
    const towers = [[-5.75, -4.7], [5.75, -4.7], [-5.75, 4.7], [5.75, 4.7]];
    for (const [tx, ty] of towers) {
      rc.drawCylinder(tx, ty, 0, 5.1, 0.14, 0.10, [132, 138, 152], { segments: 6 });
      rc.drawBox(tx - 0.42, ty - 0.24, 4.95, tx + 0.42, ty + 0.24, 5.55, [246, 250, 255], {
        emissive: true,
        glow: 1.25,
      });
      rc.addLight(tx * 0.72, ty * 0.65, 4.6, 8.8, [224, 238, 255], 0.85);
    }

    // 5. JUGADORES AZULGRANAS VS BLANCOS + BALÓN EN MOVIMIENTO!
    const t = state.ballPhase;
    // Trayectoria dinámica del balón entre jugadores y disparo a puerta
    const ballX = Math.sin(t * 0.95) * 3.8;
    const ballY = Math.cos(t * 1.45) * 2.1;
    const ballZ = 0.20 + Math.abs(Math.sin(t * 3.4)) * 0.75;

    const teamA = [ // Azulgrana
      [-4.2, 0.0, 0, true], // portero
      [-2.1 + Math.sin(t) * 0.6, -1.2 + Math.cos(t) * 0.4, 0.2, false],
      [-0.8 + Math.cos(t * 1.1) * 0.9, 1.1 + Math.sin(t) * 0.5, -0.3, false],
      [1.4 + Math.sin(t * 0.9) * 1.0, -0.4 + Math.cos(t * 1.2) * 0.8, 0.1, false],
    ];
    const teamB = [ // Blanco
      [4.2, 0.0, Math.PI, true], // portero
      [2.1 - Math.sin(t) * 0.6, 1.1 - Math.cos(t) * 0.4, 2.9, false],
      [0.6 - Math.cos(t * 1.2) * 0.9, -1.2 + Math.sin(t) * 0.5, 3.3, false],
      [-1.5 + Math.cos(t * 0.8) * 1.0, 0.4 - Math.sin(t * 1.1) * 0.8, 3.0, false],
    ];

    for (const [px, py, yaw, isGK] of teamA) {
      drawMiniPerson(rc, px, py, 0, yaw, {
        coat: isGK ? [74, 206, 128] : [176, 34, 68],
        legs: [34, 68, 152],
        skin: [224, 178, 142],
        hair: [38, 30, 26],
      }, { scale: 0.76, bob: Math.abs(Math.sin(time * 8 + px)) * 0.08 });
    }
    for (const [px, py, yaw, isGK] of teamB) {
      drawMiniPerson(rc, px, py, 0, yaw, {
        coat: isGK ? [244, 184, 52] : [244, 244, 248],
        legs: [236, 236, 242],
        skin: [216, 168, 132],
        hair: [48, 36, 30],
      }, { scale: 0.76, bob: Math.abs(Math.sin(time * 8 + py)) * 0.08 });
    }

    // Balón blanco y negro!
    rc.drawSphere(ballX, ballY, ballZ, 0.18, [252, 252, 250], { flat: true, tag: TAG_ACTOR });

    // Fuegos artificiales de celebración al marcar ¡GOL!
    for (const fw of state.fireworks) {
      if (fw.life > 0) drawFirework(rc, fw.x, fw.y, fw.z, fw.life / fw.dur, fw.color);
    }

    rc.applyLights();
    rc.applyOutlines();

    for (const fw of state.fireworks) {
      if (fw.life > 0) drawFirework(rc, fw.x, fw.y, fw.z, fw.life / fw.dur, fw.color);
    }
    drawWeather(rc, weather, time, { areaX: 5.4, areaY: 4.4, splashes: 12 });
  }

  return { update, render, trigger, state };
}
