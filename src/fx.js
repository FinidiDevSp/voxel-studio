/**
 * Voxel Studio — Efectos Procedurales, Vegetación, Personajes y Partículas Festivas
 */

import { TAG_ACTOR, TAG_EMISSIVE, TAG_SOLID, bayer, clamp, hash2, lerp, packRGB } from './raster.js';

/**
 * Personaje miniatura isométrico con silueta nítida (sin dithering).
 */
export function drawMiniPerson(rc, x, y, z, yaw, palette, pose = {}) {
  const fx = Math.cos(yaw), fy = Math.sin(yaw);
  const rx = -fy, ry = fx;
  const s = pose.scale || 1.0;
  const P = (f, r, h) => [x + (fx * f + rx * r) * s, y + (fy * f + ry * r) * s, z + h * s];
  const opts = { flat: true, tag: TAG_ACTOR };
  const bob = pose.bob || 0;

  rc.drawCapsule(P(0, -0.13, 0.08), P(0, -0.13, 0.66 + bob), 0.10 * s, 0.11 * s, palette.legs, opts);
  rc.drawCapsule(P(0, 0.13, 0.08), P(0, 0.13, 0.66 + bob), 0.10 * s, 0.11 * s, palette.legs, opts);
  rc.drawCapsule(P(0, 0, 0.70 + bob), P(0, 0, 1.30 + bob), 0.24 * s, 0.26 * s, palette.coat, opts);

  const armR = pose.armR ?? 0.15;
  const armL = pose.armL ?? -0.1;
  rc.drawCapsule(P(0, 0.27, 1.22 + bob), P(Math.sin(armR) * 0.42, 0.33, 1.22 - Math.cos(armR) * 0.42 + bob), 0.085 * s, 0.075 * s, palette.coat, opts);
  rc.drawCapsule(P(0, -0.27, 1.22 + bob), P(Math.sin(armL) * 0.42, -0.33, 1.22 - Math.cos(armL) * 0.42 + bob), 0.085 * s, 0.075 * s, palette.coat, opts);

  rc.drawSphere(...P(0, 0, 1.62 + bob), 0.21 * s, palette.skin, opts);
  rc.drawSphere(...P(-0.04, 0, 1.70 + bob), 0.19 * s, palette.hair, opts);

  if (pose.crown) {
    rc.drawCylinder(x, y, z + (1.78 + bob) * s, z + (2.02 + bob) * s, 0.17 * s, 0.20 * s, pose.crown, { segments: 8, flat: true, tag: TAG_ACTOR });
  }
}

/**
 * Maceta con geranios o planta mediterránea ondeando a 8 fps.
 */
export function drawPottedPlant(rc, x, y, z, time, potRGB = [56, 108, 178], leafRGB = [62, 134, 74], bloomRGB = null) {
  rc.drawCylinder(x, y, z, z + 0.48, 0.22, 0.30, potRGB, { segments: 8 });
  const sway = Math.sin(((time * 8) | 0) * 0.42 + x * 1.3 + y) * 0.07;
  rc.drawSphere(x + sway, y, z + 0.72, 0.30, leafRGB, { rough: true });
  rc.drawSphere(x - 0.15 + sway, y + 0.12, z + 0.92, 0.22, [leafRGB[0] + 18, leafRGB[1] + 22, leafRGB[2] + 10], { rough: true });
  if (bloomRGB) {
    rc.drawSphere(x + 0.14 + sway, y - 0.08, z + 0.96, 0.11, bloomRGB, { flat: true });
    rc.drawSphere(x - 0.12 + sway, y + 0.14, z + 1.04, 0.10, bloomRGB, { flat: true });
    rc.drawSphere(x + 0.02 + sway, y + 0.18, z + 0.84, 0.09, bloomRGB, { flat: true });
  }
}

/**
 * Palmera mediterránea con tronco curvado y hojas meciéndose al viento.
 */
export function drawPalmTree(rc, x, y, z, height, time, leanX = 0.4, leanY = 0.2) {
  const sway = Math.sin(((time * 8) | 0) * 0.35 + x) * 0.14;
  const topX = x + leanX + sway;
  const topY = y + leanY + sway * 0.4;
  const topZ = z + height;
  rc.drawCapsule([x, y, z], [x + leanX * 0.5, y + leanY * 0.5, z + height * 0.55], 0.26, 0.19, [136, 98, 66], { rough: true });
  rc.drawCapsule([x + leanX * 0.5, y + leanY * 0.5, z + height * 0.55], [topX, topY, topZ], 0.19, 0.13, [152, 112, 74], { rough: true });

  const fronds = 6;
  for (let k = 0; k < fronds; k++) {
    const a = (k / fronds) * Math.PI * 2 + 0.35;
    const fSway = Math.sin(((time * 8) | 0) * 0.4 + k * 1.1) * 0.12;
    const mid = [topX + Math.cos(a) * 0.95, topY + Math.sin(a) * 0.95, topZ + 0.28 + fSway];
    const tip = [topX + Math.cos(a) * 1.75, topY + Math.sin(a) * 1.75, topZ - 0.38 + fSway * 1.4];
    const col = k % 2 === 0 ? [68, 138, 66] : [88, 156, 76];
    rc.drawCapsule([topX, topY, topZ], mid, 0.16, 0.14, col, { rough: true });
    rc.drawCapsule(mid, tip, 0.13, 0.06, col, { rough: true });
  }
}

/**
 * Guirnalda de bombillas o farolillos de verbena entre dos postes 3D.
 */
export function drawStringLights(rc, a, b, sag, count, time, colors = [[255, 214, 118]], lightEvery = 2, flags = false) {
  let prev = a;
  for (let k = 1; k <= count; k++) {
    const t = k / count;
    const drop = Math.sin(t * Math.PI) * sag + Math.sin(time * 2.2 + k) * 0.04;
    const pt = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t) - drop];
    rc.drawLine3D(prev, pt, [44, 42, 54]);
    if (k < count) {
      const col = colors[k % colors.length];
      const flicker = 0.9 + 0.1 * Math.sin(time * 4.5 + k * 2.1);
      if (flags) {
        // Banderín triangular colgando de la cuerda
        const midX = lerp(prev[0], pt[0], 0.5);
        const midY = lerp(prev[1], pt[1], 0.5);
        const midZ = lerp(prev[2], pt[2], 0.5);
        rc.drawSphere(midX, midY, midZ - 0.16, 0.14, col, { flat: true });
      }
      rc.drawSphere(pt[0], pt[1], pt[2] - 0.09, 0.12, col, { emissive: true, glow: flicker });
      if (k % lightEvery === 0) {
        rc.addLight(pt[0], pt[1], pt[2] - 0.12, 3.0, col, 0.52 * flicker);
      }
    }
    prev = pt;
  }
}

/**
 * Humo, vapor o incienso ascendente en píxeles con dithering Bayer.
 */
export function drawSteam(rc, x, y, z, time, count = 6, height = 2.1, color = [232, 236, 244]) {
  for (let k = 0; k < count; k++) {
    const phase = (time * 0.55 + k / count) % 1;
    const pz = z + phase * height;
    const px = x + Math.sin(phase * 5.2 + k * 2.1) * (0.14 + phase * 0.25);
    const py = y + Math.cos(phase * 4.1 + k * 1.7) * (0.12 + phase * 0.2);
    const rad = lerp(0.11, 0.26, Math.sin(phase * Math.PI));
    const p = rc.project(px, py, pz);
    const ix = Math.round(p.sx), iy = Math.round(p.sy);
    const rpx = Math.max(1, Math.round(rad * rc.scale));
    const col = packRGB(color[0], color[1], color[2]);
    for (let dy = -rpx; dy <= rpx; dy++) {
      for (let dx = -rpx; dx <= rpx; dx++) {
        if (dx * dx + dy * dy > rpx * rpx) continue;
        if (bayer(ix + dx, iy + dy) < phase * 0.84) continue;
        rc.setPixel(ix + dx, iy + dy, p.d + 0.2, px, py, pz, col, TAG_SOLID);
      }
    }
  }
}

/**
 * Fuegos artificiales 3D con estallido de chispas luminosas + luz real en la escena.
 */
export function drawFirework(rc, x, y, z, progress, color) {
  if (progress <= 0 || progress >= 1) return;
  const radius = Math.sin(progress * Math.PI * 0.65) * 2.4;
  const fade = 1 - progress;
  const rays = 16;
  const col = packRGB(color[0], color[1], color[2]);
  const white = packRGB(255, 250, 230);

  for (let k = 0; k < rays; k++) {
    const phi = Math.acos(1 - 2 * ((k + 0.5) / rays));
    const theta = Math.PI * (1 + Math.sqrt(5)) * k;
    const dx = Math.sin(phi) * Math.cos(theta);
    const dy = Math.sin(phi) * Math.sin(theta);
    const dz = Math.cos(phi);

    for (let trail = 0; trail < 3; trail++) {
      const r = Math.max(0, radius - trail * 0.24);
      const px = x + dx * r;
      const py = y + dy * r;
      const pz = z + dz * r - progress * progress * 0.9;
      const p = rc.project(px, py, pz);
      const ix = Math.round(p.sx), iy = Math.round(p.sy);
      if (ix >= 0 && iy >= 0 && ix < rc.w && iy < rc.h && bayer(ix, iy) < fade + 0.2) {
        rc.pix[iy * rc.w + ix] = trail === 0 && progress < 0.35 ? white : col;
        if (trail === 0 && ix + 1 < rc.w) rc.pix[iy * rc.w + ix + 1] = col;
      }
    }
  }
  rc.addLight(x, y, z - 2.0, 9.5, color, fade * 1.15);
}

/**
 * Capa de clima proporcional a la resolución del lienzo (lluvia, tormenta, nieve).
 */
export function drawWeather(rc, weather, time, opts = {}) {
  if (!weather || weather === 'clear') return;
  const { w, h, pix } = rc;
  const kScale = h / 180;

  if (weather === 'rain' || weather === 'storm') {
    const count = Math.round((weather === 'storm' ? 95 : 52) * Math.min(1.6, kScale));
    const speed = (weather === 'storm' ? 190 : 135) * kScale;
    const slant = (weather === 'storm' ? -2.6 : -1.2) * kScale;
    const len = Math.max(4, Math.round((weather === 'storm' ? 8 : 5) * kScale));
    const isDark = rc.theme.nightFactor > 0.5;
    const rainCol = isDark ? packRGB(156, 198, 244) : packRGB(124, 152, 186);

    for (let k = 0; k < count; k++) {
      const rx = hash2(k, 11.4) * (w + 40);
      const ry = (hash2(k, 23.7) * h + time * speed * (0.8 + hash2(k, 3.3) * 0.4)) % (h + 16) - 8;
      const sx = ((rx + ry * (slant / len)) % (w + 20) + (w + 20)) % (w + 20) - 10;
      for (let s = 0; s < len; s++) {
        const ix = Math.round(sx + (slant * s) / len);
        const iy = Math.round(ry + s);
        if (ix >= 0 && iy >= 0 && ix < w && iy < h) {
          pix[iy * w + ix] = rainCol;
        }
      }
    }

    const splashes = opts.splashes || 12;
    for (let k = 0; k < splashes; k++) {
      const life = (time * 1.9 + hash2(k, 5.5)) % 1;
      if (life > 0.45) continue;
      const gx = (hash2(k + Math.floor(time * 1.9), 1.2) * 2 - 1) * (opts.areaX || 6);
      const gy = (hash2(k + Math.floor(time * 1.9), 4.7) * 2 - 1) * (opts.areaY || 6);
      const p = rc.project(gx, gy, opts.splashZ || 0.02);
      const rad = (1 + life * 6.0) * kScale;
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        const ix = Math.round(p.sx + Math.cos(ang) * rad);
        const iy = Math.round(p.sy + Math.sin(ang) * rad * 0.5);
        if (ix >= 0 && iy >= 0 && ix < w && iy < h && rc.tag[iy * w + ix] !== 0) {
          pix[iy * w + ix] = rainCol;
        }
      }
    }
  } else if (weather === 'snow') {
    const count = Math.round(80 * Math.min(1.6, kScale));
    const snowCol = packRGB(246, 250, 255);
    for (let k = 0; k < count; k++) {
      const fall = (24 + hash2(k, 9.1) * 22) * kScale;
      const sy = (hash2(k, 2.3) * h + time * fall) % h;
      const drift = Math.sin(time * 1.4 + k * 1.9) * 10 * kScale;
      const sx = ((hash2(k, 6.7) * w + drift) % w + w) % w;
      const ix = sx | 0, iy = sy | 0;
      if (ix >= 0 && iy >= 0 && ix < w && iy < h) {
        pix[iy * w + ix] = snowCol;
        if (k % 3 === 0 && ix + 1 < w) pix[iy * w + ix + 1] = snowCol;
      }
    }
  }
}
