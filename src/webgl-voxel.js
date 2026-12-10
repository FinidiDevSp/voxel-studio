/**
 * Voxel Studio v2.0 — Motor 3D Isométrico Pixel-Art Fino (WebGL2 Nativo · 0 Dependencias)
 * - Renderizado en framebuffer entero exacto (960×540 ×2 = 1920×1080 ó 640×360 ×3) con GL_NEAREST
 * - Mapa de sombras direccionales reales 2048×2048 (edificios y arcos proyectan sombras 3D reales)
 * - Pipeline MRT (Color+Emisivo, Normal mundo, Profundidad 16-bit + ID de objeto)
 * - Post-proceso pixel-art depurado: bisel luminoso 1px en aristas convexas, contorno tinta 1px,
 *   AO de contacto, cel-shading con desplazamiento tonal cálido/frío, bloom Bayer 4×4 y cielo dinámico
 * - Soporta hasta 44 luces puntuales 3D en tiempo real + geometría estática por tile y actores dinámicos
 */

export const MAT_STONE = 0;
export const MAT_BRICK = 1;
export const MAT_SLATE = 2;
export const MAT_ROAD = 3;
export const MAT_GLASS = 4;
export const MAT_WATER = 5;
export const MAT_FOLIAGE = 6;
export const MAT_EMISSIVE = 7;
export const MAT_ACTOR = 8;
export const MAT_PLASTER = 9;
export const MAT_METAL = 10;
export const MAT_CURTAIN_GLASS = 11;

// 12 floats por vértice: pos(3), normal(3), color(3), mat(3: matType, param, groupId)
const FLOATS_PER_VERT = 12;
const STRIDE_BYTES = FLOATS_PER_VERT * 4;

/**
 * Constructor ergonómico de geometría voxel/arquitectónica limpia.
 * Soporta cajas rotables/inclinables (Torres KIO), tejados, chapiteles, cúpulas, arcos y columnas.
 */
export class VoxelMeshBuilder {
  constructor(initialVerts = 8192) {
    this.data = new Float32Array(initialVerts * FLOATS_PER_VERT);
    this.vertCount = 0;
    this.lights = [];
    this.groupCounter = 1;
  }

  reset() {
    this.vertCount = 0;
    this.lights.length = 0;
    this.groupCounter = 1;
  }

  nextGroup() {
    this.groupCounter = (this.groupCounter % 250) + 1;
    return this.groupCounter;
  }

  _ensure(extraVerts) {
    const needed = (this.vertCount + extraVerts) * FLOATS_PER_VERT;
    if (needed <= this.data.length) return;
    let nextLen = this.data.length * 2;
    while (nextLen < needed) nextLen *= 2;
    const grown = new Float32Array(nextLen);
    grown.set(this.data.subarray(0, this.vertCount * FLOATS_PER_VERT));
    this.data = grown;
  }

  addLight(x, y, z, radius, rgb, intensity = 1.0) {
    this.lights.push({ x, y, z, radius, rgb, intensity });
  }

  tri(p0, p1, p2, nx, ny, nz, rgb, mat = MAT_STONE, param = 0, group = 1) {
    this._ensure(3);
    const d = this.data;
    let o = this.vertCount * FLOATS_PER_VERT;
    const r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
    const gNorm = (group & 255) / 255;
    const pts = [p0, p1, p2];
    for (let i = 0; i < 3; i++) {
      const p = pts[i];
      d[o++] = p[0]; d[o++] = p[1]; d[o++] = p[2];
      d[o++] = nx;   d[o++] = ny;   d[o++] = nz;
      d[o++] = r;    d[o++] = g;    d[o++] = b;
      d[o++] = mat;  d[o++] = param; d[o++] = gNorm;
    }
    this.vertCount += 3;
  }

  quad(p0, p1, p2, p3, rgb, mat = MAT_STONE, param = 0, group = 1, customNormal = null) {
    let nx, ny, nz;
    if (customNormal) {
      [nx, ny, nz] = customNormal;
    } else {
      const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
      const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
      nx = uy * vz - uz * vy;
      ny = uz * vx - ux * vz;
      nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
    }
    this.tri(p0, p1, p2, nx, ny, nz, rgb, mat, param, group);
    this.tri(p0, p2, p3, nx, ny, nz, rgb, mat, param, group);
  }

  /**
   * Caja arquitectónica con soporte opcional para rotación Z, inclinación (skewX/Y) y estrechamiento superior (taper).
   */
  box(x0, y0, z0, x1, y1, z1, rgb, opts = {}) {
    const mat = opts.mat ?? MAT_STONE;
    const topMat = opts.topMat ?? mat;
    const param = opts.param ?? 0;
    const topParam = opts.topParam ?? param;
    const group = opts.group ?? this.groupCounter;
    const topRGB = opts.topColor ?? rgb;
    const sideRGB = opts.sideColor ?? rgb;
    const skewX = opts.skewX || 0;
    const skewY = opts.skewY || 0;
    const taper = opts.taper || 0; // 0 = recto, 0.3 = 30% más estrecho arriba
    const rotZ = opts.rotZ || 0;

    const cx = (x0 + x1) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5;
    const hy = (y1 - y0) * 0.5;
    const hxt = hx * (1 - taper);
    const hyt = hy * (1 - taper);
    const cos = rotZ ? Math.cos(rotZ) : 1;
    const sin = rotZ ? Math.sin(rotZ) : 0;

    const P = (lx, ly, z, sx = 0, sy = 0) => {
      const rx = lx * cos - ly * sin + cx + sx;
      const ry = lx * sin + ly * cos + cy + sy;
      return [rx, ry, z];
    };

    const b00 = P(-hx, -hy, z0);
    const b10 = P(hx, -hy, z0);
    const b11 = P(hx, hy, z0);
    const b01 = P(-hx, hy, z0);

    const t00 = P(-hxt, -hyt, z1, skewX, skewY);
    const t10 = P(hxt, -hyt, z1, skewX, skewY);
    const t11 = P(hxt, hyt, z1, skewX, skewY);
    const t01 = P(-hxt, hyt, z1, skewX, skewY);

    // Top (+Z)
    if (!opts.noTop) this.quad(t00, t10, t11, t01, topRGB, topMat, topParam, group);
    // Bottom (-Z) solo si hace falta (p. ej. objetos flotantes o vuelos)
    if (opts.bottom) this.quad(b00, b01, b11, b10, sideRGB, mat, param, group);
    // South (+Y)
    this.quad(b11, b01, t01, t11, sideRGB, mat, param, group);
    // North (-Y)
    this.quad(b00, b10, t10, t00, sideRGB, mat, param, group);
    // East (+X)
    this.quad(b10, b11, t11, t10, sideRGB, mat, param, group);
    // West (-X)
    this.quad(b01, b00, t00, t01, sideRGB, mat, param, group);
  }

  /**
   * Tejado a dos aguas con hastiales cerrados (eje 'x' o 'y').
   */
  gableRoof(x0, y0, x1, y1, zBase, zPeak, roofRGB, opts = {}) {
    const axis = opts.axis || 'x';
    const mat = opts.mat ?? MAT_SLATE;
    const gableRGB = opts.gableColor ?? roofRGB;
    const gableMat = opts.gableMat ?? MAT_PLASTER;
    const group = opts.group ?? this.groupCounter;
    const overhang = opts.overhang ?? 0.06;

    const ox0 = x0 - overhang, ox1 = x1 + overhang;
    const oy0 = y0 - overhang, oy1 = y1 + overhang;

    if (axis === 'x') {
      const ym = (y0 + y1) * 0.5;
      const pL = [ox0, ym, zPeak], pR = [ox1, ym, zPeak];
      this.quad([ox1, oy1, zBase], [ox0, oy1, zBase], pL, pR, roofRGB, mat, 0, group);
      this.quad([ox0, oy0, zBase], [ox1, oy0, zBase], pR, pL, roofRGB, mat, 0, group);
      // Hastiales
      this.tri([x0, y1, zBase], [x0, y0, zBase], [x0, ym, zPeak], -1, 0, 0, gableRGB, gableMat, 0, group);
      this.tri([x1, y0, zBase], [x1, y1, zBase], [x1, ym, zPeak], 1, 0, 0, gableRGB, gableMat, 0, group);
    } else {
      const xm = (x0 + x1) * 0.5;
      const pN = [xm, oy0, zPeak], pS = [xm, oy1, zPeak];
      this.quad([ox1, oy0, zBase], [ox1, oy1, zBase], pS, pN, roofRGB, mat, 0, group);
      this.quad([ox0, oy1, zBase], [ox0, oy0, zBase], pN, pS, roofRGB, mat, 0, group);
      this.tri([x1, y1, zBase], [x0, y1, zBase], [xm, y1, zPeak], 0, 1, 0, gableRGB, gableMat, 0, group);
      this.tri([x0, y0, zBase], [x1, y0, zBase], [xm, y0, zPeak], 0, -1, 0, gableRGB, gableMat, 0, group);
    }
  }

  /**
   * Chapitel / pirámide de pizarra madrileña (Plaza Mayor, Casa de Correos, Palacio Real).
   */
  pyramid(cx, cy, z0, z1, hx, hy, rgb, opts = {}) {
    const mat = opts.mat ?? MAT_SLATE;
    const group = opts.group ?? this.groupCounter;
    const tip = [cx, cy, z1];
    const b00 = [cx - hx, cy - hy, z0];
    const b10 = [cx + hx, cy - hy, z0];
    const b11 = [cx + hx, cy + hy, z0];
    const b01 = [cx - hx, cy + hy, z0];

    const addFace = (a, b) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = tip[0] - a[0], vy = tip[1] - a[1], vz = tip[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      this.tri(a, b, tip, nx / l, ny / l, nz / l, rgb, mat, opts.param ?? 0, group);
    };
    addFace(b11, b01);
    addFace(b10, b11);
    addFace(b00, b10);
    addFace(b01, b00);
  }

  /**
   * Cilindro o cono truncado (columnas, rotondas, fuentes, torres, troncos).
   */
  cylinder(cx, cy, z0, z1, rBot, rTop, segs, rgb, opts = {}) {
    const mat = opts.mat ?? MAT_STONE;
    const topRGB = opts.topColor ?? rgb;
    const topMat = opts.topMat ?? mat;
    const param = opts.param ?? 0;
    const group = opts.group ?? this.groupCounter;
    const startAng = opts.startAngle ?? 0;
    const endAng = opts.endAngle ?? Math.PI * 2;
    const full = Math.abs(endAng - startAng - Math.PI * 2) < 1e-3;

    for (let k = 0; k < segs; k++) {
      const a0 = startAng + (k / segs) * (endAng - startAng);
      const a1 = startAng + ((k + 1) / segs) * (endAng - startAng);
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      const p00 = [cx + c0 * rBot, cy + s0 * rBot, z0];
      const p10 = [cx + c1 * rBot, cy + s1 * rBot, z0];
      const p11 = [cx + c1 * rTop, cy + s1 * rTop, z1];
      const p01 = [cx + c0 * rTop, cy + s0 * rTop, z1];

      this.quad(p00, p10, p11, p01, rgb, mat, param, group);
      if (opts.doubleSided) {
        this.quad(p10, p00, p01, p11, rgb, mat, param, group);
      }

      if (!opts.noTop && rTop > 0.005 && full) {
        this.tri([cx, cy, z1], p01, p11, 0, 0, 1, topRGB, topMat, param, group);
      }
    }
  }

  /**
   * Cúpula arquitectónica facetada (Edificio Metrópolis, cúpulas de Las Ventas, Palacio de Cristal).
   */
  dome(cx, cy, zBase, r, h, segs, rings, rgb, opts = {}) {
    const mat = opts.mat ?? MAT_SLATE;
    const group = opts.group ?? this.groupCounter;
    const ribRGB = opts.ribColor || null;
    for (let j = 0; j < rings; j++) {
      const phi0 = (j / rings) * Math.PI * 0.5;
      const phi1 = ((j + 1) / rings) * Math.PI * 0.5;
      const r0 = Math.cos(phi0) * r, z0 = zBase + Math.sin(phi0) * h;
      const r1 = Math.cos(phi1) * r, z1 = zBase + Math.sin(phi1) * h;
      for (let k = 0; k < segs; k++) {
        const a0 = (k / segs) * Math.PI * 2;
        const a1 = ((k + 1) / segs) * Math.PI * 2;
        const p00 = [cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0, z0];
        const p10 = [cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0, z0];
        const p11 = [cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1, z1];
        const p01 = [cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1, z1];
        const col = (ribRGB && k % 2 === 0 && j < rings - 1) ? ribRGB : rgb;
        if (r1 < 0.01) {
          this.tri(p00, p10, [cx, cy, zBase + h], Math.cos((a0 + a1) * 0.5) * 0.5, Math.sin((a0 + a1) * 0.5) * 0.5, 0.86, col, mat, opts.param ?? 0, group);
        } else {
          this.quad(p00, p10, p11, p01, col, mat, opts.param ?? 0, group);
        }
      }
    }
  }

  /**
   * Arco arquitectónico 3D real (Puerta de Alcalá, soportales de Plaza Mayor, bóveda de Atocha).
   * axis='x': el vano se extiende en X y tiene profundidad en Y.
   * axis='y': el vano se extiende en Y y tiene profundidad en X.
   */
  arch(cx, cy, z0, span, depth, springZ, crownZ, pillarW, rgb, opts = {}) {
    const axis = opts.axis || 'x';
    const mat = opts.mat ?? MAT_STONE;
    const group = opts.group ?? this.groupCounter;
    const halfSpan = span * 0.5;
    const halfDepth = depth * 0.5;
    const innerR = Math.max(0.12, halfSpan - pillarW);
    const archH = Math.max(0.15, crownZ - springZ);
    const steps = opts.steps || 6;

    const placeBox = (u0, u1, zb, zt, col = rgb, m = mat) => {
      if (axis === 'x') {
        this.box(cx + u0, cy - halfDepth, zb, cx + u1, cy + halfDepth, zt, col, { mat: m, group });
      } else {
        this.box(cx - halfDepth, cy + u0, zb, cx + halfDepth, cy + u1, zt, col, { mat: m, group });
      }
    };

    // Pilares laterales
    placeBox(-halfSpan, -innerR, z0, springZ);
    placeBox(innerR, halfSpan, z0, springZ);

    // Enjutas y dovelas del arco (escalonado voxel nítido)
    const topZ = crownZ + (opts.atticH ?? 0.24);
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const u0 = -innerR + t0 * (innerR * 2);
      const u1 = -innerR + t1 * (innerR * 2);
      const uMid = (u0 + u1) * 0.5;
      const norm = Math.min(1, Math.abs(uMid) / innerR);
      const archZ = springZ + Math.sqrt(Math.max(0, 1 - norm * norm)) * archH;
      placeBox(u0, u1, archZ, topZ);
    }
    // Remate sobre pilares hasta topZ
    placeBox(-halfSpan, -innerR, springZ, topZ);
    placeBox(innerR, halfSpan, springZ, topZ);
  }

  /**
   * Fachada con cuadrícula de ventanas empotradas que se iluminan con vida propia al anochecer.
   */
  windowsOnWall(axis, wallCoord, u0, u1, z0, z1, cols, rows, opts = {}) {
    const side = opts.side || 1; // +1 o -1 según cara exterior
    const winW = opts.winW ?? 0.28;
    const winH = opts.winH ?? 0.42;
    const frameRGB = opts.frameColor ?? [238, 232, 220];
    const glassRGB = opts.glassColor ?? [66, 98, 134];
    const seedBase = opts.seed ?? 17;
    const protrude = opts.protrude ?? 0.045;
    const group = opts.group ?? this.groupCounter;

    for (let r = 0; r < rows; r++) {
      const zc = z0 + ((r + 0.5) / rows) * (z1 - z0);
      for (let c = 0; c < cols; c++) {
        const uc = u0 + ((c + 0.5) / cols) * (u1 - u0);
        // Semilla determinista para decidir qué ventanas se encienden cálidas de noche
        const h = Math.sin((seedBase + r * 31.7 + c * 17.3) * 12.9898) * 43758.5453;
        const litSeed = h - Math.floor(h);
        const w0 = wallCoord + (side > 0 ? 0 : -protrude);
        const w1 = wallCoord + (side > 0 ? protrude : 0);
        const f0 = wallCoord + (side > 0 ? 0 : -protrude * 1.45);
        const f1 = wallCoord + (side > 0 ? protrude * 1.45 : 0);

        if (axis === 'y') {
          // Muro paralelo al eje X (normal en ±Y)
          this.box(uc - winW * 0.5, w0, zc - winH * 0.5, uc + winW * 0.5, w1, zc + winH * 0.5, glassRGB, {
            mat: MAT_GLASS, param: litSeed, group,
          });
          // Alféizar de piedra bajo la ventana
          this.box(uc - winW * 0.62, f0, zc - winH * 0.56, uc + winW * 0.62, f1, zc - winH * 0.46, frameRGB, {
            mat: MAT_STONE, group,
          });
        } else {
          // Muro paralelo al eje Y (normal en ±X)
          this.box(w0, uc - winW * 0.5, zc - winH * 0.5, w1, uc + winW * 0.5, zc + winH * 0.5, glassRGB, {
            mat: MAT_GLASS, param: litSeed, group,
          });
          this.box(f0, uc - winW * 0.62, zc - winH * 0.56, f1, uc + winW * 0.62, zc - winH * 0.46, frameRGB, {
            mat: MAT_STONE, group,
          });
        }
      }
    }
  }

  /**
   * Árbol arquitectónico voxel refinado (plátano de sombra madrileño, ciprés de Sabatini u otoño del Retiro).
   */
  tree(x, y, z, scale = 1.0, variant = 'park', seed = 0) {
    const g = this.nextGroup();
    const s = scale;
    const trunkRGB = [108, 78, 56];

    if (variant === 'cypress') {
      this.box(x - 0.10 * s, y - 0.10 * s, z, x + 0.10 * s, y + 0.10 * s, z + 0.42 * s, trunkRGB, { mat: MAT_STONE, group: g });
      this.box(x - 0.30 * s, y - 0.30 * s, z + 0.36 * s, x + 0.30 * s, y + 0.30 * s, z + 1.10 * s, [44, 96, 58], { mat: MAT_FOLIAGE, taper: 0.25, group: g });
      this.box(x - 0.23 * s, y - 0.23 * s, z + 1.02 * s, x + 0.23 * s, y + 0.23 * s, z + 1.85 * s, [56, 114, 66], { mat: MAT_FOLIAGE, taper: 0.45, group: g });
      this.pyramid(x, y, z + 1.80 * s, z + 2.35 * s, 0.14 * s, 0.14 * s, [72, 132, 76], { mat: MAT_FOLIAGE, group: g });
      return;
    }

    // Tronco elegante con alcorque
    this.box(x - 0.24 * s, y - 0.24 * s, z, x + 0.24 * s, y + 0.24 * s, z + 0.08 * s, [118, 96, 76], { mat: MAT_STONE, group: g });
    this.box(x - 0.11 * s, y - 0.11 * s, z, x + 0.11 * s, y + 0.11 * s, z + 0.92 * s, trunkRGB, { mat: MAT_STONE, taper: 0.15, group: g });

    const palettes = {
      park: [[62, 128, 66], [84, 152, 74], [116, 174, 84]],
      autumn: [[182, 108, 46], [218, 146, 52], [238, 184, 72]],
      olive: [[92, 132, 82], [118, 154, 96], [142, 172, 114]],
      palm: [[66, 138, 64], [88, 162, 76], [112, 180, 88]],
    };
    const pal = palettes[variant] || palettes.park;
    const jx = Math.sin(seed * 4.3) * 0.08 * s;
    const jy = Math.cos(seed * 3.1) * 0.08 * s;

    // Copa en 3 volúmenes voxel escalonados súper limpios
    this.box(x - 0.62 * s + jx, y - 0.56 * s + jy, z + 0.78 * s, x + 0.62 * s + jx, y + 0.56 * s + jy, z + 1.48 * s, pal[0], {
      mat: MAT_FOLIAGE, topColor: pal[1], group: g,
    });
    this.box(x - 0.46 * s - jx, y - 0.50 * s, z + 1.24 * s, x + 0.46 * s - jx, y + 0.50 * s, z + 1.92 * s, pal[1], {
      mat: MAT_FOLIAGE, topColor: pal[2], group: g,
    });
    this.box(x - 0.28 * s + jx * 0.5, y - 0.28 * s - jy * 0.5, z + 1.78 * s, x + 0.28 * s + jx * 0.5, y + 0.28 * s - jy * 0.5, z + 2.18 * s, pal[2], {
      mat: MAT_FOLIAGE, group: g,
    });
  }

  /**
   * Farola clásica madrileña (fernandina) con globo luminoso y punto de luz nocturno opcional.
   */
  streetLamp(x, y, z, height = 1.45, withLight = true) {
    const g = this.nextGroup();
    const iron = [46, 52, 62];
    this.box(x - 0.10, y - 0.10, z, x + 0.10, y + 0.10, z + 0.24, iron, { mat: MAT_METAL, group: g });
    this.box(x - 0.05, y - 0.05, z + 0.24, x + 0.05, y + 0.05, z + height, iron, { mat: MAT_METAL, group: g });
    this.box(x - 0.12, y - 0.12, z + height, x + 0.12, y + 0.12, z + height + 0.22, [255, 224, 152], {
      mat: MAT_EMISSIVE, param: 0.92, group: g,
    });
    this.box(x - 0.14, y - 0.14, z + height + 0.22, x + 0.14, y + 0.14, z + height + 0.29, iron, { mat: MAT_METAL, group: g });
    if (withLight) {
      this.addLight(x, y, z + height + 0.1, 4.4, [255, 204, 126], 0.85);
    }
  }

  /**
   * Banco urbano (admite eje 'x'/'y' o ángulo rotZ en radianes + color opcional).
   */
  bench(x, y, z, axisOrRot = 'x', woodRGB = [148, 96, 56]) {
    const g = this.nextGroup();
    const wood = woodRGB;
    const iron = [48, 52, 60];
    if (typeof axisOrRot === 'number') {
      this.box(x - 0.38, y - 0.13, z + 0.12, x + 0.38, y + 0.13, z + 0.20, wood, { mat: MAT_STONE, rotZ: axisOrRot, group: g });
      this.box(x - 0.38, y - 0.14, z + 0.20, x + 0.38, y - 0.06, z + 0.38, wood, { mat: MAT_STONE, rotZ: axisOrRot, group: g });
      return;
    }
    if (axisOrRot === 'x') {
      this.box(x - 0.42, y - 0.14, z + 0.14, x + 0.42, y + 0.14, z + 0.22, wood, { mat: MAT_STONE, group: g });
      this.box(x - 0.42, y - 0.14, z + 0.22, x + 0.42, y - 0.07, z + 0.42, wood, { mat: MAT_STONE, group: g });
      this.box(x - 0.36, y - 0.13, z, x - 0.28, y + 0.13, z + 0.14, iron, { mat: MAT_METAL, group: g });
      this.box(x + 0.28, y - 0.13, z, x + 0.36, y + 0.13, z + 0.14, iron, { mat: MAT_METAL, group: g });
    } else {
      this.box(x - 0.14, y - 0.42, z + 0.14, x + 0.14, y + 0.42, z + 0.22, wood, { mat: MAT_STONE, group: g });
      this.box(x - 0.14, y - 0.42, z + 0.22, x - 0.07, y + 0.42, z + 0.42, wood, { mat: MAT_STONE, group: g });
      this.box(x - 0.13, y - 0.36, z, x + 0.13, y - 0.28, z + 0.14, iron, { mat: MAT_METAL, group: g });
      this.box(x - 0.13, y + 0.28, z, x + 0.13, y + 0.36, z + 0.14, iron, { mat: MAT_METAL, group: g });
    }
  }

  /**
   * Peana cuadrada modular estándar para un tile de 12×12 (z de -1.15 a 0).
   */
  baseSlab(half = 6.0, depth = 1.15, topRGB = [196, 190, 178], borderRGB = [142, 134, 122], rockRGB = [96, 86, 78]) {
    // Capa inferior de roca / tierra oscura (base de maqueta de museo)
    this.box(-half, -half, -depth, half, half, -0.26, rockRGB, {
      mat: MAT_STONE, topColor: borderRGB, group: 254,
    });
    // Reborde superior de granito pulido
    this.box(-half, -half, -0.26, half, half, 0.0, borderRGB, {
      mat: MAT_STONE, topColor: topRGB, group: 255,
    });
  }

  /**
   * Tramo de calzada madrileña con aceras, bordillos y marcas viales discontinuas.
   */
  roadSegment(x0, y0, x1, y1, axis = 'x', opts = {}) {
    const roadRGB = [72, 76, 84];
    const curbRGB = [184, 180, 172];
    const dashRGB = [238, 236, 224];
    const zTop = opts.z ?? 0.035;
    const zBot = opts.zBot ?? 0;
    const g = 252;
    this.box(x0, y0, zBot, x1, y1, zTop, roadRGB, { mat: MAT_ROAD, group: g });

    // Bordillos elevados en ambos lados
    if (axis === 'x') {
      this.box(x0, y0 - 0.14, zBot, x1, y0, zTop + 0.055, curbRGB, { mat: MAT_STONE, group: 253 });
      this.box(x0, y1, zBot, x1, y1 + 0.14, zTop + 0.055, curbRGB, { mat: MAT_STONE, group: 253 });
      const ym = (y0 + y1) * 0.5;
      for (let x = x0 + 0.5; x < x1 - 0.5; x += 1.35) {
        this.box(x, ym - 0.05, zTop + 0.005, Math.min(x + 0.65, x1 - 0.2), ym + 0.05, zTop + 0.032, dashRGB, { mat: MAT_PLASTER, group: g });
      }
      if (opts.crosswalkStart) {
        for (let y = y0 + 0.18; y < y1 - 0.18; y += 0.34) {
          this.box(x0 + 0.2, y, zTop + 0.005, x0 + 0.78, y + 0.16, zTop + 0.034, dashRGB, { mat: MAT_PLASTER, group: g });
        }
      }
      if (opts.crosswalkEnd) {
        for (let y = y0 + 0.18; y < y1 - 0.18; y += 0.34) {
          this.box(x1 - 0.78, y, zTop + 0.005, x1 - 0.2, y + 0.16, zTop + 0.034, dashRGB, { mat: MAT_PLASTER, group: g });
        }
      }
    } else {
      this.box(x0 - 0.14, y0, zBot, x0, y1, zTop + 0.055, curbRGB, { mat: MAT_STONE, group: 253 });
      this.box(x1, y0, zBot, x1 + 0.14, y1, zTop + 0.055, curbRGB, { mat: MAT_STONE, group: 253 });
      const xm = (x0 + x1) * 0.5;
      for (let y = y0 + 0.5; y < y1 - 0.5; y += 1.35) {
        this.box(xm - 0.05, y, zTop + 0.005, xm + 0.05, Math.min(y + 0.65, y1 - 0.2), zTop + 0.032, dashRGB, { mat: MAT_PLASTER, group: g });
      }
      if (opts.crosswalkStart) {
        for (let x = x0 + 0.18; x < x1 - 0.18; x += 0.34) {
          this.box(x, y0 + 0.2, zTop + 0.005, x + 0.16, y0 + 0.78, zTop + 0.034, dashRGB, { mat: MAT_PLASTER, group: g });
        }
      }
      if (opts.crosswalkEnd) {
        for (let x = x0 + 0.18; x < x1 - 0.18; x += 0.34) {
          this.box(x, y1 - 0.78, zTop + 0.005, x + 0.16, y1 - 0.2, zTop + 0.034, dashRGB, { mat: MAT_PLASTER, group: g });
        }
      }
    }
  }

  /**
   * Coche / Taxi madrileño (blanco con franja roja diagonal) / Autobús urbano azul con faros,
   * haces de luz reales de noche y nieve sutil en el techo cuando nieva.
   */
  vehicle(x, y, z, yaw, type = 'taxi', opts = {}) {
    const g = this.nextGroup();
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const night = opts.nightFactor ?? 0;
    const isSnow = opts.weather === 'snow';
    const withHeadlightPoint = !!opts.emitLight;

    const localBox = (lx0, ly0, lz0, lx1, ly1, lz1, col, mat = MAT_ACTOR, param = 0) => {
      const cx = (lx0 + lx1) * 0.5, cy = (ly0 + ly1) * 0.5;
      const hx = (lx1 - lx0) * 0.5, hy = (ly1 - ly0) * 0.5;
      const wx = x + cx * cos - cy * sin;
      const wy = y + cx * sin + cy * cos;
      this.box(wx - hx, wy - hy, z + lz0, wx + hx, wy + hy, z + lz1, col, { mat, param, group: g, rotZ: yaw });
    };

    const addHeadlightBeams = (frontX, halfW) => {
      if (night <= 0.30) return;
      const inten = Math.min(1.0, (night - 0.25) * 1.32);
      // Dos haces de luz finos y cónicos proyectados delante de los faros sobre el asfalto
      localBox(frontX + 0.04, -halfW - 0.03, 0.015, frontX + 0.78, -halfW + 0.12, 0.06, [255, 240, 178], MAT_EMISSIVE, 0.34 * inten);
      localBox(frontX + 0.04, halfW - 0.12, 0.015, frontX + 0.78, halfW + 0.03, 0.06, [255, 240, 178], MAT_EMISSIVE, 0.34 * inten);
      localBox(frontX + 0.74, -halfW - 0.10, 0.012, frontX + 1.42, halfW + 0.10, 0.04, [255, 234, 162], MAT_EMISSIVE, 0.18 * inten);
      if (withHeadlightPoint) {
        const lx = x + (frontX + 1.15) * cos;
        const ly = y + (frontX + 1.15) * sin;
        this.addLight(lx, ly, z + 0.34, 3.6, [255, 236, 176], 0.95 * inten);
      }
    };

    if (type === 'bus' || type === 'bcn-bus' || type === 'sev-bus' || type === 'val-bus' || type === 'grx-bus' || type === 'dbus' || type === 'tol-bus' || type === 'zaz-bus' || type === 'scq-bus' || type === 'tram') {
      const busCol = type === 'bcn-bus' ? [204, 44, 48]
        : type === 'sev-bus' ? [232, 118, 38]
        : type === 'val-bus' ? [196, 36, 46]
        : type === 'grx-bus' ? [216, 46, 52]
        : type === 'dbus' ? [42, 148, 122]
        : type === 'tol-bus' ? [184, 52, 48]
        : type === 'zaz-bus' ? [208, 42, 44]
        : type === 'scq-bus' ? [46, 116, 198]
        : type === 'tram' ? [56, 152, 92]
        : [42, 118, 212];
      const halfLen = type === 'tram' ? 1.18 : 0.88;
      localBox(-halfLen, -0.34, 0.08, halfLen, 0.34, 0.64, busCol, MAT_ACTOR);
      if (type === 'val-bus' || type === 'grx-bus' || type === 'dbus' || type === 'tol-bus' || type === 'zaz-bus' || type === 'scq-bus') {
        const stripeCol = type === 'dbus' ? [46, 108, 194] : type === 'tol-bus' ? [238, 194, 72] : [244, 242, 238];
        localBox(-halfLen + 0.02, -0.352, 0.22, halfLen - 0.02, 0.352, 0.31, stripeCol, MAT_ACTOR);
      }
      localBox(-halfLen + 0.06, -0.35, 0.34, halfLen - 0.06, 0.35, 0.56, [186, 224, 248], MAT_GLASS, 0.9);
      localBox(-halfLen + 0.04, -0.30, 0.64, halfLen - 0.04, 0.30, 0.70, isSnow ? [242, 248, 255] : [238, 242, 248], MAT_ACTOR);
      localBox(halfLen - 0.02, -0.26, 0.16, halfLen + 0.05, -0.14, 0.28, [255, 248, 202], MAT_EMISSIVE, 0.95);
      localBox(halfLen - 0.02, 0.14, 0.16, halfLen + 0.05, 0.26, 0.28, [255, 248, 202], MAT_EMISSIVE, 0.95);
      localBox(-halfLen - 0.05, -0.26, 0.16, -halfLen + 0.02, -0.14, 0.28, [242, 54, 48], MAT_EMISSIVE, 0.82);
      localBox(-halfLen - 0.05, 0.14, 0.16, -halfLen + 0.02, 0.26, 0.28, [242, 54, 48], MAT_EMISSIVE, 0.82);
      addHeadlightBeams(halfLen + 0.04, 0.22);
      return;
    }

    const isMadTaxi = type === 'taxi';
    const isBcnTaxi = type === 'bcn-taxi';
    const isSevTaxi = type === 'sev-taxi';
    const isGrxTaxi = type === 'grx-taxi';
    const isValTaxi = type === 'val-taxi';
    const bodyRGB = (isMadTaxi || isSevTaxi || isGrxTaxi || isValTaxi)
      ? [244, 242, 238]
      : isBcnTaxi ? [34, 38, 46]
      : type === 'red' ? [198, 64, 58]
      : type === 'navy' ? [56, 82, 128]
      : type === 'ochre' ? [216, 166, 68]
      : [152, 162, 174];

    localBox(-0.46, -0.26, 0.02, 0.46, 0.26, 0.14, [38, 42, 48], MAT_ACTOR);
    localBox(-0.50, -0.28, 0.10, 0.50, 0.28, 0.30, bodyRGB, MAT_ACTOR);
    localBox(-0.24, -0.24, 0.30, 0.22, 0.24, 0.48, [168, 212, 240], MAT_GLASS, 0.8);
    localBox(-0.22, -0.22, 0.47, 0.20, 0.22, 0.52, isSnow ? [242, 248, 255] : bodyRGB, MAT_ACTOR);

    if (isMadTaxi) {
      localBox(-0.08, -0.295, 0.14, 0.14, 0.295, 0.27, [214, 42, 46], MAT_ACTOR);
      localBox(-0.04, -0.09, 0.52, 0.06, 0.09, 0.59, [96, 244, 132], MAT_EMISSIVE, 0.78);
    } else if (isSevTaxi) {
      // Franja amarilla característica del taxi de Sevilla + piloto verde
      localBox(-0.10, -0.295, 0.14, 0.14, 0.295, 0.27, [242, 196, 44], MAT_ACTOR);
      localBox(-0.04, -0.09, 0.52, 0.06, 0.09, 0.59, [96, 244, 132], MAT_EMISSIVE, 0.78);
    } else if (isGrxTaxi) {
      // Franja verde característica del taxi de Granada + piloto verde
      localBox(-0.12, -0.295, 0.14, 0.14, 0.295, 0.27, [48, 162, 78], MAT_ACTOR);
      localBox(-0.04, -0.09, 0.52, 0.06, 0.09, 0.59, [96, 244, 132], MAT_EMISSIVE, 0.78);
    } else if (isValTaxi) {
      // Taxi blanco valenciano con piloto verde + detalle azul
      localBox(-0.08, -0.295, 0.15, 0.10, 0.295, 0.24, [42, 118, 206], MAT_ACTOR);
      localBox(-0.04, -0.09, 0.52, 0.06, 0.09, 0.59, [96, 244, 132], MAT_EMISSIVE, 0.78);
    } else if (isBcnTaxi) {
      // Puertas amarillas icónicas del taxi de Barcelona + piloto verde en el techo
      localBox(-0.22, -0.295, 0.12, 0.22, 0.295, 0.30, [244, 202, 42], MAT_ACTOR);
      localBox(-0.04, -0.09, 0.52, 0.06, 0.09, 0.59, [96, 244, 132], MAT_EMISSIVE, 0.78);
    }

    localBox(0.48, -0.23, 0.15, 0.54, -0.11, 0.25, [255, 246, 192], MAT_EMISSIVE, 0.96);
    localBox(0.48, 0.11, 0.15, 0.54, 0.23, 0.25, [255, 246, 192], MAT_EMISSIVE, 0.96);
    localBox(-0.54, -0.23, 0.15, -0.48, -0.11, 0.25, [238, 48, 46], MAT_EMISSIVE, 0.82);
    localBox(-0.54, 0.11, 0.15, -0.48, 0.23, 0.25, [238, 48, 46], MAT_EMISSIVE, 0.82);
    addHeadlightBeams(0.53, 0.18);
  }

  /**
   * Peatón voxel animado adaptado al clima:
   * - Sol: ropa ligera colorida
   * - Lluvia: chubasquero + paraguas 3D abierto de colores
   * - Nieve: abrigo largo de invierno + bufanda + gorro de lana con pompón
   */
  pedestrian(x, y, z, yaw, phase, coatRGB, pantsRGB = [56, 64, 84], hairRGB = [62, 44, 34], weather = 'clear') {
    const g = this.nextGroup();
    const swing = Math.sin(phase) * 0.09;
    const bob = Math.abs(Math.sin(phase)) * 0.04;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const P = (f, r) => [x + f * cos - r * sin, y + f * sin + r * cos];

    const isSnow = weather === 'snow';
    const isRain = weather === 'rain' || weather === 'storm';

    const [l1x, l1y] = P(swing, -0.06);
    const [l2x, l2y] = P(-swing, 0.06);
    const legCol = isSnow ? [42, 46, 58] : pantsRGB;
    this.box(l1x - 0.045, l1y - 0.045, z, l1x + 0.045, l1y + 0.045, z + 0.22, legCol, { mat: MAT_ACTOR, group: g });
    this.box(l2x - 0.045, l2y - 0.045, z, l2x + 0.045, l2y + 0.045, z + 0.22, legCol, { mat: MAT_ACTOR, group: g });

    // Torso (más abrigado y largo si nieva)
    const torsoCol = isSnow
      ? [Math.round(coatRGB[0] * 0.72), Math.round(coatRGB[1] * 0.72), Math.round(coatRGB[2] * 0.78)]
      : coatRGB;
    const torsoW = isSnow ? 0.12 : 0.10;
    const torsoZ0 = isSnow ? 0.15 : 0.21;
    this.box(x - torsoW, y - torsoW, z + torsoZ0 + bob, x + torsoW, y + torsoW, z + 0.49 + bob, torsoCol, {
      mat: MAT_ACTOR, group: g, rotZ: yaw,
    });

    // Bufanda cálida en invierno
    if (isSnow) {
      const scarfCol = (coatRGB[0] > 160) ? [242, 236, 220] : [214, 62, 58];
      this.box(x - 0.115, y - 0.115, z + 0.44 + bob, x + 0.115, y + 0.115, z + 0.51 + bob, scarfCol, {
        mat: MAT_ACTOR, group: g, rotZ: yaw,
      });
    }

    // Cabeza
    this.box(x - 0.08, y - 0.08, z + 0.49 + bob, x + 0.08, y + 0.08, z + 0.64 + bob, [238, 198, 166], {
      mat: MAT_ACTOR, group: g, rotZ: yaw,
    });

    if (isSnow) {
      // Gorro de lana + pompón blanco
      const hatCol = (coatRGB[2] > 150) ? [228, 76, 68] : [58, 118, 188];
      this.box(x - 0.095, y - 0.095, z + 0.60 + bob, x + 0.095, y + 0.095, z + 0.72 + bob, hatCol, {
        mat: MAT_ACTOR, group: g, rotZ: yaw,
      });
      this.box(x - 0.045, y - 0.045, z + 0.72 + bob, x + 0.045, y + 0.045, z + 0.79 + bob, [246, 248, 252], {
        mat: MAT_ACTOR, group: g,
      });
    } else {
      this.box(x - 0.085, y - 0.085, z + 0.60 + bob, x + 0.085, y + 0.085, z + 0.67 + bob, hairRGB, {
        mat: MAT_ACTOR, group: g, rotZ: yaw,
      });
    }

    // Paraguas 3D colorido abierto cuando llueve
    if (isRain) {
      const umbColors = [
        [226, 62, 58], [244, 194, 52], [58, 138, 218],
        [72, 174, 108], [234, 112, 162], [240, 236, 224],
      ];
      const uCol = umbColors[((coatRGB[0] + coatRGB[1]) | 0) % umbColors.length];
      const [ux, uy] = P(0.04, 0.09);
      this.box(ux - 0.02, uy - 0.02, z + 0.36 + bob, ux + 0.02, uy + 0.02, z + 0.84 + bob, [48, 52, 60], { mat: MAT_METAL, group: g });
      this.pyramid(ux, uy, z + 0.78 + bob, z + 0.98 + bob, 0.30, 0.30, uCol, { mat: MAT_ACTOR, group: g });
    }
  }

  /**
   * Barquita de remos del Retiro con dos tripulantes.
   */
  rowboat(x, y, z, yaw, time, hullRGB = [178, 92, 54]) {
    const g = this.nextGroup();
    const bob = Math.sin(time * 2.8 + x) * 0.025;
    this.box(x - 0.42, y - 0.18, z + bob, x + 0.42, y + 0.18, z + 0.15 + bob, hullRGB, {
      mat: MAT_ACTOR, topColor: [214, 174, 128], rotZ: yaw, group: g,
    });
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const p1x = x - 0.12 * cos, p1y = y - 0.12 * sin;
    this.box(p1x - 0.08, p1y - 0.08, z + 0.14 + bob, p1x + 0.08, p1y + 0.08, z + 0.34 + bob, [236, 98, 86], { mat: MAT_ACTOR, group: g });
    this.box(p1x - 0.06, p1y - 0.06, z + 0.34 + bob, p1x + 0.06, p1y + 0.06, z + 0.45 + bob, [240, 200, 168], { mat: MAT_ACTOR, group: g });
    const p2x = x + 0.15 * cos, p2y = y + 0.15 * sin;
    this.box(p2x - 0.08, p2y - 0.08, z + 0.14 + bob, p2x + 0.08, p2y + 0.08, z + 0.32 + bob, [74, 146, 212], { mat: MAT_ACTOR, group: g });
    this.box(p2x - 0.06, p2y - 0.06, z + 0.32 + bob, p2x + 0.06, p2y + 0.06, z + 0.43 + bob, [240, 200, 168], { mat: MAT_ACTOR, group: g });
    this.boatWake(x, y, z + 0.02, yaw, time, 0.95);
  }

  /**
   * Estela de espuma pixel-art en V detrás de barcos, veleros y barquitas.
   */
  boatWake(x, y, z, yaw, time, len = 1.45) {
    const g = this.nextGroup();
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    for (let k = 0; k < 4; k++) {
      const u = ((time * 1.15 + k * 0.25) % 1);
      const back = 0.55 + u * len;
      const spread = 0.16 + u * 0.42;
      const sz = 0.095 * (1 - u * 0.55);
      const col = u < 0.45 ? [232, 248, 255] : [164, 224, 242];
      for (const sgn of [-1, 1]) {
        const wx = x - cos * back - sin * spread * sgn;
        const wy = y - sin * back + cos * spread * sgn;
        this.box(wx - sz, wy - sz, z, wx + sz, wy + sz, z + 0.035, col, { mat: MAT_EMISSIVE, param: 0.28 * (1 - u), group: g });
      }
    }
  }

  /**
   * Olas con espuma blanca rompiendo contra la orilla o acantilados (Peine del Viento, La Concha, Zurriola).
   */
  waveSplash(cx, cy, z, time, dirX = 0, dirY = -1, width = 2.4, boost = 0) {
    const g = this.nextGroup();
    const len = Math.hypot(dirX, dirY) || 1;
    const dx = dirX / len, dy = dirY / len;
    const px = -dy, py = dx;
    const cycle = (time * (0.62 + boost * 0.35) + (cx * 0.13 + cy * 0.17)) % 1;
    // Cresta de espuma avanzando hacia la roca/orilla
    const adv = -1.15 + cycle * 1.25;
    const count = 6;
    for (let i = 0; i < count; i++) {
      const f = (i / (count - 1) - 0.5) * width;
      const wx = cx + px * f + dx * adv;
      const wy = cy + py * f + dy * adv;
      const h = (cycle > 0.68 ? Math.sin(((cycle - 0.68) / 0.32) * Math.PI) * (0.48 + boost * 0.35) : 0.08);
      const sz = 0.14 + (cycle > 0.72 ? 0.06 : 0);
      const col = cycle > 0.68 ? [242, 250, 255] : [184, 234, 248];
      this.box(wx - sz, wy - sz, z, wx + sz, wy + sz, z + 0.06 + h * (0.6 + 0.4 * Math.sin(i * 1.7 + time * 4)), col, {
        mat: MAT_EMISSIVE, param: cycle > 0.68 ? 0.42 : 0.22, group: g,
      });
    }
  }

  /**
   * Surfista voxel deslizando sobre una ola (Zurriola, San Sebastián).
   */
  surfer(x, y, z, yaw, time, boardRGB = [244, 198, 48]) {
    const g = this.nextGroup();
    const bob = Math.sin(time * 4.2 + x) * 0.04;
    this.box(x - 0.36, y - 0.12, z + bob, x + 0.36, y + 0.12, z + 0.06 + bob, boardRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
    this.box(x - 0.08, y - 0.08, z + 0.06 + bob, x + 0.08, y + 0.08, z + 0.42 + bob, [36, 42, 54], { mat: MAT_ACTOR, rotZ: yaw, group: g });
    this.box(x - 0.07, y - 0.07, z + 0.42 + bob, x + 0.07, y + 0.07, z + 0.55 + bob, [238, 198, 166], { mat: MAT_ACTOR, group: g });
    this.boatWake(x, y, z + 0.01, yaw, time, 0.85);
  }

  /**
   * Peregrino del Camino de Santiago animado (mochila, sombrero de ala ancha y bordón).
   */
  pilgrim(x, y, z, yaw, phase, coatRGB = [62, 134, 188], weather = 'clear') {
    this.pedestrian(x, y, z, yaw, phase, coatRGB, [76, 68, 56], [84, 62, 44], weather);
    const g = this.nextGroup();
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const bob = Math.abs(Math.sin(phase)) * 0.04;
    // Mochila de peregrino a la espalda
    const bx = x - cos * 0.14, by = y - sin * 0.14;
    this.box(bx - 0.09, by - 0.09, z + 0.24 + bob, bx + 0.09, by + 0.09, z + 0.52 + bob, [212, 92, 48], { mat: MAT_ACTOR, rotZ: yaw, group: g });
    // Bordón (bastón largo) en la mano derecha
    const sx = x + cos * 0.08 + sin * 0.15, sy = y + sin * 0.08 - cos * 0.15;
    this.box(sx - 0.02, sy - 0.02, z + 0.02, sx + 0.02, sy + 0.02, z + 0.78 + bob, [146, 102, 58], { mat: MAT_STONE, group: g });
    // Sombrero de peregrino si no lleva paraguas ni gorro de nieve
    if (weather === 'clear') {
      this.box(x - 0.14, y - 0.14, z + 0.63 + bob, x + 0.14, y + 0.14, z + 0.68 + bob, [122, 92, 64], { mat: MAT_ACTOR, rotZ: yaw, group: g });
    }
  }

  /**
   * Columnata micro-arquitectónica con columnas esbeltas y cornisa superior.
   */
  colonnade(x0, y0, x1, y1, z0, z1, count, rgb, opts = {}) {
    const g = opts.group ?? this.nextGroup();
    const colW = opts.colW ?? 0.14;
    const mat = opts.mat ?? MAT_STONE;
    for (let i = 0; i < count; i++) {
      const u = count <= 1 ? 0.5 : i / (count - 1);
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      this.box(cx - colW * 0.5, cy - colW * 0.5, z0, cx + colW * 0.5, cy + colW * 0.5, z1 - 0.18, rgb, { mat, group: g });
    }
    const minX = Math.min(x0, x1) - colW * 0.7, maxX = Math.max(x0, x1) + colW * 0.7;
    const minY = Math.min(y0, y1) - colW * 0.7, maxY = Math.max(y0, y1) + colW * 0.7;
    this.box(minX, minY, z1 - 0.18, maxX, maxY, z1, rgb, { mat, group: g });
  }

  /**
   * Escalinata monumental escalonada (Obradoiro, plazas, templos).
   */
  staircase(x0, y0, x1, y1, z0, z1, steps, dir = '+y', rgb = [226, 218, 202], opts = {}) {
    const g = opts.group ?? this.nextGroup();
    for (let i = 0; i < steps; i++) {
      const u0 = i / steps;
      const u1 = (i + 1) / steps;
      const zt = z0 + (z1 - z0) * u1;
      if (dir === '+y') {
        this.box(x0, y0 + (y1 - y0) * u0, z0, x1, y1, zt, rgb, { mat: MAT_STONE, group: g });
      } else if (dir === '-y') {
        this.box(x0, y0, z0, x1, y1 - (y1 - y0) * u0, zt, rgb, { mat: MAT_STONE, group: g });
      } else if (dir === '+x') {
        this.box(x0 + (x1 - x0) * u0, y0, z0, x1, y1, zt, rgb, { mat: MAT_STONE, group: g });
      } else {
        this.box(x0, y0, z0, x1 - (x1 - x0) * u0, y1, zt, rgb, { mat: MAT_STONE, group: g });
      }
    }
  }

  /**
   * Puesto de mercado pixel art para micro-detalle en plazas.
   */
  marketStall(x, y, z, canopyRGB = [224, 68, 58]) {
    const g = this.nextGroup();
    this.box(x - 0.45, y - 0.32, z, x + 0.45, y + 0.32, z + 0.36, [172, 128, 78], { mat: MAT_STONE, group: g });
    this.box(x - 0.42, y - 0.28, z + 0.36, x - 0.36, y - 0.22, z + 0.92, [92, 96, 106], { mat: MAT_METAL, group: g });
    this.box(x + 0.36, y - 0.28, z + 0.36, x + 0.42, y - 0.22, z + 0.92, [92, 96, 106], { mat: MAT_METAL, group: g });
    this.box(x - 0.42, y + 0.22, z + 0.36, x - 0.36, y + 0.28, z + 0.92, [92, 96, 106], { mat: MAT_METAL, group: g });
    this.box(x + 0.36, y + 0.22, z + 0.36, x + 0.42, y + 0.28, z + 0.92, [92, 96, 106], { mat: MAT_METAL, group: g });
    this.box(x - 0.52, y - 0.38, z + 0.88, x + 0.52, y + 0.38, z + 1.02, canopyRGB, { mat: MAT_ACTOR, group: g });
  }

  /**
   * Velero mediterráneo animado para Port Vell y la Barceloneta.
   */
  sailboat(x, y, z, yaw, time, hullRGB = [238, 240, 244], sailRGB = [250, 246, 236]) {
    const g = this.nextGroup();
    const bob = Math.sin(time * 2.4 + x * 0.8) * 0.035;
    this.box(x - 0.56, y - 0.22, z + bob, x + 0.56, y + 0.22, z + 0.20 + bob, hullRGB, {
      mat: MAT_ACTOR, topColor: [186, 144, 98], rotZ: yaw, group: g,
    });
    // Mástil + vela blanca triangular/escalonada
    this.box(x - 0.035, y - 0.035, z + 0.20 + bob, x + 0.035, y + 0.035, z + 1.48 + bob, [216, 218, 224], { mat: MAT_METAL, group: g });
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    for (let k = 0; k < 4; k++) {
      const len = 0.44 - k * 0.09;
      const sx = x - cos * (len * 0.45), sy = y - sin * (len * 0.45);
      this.box(sx - len * 0.5, sy - 0.04, z + 0.38 + k * 0.26 + bob, sx + len * 0.5, sy + 0.04, z + 0.64 + k * 0.26 + bob, sailRGB, {
        mat: MAT_ACTOR, rotZ: yaw, group: g,
      });
    }
    this.boatWake(x, y, z + 0.02, yaw, time, 1.35);
  }

  /**
   * Barco fluvial turístico iluminado para el Guadalquivir y la Ría de Bilbao.
   */
  riverboat(x, y, z, yaw, time, hullRGB = [242, 244, 248], stripeRGB = [208, 56, 52], nightFactor = 0) {
    const g = this.nextGroup();
    const bob = Math.sin(time * 2.5 + x * 0.7) * 0.03;
    this.box(x - 0.88, y - 0.32, z + bob, x + 0.88, y + 0.32, z + 0.22 + bob, hullRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
    this.box(x - 0.86, y - 0.33, z + 0.14 + bob, x + 0.86, y + 0.33, z + 0.22 + bob, stripeRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
    this.box(x - 0.55, y - 0.26, z + 0.22 + bob, x + 0.52, y + 0.26, z + 0.50 + bob, [178, 218, 242], {
      mat: nightFactor > 0.35 ? MAT_EMISSIVE : MAT_GLASS, param: nightFactor > 0.35 ? 0.55 * nightFactor : 0.7, rotZ: yaw, group: g,
    });
    this.box(x - 0.58, y - 0.28, z + 0.50 + bob, x + 0.55, y + 0.28, z + 0.58 + bob, hullRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
    this.boatWake(x, y, z + 0.02, yaw, time, 1.85);
  }

  /**
   * Barca tradicional albuferenca (madera estrecha + barquero con pértiga).
   */
  albuferaBoat(x, y, z, yaw, time) {
    const g = this.nextGroup();
    const bob = Math.sin(time * 2.4 + x) * 0.022;
    this.box(x - 0.72, y - 0.18, z + bob, x + 0.72, y + 0.18, z + 0.14 + bob, [132, 82, 46], {
      mat: MAT_ACTOR, topColor: [176, 128, 78], rotZ: yaw, group: g,
    });
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const bx = x - 0.36 * cos, by = y - 0.36 * sin;
    this.box(bx - 0.08, by - 0.08, z + 0.14 + bob, bx + 0.08, by + 0.08, z + 0.42 + bob, [242, 238, 224], { mat: MAT_ACTOR, group: g });
    this.box(bx - 0.06, by - 0.06, z + 0.42 + bob, bx + 0.06, by + 0.06, z + 0.54 + bob, [238, 198, 162], { mat: MAT_ACTOR, group: g });
    // Sombrero de paja + pértiga
    this.box(bx - 0.12, by - 0.12, z + 0.53 + bob, bx + 0.12, by + 0.12, z + 0.58 + bob, [236, 206, 126], { mat: MAT_ACTOR, group: g });
    const tilt = Math.sin(time * 2.2) * 0.18;
    this.box(bx + 0.06, by + 0.12, z + 0.02 + bob, bx + 0.11, by + 0.17, z + 0.96 + bob, [196, 152, 92], { mat: MAT_ACTOR, skewX: tilt, group: g });
    this.boatWake(x, y, z + 0.02, yaw, time, 1.15);
  }

  /**
   * Ave / gaviota voxel 3D planeando con aleteo suave.
   */
  bird(x, y, z, yaw, phase, bodyRGB = [246, 248, 252], wingTipRGB = [178, 188, 204]) {
    const g = this.nextGroup();
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const flap = Math.sin(phase) * 0.11;
    // Cuerpo
    this.box(x - 0.16, y - 0.06, z - 0.04, x + 0.16, y + 0.06, z + 0.05, bodyRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
    // Ala izquierda y derecha animadas
    const lx = x - sin * 0.22, ly = y + cos * 0.22;
    const rx = x + sin * 0.22, ry = y - cos * 0.22;
    this.box(lx - 0.09, ly - 0.14, z + flap, lx + 0.09, ly + 0.14, z + 0.06 + flap, wingTipRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
    this.box(rx - 0.09, ry - 0.14, z + flap, rx + 0.09, ry + 0.14, z + 0.06 + flap, wingTipRGB, { mat: MAT_ACTOR, rotZ: yaw, group: g });
  }

  /**
   * Bandada de aves voxel sobrevolando en círculos/ochos una zona de la ciudad.
   */
  birdFlock(cx, cy, cz, radius, time, count = 4, speed = 0.42, seed = 0) {
    for (let i = 0; i < count; i++) {
      const ang = time * speed + seed + i * (Math.PI * 2 / count) * 0.38;
      const r = radius * (0.82 + 0.18 * Math.sin(time * 0.7 + i * 2.1));
      const bx = cx + Math.cos(ang) * r;
      const by = cy + Math.sin(ang) * r * 0.78;
      const bz = cz + Math.sin(time * 1.4 + i * 1.7) * 0.55;
      const dx = -Math.sin(ang) * r;
      const dy = Math.cos(ang) * r * 0.78;
      const yaw = Math.atan2(dy, dx);
      this.bird(bx, by, bz, yaw, time * 8.5 + i * 1.9);
    }
  }

  /**
   * Chorros parabólicos 3D de fuente de agua (partículas voxel animadas).
   */
  fountainJets(cx, cy, z0, time, radius = 0.65, height = 0.95, count = 6, boost = 0) {
    const g = this.nextGroup();
    const h = height * (1 + boost * 0.45);
    const dropsPerJet = 4;
    for (let j = 0; j < count; j++) {
      const ang = (j / count) * Math.PI * 2 + 0.3;
      const dx = Math.cos(ang) * radius;
      const dy = Math.sin(ang) * radius;
      for (let d = 0; d < dropsPerJet; d++) {
        const u = (time * (1.25 + boost * 0.5) + d / dropsPerJet + j * 0.13) % 1;
        const px = cx + dx * u;
        const py = cy + dy * u;
        const pz = z0 + 4 * h * u * (1 - u);
        const sz = u < 0.75 ? 0.075 : 0.095;
        const col = u > 0.78 ? [232, 248, 255] : [132, 224, 246];
        this.box(px - sz, py - sz, pz - sz, px + sz, py + sz, pz + sz, col, { mat: MAT_EMISSIVE, param: 0.38, group: g });
      }
    }
  }

  /**
   * Espectáculo de fuegos artificiales voxel 3D con luces puntuales reales sobre la ciudad.
   */
  fireworks(time, launches, nightFactor = 1.0) {
    if (nightFactor < 0.15) return;
    const g = this.nextGroup();
    const palettes = [
      [255, 214, 78],
      [255, 84, 128],
      [78, 232, 255],
      [118, 255, 146],
      [255, 138, 64],
      [204, 126, 255],
    ];
    for (let idx = 0; idx < launches.length; idx++) {
      const L = launches[idx];
      const period = L.period || 3.4;
      const localT = (time + (L.offset || idx * 1.13)) % period;
      const col = palettes[(idx + Math.floor((time + (L.offset || 0)) / period)) % palettes.length];
      const riseDur = 0.72;
      const burstDur = 1.65;
      const bx = L.x, by = L.y, zBase = L.z0 || 1.2, zPeak = L.zPeak || 9.2;

      if (localT < riseDur) {
        // Cohete ascendiendo con estela dorada
        const u = localT / riseDur;
        const ez = zBase + (zPeak - zBase) * (1 - (1 - u) * (1 - u));
        this.box(bx - 0.12, by - 0.12, ez - 0.12, bx + 0.12, by + 0.12, ez + 0.16, [255, 244, 192], { mat: MAT_EMISSIVE, param: 1.0, group: g });
        for (let t = 1; t <= 4; t++) {
          const tu = Math.max(0, u - t * 0.055);
          const tz = zBase + (zPeak - zBase) * (1 - (1 - tu) * (1 - tu));
          const s = 0.08 * (1 - t * 0.16);
          this.box(bx - s, by - s, tz - s, bx + s, by + s, tz + s, [255, 188, 86], { mat: MAT_EMISSIVE, param: 0.8 - t * 0.15, group: g });
        }
      } else if (localT < riseDur + burstDur) {
        // Explosión esférica voxel 3D + luz dinámica coloreada iluminando los edificios
        const u = (localT - riseDur) / burstDur;
        const rad = (L.radius || 2.8) * (0.35 + 0.85 * (1 - Math.pow(1 - u, 2.2)));
        const grav = 1.65 * u * u;
        const fade = Math.max(0, 1 - u * u);
        if (fade > 0.08) {
          this.addLight(bx, by, zPeak - grav * 0.5, 13.0, col, 1.40 * fade * nightFactor);
        }
        const rays = 16;
        for (let r = 0; r < rays; r++) {
          const phi = Math.acos(1 - 2 * ((r + 0.5) / rays));
          const theta = Math.PI * (1 + Math.sqrt(5)) * r + idx * 1.7;
          const dx = Math.sin(phi) * Math.cos(theta);
          const dy = Math.sin(phi) * Math.sin(theta);
          const dz = Math.cos(phi);
          const px = bx + dx * rad;
          const py = by + dy * rad;
          const pz = zPeak + dz * rad - grav;
          const sz = (0.12 - u * 0.05);
          if (sz > 0.04) {
            const sparkCol = u < 0.08 ? [255, 250, 224] : col;
            this.box(px - sz, py - sz, pz - sz, px + sz, py + sz, pz + sz, sparkCol, {
              mat: MAT_EMISSIVE, param: Math.max(0.25, fade), group: g,
            });
            // Sub-estela interior
            const px2 = bx + dx * rad * 0.68;
            const py2 = by + dy * rad * 0.68;
            const pz2 = zPeak + dz * rad * 0.68 - grav * 0.72;
            const s2 = sz * 0.65;
            this.box(px2 - s2, py2 - s2, pz2 - s2, px2 + s2, py2 + s2, pz2 + s2, col, {
              mat: MAT_EMISSIVE, param: Math.max(0.18, fade * 0.72), group: g,
            });
          }
        }
      }
    }
  }

  getSlice() {
    return this.data.subarray(0, this.vertCount * FLOATS_PER_VERT);
  }
}

/* =========================== SHADERS GLSL 300 ES =========================== */

const SHADOW_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 aColor;
layout(location=3) in vec3 aMat;

uniform mat4 uLightVP;
uniform vec3 uTileOffset;
uniform float uTime;

void main() {
  vec3 wp = aPos + uTileOffset;
  if (abs(aMat.x - 6.0) < 0.25) {
    float sway = sin(uTime * 1.9 + wp.x * 0.7 + wp.y * 0.5) * 0.045 * max(0.0, wp.z - 0.6);
    wp.x += sway;
  }
  gl_Position = uLightVP * vec4(wp, 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision highp float;
void main() {}`;

const GEOM_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 aColor;
layout(location=3) in vec3 aMat;

uniform mat4 uVP;
uniform mat4 uLightVP;
uniform vec3 uTileOffset;
uniform float uTime;
uniform vec3 uCamForward;
uniform float uReflectZ;

out vec3 vWorldPos;
out vec3 vNormal;
out vec3 vColor;
out vec3 vMat;
out vec4 vLightPos;
out float vLinearDepth;
out float vOrigZ;

void main() {
  vec3 origWp = aPos + uTileOffset;
  if (abs(aMat.x - 6.0) < 0.25) {
    float sway = sin(uTime * 1.9 + origWp.x * 0.7 + origWp.y * 0.5) * 0.045 * max(0.0, origWp.z - 0.6);
    origWp.x += sway;
  }
  vOrigZ = origWp.z;
  vec3 wp = origWp;
  if (uReflectZ > -100.0) {
    wp.z = 2.0 * uReflectZ - origWp.z;
  }
  vWorldPos = origWp;
  vNormal = normalize(aNormal);
  vColor = aColor;
  vMat = aMat;
  vLightPos = uLightVP * vec4(origWp, 1.0);
  vLinearDepth = dot(wp, uCamForward);
  gl_Position = uVP * vec4(wp, 1.0);
}`;

const GEOM_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec3 vColor;
in vec3 vMat;
in vec4 vLightPos;
in float vLinearDepth;
in float vOrigZ;

layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outNormal;
layout(location=2) out vec4 outMeta;

uniform sampler2D uShadowMap;
uniform float uTime;
uniform float uReflectZ;
uniform vec3 uSunDir;
uniform float uAmbient;
uniform float uDiffuse;
uniform vec3 uShadowTint;
uniform float uShadowShift;
uniform vec3 uHighlightTint;
uniform float uHighlightShift;
uniform vec3 uCastShadowMul;
uniform float uShadowStrength;
uniform float uLightBoost;
uniform float uEmissiveGlow;
uniform float uNightFactor;
uniform float uSnowAmount;
uniform float uRainAmount;

uniform int uLightCount;
uniform vec4 uLightPosRad[64];
uniform vec4 uLightColInt[64];

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  int idx = y * 4 + x;
  const float m[16] = float[16](
    0.0, 8.0, 2.0, 10.0,
    12.0, 4.0, 14.0, 6.0,
    3.0, 11.0, 1.0, 9.0,
    15.0, 7.0, 13.0, 5.0
  );
  return (m[idx] + 0.5) / 16.0;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float sampleShadow(vec4 lp, vec3 n, float bayerVal) {
  if (uShadowStrength <= 0.05) return 0.0;
  vec3 proj = lp.xyz / lp.w * 0.5 + 0.5;
  if (proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0 || proj.z > 1.0) return 0.0;
  float ndl = max(0.0, dot(n, uSunDir));
  float bias = max(0.0014, 0.0038 * (1.0 - ndl));
  vec2 texel = vec2(1.0 / 2048.0);
  float sum = 0.0;
  sum += (proj.z - bias > texture(uShadowMap, proj.xy + vec2(-0.5, -0.5) * texel).r) ? 1.0 : 0.0;
  sum += (proj.z - bias > texture(uShadowMap, proj.xy + vec2( 0.5, -0.5) * texel).r) ? 1.0 : 0.0;
  sum += (proj.z - bias > texture(uShadowMap, proj.xy + vec2(-0.5,  0.5) * texel).r) ? 1.0 : 0.0;
  sum += (proj.z - bias > texture(uShadowMap, proj.xy + vec2( 0.5,  0.5) * texel).r) ? 1.0 : 0.0;
  float soft = sum * 0.25;
  // Borde de sombra dithered muy fino al estilo pixel-art depurado
  return (soft > 0.75) ? 1.0 : (soft > 0.20 && bayerVal < soft ? 1.0 : 0.0);
}

void main() {
  vec3 n = normalize(vNormal);
  int mat = int(vMat.x + 0.5);
  bool isReflPass = uReflectZ > -100.0;
  if (isReflPass && (vOrigZ < uReflectZ + 0.03 || mat == 5 || n.z > 0.88)) discard;
  float param = vMat.y;
  float bv = bayer4(gl_FragCoord.xy);
  vec3 albedo = vColor;
  float emissive = 0.0;

  // 1. Texturas micro-arquitectónicas limpias en espacio mundo (cero ruido arenoso)
  if (mat == 1) {
    // Ladrillo madrileño / neomudéjar nítido
    float uCoord = abs(n.x) > 0.5 ? vWorldPos.y : vWorldPos.x;
    float row = floor(vWorldPos.z * 5.2);
    float col = floor(uCoord * 2.8 + mod(row, 2.0) * 0.5);
    float fz = fract(vWorldPos.z * 5.2);
    float fu = fract(uCoord * 2.8 + mod(row, 2.0) * 0.5);
    bool mortar = (abs(n.z) < 0.7) && (fz < 0.11 || fu < 0.07);
    float tone = (hash21(vec2(col, row)) - 0.5) * 0.11;
    albedo *= mortar ? 0.80 : (1.0 + tone);
  } else if (mat == 2) {
    // Pizarra / teja en tejados madrileños
    float u = vWorldPos.x * 3.8 + vWorldPos.y * 3.8;
    float row = floor(vWorldPos.z * 5.8);
    float tileTone = (hash21(vec2(floor(u), row)) - 0.5) * 0.12;
    float seam = fract(vWorldPos.z * 5.8) < 0.10 ? -0.10 : 0.0;
    albedo *= (1.0 + tileTone + seam);
  } else if (mat == 3) {
    // Asfalto / calzada limpia con micro-adoquín discreto
    vec2 g = floor(vWorldPos.xy * 4.0);
    float v = (hash21(g) - 0.5) * 0.06;
    albedo *= (1.0 + v);
  } else if (mat == 0 && abs(n.z) > 0.8) {
    // Suelos de plaza/piedra con losas de granito muy finas
    vec2 tile = floor(vWorldPos.xy * 1.6);
    vec2 f = fract(vWorldPos.xy * 1.6);
    float seam = (f.x < 0.045 || f.y < 0.045) ? -0.055 : 0.0;
    float v = (hash21(tile) - 0.5) * 0.05;
    albedo *= (1.0 + v + seam);
  } else if (mat == 4) {
    // Ventanas arquitectónicas individuales: reflejo de día, interiores cálidos al anochecer
    float litProb = mix(0.06, 0.72, uNightFactor);
    bool isLit = param < litProb;
    if (isLit && uNightFactor > 0.18) {
      float flicker = 0.94 + 0.06 * sin(uTime * 2.1 + param * 40.0);
      vec3 warmWin = mix(vec3(0.98, 0.74, 0.32), vec3(1.0, 0.90, 0.62), fract(param * 7.3));
      albedo = mix(albedo, warmWin, smoothstep(0.18, 0.72, uNightFactor) * flicker);
      emissive = smoothstep(0.24, 0.88, uNightFactor) * 0.48;
    } else {
      float glint = sin((vWorldPos.x + vWorldPos.y + vWorldPos.z * 1.6) * 4.5);
      albedo += vec3(0.10, 0.14, 0.18) * step(0.55, glint) * (1.0 - uNightFactor * 0.55);
    }
  } else if (mat == 11) {
    // Muro cortina / bóveda acristalada (Torres KIO, Atocha): retícula fina de ventanas con oficinas encendidas aleatorias
    float uC = abs(n.x) > 0.5 ? vWorldPos.y : vWorldPos.x;
    vec2 pane = floor(vec2(uC * 2.4, vWorldPos.z * 2.1));
    vec2 fPane = fract(vec2(uC * 2.4, vWorldPos.z * 2.1));
    bool mullion = (fPane.x < 0.14 || fPane.y < 0.16);
    if (mullion) {
      albedo *= 0.52;
    } else {
      float seed = hash21(pane + vec2(param * 19.0, 7.3));
      // param > 0.5 indica bóveda tipo Atocha (brillo cálido suave interior), <= 0.5 oficinas Torres KIO
      if (param > 0.5) {
        vec3 warmVault = vec3(0.88, 0.74, 0.52);
        albedo = mix(albedo, warmVault, uNightFactor * 0.42);
        emissive = uNightFactor * 0.18;
      } else if (uNightFactor > 0.20 && seed < 0.42) {
        vec3 office = mix(vec3(0.96, 0.78, 0.42), vec3(0.76, 0.92, 1.0), step(0.32, seed));
        albedo = mix(albedo, office, smoothstep(0.20, 0.75, uNightFactor) * 0.85);
        emissive = smoothstep(0.25, 0.85, uNightFactor) * 0.36;
      } else {
        float glint = sin((vWorldPos.x + vWorldPos.y + vWorldPos.z * 1.4) * 3.8);
        albedo += vec3(0.08, 0.12, 0.16) * step(0.50, glint) * (1.0 - uNightFactor * 0.45);
      }
    }
  } else if (mat == 5) {
    // Agua viva (Retiro, Cibeles, Sabatini) con ondas turquesas y destellos pixelados
    float wave = sin(vWorldPos.x * 3.4 + uTime * 2.2) * cos(vWorldPos.y * 3.8 - uTime * 1.8);
    float ripple = sin((vWorldPos.x + vWorldPos.y) * 4.8 + uTime * 2.6);
    albedo += vec3(0.04, 0.08, 0.11) * wave;
    if (ripple > 0.80 && bv < 0.72) {
      albedo = mix(albedo, vec3(0.92, 0.98, 1.0), 0.52);
      emissive = 0.12;
    }
  } else if (mat == 6) {
    // Follaje con racimos de hojas limpios
    vec3 cell = floor(vWorldPos * 3.4);
    float lf = (hash21(cell.xy + cell.z * 13.7) - 0.5) * 0.14;
    albedo *= (1.0 + lf);
  } else if (mat == 7) {
    // Emisivos puros (farolas, neones, reloj, faros, balizas, fuegos artificiales)
    float pulse = 0.92 + 0.08 * sin(uTime * 3.5 + vWorldPos.x + vWorldPos.y);
    float boost = max(0.85, uEmissiveGlow * max(0.5, param) * pulse);
    outColor = vec4(clamp(albedo * boost, 0.0, 1.0), isReflPass ? 1.0 : clamp(0.45 + param * 0.55, 0.0, 1.0));
    outNormal = vec4(n * 0.5 + 0.5, 1.0);
    float nd = clamp((vLinearDepth + 50.0) / 100.0, 0.0, 0.9999);
    float dHi = floor(nd * 255.0) / 255.0;
    float dLo = fract(nd * 255.0);
    outMeta = vec4(dHi, dLo, float(mat) / 16.0, vMat.z);
    return;
  }

  // 1b. Clima dinámico real sobre la arquitectura (nieve acumulada en tejados/árboles/plazas o asfalto mojado con reflejos)
  if (uSnowAmount > 0.05 && mat != 5 && mat != 4 && mat != 8) {
    float upMask = smoothstep(0.50, 0.78, n.z);
    if (upMask > 0.01) {
      float patchNoise = hash21(floor(vWorldPos.xy * 2.2));
      // Las calzadas conservan rodadas oscuras limpias de coches; tejados, árboles y plazas se cubren de nieve
      float snowCover = (mat == 3)
        ? upMask * uSnowAmount * 0.28 * step(0.55, patchNoise)
        : (mat == 2 || mat == 6)
          ? upMask * uSnowAmount * 0.94
          : upMask * uSnowAmount * (0.72 + 0.22 * patchNoise);
      if (snowCover > 0.12 && (snowCover > 0.75 || bv < snowCover)) {
        vec3 snowRGB = vec3(0.92, 0.96, 1.00);
        albedo = mix(albedo, snowRGB, clamp(snowCover * 1.15, 0.0, 0.94));
      }
    }
  } else if (uRainAmount > 0.05 && n.z > 0.75 && (mat == 3 || mat == 0 || mat == 2)) {
    // Superficies mojadas más oscuras + pequeños charcos brillantes
    float puddle = hash21(floor(vWorldPos.xy * 1.8));
    albedo *= mix(1.0, 0.80, uRainAmount);
    if (puddle > 0.72 && bv < 0.65) {
      float shimmer = 0.5 + 0.5 * sin(uTime * 4.5 + vWorldPos.x * 3.0 + vWorldPos.y * 3.0);
      albedo = mix(albedo, vec3(0.70, 0.82, 0.96), 0.26 * shimmer * uRainAmount);
    }
  }

  // 2. Iluminación direccional cuantizada con desplazamiento tonal (warm lights / cool shadows) + sombras de nubes
  float ndl = max(0.0, dot(n, uSunDir));
  float shadow = sampleShadow(vLightPos, n, bv);
  // Sombras suaves de nubes cruzando la ciudad durante el día
  float cloudMask = 0.0;
  if (!isReflPass && uNightFactor < 0.55 && uRainAmount < 0.25 && mat != 5) {
    vec2 cp = vWorldPos.xy * 0.085 + vec2(uTime * 0.055, uTime * 0.028);
    float cWave = sin(cp.x * 1.4 + sin(cp.y * 1.1)) * cos(cp.y * 1.25 - cos(cp.x * 0.9));
    float cSoft = smoothstep(0.42, 0.78, cWave);
    cloudMask = (cSoft > bv * 0.95) ? cSoft * 0.24 * (1.0 - uNightFactor * 1.6) : 0.0;
  }
  float litNdl = ndl * (1.0 - shadow * 0.78) * (1.0 - cloudMask);
  float rawL = uAmbient + uDiffuse * litNdl;

  // Cuantización fina a 7 bandas con micro-dither suave (aspecto pixel-art artesanal muy limpio)
  float bands = (mat == 8) ? 5.0 : 7.0;
  float qL = floor(clamp(rawL, 0.18, 1.24) * bands + (bv - 0.5) * 0.35) / bands;
  qL = clamp(qL, 0.22, 1.22);

  vec3 col = albedo * qL;

  // Desplazamiento tonal en sombras (hacia azul/violeta atmosférico) y luces (hacia crema/oro)
  float shadeT = clamp((0.72 - qL) * 1.45, 0.0, 1.0) * uShadowShift;
  col = mix(col, col * (uShadowTint * 1.65 + vec3(0.18)), shadeT);
  float hiT = clamp((qL - 0.84) * 2.2, 0.0, 1.0) * uHighlightShift;
  col = mix(col, mix(col, uHighlightTint, 0.45), hiT);

  // Tinte adicional en sombra proyectada
  if (shadow > 0.5) {
    col *= mix(vec3(1.0), uCastShadowMul, uShadowStrength * 0.72);
  }

  // 3. Luces puntuales dinámicas 3D (farolas, neones, Cibeles, ventanas y faros de coches en movimiento)
  if (uLightBoost > 0.03 && uLightCount > 0) {
    vec3 accLight = vec3(0.0);
    for (int i = 0; i < 64; i++) {
      if (i >= uLightCount) break;
      vec3 lp = uLightPosRad[i].xyz;
      float rad = uLightPosRad[i].w;
      vec3 diff = lp - vWorldPos;
      float d2 = dot(diff, diff);
      if (d2 >= rad * rad) continue;
      float dist = sqrt(d2);
      float att = 1.0 - dist / rad;
      att *= att;
      float wrap = max(0.28, dot(n, diff / max(dist, 0.001)) * 0.65 + 0.45);
      // En lluvia el asfalto mojado refleja con más fuerza farolas y faros
      float wetBoost = (uRainAmount > 0.1 && (mat == 3 || mat == 0) && n.z > 0.7) ? 1.38 : 1.0;
      float qAtt = floor((att * wrap * uLightColInt[i].w * uLightBoost * wetBoost + (bv - 0.5) * 0.08) * 6.0) / 6.0;
      if (qAtt > 0.0) {
        accLight += uLightColInt[i].rgb * qAtt * 0.60;
      }
    }
    col += accLight * (0.55 + 0.45 * albedo);
  }

  // Si es ventana iluminada por la noche, respetar su brillo propio
  if (emissive > 0.15) {
    col = mix(col, albedo * max(1.0, uEmissiveGlow), emissive * 0.85);
  }

  outColor = vec4(clamp(col, 0.0, 1.0), isReflPass ? 1.0 : emissive);
  outNormal = vec4(n * 0.5 + 0.5, 1.0);
  float nd = clamp((vLinearDepth + 50.0) / 100.0, 0.0, 0.9999);
  float dHi = floor(nd * 255.0) / 255.0;
  float dLo = fract(nd * 255.0);
  outMeta = vec4(dHi, dLo, float(mat) / 16.0, vMat.z);
}`;

const POST_VS = `#version 300 es
precision highp float;
out vec2 vUV;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUV = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

const POST_FS = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;

uniform sampler2D uColorTex;
uniform sampler2D uNormalTex;
uniform sampler2D uMetaTex;
uniform sampler2D uReflTex;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBgTop;
uniform vec3 uBgMid;
uniform vec3 uBgBottom;
uniform vec3 uCloudLight;
uniform vec3 uCloudShade;
uniform vec3 uSunGlow;
uniform int uSkyMode; // 0=day, 1=sunset, 2=night, 3=crt
uniform vec3 uOutlineMul;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform float uBloomStrength;
uniform int uWeather; // 0=clear, 1=rain, 2=snow
uniform float uNightFactor;
uniform int uCRT;
uniform float uMistAmount;
uniform vec3 uMistColor;
uniform vec2 uSunPos;

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  int idx = y * 4 + x;
  const float m[16] = float[16](
    0.0, 8.0, 2.0, 10.0,
    12.0, 4.0, 14.0, 6.0,
    3.0, 11.0, 1.0, 9.0,
    15.0, 7.0, 13.0, 5.0
  );
  return (m[idx] + 0.5) / 16.0;
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

float decodeDepth(vec4 meta) {
  return meta.r + meta.g / 255.0;
}

vec3 renderSky(vec2 px, vec2 uv, float bv) {
  float t = 1.0 - uv.y;
  vec3 sky = (t < 0.54)
    ? mix(uBgTop, uBgMid, t / 0.54)
    : mix(uBgMid, uBgBottom, (t - 0.54) / 0.46);

  // Degradado pixel-art Bayer limpio de 24 niveles
  sky = floor(sky * 24.0 + (bv - 0.5)) / 24.0;

  // Rejilla horizonte CRT
  if (uSkyMode == 3 && t > 0.55) {
    if (mod(px.y, 20.0) < 1.0 && mod(px.x, 2.0) < 1.0) sky = vec3(0.22, 0.12, 0.04);
    if (mod(px.x, 40.0) < 1.0 && mod(px.y, 2.0) < 1.0) sky = vec3(0.22, 0.12, 0.04);
  }

  // Estrellas centelleantes apareciendo suavemente al caer la noche
  float starAlpha = (uSkyMode == 3) ? 1.0 : smoothstep(0.54, 0.90, uNightFactor);
  if (starAlpha > 0.02) {
    vec2 cell = floor(px / 18.0);
    vec2 local = fract(px / 18.0) * 18.0;
    float h = hash21(cell);
    if (h > 0.72 && t < 0.65) {
      vec2 sp = floor(vec2(hash21(cell + 1.3), hash21(cell + 7.1)) * 14.0 + 2.0);
      float d = length(local - sp);
      float tw = 0.5 + 0.5 * sin(uTime * (1.8 + h * 3.0) + h * 40.0);
      if (d < 0.9 && tw > 0.35) {
        sky = mix(sky, vec3(0.95, 0.97, 1.0), tw * starAlpha);
      }
    }
  }

  // Sol o Luna creciente con arco dinámico (Timelapse 24h) y halo Bayer fino
  vec2 sunPos = vec2(uRes.x * uSunPos.x, uRes.y * uSunPos.y);
  float sd = length(px - sunPos);
  float sunR = uRes.y * (uSkyMode == 1 ? 0.062 : 0.044);
  if (uSkyMode == 2) {
    // Luna creciente
    float cut = length(px - (sunPos + vec2(sunR * 0.45, sunR * 0.12)));
    if (sd < sunR && cut > sunR * 0.88) sky = uSunGlow;
    else if (sd < sunR * 2.2 && bv < (1.0 - sd / (sunR * 2.2)) * 0.28) sky = mix(sky, uSunGlow, 0.35);
  } else if (uSkyMode != 3) {
    if (sd < sunR) sky = uSunGlow;
    else if (sd < sunR * 2.6) {
      float fall = 1.0 - (sd - sunR) / (sunR * 1.6);
      if (bv < fall * fall * 0.55) sky = mix(sky, uSunGlow, 0.48);
    }
  }

  // Nubes pixel-art estilizadas en capas con paralaje lento
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float speed = 3.2 + fi * 1.4;
    float cx = mod(hash21(vec2(fi, 2.7)) * uRes.x + uTime * speed, uRes.x + 220.0) - 110.0;
    float cy = uRes.y * (0.68 + hash21(vec2(fi, 9.1)) * 0.22);
    float cw = 52.0 + hash21(vec2(fi, 4.3)) * 58.0;
    float ch = 9.0 + hash21(vec2(fi, 6.2)) * 6.0;
    vec2 dp = px - vec2(cx, cy);
    // Silueta de nube plana por abajo y abombada por arriba
    float dome1 = length(vec2(dp.x / cw, max(0.0, dp.y) / (ch * 1.4)));
    float dome2 = length(vec2((dp.x - cw * 0.28) / (cw * 0.55), max(0.0, dp.y - 2.0) / (ch * 1.1)));
    if (dp.y >= -2.0 && (dome1 < 1.0 || dome2 < 1.0)) {
      sky = (dp.y < 1.5) ? uCloudShade : uCloudLight;
    }
  }

  return sky;
}

void main() {
  vec2 px = floor(gl_FragCoord.xy);
  float bv = bayer4(px);
  vec2 invRes = 1.0 / uRes;

  vec4 c0 = texture(uColorTex, vUV);
  vec4 n0 = texture(uNormalTex, vUV);
  vec4 m0 = texture(uMetaTex, vUV);

  bool hasGeo = n0.a > 0.5;
  vec3 col = hasGeo ? c0.rgb : renderSky(px, vUV, bv);

  // 1. Bisel luminoso 1px y contorno arquitectónico 1px (el secreto del pixel-art depurado)
  if (hasGeo) {
    float d0 = decodeDepth(m0);
    vec3 norm0 = n0.rgb * 2.0 - 1.0;
    float mat0 = m0.b * 16.0;
    float grp0 = m0.a;

    vec4 mL = texture(uMetaTex, vUV + vec2(-invRes.x, 0.0));
    vec4 mR = texture(uMetaTex, vUV + vec2( invRes.x, 0.0));
    vec4 mU = texture(uMetaTex, vUV + vec2(0.0,  invRes.y));
    vec4 mD = texture(uMetaTex, vUV + vec2(0.0, -invRes.y));

    vec4 nL = texture(uNormalTex, vUV + vec2(-invRes.x, 0.0));
    vec4 nR = texture(uNormalTex, vUV + vec2( invRes.x, 0.0));
    vec4 nU = texture(uNormalTex, vUV + vec2(0.0,  invRes.y));
    vec4 nD = texture(uNormalTex, vUV + vec2(0.0, -invRes.y));

    float dL = nL.a > 0.5 ? decodeDepth(mL) : -1.0;
    float dR = nR.a > 0.5 ? decodeDepth(mR) : -1.0;
    float dU = nU.a > 0.5 ? decodeDepth(mU) : -1.0;
    float dD = nD.a > 0.5 ? decodeDepth(mD) : -1.0;

    float dThresh = 0.011;
    bool silhouetteOut = (nL.a < 0.5 || nR.a < 0.5 || nU.a < 0.5 || nD.a < 0.5);
    bool depthEdge = (d0 - dR > dThresh) || (d0 - dD > dThresh) || (d0 - dL > dThresh) || (d0 - dU > dThresh);
    bool behindObj = (dR - d0 > dThresh) || (dD - d0 > dThresh) || (dL - d0 > dThresh) || (dU - d0 > dThresh);

    vec3 normL = nL.rgb * 2.0 - 1.0;
    vec3 normR = nR.rgb * 2.0 - 1.0;
    vec3 normU = nU.rgb * 2.0 - 1.0;
    vec3 normD = nD.rgb * 2.0 - 1.0;

    bool normalCrease = (nR.a > 0.5 && dot(norm0, normR) < 0.65) || (nD.a > 0.5 && dot(norm0, normD) < 0.65);
    bool normalHi = (nL.a > 0.5 && dot(norm0, normL) < 0.65) || (nU.a > 0.5 && dot(norm0, normU) < 0.65);
    bool groupEdge = (nR.a > 0.5 && abs(grp0 - mR.a) > 0.002 && abs(dR - d0) < 0.025)
                  || (nD.a > 0.5 && abs(grp0 - mD.a) > 0.002 && abs(dD - d0) < 0.025);

    bool isEmissive = abs(mat0 - 7.0) < 0.4;
    bool isActor = abs(mat0 - 8.0) < 0.4;
    bool isWater = abs(mat0 - 5.0) < 0.4;

    if (isWater) {
      // 1b. Reflejo planar 3D pixel-art ondulado sobre ríos, estanques y costa
      float waveShift = floor(sin(px.y * 0.42 + uTime * 3.6 + px.x * 0.05) * 2.1 + 0.5) * invRes.x;
      vec4 refl = texture(uReflTex, clamp(vUV + vec2(waveShift, 0.0), vec2(0.002), vec2(0.998)));
      float reflK = mix(0.46, 0.68, uNightFactor);
      if (refl.a > 0.5) {
        vec3 tintedRefl = refl.rgb * mix(vec3(0.84, 0.94, 1.0), vec3(0.92, 0.95, 1.04), uNightFactor);
        col = mix(col, tintedRefl, reflK);
      } else {
        vec3 skyRefl = renderSky(vec2(px.x, uRes.y - px.y), vec2(vUV.x, 1.0 - vUV.y), bv);
        col = mix(col, skyRefl, mix(0.20, 0.34, uNightFactor));
      }
      // Línea fina de espuma/orilla donde el agua toca muros o muelles
      if (behindObj || silhouetteOut) {
        col = mix(col, vec3(0.86, 0.96, 1.0), 0.24 * (1.0 - uNightFactor * 0.5));
      }
    } else if (!isEmissive) {
      if (silhouetteOut || depthEdge || (isActor && groupEdge)) {
        // Silueta exterior / separación de profundidad muy fina y limpia
        float k = isActor ? 0.86 : 0.94;
        col *= mix(vec3(1.0), uOutlineMul, k);
      } else if (behindObj) {
        // Oclusión ambiental de contacto sutil
        col *= mix(vec3(1.0), uOutlineMul, 0.52);
      } else if (normalHi && norm0.z > 0.55) {
        // Bisel luminoso 1px en aristas superiores de piedra/tejados/ventanas
        col = mix(col, uRimColor, uRimStrength * 0.72);
      } else if (normalCrease) {
        // Arista interior sutil entre caras de un mismo volumen
        col *= mix(vec3(1.0), uOutlineMul, 0.36);
      }
    }

    // 1c. Perspectiva aérea / neblina atmosférica sutil por profundidad
    if (uMistAmount > 0.01 && !isEmissive) {
      float distF = clamp((d0 - 0.50) * 2.1, 0.0, 1.0);
      float mist = distF * distF * uMistAmount;
      if (mist > 0.01) {
        float qMist = floor(mist * 8.0 + (bv - 0.5) * 0.5) / 8.0;
        col = mix(col, uMistColor, clamp(qMist, 0.0, 0.42));
      }
    }
  }

  // 2. Bloom pixelado con Bayer 4×4 alrededor de farolas, ventanas, neones y faros
  if (uBloomStrength > 0.05) {
    vec3 bloomAcc = vec3(0.0);
    float wSum = 0.0;
    for (int dy = -3; dy <= 3; dy++) {
      for (int dx = -3; dx <= 3; dx++) {
        int r2 = dx * dx + dy * dy;
        if (r2 == 0 || r2 > 10) continue;
        vec4 s = texture(uColorTex, vUV + vec2(float(dx), float(dy)) * invRes * 1.4);
        if (s.a > 0.25) {
          float fall = 1.0 - sqrt(float(r2)) / 3.6;
          bloomAcc += s.rgb * s.a * fall * fall;
          wSum += fall;
        }
      }
    }
    if (wSum > 0.001) {
      vec3 bCol = bloomAcc * (0.28 * uBloomStrength);
      float lum = max(bCol.r, max(bCol.g, bCol.b));
      if (bv < clamp(lum * 2.4, 0.0, 0.95)) {
        col += bCol;
      }
    }
  }

  // 3. Clima superpuesto (nieve o lluvia nítida al píxel)
  if (uWeather == 2) {
    // Nieve suave cayendo
    vec2 cell = floor((px + vec2(sin(uTime * 1.4 + floor(px.y / 26.0)) * 12.0, uTime * 34.0)) / 24.0);
    vec2 loc = fract((px + vec2(sin(uTime * 1.4 + floor(px.y / 26.0)) * 12.0, uTime * 34.0)) / 24.0) * 24.0;
    float h = hash21(cell);
    if (h > 0.56) {
      vec2 sp = floor(vec2(hash21(cell + 3.1), hash21(cell + 8.7)) * 18.0 + 3.0);
      if (length(loc - sp) < 1.05) col = mix(col, vec3(0.97, 0.98, 1.0), 0.9);
    }
  } else if (uWeather == 1) {
    // Lluvia fina diagonal
    vec2 rpx = px + vec2(px.y * 0.22, uTime * 280.0);
    vec2 cell = floor(rpx / vec2(22.0, 34.0));
    vec2 loc = fract(rpx / vec2(22.0, 34.0)) * vec2(22.0, 34.0);
    if (hash21(cell) > 0.62) {
      float rx = floor(hash21(cell + 2.1) * 18.0 + 2.0);
      if (abs(loc.x - rx) < 0.65 && loc.y < 8.0) {
        vec3 rainCol = uNightFactor > 0.5 ? vec3(0.62, 0.78, 0.96) : vec3(0.48, 0.60, 0.74);
        col = mix(col, rainCol, 0.55);
      }
    }
  }

  // 4. Modo CRT Ámbar (rampa monocroma + scanlines)
  if (uCRT == 1) {
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    float scan = (mod(px.y, 2.0) < 1.0) ? -0.055 : 0.0;
    float idx = clamp(floor((lum + scan + (bv - 0.5) * 0.09) * 6.9), 0.0, 6.0);
    const vec3 ramp[7] = vec3[7](
      vec3(0.078, 0.047, 0.020),
      vec3(0.243, 0.129, 0.031),
      vec3(0.463, 0.243, 0.047),
      vec3(0.714, 0.400, 0.071),
      vec3(0.933, 0.604, 0.133),
      vec3(1.000, 0.839, 0.416),
      vec3(1.000, 0.957, 0.761)
    );
    col = ramp[int(idx)];
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/* =========================== MATRICES 4×4 COMPACTAS =========================== */

function mat4Ortho(l, r, b, t, n, f) {
  const m = new Float32Array(16);
  m[0] = 2 / (r - l);
  m[5] = 2 / (t - b);
  m[10] = -2 / (f - n);
  m[12] = -(r + l) / (r - l);
  m[13] = -(t + b) / (t - b);
  m[14] = -(f + n) / (f - n);
  m[15] = 1;
  return m;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  let xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
  m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
  m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

/* =========================== MOTOR WEBGL2 =========================== */

export class WebGLVoxelEngine {
  constructor(canvas, width = 960, height = 540) {
    this.canvas = canvas;
    this.w = width;
    this.h = height;
    canvas.width = width;
    canvas.height = height;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 no disponible en este navegador.');
    this.gl = gl;

    this.shadowSize = 2048;
    this.shadowProg = this._createProgram(SHADOW_VS, SHADOW_FS);
    this.geomProg = this._createProgram(GEOM_VS, GEOM_FS);
    this.postProg = this._createProgram(POST_VS, POST_FS);

    this.uShadow = this._getUniforms(this.shadowProg, ['uLightVP', 'uTileOffset', 'uTime']);
    this.uGeom = this._getUniforms(this.geomProg, [
      'uVP', 'uLightVP', 'uTileOffset', 'uTime', 'uCamForward', 'uReflectZ', 'uShadowMap',
      'uSunDir', 'uAmbient', 'uDiffuse', 'uShadowTint', 'uShadowShift',
      'uHighlightTint', 'uHighlightShift', 'uCastShadowMul', 'uShadowStrength',
      'uLightBoost', 'uEmissiveGlow', 'uNightFactor', 'uSnowAmount', 'uRainAmount',
      'uLightCount', 'uLightPosRad', 'uLightColInt',
    ]);
    this.uPost = this._getUniforms(this.postProg, [
      'uColorTex', 'uNormalTex', 'uMetaTex', 'uReflTex', 'uRes', 'uTime',
      'uBgTop', 'uBgMid', 'uBgBottom', 'uCloudLight', 'uCloudShade', 'uSunGlow',
      'uSkyMode', 'uOutlineMul', 'uRimColor', 'uRimStrength',
      'uBloomStrength', 'uWeather', 'uNightFactor', 'uCRT', 'uMistAmount', 'uMistColor', 'uSunPos',
    ]);

    this.emptyVAO = gl.createVertexArray();
    this._initShadowFBO();
    this._initGeomFBO(width, height);

    // Buffer dinámico reutilizable para vehículos, peatones, trenes, barcas y agua
    this.dynVAO = gl.createVertexArray();
    this.dynVBO = gl.createBuffer();
    gl.bindVertexArray(this.dynVAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynVBO);
    this._setupAttribs();
    gl.bindVertexArray(null);

    this.lightPosRadBuf = new Float32Array(64 * 4);
    this.lightColIntBuf = new Float32Array(64 * 4);
  }

  _compileShader(type, src) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error(`Shader error:\n${log}`);
    }
    return s;
  }

  _createProgram(vsSrc, fsSrc) {
    const gl = this.gl;
    const vs = this._compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = this._compileShader(gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`Program link error:\n${gl.getProgramInfoLog(prog)}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  _getUniforms(prog, names) {
    const gl = this.gl;
    const map = {};
    for (const n of names) map[n] = gl.getUniformLocation(prog, n);
    return map;
  }

  _setupAttribs() {
    const gl = this.gl;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE_BYTES, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STRIDE_BYTES, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, STRIDE_BYTES, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, STRIDE_BYTES, 36);
  }

  _makeTex(w, h, internalFmt, fmt, type) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, fmt, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  _initShadowFBO() {
    const gl = this.gl;
    this.shadowTex = this._makeTex(this.shadowSize, this.shadowSize, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
    this.shadowFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  _initGeomFBO(w, h) {
    const gl = this.gl;
    if (this.geomFBO) {
      gl.deleteFramebuffer(this.geomFBO);
      gl.deleteTexture(this.colorTex);
      gl.deleteTexture(this.normalTex);
      gl.deleteTexture(this.metaTex);
      gl.deleteRenderbuffer(this.depthRB);
      gl.deleteFramebuffer(this.reflFBO);
      gl.deleteTexture(this.reflTex);
      gl.deleteRenderbuffer(this.reflDepthRB);
    }
    this.w = w;
    this.h = h;
    this.canvas.width = w;
    this.canvas.height = h;

    this.colorTex = this._makeTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    this.normalTex = this._makeTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    this.metaTex = this._makeTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);

    this.depthRB = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthRB);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);

    this.geomFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.geomFBO);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.colorTex, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.normalTex, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, this.metaTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depthRB);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);

    // FBO de reflejos planares 3D en agua (resolución pixel-art nativa)
    this.reflTex = this._makeTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    this.reflDepthRB = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.reflDepthRB);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);

    this.reflFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.reflFBO);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.reflTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.reflDepthRB);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  resize(w, h) {
    if (w !== this.w || h !== this.h) this._initGeomFBO(w, h);
  }

  uploadStaticMesh(builder) {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, builder.getSlice(), gl.STATIC_DRAW);
    this._setupAttribs();
    gl.bindVertexArray(null);
    return { vao, vbo, vertCount: builder.vertCount, lights: builder.lights.slice() };
  }

  disposeMesh(mesh) {
    if (!mesh) return;
    this.gl.deleteVertexArray(mesh.vao);
    this.gl.deleteBuffer(mesh.vbo);
  }

  /**
   * Intersección exacta entre un clic de pantalla (ndcX, ndcY en [-1, 1]) y el plano horizontal z = zPlane.
   * Soporta tanto cámara isométrica ortográfica como cámara perspectiva (Modo Dron).
   */
  pickGround(ndcX, ndcY, camera, zPlane = 0.6) {
    const aspect = this.w / this.h;
    const halfH = camera.orthoHalfH ?? 14.0;
    const halfW = halfH * aspect;
    const yaw = camera.yaw ?? Math.PI * 0.25;
    const pitch = camera.pitch ?? 0.60;
    const target = camera.target || [0, 0, 1.0];
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const zx = Math.sin(yaw) * cosP, zy = Math.cos(yaw) * cosP, zz = sinP;
    let rx = -zy, ry = zx;
    const rLen = Math.hypot(rx, ry) || 1;
    rx /= rLen; ry /= rLen;
    const ux = -zz * ry, uy = zz * rx, uz = zx * ry - zy * rx;

    if (camera.perspective) {
      const fovRad = camera.fov ?? (42 * Math.PI / 180);
      const dist = camera.dist ?? Math.max(12.0, halfH * 1.95);
      const ex = target[0] + zx * dist, ey = target[1] + zy * dist, ez = target[2] + zz * dist;
      const tanH = Math.tan(fovRad * 0.5);
      const tanW = tanH * aspect;
      const dx = -zx + rx * (ndcX * tanW) + ux * (ndcY * tanH);
      const dy = -zy + ry * (ndcX * tanW) + uy * (ndcY * tanH);
      const dz = -zz + uz * (ndcY * tanH);
      if (Math.abs(dz) < 1e-4) return [target[0], target[1]];
      const t = (zPlane - ez) / dz;
      return [ex + dx * t, ey + dy * t];
    }

    const ox = target[0] + rx * (ndcX * halfW) + ux * (ndcY * halfH);
    const oy = target[1] + ry * (ndcX * halfW) + uy * (ndcY * halfH);
    const oz = target[2] + uz * (ndcY * halfH);
    const t = (zPlane - oz) / (-zz);
    return [ox - zx * t, oy - zy * t];
  }

  /**
   * Renderiza el mundo completo (tiles estáticos con offset + malla dinámica animada + reflejos planares + luces + cielo + post).
   */
  render({ camera, theme, weather = 'clear', time = 0, staticDraws = [], dynamicBuilder = null, extraLights = [], waterLevel = 0.18, mistBoost = 0, shadowExtent = 30 }) {
    const gl = this.gl;
    const aspect = this.w / this.h;
    const halfH = camera.orthoHalfH ?? 14.0;
    const halfW = halfH * aspect;

    // Cámara isométrica ortográfica o Cámara Perspectiva 3D real (Modo Dron)
    const yaw = camera.yaw ?? Math.PI * 0.25;
    const pitch = camera.pitch ?? 0.615;
    const target = camera.target || [0, 0, 1.0];
    const isPersp = !!camera.perspective;
    const fovRad = camera.fov ?? (42 * Math.PI / 180);
    const dist = isPersp ? (camera.dist ?? Math.max(12.0, halfH * 1.95)) : 62.0;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const camDir = [Math.sin(yaw) * cosP, Math.cos(yaw) * cosP, sinP];
    const eye = [target[0] + camDir[0] * dist, target[1] + camDir[1] * dist, target[2] + camDir[2] * dist];
    const camForward = [-camDir[0], -camDir[1], -camDir[2]];

    const proj = isPersp
      ? mat4Perspective(fovRad, aspect, 0.8, 190.0)
      : mat4Ortho(-halfW, halfW, -halfH, halfH, 1.0, 140.0);
    const view = mat4LookAt(eye, target, [0, 0, 1]);
    const vp = mat4Mul(proj, view);

    // Sol direccional + matriz ortográfica del mapa de sombras
    const sd = theme.sunDir;
    const sLen = Math.hypot(sd[0], sd[1], sd[2]) || 1;
    const sunDir = [sd[0] / sLen, sd[1] / sLen, sd[2] / sLen];
    const lightEye = [sunDir[0] * 55, sunDir[1] * 55, sunDir[2] * 55];
    const lightView = mat4LookAt(lightEye, [0, 0, 0], [0, 0, 1]);
    const lightProj = mat4Ortho(-shadowExtent, shadowExtent, -shadowExtent, shadowExtent, 4, 130);
    const lightVP = mat4Mul(lightProj, lightView);

    // Subir geometría dinámica de actores/tráfico del frame actual
    let dynVerts = 0;
    if (dynamicBuilder && dynamicBuilder.vertCount > 0) {
      dynVerts = dynamicBuilder.vertCount;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynVBO);
      gl.bufferData(gl.ARRAY_BUFFER, dynamicBuilder.getSlice(), gl.DYNAMIC_DRAW);
    }

    // Recopilar luces visibles (hasta 64, dando prioridad primero a los faros dinámicos y monumentos)
    let lightCount = 0;
    const pushLight = (x, y, z, r, rgb, inten) => {
      if (lightCount >= 64) return;
      const o = lightCount * 4;
      this.lightPosRadBuf[o] = x;
      this.lightPosRadBuf[o + 1] = y;
      this.lightPosRadBuf[o + 2] = z;
      this.lightPosRadBuf[o + 3] = r;
      this.lightColIntBuf[o] = rgb[0] / 255;
      this.lightColIntBuf[o + 1] = rgb[1] / 255;
      this.lightColIntBuf[o + 2] = rgb[2] / 255;
      this.lightColIntBuf[o + 3] = inten;
      lightCount++;
    };

    if (dynamicBuilder) {
      for (const L of dynamicBuilder.lights) {
        pushLight(L.x, L.y, L.z, L.radius, L.rgb, L.intensity);
      }
    }
    for (const d of staticDraws) {
      if (!d.visible || !d.mesh?.lights) continue;
      const [ox, oy, oz] = d.offset;
      for (const L of d.mesh.lights) {
        pushLight(L.x + ox, L.y + oy, L.z + oz, L.radius, L.rgb, L.intensity);
      }
    }
    for (const L of extraLights) {
      pushLight(L.x, L.y, L.z, L.radius, L.rgb, L.intensity);
    }

    /* ---------- PASO 1: SHADOW MAP 2048×2048 ---------- */
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
    gl.viewport(0, 0, this.shadowSize, this.shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.shadowProg);
    gl.uniformMatrix4fv(this.uShadow.uLightVP, false, lightVP);
    gl.uniform1f(this.uShadow.uTime, time);

    for (const d of staticDraws) {
      if (!d.visible || !d.mesh || d.mesh.vertCount === 0) continue;
      gl.uniform3f(this.uShadow.uTileOffset, d.offset[0], d.offset[1], d.offset[2]);
      gl.bindVertexArray(d.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, d.mesh.vertCount);
    }
    if (dynVerts > 0) {
      gl.uniform3f(this.uShadow.uTileOffset, 0, 0, 0);
      gl.bindVertexArray(this.dynVAO);
      gl.drawArrays(gl.TRIANGLES, 0, dynVerts);
    }

    /* ---------- PASO 2: GEOMETRÍA MRT EN RESOLUCIÓN PIXEL-ART ---------- */
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.geomFBO);
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.geomProg);
    gl.uniformMatrix4fv(this.uGeom.uVP, false, vp);
    gl.uniformMatrix4fv(this.uGeom.uLightVP, false, lightVP);
    gl.uniform1f(this.uGeom.uTime, time);
    gl.uniform3fv(this.uGeom.uCamForward, camForward);
    gl.uniform1f(this.uGeom.uReflectZ, -999.0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.uniform1i(this.uGeom.uShadowMap, 0);

    gl.uniform3fv(this.uGeom.uSunDir, sunDir);
    gl.uniform1f(this.uGeom.uAmbient, theme.ambient);
    gl.uniform1f(this.uGeom.uDiffuse, theme.diffuse);
    gl.uniform3f(this.uGeom.uShadowTint, theme.shadowTint[0] / 255, theme.shadowTint[1] / 255, theme.shadowTint[2] / 255);
    gl.uniform1f(this.uGeom.uShadowShift, theme.shadowShift);
    gl.uniform3f(this.uGeom.uHighlightTint, theme.highlightTint[0] / 255, theme.highlightTint[1] / 255, theme.highlightTint[2] / 255);
    gl.uniform1f(this.uGeom.uHighlightShift, theme.highlightShift);
    gl.uniform3fv(this.uGeom.uCastShadowMul, theme.castShadowMul);
    gl.uniform1f(this.uGeom.uShadowStrength, theme.shadowStrength ?? 0.85);
    gl.uniform1f(this.uGeom.uLightBoost, theme.lightBoost);
    gl.uniform1f(this.uGeom.uEmissiveGlow, theme.emissiveGlow);
    gl.uniform1f(this.uGeom.uNightFactor, theme.nightFactor);
    gl.uniform1f(this.uGeom.uSnowAmount, weather === 'snow' ? 1.0 : 0.0);
    gl.uniform1f(this.uGeom.uRainAmount, (weather === 'rain' || weather === 'storm') ? 1.0 : 0.0);

    gl.uniform1i(this.uGeom.uLightCount, lightCount);
    if (lightCount > 0) {
      gl.uniform4fv(this.uGeom.uLightPosRad, this.lightPosRadBuf);
      gl.uniform4fv(this.uGeom.uLightColInt, this.lightColIntBuf);
    }

    const drawAllGeom = () => {
      for (const d of staticDraws) {
        if (!d.visible || !d.mesh || d.mesh.vertCount === 0) continue;
        gl.uniform3f(this.uGeom.uTileOffset, d.offset[0], d.offset[1], d.offset[2]);
        gl.bindVertexArray(d.mesh.vao);
        gl.drawArrays(gl.TRIANGLES, 0, d.mesh.vertCount);
      }
      if (dynVerts > 0) {
        gl.uniform3f(this.uGeom.uTileOffset, 0, 0, 0);
        gl.bindVertexArray(this.dynVAO);
        gl.drawArrays(gl.TRIANGLES, 0, dynVerts);
      }
    };

    drawAllGeom();

    /* ---------- PASO 2B: REFLEJOS PLANARES 3D EN AGUA ---------- */
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.reflFBO);
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.cullFace(gl.FRONT);
    gl.uniform1f(this.uGeom.uReflectZ, waterLevel);
    drawAllGeom();
    gl.cullFace(gl.BACK);

    /* ---------- PASO 3: POST-PROCESO PIXEL-ART + REFLEJOS + NIEBLA + BLOOM ---------- */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.w, this.h);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);

    gl.useProgram(this.postProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.colorTex);
    gl.uniform1i(this.uPost.uColorTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.normalTex);
    gl.uniform1i(this.uPost.uNormalTex, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.metaTex);
    gl.uniform1i(this.uPost.uMetaTex, 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.reflTex);
    gl.uniform1i(this.uPost.uReflTex, 3);

    gl.uniform2f(this.uPost.uRes, this.w, this.h);
    gl.uniform1f(this.uPost.uTime, time);
    gl.uniform3f(this.uPost.uBgTop, theme.bgTop[0] / 255, theme.bgTop[1] / 255, theme.bgTop[2] / 255);
    const mid = theme.bgMid || theme.bgTop;
    gl.uniform3f(this.uPost.uBgMid, mid[0] / 255, mid[1] / 255, mid[2] / 255);
    gl.uniform3f(this.uPost.uBgBottom, theme.bgBottom[0] / 255, theme.bgBottom[1] / 255, theme.bgBottom[2] / 255);
    gl.uniform3f(this.uPost.uCloudLight, theme.cloudLight[0] / 255, theme.cloudLight[1] / 255, theme.cloudLight[2] / 255);
    gl.uniform3f(this.uPost.uCloudShade, theme.cloudShade[0] / 255, theme.cloudShade[1] / 255, theme.cloudShade[2] / 255);
    gl.uniform3f(this.uPost.uSunGlow, theme.sunGlow[0] / 255, theme.sunGlow[1] / 255, theme.sunGlow[2] / 255);

    const skyMap = { day: 0, sunset: 1, night: 2, crt: 3 };
    gl.uniform1i(this.uPost.uSkyMode, skyMap[theme.skyMode] ?? 0);
    gl.uniform3fv(this.uPost.uOutlineMul, theme.outlineMul);
    gl.uniform3f(this.uPost.uRimColor, theme.rimColor[0] / 255, theme.rimColor[1] / 255, theme.rimColor[2] / 255);
    gl.uniform1f(this.uPost.uRimStrength, theme.rimStrength);
    gl.uniform1f(this.uPost.uBloomStrength, theme.bloomStrength ?? 0.5);
    gl.uniform1i(this.uPost.uWeather, weather === 'snow' ? 2 : (weather === 'rain' || weather === 'storm') ? 1 : 0);
    gl.uniform1f(this.uPost.uNightFactor, theme.nightFactor);
    gl.uniform1i(this.uPost.uCRT, theme.monoRamp ? 1 : 0);

    // Neblina atmosférica sutil (cálida en atardecer, fresca alpina/lluvia/nieve en montaña o ríos)
    const baseMist = weather === 'rain' ? 0.34 : weather === 'snow' ? 0.28 : theme.skyMode === 'sunset' ? 0.20 : theme.skyMode === 'night' ? 0.14 : 0.12;
    gl.uniform1f(this.uPost.uMistAmount, Math.min(0.45, baseMist + mistBoost));
    const mistRGB = weather === 'rain' ? [150, 174, 204]
      : weather === 'snow' ? [216, 228, 244]
      : theme.bgBottom;
    gl.uniform3f(this.uPost.uMistColor, mistRGB[0] / 255, mistRGB[1] / 255, mistRGB[2] / 255);
    const sp = theme.sunScreenPos || [0.15, theme.skyMode === 'sunset' ? 0.76 : 0.82];
    gl.uniform2f(this.uPost.uSunPos, sp[0], sp[1]);

    gl.bindVertexArray(this.emptyVAO);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }
}
