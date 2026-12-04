/**
 * Voxel Studio — Motor 3D Isométrico por Software (JS Puro)
 * - Cielos atmosféricos pixel art con nubes, sol/luna, estrellas y rejilla CRT
 * - Triángulos/quads analíticos con backface culling y Z-buffer en espacio mundo
 * - Sombras 3D proyectadas direccionales + Oclusión Ambiental (AO) de contacto
 * - Luces puntuales y focos 3D + Bloom/Halo pixelado automático en luces emisivas
 * - Placa 3D de latón grabada automáticamente en la peana (orientación 360°)
 */

export const TAG_BG = 0;
export const TAG_GROUND = 1;
export const TAG_SOLID = 2;
export const TAG_EMISSIVE = 3;
export const TAG_WATER = 4;
export const TAG_ACTOR = 5;
export const TAG_PLAQUE = 6;

const BAYER4 = new Float32Array([
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
]).map(v => (v + 0.5) / 16);

// Fuente pixel 4×5 compacta para la placa 3D de peana
const FONT4X5 = {
  A: ['0110', '1001', '1111', '1001', '1001'],
  B: ['1110', '1001', '1110', '1001', '1110'],
  C: ['0111', '1000', '1000', '1000', '0111'],
  D: ['1110', '1001', '1001', '1001', '1110'],
  E: ['1111', '1000', '1110', '1000', '1111'],
  F: ['1111', '1000', '1110', '1000', '1000'],
  G: ['0111', '1000', '1011', '1001', '0111'],
  H: ['1001', '1001', '1111', '1001', '1001'],
  I: ['1110', '0100', '0100', '0100', '1110'],
  J: ['0011', '0001', '0001', '1001', '0110'],
  K: ['1001', '1010', '1100', '1010', '1001'],
  L: ['1000', '1000', '1000', '1000', '1111'],
  M: ['1001', '1111', '1001', '1001', '1001'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  P: ['1110', '1001', '1110', '1000', '1000'],
  Q: ['0110', '1001', '1001', '1010', '0101'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  T: ['1110', '0100', '0100', '0100', '0100'],
  U: ['1001', '1001', '1001', '1001', '0110'],
  V: ['1001', '1001', '1001', '0110', '0110'],
  W: ['1001', '1001', '1001', '1111', '1001'],
  X: ['1001', '0110', '0110', '0110', '1001'],
  Y: ['1001', '0110', '0100', '0100', '0100'],
  Z: ['1111', '0010', '0100', '1000', '1111'],
  '0': ['0110', '1001', '1001', '1001', '0110'],
  '1': ['0100', '1100', '0100', '0100', '1110'],
  '2': ['1110', '0001', '0110', '1000', '1111'],
  '3': ['1110', '0001', '0110', '0001', '1110'],
  '4': ['1001', '1001', '1111', '0001', '0001'],
  '5': ['1111', '1000', '1110', '0001', '1110'],
  '6': ['0111', '1000', '1110', '1001', '0110'],
  '7': ['1111', '0001', '0010', '0100', '0100'],
  '8': ['0110', '1001', '0110', '1001', '0110'],
  '9': ['0110', '1001', '0111', '0001', '1110'],
  '-': ['0000', '0000', '1110', '0000', '0000'],
  '.': ['0000', '0000', '0000', '0000', '0100'],
  ' ': ['000', '000', '000', '000', '000'],
};

function normalizePlaqueText(str) {
  return String(str || '')
    .toUpperCase()
    .replace(/Á/g, 'A').replace(/É/g, 'E').replace(/Í/g, 'I')
    .replace(/Ó/g, 'O').replace(/Ú/g, 'U').replace(/Ü/g, 'U')
    .replace(/Ñ/g, 'N');
}

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = t => {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
};

export function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
}

export function packRGB(r, g, b) {
  const rr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
  const gg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
  const bb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
  return (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
}

export function bayer(ix, iy) {
  return BAYER4[((iy & 3) << 2) | (ix & 3)];
}

export class VoxelCanvas {
  constructor(canvas, width, height) {
    this.canvas = canvas;
    this.w = width;
    this.h = height;
    canvas.width = width;
    canvas.height = height;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.image = this.ctx.createImageData(width, height);
    const n = width * height;

    this.pix = new Uint32Array(this.image.data.buffer);
    this.depth = new Float32Array(n);
    this.wx = new Float32Array(n);
    this.wy = new Float32Array(n);
    this.wz = new Float32Array(n);
    this.tag = new Uint8Array(n);
    this.shadowMask = new Uint8Array(n);
    this.lights = [];

    this.cx = width * 0.5;
    this.cy = height * 0.56;
    this.scale = Math.max(4, Math.min(width, height) / 22);
    this.yaw = Math.PI * 0.25;
    this.pitch = Math.PI / 6;
    this._syncCamera();

    this.theme = null;
    this.flashBoost = 0;
    this.plaqueTitle = '';
    this._lastIsland = null;
    this._shadowsDone = false;
  }

  setCamera({ yaw, pitch, scale, cx, cy } = {}) {
    if (yaw !== undefined) this.yaw = yaw;
    if (pitch !== undefined) this.pitch = pitch;
    if (scale !== undefined) this.scale = scale;
    if (cx !== undefined) this.cx = cx;
    if (cy !== undefined) this.cy = cy;
    this._syncCamera();
  }

  _syncCamera() {
    this.cosY = Math.cos(this.yaw);
    this.sinY = Math.sin(this.yaw);
    this.cosP = Math.cos(this.pitch);
    this.sinP = Math.sin(this.pitch);
    this.viewX = this.sinY * this.cosP;
    this.viewY = this.cosY * this.cosP;
    this.viewZ = this.sinP;
    this.invScale = 1 / this.scale;
    this.invScaleSinP = 1 / (this.scale * this.sinP);
  }

  project(x, y, z) {
    const rx = x * this.cosY - y * this.sinY;
    const ry = x * this.sinY + y * this.cosY;
    return {
      sx: this.cx + rx * this.scale,
      sy: this.cy + (ry * this.sinP - z * this.cosP) * this.scale,
      d: ry * this.cosP + z * this.sinP,
    };
  }

  /**
   * Dibuja un cielo pixel art rico y dinámico (degradado Bayer 3 paradas, nubes suaves,
   * sol o luna creciente, estrellas centelleantes, aves lejanas o rejilla CRT).
   */
  beginFrame(theme, time = 0) {
    this.theme = theme;
    this.lights.length = 0;
    this.flashBoost = 0;
    this._lastIsland = null;
    this._shadowsDone = false;
    this.depth.fill(-1e9);
    this.tag.fill(TAG_BG);

    const { w, h, pix } = this;
    const top = theme.bgTop;
    const mid = theme.bgMid || theme.bgTop;
    const bot = theme.bgBottom;
    const invH = 1 / (h - 1);
    const skyMode = theme.skyMode || 'day';

    // 1. Degradado atmosférico de 3 bandas cuantizado con matriz Bayer 4×4
    for (let y = 0; y < h; y++) {
      const t = y * invH;
      let rr, gg, bb;
      if (t < 0.55) {
        const u = t / 0.55;
        rr = top[0] + (mid[0] - top[0]) * u;
        gg = top[1] + (mid[1] - top[1]) * u;
        bb = top[2] + (mid[2] - top[2]) * u;
      } else {
        const u = (t - 0.55) / 0.45;
        rr = mid[0] + (bot[0] - mid[0]) * u;
        gg = mid[1] + (bot[1] - mid[1]) * u;
        bb = mid[2] + (bot[2] - mid[2]) * u;
      }
      const rowOff = y * w;
      const by = (y & 3) << 2;
      for (let x = 0; x < w; x++) {
        const d = (BAYER4[by | (x & 3)] - 0.5) * 10;
        const qr = (clamp(rr + d, 0, 255) | 0) & 0xf8;
        const qg = (clamp(gg + d, 0, 255) | 0) & 0xf8;
        const qb = (clamp(bb + d, 0, 255) | 0) & 0xf8;
        pix[rowOff + x] = packRGB(qr, qg, qb);
      }
    }

    // 2. Rejilla de horizonte técnico en modo CRT Ámbar
    if (skyMode === 'crt') {
      const gridCol = packRGB(46, 26, 10);
      const step = Math.max(14, Math.round(h * 0.08));
      for (let y = Math.floor(h * 0.56); y < h; y += step) {
        const row = y * w;
        for (let x = 0; x < w; x += 2) pix[row + x] = gridCol;
      }
      for (let x = 0; x < w; x += step * 2) {
        for (let y = Math.floor(h * 0.56); y < h; y += 2) pix[y * w + x] = gridCol;
      }
    }

    // 3. Estrellas (noche y CRT) con destellos en cruz ocasionales
    if (theme.stars) {
      const starCount = Math.round((w * h) / 2100);
      for (let k = 0; k < starCount; k++) {
        const sx = (hash2(k, 1.3) * w) | 0;
        const sy = (hash2(k, 7.9) * (h * 0.66)) | 0;
        const twinkle = 0.5 + 0.5 * Math.sin(time * (1.7 + hash2(k, 3.1) * 3.2) + k * 4.2);
        if (twinkle > 0.32) {
          const br = 96 + twinkle * 155;
          const c = packRGB(br * 0.92, br * 0.96, br);
          pix[sy * w + sx] = c;
          if (k % 11 === 0 && twinkle > 0.78 && sx > 1 && sx < w - 2 && sy > 1 && sy < h - 2) {
            const dim = packRGB(br * 0.55, br * 0.60, br * 0.72);
            pix[sy * w + sx - 1] = dim; pix[sy * w + sx + 1] = dim;
            pix[(sy - 1) * w + sx] = dim; pix[(sy + 1) * w + sx] = dim;
          }
        }
      }
    }

    // 4. Sol suave (Día / Atardecer) o Luna creciente (Noche)
    if (skyMode === 'sunset' || skyMode === 'day') {
      const sunX = Math.round(w * (skyMode === 'sunset' ? 0.16 : 0.14));
      const sunY = Math.round(h * (skyMode === 'sunset' ? 0.24 : 0.16));
      const rad = Math.max(8, Math.round(h * (skyMode === 'sunset' ? 0.085 : 0.06)));
      const haloR = rad * 2.5;
      const sg = theme.sunGlow;
      const x0 = Math.max(0, Math.floor(sunX - haloR));
      const x1 = Math.min(w - 1, Math.ceil(sunX + haloR));
      const y0 = Math.max(0, Math.floor(sunY - haloR));
      const y1 = Math.min(h - 1, Math.ceil(sunY + haloR));
      for (let iy = y0; iy <= y1; iy++) {
        const dy = iy - sunY;
        const row = iy * w;
        const by = (iy & 3) << 2;
        for (let ix = x0; ix <= x1; ix++) {
          const d = Math.hypot(ix - sunX, dy);
          if (d <= rad) {
            pix[row + ix] = packRGB(sg[0], sg[1], sg[2]);
          } else if (d < haloR) {
            const k = 1 - (d - rad) / (haloR - rad);
            if (BAYER4[by | (ix & 3)] < k * k * 0.55) {
              const cur = pix[row + ix];
              pix[row + ix] = packRGB(
                lerp(cur & 255, sg[0], 0.45),
                lerp((cur >> 8) & 255, sg[1], 0.45),
                lerp((cur >> 16) & 255, sg[2], 0.45)
              );
            }
          }
        }
      }
    } else if (skyMode === 'night') {
      // Luna creciente con halo dithered en la esquina superior izquierda
      const mx = Math.round(w * 0.15);
      const my = Math.round(h * 0.16);
      const rad = Math.max(6, Math.round(h * 0.048));
      const haloR = rad * 2.4;
      const x0 = Math.max(0, Math.floor(mx - haloR));
      const x1 = Math.min(w - 1, Math.ceil(mx + haloR));
      const y0 = Math.max(0, Math.floor(my - haloR));
      const y1 = Math.min(h - 1, Math.ceil(my + haloR));
      for (let iy = y0; iy <= y1; iy++) {
        const dy = iy - my;
        const row = iy * w;
        const by = (iy & 3) << 2;
        for (let ix = x0; ix <= x1; ix++) {
          const dx = ix - mx;
          const d = Math.hypot(dx, dy);
          const cut = Math.hypot(dx - rad * 0.45, dy + rad * 0.18);
          if (d <= rad && cut > rad * 0.84) {
            pix[row + ix] = packRGB(246, 244, 224);
          } else if (d < haloR) {
            const k = 1 - d / haloR;
            if (BAYER4[by | (ix & 3)] < k * k * 0.35) {
              const cur = pix[row + ix];
              pix[row + ix] = packRGB((cur & 255) + 26, ((cur >> 8) & 255) + 32, ((cur >> 16) & 255) + 46);
            }
          }
        }
      }
    }

    // 5. Nubes pixel art estilizadas en capas suaves (desplazamiento lento en paralaje)
    if (skyMode !== 'crt') {
      const cLight = packRGB(theme.cloudLight[0], theme.cloudLight[1], theme.cloudLight[2]);
      const cShade = packRGB(theme.cloudShade[0], theme.cloudShade[1], theme.cloudShade[2]);
      const cloudDefs = [
        [0.24, 0.18, 0.14, 0.036, 2.2],
        [0.78, 0.14, 0.16, 0.040, 1.6],
        [0.54, 0.28, 0.11, 0.028, 1.2],
        [0.86, 0.33, 0.13, 0.032, 1.9],
      ];
      for (let k = 0; k < cloudDefs.length; k++) {
        const [bx, byF, rwF, rhF, spd] = cloudDefs[k];
        const cx = ((bx * w + time * spd) % (w + rwF * w * 2)) - rwF * w;
        const cy = byF * h;
        const rw = rwF * w;
        const rh = rhF * h;
        // 3 lóbulos acolchados por nube
        const puffs = [
          [cx, cy, rw * 0.52, rh],
          [cx - rw * 0.36, cy + rh * 0.25, rw * 0.36, rh * 0.72],
          [cx + rw * 0.38, cy + rh * 0.22, rw * 0.38, rh * 0.75],
        ];
        for (const [px, py, prx, pry] of puffs) {
          const x0 = Math.max(0, Math.floor(px - prx));
          const x1 = Math.min(w - 1, Math.ceil(px + prx));
          const y0 = Math.max(0, Math.floor(py - pry));
          const y1 = Math.min(h - 1, Math.ceil(py + pry));
          for (let iy = y0; iy <= y1; iy++) {
            const ny = (iy - py) / pry;
            if (ny > 0.58) continue; // base plana de nube pixel art
            const row = iy * w;
            const by4 = (iy & 3) << 2;
            for (let ix = x0; ix <= x1; ix++) {
              const nx = (ix - px) / prx;
              const r2 = nx * nx + ny * ny;
              if (r2 > 1) continue;
              // Suavizado dithered en el borde exterior
              if (r2 > 0.78 && BAYER4[by4 | (ix & 3)] > (1 - r2) / 0.22) continue;
              pix[row + ix] = ny > 0.18 ? cShade : cLight;
            }
          }
        }
      }
    }

    // 6. Siluetas lejanas de 3 aves planeando en Día / Atardecer
    if (skyMode === 'day' || skyMode === 'sunset') {
      const birdCol = skyMode === 'day' ? packRGB(88, 122, 158) : packRGB(118, 72, 102);
      for (let b = 0; b < 3; b++) {
        const bx = (((w * (0.62 + b * 0.08) + time * (6 + b * 1.4)) % (w + 20)) - 10) | 0;
        const by = Math.round(h * (0.14 + b * 0.045) + Math.sin(time * 2.2 + b) * 3);
        const flap = ((time * 5 + b) | 0) & 1;
        if (bx > 2 && bx < w - 3 && by > 2 && by < h - 3) {
          pix[by * w + bx] = birdCol;
          pix[(by - (flap ? 1 : 0)) * w + bx - 1] = birdCol;
          pix[(by - (flap ? 1 : 0)) * w + bx + 1] = birdCol;
          pix[(by - (flap ? 1 : -1)) * w + bx - 2] = birdCol;
          pix[(by - (flap ? 1 : -1)) * w + bx + 2] = birdCol;
        }
      }
    }
  }

  /**
   * Sombreado sin asignaciones por píxel: 7 bandas con desplazamiento de tono + Bayer.
   */
  shadeColor(baseRGB, nx, ny, nz, ix, iy, optsOrGrain = 0, flatArg = false) {
    const th = this.theme;
    let grain = 0;
    let flat = flatArg;
    let ditherAmt = 0.095;
    let bias = 0;

    if (typeof optsOrGrain === 'number') {
      grain = optsOrGrain;
    } else if (optsOrGrain) {
      if (optsOrGrain.emissive) {
        const boost = th.emissiveGlow * (optsOrGrain.glow ?? 1.0);
        return packRGB(baseRGB[0] * boost, baseRGB[1] * boost, baseRGB[2] * boost);
      }
      grain = optsOrGrain.grain || 0;
      flat = !!optsOrGrain.flat;
      if (optsOrGrain.dither !== undefined) ditherAmt = optsOrGrain.dither;
      bias = optsOrGrain.bias || 0;
    }

    const sd = th.sunDir;
    let ndl = nx * sd[0] + ny * sd[1] + nz * sd[2];
    if (ndl < 0) ndl = 0;
    else if (ndl > 1) ndl = 1;

    const lit = th.ambient + ndl * th.diffuse + bias + grain + this.flashBoost * 0.55;
    const dither = flat ? 0 : (BAYER4[((iy & 3) << 2) | (ix & 3)] - 0.5) * ditherAmt;
    let qi = ((lit + dither) * 7.2) | 0;
    if (qi < 0) qi = 0;
    else if (qi > 7) qi = 7;
    const q = qi * (1 / 7);

    let r = baseRGB[0];
    let g = baseRGB[1];
    let b = baseRGB[2];

    if (q < 0.56) {
      const k = (0.56 - q) * (1 / 0.56);
      const mul = 0.92 - 0.52 * k;
      const sh = k * th.shadowShift;
      const st = th.shadowTint;
      r = r * mul + (st[0] - r * mul) * sh;
      g = g * mul + (st[1] - g * mul) * sh;
      b = b * mul + (st[2] - b * mul) * sh;
    } else {
      const k = (q - 0.56) * (1 / 0.44);
      const mul = 0.94 + 0.18 * k;
      const hi = k * th.highlightShift;
      const ht = th.highlightTint;
      r = r * mul + (ht[0] - r * mul) * hi;
      g = g * mul + (ht[1] - g * mul) * hi;
      b = b * mul + (ht[2] - b * mul) * hi;
    }
    return packRGB(r, g, b);
  }

  setPixel(ix, iy, d, wx, wy, wz, color, tag = TAG_SOLID) {
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = iy * this.w + ix;
    if (d <= this.depth[i]) return;
    this.depth[i] = d;
    this.wx[i] = wx;
    this.wy[i] = wy;
    this.wz[i] = wz;
    this.tag[i] = tag;
    this.pix[i] = color;
  }

  drawTri3D(v0, v1, v2, nx, ny, nz, shader, tag = TAG_SOLID) {
    const p0 = this.project(v0[0], v0[1], v0[2]);
    const p1 = this.project(v1[0], v1[1], v1[2]);
    const p2 = this.project(v2[0], v2[1], v2[2]);

    const minX = Math.max(0, Math.floor(Math.min(p0.sx, p1.sx, p2.sx)));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(p0.sx, p1.sx, p2.sx)));
    const minY = Math.max(0, Math.floor(Math.min(p0.sy, p1.sy, p2.sy)));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(p0.sy, p1.sy, p2.sy)));

    const a0 = p1.sy - p2.sy, b0 = p2.sx - p1.sx;
    const a1 = p2.sy - p0.sy, b1 = p0.sx - p2.sx;
    const denom = a0 * (p0.sx - p2.sx) + b0 * (p0.sy - p2.sy);
    if (Math.abs(denom) < 1e-4) return;
    const invD = 1 / denom;

    const u0 = v0[3] ?? 0, vv0 = v0[4] ?? 0;
    const u1 = v1[3] ?? 1, vv1 = v1[4] ?? 0;
    const u2 = v2[3] ?? 0, vv2 = v2[4] ?? 1;
    const w = this.w;
    const depthBuf = this.depth;
    const wxBuf = this.wx, wyBuf = this.wy, wzBuf = this.wz;
    const tagBuf = this.tag, pixBuf = this.pix;

    for (let iy = minY; iy <= maxY; iy++) {
      const py = iy + 0.5 - p2.sy;
      const row = iy * w;
      for (let ix = minX; ix <= maxX; ix++) {
        const px = ix + 0.5 - p2.sx;
        const w0 = (a0 * px + b0 * py) * invD;
        if (w0 < -1e-4) continue;
        const w1 = (a1 * px + b1 * py) * invD;
        if (w1 < -1e-4) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < -1e-4) continue;

        const d = w0 * p0.d + w1 * p1.d + w2 * p2.d;
        const i = row + ix;
        if (d <= depthBuf[i]) continue;

        const wx = w0 * v0[0] + w1 * v1[0] + w2 * v2[0];
        const wy = w0 * v0[1] + w1 * v1[1] + w2 * v2[1];
        const wz = w0 * v0[2] + w1 * v1[2] + w2 * v2[2];
        const u = w0 * u0 + w1 * u1 + w2 * u2;
        const v = w0 * vv0 + w1 * vv1 + w2 * vv2;

        const col = shader(u, v, wx, wy, wz, ix, iy, nx, ny, nz);
        if (col === 0) continue;
        depthBuf[i] = d;
        wxBuf[i] = wx;
        wyBuf[i] = wy;
        wzBuf[i] = wz;
        tagBuf[i] = tag;
        pixBuf[i] = col;
      }
    }
  }

  drawQuad3D(v0, v1, v2, v3, nx, ny, nz, shader, tag = TAG_SOLID, doubleSided = false) {
    if (!doubleSided && nx * this.viewX + ny * this.viewY + nz * this.viewZ <= 0.001) return;
    this.drawTri3D(v0, v1, v2, nx, ny, nz, shader, tag);
    this.drawTri3D(v0, v2, v3, nx, ny, nz, shader, tag);
  }

  drawBox(x0, y0, z0, x1, y1, z1, baseRGB, opts = {}) {
    const tag = opts.emissive ? TAG_EMISSIVE : (opts.tag ?? TAG_SOLID);
    const isEmissive = !!opts.emissive;
    const glow = opts.glow ?? 1.0;
    const isFlat = !!opts.flat;
    const tex = opts.texture || null;
    const rows = opts.rows || 8;
    const cols = opts.cols || 6;
    const planks = opts.planks || 6;
    const tilesX = opts.tilesX || 8;
    const tilesY = opts.tilesY || 8;

    const makeShader = (face) => {
      if (opts.faceShader) return (u, v, wx, wy, wz, ix, iy, nx, ny, nz) => opts.faceShader(face, u, v, wx, wy, wz, ix, iy, nx, ny, nz);
      const col = opts.topColor && face === 'top' ? opts.topColor : baseRGB;
      if (isEmissive) {
        const boost = this.theme.emissiveGlow * glow;
        const packed = packRGB(col[0] * boost, col[1] * boost, col[2] * boost);
        return () => packed;
      }
      return (u, v, wx, wy, wz, ix, iy, nx, ny, nz) => {
        let grain = 0;
        if (tex === 'brick' && face !== 'top') {
          const r = (v * rows) | 0;
          const cu = u * cols + (r & 1) * 0.5;
          const mortar = (v * rows) - r < 0.12 || (cu - (cu | 0)) < 0.08;
          grain = mortar ? -0.2 : (hash2(cu | 0, r) - 0.5) * 0.14;
        } else if (tex === 'wood') {
          const pVal = (face === 'top' ? v : u) * planks;
          const pIdx = pVal | 0;
          const seam = (pVal - pIdx) < 0.09;
          grain = seam ? -0.18 : (valueNoise(wx * 2.8, wy * 2.8 + wz * 2.8) - 0.5) * 0.14 + (hash2(pIdx, 3) - 0.5) * 0.08;
        } else if (tex === 'tile' && face === 'top') {
          const tx = u * tilesX, ty = v * tilesY;
          const seam = (tx - (tx | 0)) < 0.07 || (ty - (ty | 0)) < 0.07;
          grain = seam ? -0.16 : (hash2(tx | 0, ty | 0) - 0.5) * 0.1;
        } else if (tex === 'vent' && face !== 'top') {
          const slot = (v * 16) % 1;
          if (u > 0.12 && u < 0.88 && slot < 0.45) grain = -0.3;
        } else if (tex === 'noise') {
          grain = (valueNoise(wx * 3.0, wy * 3.0 + wz * 2.2) - 0.5) * 0.18;
        }
        return this.shadeColor(col, nx, ny, nz, ix, iy, grain, isFlat);
      };
    };

    this.drawQuad3D([x0, y0, z1, 0, 0], [x1, y0, z1, 1, 0], [x1, y1, z1, 1, 1], [x0, y1, z1, 0, 1], 0, 0, 1, makeShader('top'), tag);
    this.drawQuad3D([x0, y1, z0, 0, 0], [x1, y1, z0, 1, 0], [x1, y1, z1, 1, 1], [x0, y1, z1, 0, 1], 0, 1, 0, makeShader('south'), tag);
    this.drawQuad3D([x1, y0, z0, 0, 0], [x0, y0, z0, 1, 0], [x0, y0, z1, 1, 1], [x1, y0, z1, 0, 1], 0, -1, 0, makeShader('north'), tag);
    this.drawQuad3D([x1, y0, z0, 0, 0], [x1, y1, z0, 1, 0], [x1, y1, z1, 1, 1], [x1, y0, z1, 0, 1], 1, 0, 0, makeShader('east'), tag);
    this.drawQuad3D([x0, y1, z0, 0, 0], [x0, y0, z0, 1, 0], [x0, y0, z1, 1, 1], [x0, y1, z1, 0, 1], -1, 0, 0, makeShader('west'), tag);
  }

  drawSlopedRoof(x0, y0, x1, y1, zBack, zFront, baseRGB, opts = {}) {
    const dy = y1 - y0;
    const dz = zFront - zBack;
    const len = Math.hypot(dy, dz) || 1;
    const ny = -dz / len;
    const nz = dy / len;
    const stripes = opts.stripes || 0;
    const altRGB = opts.altColor || [242, 236, 224];
    const shader = (u, v, wx, wy, wz, ix, iy, nnx, nny, nnz) => {
      const c = stripes && (((u * stripes) | 0) & 1) ? altRGB : baseRGB;
      return this.shadeColor(c, nnx, nny, nnz, ix, iy, 0, !!opts.flat);
    };
    this.drawQuad3D(
      [x0, y0, zBack, 0, 0], [x1, y0, zBack, 1, 0],
      [x1, y1, zFront, 1, 1], [x0, y1, zFront, 0, 1],
      0, ny, nz, shader, TAG_SOLID, true
    );
  }

  drawSphere(x, y, z, r, baseRGB, opts = {}) {
    const p = this.project(x, y, z);
    const rp = Math.max(0.9, r * this.scale);
    const x0 = Math.max(0, Math.floor(p.sx - rp));
    const x1 = Math.min(this.w - 1, Math.ceil(p.sx + rp));
    const y0 = Math.max(0, Math.floor(p.sy - rp));
    const y1 = Math.min(this.h - 1, Math.ceil(p.sy + rp));
    const isEmissive = !!opts.emissive;
    const tag = isEmissive ? TAG_EMISSIVE : (opts.tag ?? TAG_SOLID);
    const isFlat = !!opts.flat;
    const isRough = !!opts.rough;
    const emissiveCol = isEmissive
      ? packRGB(baseRGB[0] * this.theme.emissiveGlow * (opts.glow ?? 1), baseRGB[1] * this.theme.emissiveGlow * (opts.glow ?? 1), baseRGB[2] * this.theme.emissiveGlow * (opts.glow ?? 1))
      : 0;

    const rightX = this.cosY, rightY = -this.sinY;
    const upX = -this.sinY * this.sinP, upY = -this.cosY * this.sinP, upZ = this.cosP;
    const invRp = 1 / rp;
    const w = this.w;

    for (let iy = y0; iy <= y1; iy++) {
      const dy = (iy + 0.5 - p.sy) * invRp;
      const dy2 = dy * dy;
      const row = iy * w;
      for (let ix = x0; ix <= x1; ix++) {
        const dx = (ix + 0.5 - p.sx) * invRp;
        const r2 = dx * dx + dy2;
        if (r2 > 1) continue;
        const front = Math.sqrt(1 - r2);
        const d = p.d + r * front;
        const i = row + ix;
        if (d <= this.depth[i]) continue;

        const nx = dx * rightX - dy * upX + front * this.viewX;
        const ny = dx * rightY - dy * upY + front * this.viewY;
        const nz = -dy * upZ + front * this.viewZ;

        this.depth[i] = d;
        this.wx[i] = x + nx * r;
        this.wy[i] = y + ny * r;
        this.wz[i] = z + nz * r;
        this.tag[i] = tag;
        if (isEmissive) {
          this.pix[i] = emissiveCol;
        } else {
          const grain = isRough ? (hash2(ix, iy) - 0.5) * 0.22 : 0;
          this.pix[i] = this.shadeColor(baseRGB, nx, ny, nz, ix, iy, grain, isFlat);
        }
      }
    }
  }

  drawCylinder(cx, cy, z0, z1, rBottom, rTop, colorFn, opts = {}) {
    const segs = opts.segments || 18;
    const isEmissive = !!opts.emissive;
    const tag = isEmissive ? TAG_EMISSIVE : (opts.tag ?? TAG_SOLID);
    const dz = z1 - z0;
    const dr = rBottom - rTop;
    const slopeLen = Math.hypot(dz, dr) || 1;
    const nzSide = dr / slopeLen;
    const nrSide = dz / slopeLen;
    const isFn = typeof colorFn === 'function';

    for (let k = 0; k < segs; k++) {
      const a0 = (k / segs) * Math.PI * 2;
      const a1 = ((k + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const nx = Math.cos(am) * nrSide;
      const ny = Math.sin(am) * nrSide;

      const x0b = cx + Math.cos(a0) * rBottom, y0b = cy + Math.sin(a0) * rBottom;
      const x1b = cx + Math.cos(a1) * rBottom, y1b = cy + Math.sin(a1) * rBottom;
      const x0t = cx + Math.cos(a0) * rTop, y0t = cy + Math.sin(a0) * rTop;
      const x1t = cx + Math.cos(a1) * rTop, y1t = cy + Math.sin(a1) * rTop;

      const shader = (u, v, wx, wy, wz, ix, iy, nnx, nny, nnz) => {
        const rgb = isFn ? colorFn(v, am, wx, wy, wz) : colorFn;
        return this.shadeColor(rgb, nnx, nny, nnz, ix, iy, opts);
      };

      this.drawQuad3D(
        [x0b, y0b, z0, 0, 0], [x1b, y1b, z0, 1, 0],
        [x1t, y1t, z1, 1, 1], [x0t, y0t, z1, 0, 1],
        nx, ny, nzSide, shader, tag
      );
    }

    if (opts.cap !== false && rTop > 0.05) {
      const capColor = opts.capColor || (isFn ? colorFn(1, 0, cx, cy, z1) : colorFn);
      const shader = (u, v, wx, wy, wz, ix, iy, nnx, nny, nnz) => this.shadeColor(capColor, nnx, nny, nnz, ix, iy, opts);
      for (let k = 0; k < segs; k++) {
        const a0 = (k / segs) * Math.PI * 2;
        const a1 = ((k + 1) / segs) * Math.PI * 2;
        this.drawTri3D(
          [cx, cy, z1, 0.5, 0.5],
          [cx + Math.cos(a0) * rTop, cy + Math.sin(a0) * rTop, z1, 1, 0.5],
          [cx + Math.cos(a1) * rTop, cy + Math.sin(a1) * rTop, z1, 0.5, 1],
          0, 0, 1, shader, tag
        );
      }
    }
  }

  drawCapsule(a, b, r0, r1, baseRGB, opts = {}) {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist / (Math.min(r0, r1) * 0.5)));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      this.drawSphere(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(r0, r1, t), baseRGB, opts);
    }
  }

  drawLine3D(a, b, rgb, opts = {}) {
    const p0 = this.project(a[0], a[1], a[2]);
    const p1 = this.project(b[0], b[1], b[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(p1.sx - p0.sx, p1.sy - p0.sy) * 1.25));
    const tag = opts.emissive ? TAG_EMISSIVE : TAG_SOLID;
    const col = opts.emissive ? packRGB(rgb[0], rgb[1], rgb[2]) : this.shadeColor(rgb, 0, 0, 1, 0, 0, 0, true);
    const bias = opts.depthBias || 0.04;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const ix = Math.round(lerp(p0.sx, p1.sx, t));
      const iy = Math.round(lerp(p0.sy, p1.sy, t));
      this.setPixel(ix, iy, lerp(p0.d, p1.d, t) + bias, lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), col, tag);
    }
  }

  /**
   * Dibuja una suave sombra flotante bajo la isla + la superficie + la peana + placa 3D.
   */
  drawIsland(halfX, halfY, skirtDepth, surfaceFn, skirtRGB = [76, 68, 66]) {
    // Sombra suave bajo la isla suspendida en el aire (para sensación de miniatura flotante)
    const effSkirt = skirtDepth > 0 ? Math.max(skirtDepth, 1.48) : 0;
    if (effSkirt > 0 && this.theme.skyMode !== 'crt') {
      const basePt = this.project(0, 0, -effSkirt - 0.9);
      const rxPx = halfX * this.scale * 1.18;
      const ryPx = halfY * this.scale * 0.42;
      const x0 = Math.max(0, Math.floor(basePt.sx - rxPx));
      const x1 = Math.min(this.w - 1, Math.ceil(basePt.sx + rxPx));
      const y0 = Math.max(0, Math.floor(basePt.sy - ryPx));
      const y1 = Math.min(this.h - 1, Math.ceil(basePt.sy + ryPx));
      const str = this.theme.nightFactor > 0.5 ? 0.28 : 0.22;
      for (let iy = y0; iy <= y1; iy++) {
        const ny = (iy - basePt.sy) / ryPx;
        const row = iy * this.w;
        const by = (iy & 3) << 2;
        for (let ix = x0; ix <= x1; ix++) {
          const nx = (ix - basePt.sx) / rxPx;
          const r2 = nx * nx + ny * ny;
          if (r2 > 1) continue;
          const alpha = (1 - r2) * str;
          if (BAYER4[by | (ix & 3)] < alpha) {
            const cur = this.pix[row + ix];
            this.pix[row + ix] = packRGB((cur & 255) * 0.78, ((cur >> 8) & 255) * 0.78, ((cur >> 16) & 255) * 0.84);
          }
        }
      }
    }

    const c0 = this.project(-halfX, -halfY, 0);
    const c1 = this.project(halfX, -halfY, 0);
    const c2 = this.project(halfX, halfY, 0);
    const c3 = this.project(-halfX, halfY, 0);
    const pad = Math.ceil(this.scale * 0.8);
    const minX = Math.max(0, Math.floor(Math.min(c0.sx, c1.sx, c2.sx, c3.sx)) - pad);
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(c0.sx, c1.sx, c2.sx, c3.sx)) + pad);
    const minY = Math.max(0, Math.floor(Math.min(c0.sy, c1.sy, c2.sy, c3.sy)) - pad);
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(c0.sy, c1.sy, c2.sy, c3.sy)) + pad);

    const { cosY, sinY, cosP, sinP, cx, cy, invScale, invScaleSinP, w } = this;
    const depthBuf = this.depth, wxBuf = this.wx, wyBuf = this.wy, wzBuf = this.wz;
    const tagBuf = this.tag, pixBuf = this.pix;
    const limX = halfX + 0.05, limY = halfY + 0.05;

    for (let iy = minY; iy <= maxY; iy++) {
      const ry = (iy + 0.5 - cy) * invScaleSinP;
      const row = iy * w;
      for (let ix = minX; ix <= maxX; ix++) {
        const rx = (ix + 0.5 - cx) * invScale;
        const x = rx * cosY + ry * sinY;
        if (x < -limX || x > limX) continue;
        const y = -rx * sinY + ry * cosY;
        if (y < -limY || y > limY) continue;

        const res = surfaceFn(x, y, ix, iy);
        if (!res) continue;
        const z = res.z || 0;
        const d = ry * cosP + z * sinP;
        const i = row + ix;
        if (d <= depthBuf[i]) continue;
        depthBuf[i] = d;
        wxBuf[i] = x;
        wyBuf[i] = y;
        wzBuf[i] = z;
        tagBuf[i] = res.tag ?? TAG_GROUND;
        pixBuf[i] = res.color;
      }
    }

    if (effSkirt > 0) {
      this._lastIsland = { halfX, halfY, skirtDepth: effSkirt };
      this.drawBox(-halfX, -halfY, -effSkirt, halfX, halfY, -0.02, skirtRGB, {
        texture: 'noise',
        tag: TAG_SOLID,
      });
    }
  }

  /**
   * Dibuja la placa de museo SIEMPRE DE FRENTE (horizontal, alineada al píxel, cero distorsión
   * al girar 360°), anclada exactamente al vértice frontal inferior de la peana del diorama.
   */
  drawFrontPlaque() {
    if (!this.plaqueTitle || !this._lastIsland) return;
    const clean = normalizePlaqueText(this.plaqueTitle);
    if (!clean) return;

    const { halfX, halfY, skirtDepth } = this._lastIsland;
    // Encuentra la esquina más baja en pantalla del borde inferior de la peana (anclaje frontal exacto)
    const corners = [
      this.project(-halfX, -halfY, -skirtDepth),
      this.project(halfX, -halfY, -skirtDepth),
      this.project(halfX, halfY, -skirtDepth),
      this.project(-halfX, halfY, -skirtDepth),
    ];
    let anchor = corners[0];
    for (let i = 1; i < 4; i++) {
      if (corners[i].sy > anchor.sy) anchor = corners[i];
    }

    // Escala entera nítida (1× en celdas 4×2 de 240px, 2× en 2×2 / Hero de 480–640px)
    const px = this.w >= 440 ? 2 : 1;

    const glyphs = [];
    let textW = 0;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const g = FONT4X5[ch] || FONT4X5[' '];
      const gw = ch === ' ' ? 2 : (ch === 'I' || ch === '1' ? 3 : 4);
      glyphs.push({ g, w: gw });
      textW += gw + (i < clean.length - 1 ? 1 : 0);
    }

    const padX = 5;
    const padY = 3;
    const boxW = (textW + padX * 2) * px;
    const boxH = (5 + padY * 2) * px;

    // Posiciona la placa centrada en el frente inferior de la peana, siempre dentro del lienzo
    const left = clamp(Math.round(this.cx - boxW * 0.5), 4, this.w - boxW - 4);
    const top = clamp(Math.round(anchor.sy - boxH * 0.58), 4, this.h - boxH - 4);

    const { w, h, pix, tag } = this;
    const isNight = this.theme.nightFactor > 0.45;
    const cBg = isNight ? packRGB(20, 18, 30) : packRGB(34, 28, 24);
    const cBgInner = isNight ? packRGB(28, 25, 42) : packRGB(44, 37, 32);
    const cBorder = packRGB(232, 190, 88);
    const cBorderDark = packRGB(146, 110, 44);
    const cRivet = packRGB(198, 156, 68);
    const cText = packRGB(255, 246, 206);
    const cTextSh = packRGB(14, 12, 18);

    const put = (x, y, col) => {
      if (x >= 0 && y >= 0 && x < w && y < h) {
        const idx = y * w + x;
        pix[idx] = col;
        tag[idx] = TAG_PLAQUE;
      }
    };

    // Sombra proyectada limpia de 1×px bajo la placa para separarla del fondo/peana
    for (let dy = 0; dy < boxH; dy++) {
      for (let dx = 0; dx < boxW; dx++) {
        const sx = left + dx + px;
        const sy = top + dy + px;
        if (sx >= 0 && sy >= 0 && sx < w && sy < h) {
          const idx = sy * w + sx;
          const cur = pix[idx];
          pix[idx] = packRGB((cur & 255) * 0.45, ((cur >> 8) & 255) * 0.45, ((cur >> 16) & 255) * 0.52);
        }
      }
    }

    // Cuerpo de la placa con bisel dorado exterior y remaches en las esquinas
    for (let gy = 0; gy < 5 + padY * 2; gy++) {
      for (let gx = 0; gx < textW + padX * 2; gx++) {
        const lastX = textW + padX * 2 - 1;
        const lastY = 5 + padY * 2 - 1;
        let col = (gy === 1 || gy === lastY - 1) ? cBg : cBgInner;
        if (gx === 0 || gy === 0) col = cBorder;
        else if (gx === lastX || gy === lastY) col = cBorderDark;
        else if ((gx === 2 || gx === lastX - 2) && gy === Math.floor(lastY / 2)) col = cRivet;

        for (let py = 0; py < px; py++) {
          for (let pxOff = 0; pxOff < px; pxOff++) {
            put(left + gx * px + pxOff, top + gy * px + py, col);
          }
        }
      }
    }

    // Dibuja el texto 4×5 con sombra de 1px y alineación perfecta al píxel (cero aliasing)
    let cursor = padX;
    for (const item of glyphs) {
      for (let r = 0; r < 5; r++) {
        const rowStr = item.g[r];
        for (let c = 0; c < item.w; c++) {
          if (rowStr[c] !== '1') continue;
          const bx = left + (cursor + c) * px;
          const by = top + (padY + r) * px;
          // Micro-sombra oscura bajo cada píxel de letra
          for (let py = 0; py < px; py++) {
            for (let pxOff = 0; pxOff < px; pxOff++) {
              put(bx + pxOff, by + py + px, cTextSh);
            }
          }
        }
      }
      cursor += item.w + 1;
    }

    cursor = padX;
    for (const item of glyphs) {
      for (let r = 0; r < 5; r++) {
        const rowStr = item.g[r];
        for (let c = 0; c < item.w; c++) {
          if (rowStr[c] !== '1') continue;
          const bx = left + (cursor + c) * px;
          const by = top + (padY + r) * px;
          for (let py = 0; py < px; py++) {
            for (let pxOff = 0; pxOff < px; pxOff++) {
              put(bx + pxOff, by + py, cText);
            }
          }
        }
      }
      cursor += item.w + 1;
    }
  }

  addLight(x, y, z, radius, color, intensity = 1.0, spot = null) {
    this.lights.push({ x, y, z, radius, color, intensity, spot });
  }

  /**
   * Sombras 3D proyectadas direccionales (desde sunDir) + Oclusión Ambiental (AO)
   * de contacto en el suelo. 100% automático para cualquier escena.
   */
  applyShadowsAndAO() {
    if (this._shadowsDone) return;
    this._shadowsDone = true;

    const { w, h, pix, wx, wy, wz, tag, shadowMask, theme, cosY, sinY, cosP, sinP, cx, cy, scale } = this;
    const strength = theme.shadowStrength ?? 0.85;
    if (strength <= 0.05) return;

    shadowMask.fill(0);
    const sd = theme.sunDir;
    const invSz = 0.68 / Math.max(0.35, sd[2]);
    const dirX = -sd[0] * invSz;
    const dirY = -sd[1] * invSz;

    // 1. Proyección de sombra direccional desde cada píxel sólido/actor elevado hacia z=0
    for (let i = 0; i < w * h; i++) {
      const t = tag[i];
      if (t !== TAG_SOLID && t !== TAG_ACTOR) continue;
      const z = wz[i];
      if (z <= 0.16) continue;
      const sxWorld = wx[i] + dirX * z;
      const syWorld = wy[i] + dirY * z;
      const rx = sxWorld * cosY - syWorld * sinY;
      const ry = sxWorld * sinY + syWorld * cosY;
      const ix = (cx + rx * scale) | 0;
      const iy = (cy + ry * sinP * scale) | 0;
      if (ix >= 0 && ix < w - 1 && iy >= 0 && iy < h) {
        const idx = iy * w + ix;
        shadowMask[idx] = 2;
        shadowMask[idx + 1] = 2; // cierra huecos de 1px en proyección oblicua
      }
    }

    // 2. Aplica sombras proyectadas + AO de contacto sobre los píxeles de suelo
    const [smR, smG, smB] = theme.castShadowMul;
    const aoR = lerp(1, smR, 0.55);
    const aoG = lerp(1, smG, 0.55);
    const aoB = lerp(1, smB, 0.55);
    const csR = lerp(1, smR, strength);
    const csG = lerp(1, smG, strength);
    const csB = lerp(1, smB, strength);

    for (let iy = 2; iy < h - 2; iy++) {
      const row = iy * w;
      const by = (iy & 3) << 2;
      for (let ix = 2; ix < w - 2; ix++) {
        const i = row + ix;
        if (tag[i] !== TAG_GROUND) continue;

        if (shadowMask[i]) {
          // Borde suavizado con Bayer si algún vecino no tiene sombra
          const edge = !shadowMask[i - 1] || !shadowMask[i + 1] || !shadowMask[i - w] || !shadowMask[i + w];
          if (!edge || BAYER4[by | (ix & 3)] < 0.72) {
            const c = pix[i];
            pix[i] = packRGB((c & 255) * csR, ((c >> 8) & 255) * csG, ((c >> 16) & 255) * csB);
          }
          continue;
        }

        // Oclusión ambiental de contacto alrededor de edificios, postes y personajes
        let hits = 0;
        const z0 = wz[i] + 0.14;
        if ((tag[i - 2] === TAG_SOLID || tag[i - 2] === TAG_ACTOR) && wz[i - 2] > z0) hits++;
        if ((tag[i + 2] === TAG_SOLID || tag[i + 2] === TAG_ACTOR) && wz[i + 2] > z0) hits++;
        if ((tag[i - w * 2] === TAG_SOLID || tag[i - w * 2] === TAG_ACTOR) && wz[i - w * 2] > z0) hits++;
        if ((tag[i + w * 2] === TAG_SOLID || tag[i + w * 2] === TAG_ACTOR) && wz[i + w * 2] > z0) hits++;
        if (hits >= 2 || (hits === 1 && BAYER4[by | (ix & 3)] < 0.55)) {
          const c = pix[i];
          pix[i] = packRGB((c & 255) * aoR, ((c >> 8) & 255) * aoG, ((c >> 16) & 255) * aoB);
        }
      }
    }
  }

  applyLights() {
    // Ejecuta automáticamente sombras y AO antes de sumar las luces dinámicas 3D
    this.applyShadowsAndAO();

    const { w, h, pix, depth, wx, wy, wz, tag, lights, theme } = this;
    const boost = theme.lightBoost;
    if (boost <= 0.02 || !lights.length) return;

    for (const L of lights) {
      const p = this.project(L.x, L.y, L.z);
      const radPx = Math.ceil(L.radius * this.scale * 1.15);
      const x0 = Math.max(0, Math.floor(p.sx - radPx));
      const x1 = Math.min(w - 1, Math.ceil(p.sx + radPx));
      const y0 = Math.max(0, Math.floor(p.sy - radPx));
      const y1 = Math.min(h - 1, Math.ceil(p.sy + radPx));
      const r2Max = L.radius * L.radius;
      const invR = 1 / L.radius;
      const lr = L.color[0] * 0.65, lg = L.color[1] * 0.65, lb = L.color[2] * 0.65;
      const str = L.intensity * boost;
      const spot = L.spot;

      for (let iy = y0; iy <= y1; iy++) {
        const row = iy * w;
        const by = (iy & 3) << 2;
        for (let ix = x0; ix <= x1; ix++) {
          const i = row + ix;
          const t = tag[i];
          if (t === TAG_BG || t === TAG_PLAQUE || depth[i] < -1e8) continue;
          const dx = wx[i] - L.x;
          const dy = wy[i] - L.y;
          const dz = wz[i] - L.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= r2Max) continue;

          const dist = Math.sqrt(d2);
          let att = 1 - dist * invR;
          att *= att;

          if (spot) {
            const dot = (dx * spot.dx + dy * spot.dy + dz * spot.dz) / (dist || 1);
            if (dot < spot.minCos) continue;
            att *= smoothstep((dot - spot.minCos) / (1 - spot.minCos));
          }

          const qAtt = Math.floor((att * str + (BAYER4[by | (ix & 3)] - 0.5) * 0.11) * 8) * 0.125;
          if (qAtt <= 0) continue;

          const cur = pix[i];
          pix[i] = packRGB((cur & 255) + lr * qAtt, ((cur >> 8) & 255) + lg * qAtt, ((cur >> 16) & 255) + lb * qAtt);
        }
      }
    }
  }

  applyOutlines() {
    const { w, h, pix, depth, tag, theme } = this;
    const [omR, omG, omB] = theme.outlineMul;
    const [rmR, rmG, rmB] = theme.rimColor;
    const rmS = theme.rimStrength;
    const gradY = this.cosP / (this.scale * this.sinP);
    const threshold = 0.36;

    for (let iy = 1; iy < h - 1; iy++) {
      const row = iy * w;
      for (let ix = 1; ix < w - 1; ix++) {
        const i = row + ix;
        const t = tag[i];
        if (t === TAG_BG || t === TAG_GROUND || t === TAG_WATER || t === TAG_EMISSIVE || t === TAG_PLAQUE) continue;
        const d = depth[i];
        const dUp = depth[i - w];
        const dDn = depth[i + w];
        const dLt = depth[i - 1];
        const dRt = depth[i + 1];

        const cur = pix[i];
        const r = cur & 255;
        const g = (cur >> 8) & 255;
        const b = (cur >> 16) & 255;

        if (t === TAG_ACTOR && (tag[i - w] <= TAG_GROUND || tag[i + w] <= TAG_GROUND || tag[i - 1] <= TAG_GROUND || tag[i + 1] <= TAG_GROUND)) {
          pix[i] = packRGB(r * omR * 0.85, g * omG * 0.85, b * omB * 0.85);
        } else if (d - dUp - gradY > threshold || d - dLt > threshold) {
          pix[i] = packRGB(r + (rmR - r) * rmS, g + (rmG - g) * rmS, b + (rmB - b) * rmS);
        } else if (dRt - d > threshold || dDn - gradY - d > threshold) {
          pix[i] = packRGB(r * omR, g * omG, b * omB);
        }
      }
    }

    // Bloom pixelado dithered alrededor de píxeles TAG_EMISSIVE (cirios, focos, estrellas, brasas)
    this.applyBloom();
  }

  applyBloom() {
    const strength = this.theme.bloomStrength ?? 0;
    if (strength <= 0.05) return;

    const { w, h, pix, tag } = this;
    const rad = Math.max(2, Math.round(h / 105));
    const step = rad > 2 ? 2 : 1;

    for (let iy = rad; iy < h - rad; iy += step) {
      const row = iy * w;
      for (let ix = rad; ix < w - rad; ix += step) {
        const i = row + ix;
        if (tag[i] !== TAG_EMISSIVE) continue;
        const ec = pix[i];
        const er = (ec & 255) * 0.34 * strength;
        const eg = ((ec >> 8) & 255) * 0.34 * strength;
        const eb = ((ec >> 16) & 255) * 0.34 * strength;

        for (let dy = -rad; dy <= rad; dy++) {
          const ny = iy + dy;
          const nrow = ny * w;
          const by = (ny & 3) << 2;
          for (let dx = -rad; dx <= rad; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 === 0 || d2 > rad * rad) continue;
            const nx = ix + dx;
            const j = nrow + nx;
            if (tag[j] === TAG_EMISSIVE || tag[j] === TAG_PLAQUE) continue;
            const fall = 1 - Math.sqrt(d2) / (rad + 0.5);
            if (BAYER4[by | (nx & 3)] > fall * 0.85) continue;
            const cur = pix[j];
            pix[j] = packRGB((cur & 255) + er * fall, ((cur >> 8) & 255) + eg * fall, ((cur >> 16) & 255) + eb * fall);
          }
        }
      }
    }
  }

  present() {
    // Dibuja la placa frontal horizontal nítida antes del paso CRT para que se integre en todos los estilos
    this.drawFrontPlaque();

    const { w, h, pix, theme } = this;
    if (theme.monoRamp) {
      const ramp = theme.monoRamp;
      const last = ramp.length - 1;
      for (let iy = 0; iy < h; iy++) {
        const scan = theme.scanlines && (iy & 1) ? -0.05 : 0;
        const row = iy * w;
        const by = (iy & 3) << 2;
        for (let ix = 0; ix < w; ix++) {
          const i = row + ix;
          const c = pix[i];
          const lum = (0.299 * (c & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * ((c >> 16) & 255)) * (1 / 255);
          let idx = ((lum + scan + (BAYER4[by | (ix & 3)] - 0.5) * 0.1) * (last + 0.9)) | 0;
          if (idx < 0) idx = 0;
          else if (idx > last) idx = last;
          const col = ramp[idx];
          pix[i] = packRGB(col[0], col[1], col[2]);
        }
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }
}
