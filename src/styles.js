/**
 * Voxel Studio — Atmósferas y Estilos de Iluminación (Edición España)
 * 4 paletas con cielos degradados pixel art, nubes, sol/luna y parámetros de sombra/bloom.
 */

export const STYLES = {
  'sol-agosto': {
    id: 'sol-agosto',
    name: 'Sol de Agosto',
    short: 'Día',
    pageBg: '#dcecf8',
    bgTop: [134, 194, 240],
    bgMid: [188, 224, 248],
    bgBottom: [244, 244, 232],
    cloudLight: [255, 254, 248],
    cloudShade: [204, 226, 244],
    sunGlow: [255, 246, 206],
    skyMode: 'day',
    sunDir: [-0.56, -0.40, 0.72],
    ambient: 0.70,
    diffuse: 0.50,
    shadowTint: [52, 54, 102],
    shadowShift: 0.28,
    highlightTint: [255, 246, 206],
    highlightShift: 0.22,
    rimColor: [255, 244, 202],
    rimStrength: 0.28,
    outlineMul: [0.66, 0.65, 0.74],
    castShadowMul: [0.64, 0.65, 0.78],
    shadowStrength: 0.9,
    lightBoost: 0.34,
    emissiveGlow: 0.65,
    bloomStrength: 0.35,
    nightFactor: 0.0,
    stars: false,
    scanlines: false,
    monoRamp: null,
  },

  'hora-dorada': {
    id: 'hora-dorada',
    name: 'Hora Dorada',
    short: 'Tarde',
    pageBg: '#f0cfa8',
    bgTop: [122, 92, 146],
    bgMid: [224, 142, 120],
    bgBottom: [252, 212, 148],
    cloudLight: [255, 216, 152],
    cloudShade: [176, 108, 128],
    sunGlow: [255, 228, 146],
    skyMode: 'sunset',
    sunDir: [-0.74, -0.22, 0.64],
    ambient: 0.60,
    diffuse: 0.58,
    shadowTint: [72, 40, 96],
    shadowShift: 0.38,
    highlightTint: [255, 208, 128],
    highlightShift: 0.34,
    rimColor: [255, 222, 144],
    rimStrength: 0.36,
    outlineMul: [0.64, 0.56, 0.68],
    castShadowMul: [0.58, 0.48, 0.68],
    shadowStrength: 1.0,
    lightBoost: 0.82,
    emissiveGlow: 0.94,
    bloomStrength: 0.72,
    nightFactor: 0.38,
    stars: false,
    scanlines: false,
    monoRamp: null,
  },

  'noche-verbena': {
    id: 'noche-verbena',
    name: 'Noche de Verbena',
    short: 'Noche',
    pageBg: '#0b0e1c',
    bgTop: [10, 14, 30],
    bgMid: [18, 25, 52],
    bgBottom: [36, 40, 74],
    cloudLight: [42, 50, 88],
    cloudShade: [22, 28, 56],
    sunGlow: [236, 242, 255],
    skyMode: 'night',
    sunDir: [-0.44, -0.34, 0.83],
    ambient: 0.40,
    diffuse: 0.50,
    shadowTint: [20, 22, 56],
    shadowShift: 0.46,
    highlightTint: [148, 206, 255],
    highlightShift: 0.14,
    rimColor: [116, 192, 255],
    rimStrength: 0.24,
    outlineMul: [0.56, 0.58, 0.76],
    castShadowMul: [0.68, 0.70, 0.82],
    shadowStrength: 0.45,
    lightBoost: 1.42,
    emissiveGlow: 1.18,
    bloomStrength: 1.0,
    nightFactor: 1.0,
    stars: true,
    scanlines: false,
    monoRamp: null,
  },

  'crt-ambar': {
    id: 'crt-ambar',
    name: 'CRT Ámbar',
    short: 'CRT',
    pageBg: '#0d0905',
    bgTop: [14, 9, 4],
    bgMid: [22, 13, 6],
    bgBottom: [38, 21, 9],
    cloudLight: [64, 36, 14],
    cloudShade: [34, 18, 7],
    sunGlow: [255, 206, 98],
    skyMode: 'crt',
    sunDir: [-0.55, -0.35, 0.76],
    ambient: 0.46,
    diffuse: 0.64,
    shadowTint: [34, 18, 6],
    shadowShift: 0.32,
    highlightTint: [255, 224, 138],
    highlightShift: 0.25,
    rimColor: [255, 206, 98],
    rimStrength: 0.32,
    outlineMul: [0.52, 0.44, 0.36],
    castShadowMul: [0.56, 0.50, 0.44],
    shadowStrength: 0.8,
    lightBoost: 1.25,
    emissiveGlow: 1.15,
    bloomStrength: 0.85,
    nightFactor: 0.9,
    stars: true,
    scanlines: true,
    monoRamp: [
      [20, 12, 5],
      [62, 33, 8],
      [118, 62, 12],
      [182, 102, 18],
      [238, 154, 34],
      [255, 214, 106],
      [255, 244, 194],
    ],
  },
};

export const STYLE_ORDER = ['sol-agosto', 'hora-dorada', 'noche-verbena', 'crt-ambar'];

const lerp = (a, b, t) => a + (b - a) * t;
const lerpRGB = (a, b, t) => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
];
const lerpVec3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgbHex = c => '#' + c.map(v => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join('');

const DAWN_KEY = {
  ...STYLES['hora-dorada'],
  bgTop: [76, 86, 148],
  bgMid: [212, 134, 152],
  bgBottom: [252, 206, 166],
  cloudLight: [255, 218, 192],
  cloudShade: [148, 108, 146],
  sunGlow: [255, 224, 170],
  ambient: 0.56,
  diffuse: 0.54,
  nightFactor: 0.44,
  lightBoost: 0.90,
  emissiveGlow: 0.96,
  bloomStrength: 0.72,
};

const DUSK_KEY = {
  ...STYLES['hora-dorada'],
  bgTop: [34, 38, 84],
  bgMid: [112, 68, 118],
  bgBottom: [204, 108, 98],
  cloudLight: [192, 116, 128],
  cloudShade: [68, 48, 92],
  sunGlow: [255, 174, 106],
  ambient: 0.46,
  diffuse: 0.50,
  nightFactor: 0.76,
  lightBoost: 1.24,
  emissiveGlow: 1.10,
  bloomStrength: 0.90,
  shadowStrength: 0.68,
};

const TOD_KEYS = [
  { h: 0.0,  st: STYLES['noche-verbena'] },
  { h: 5.2,  st: STYLES['noche-verbena'] },
  { h: 6.8,  st: DAWN_KEY },
  { h: 9.5,  st: STYLES['sol-agosto'] },
  { h: 15.2, st: STYLES['sol-agosto'] },
  { h: 18.6, st: STYLES['hora-dorada'] },
  { h: 20.4, st: DUSK_KEY },
  { h: 22.0, st: STYLES['noche-verbena'] },
  { h: 24.0, st: STYLES['noche-verbena'] },
];

/**
 * Interpola una atmósfera completa para cualquier hora continua del día (0.0 – 24.0 h)
 * moviendo el sol en arco real 3D y encendiendo progresivamente farolas, ventanas y estrellas.
 */
export function sampleTimeOfDay(rawHour) {
  const hour = ((rawHour % 24) + 24) % 24;
  let k0 = TOD_KEYS[0], k1 = TOD_KEYS[1];
  for (let i = 0; i < TOD_KEYS.length - 1; i++) {
    if (hour >= TOD_KEYS[i].h && hour <= TOD_KEYS[i + 1].h) {
      k0 = TOD_KEYS[i];
      k1 = TOD_KEYS[i + 1];
      break;
    }
  }
  const u = (k1.h === k0.h) ? 0 : (hour - k0.h) / (k1.h - k0.h);
  const t = u * u * (3 - 2 * u);
  const a = k0.st, b = k1.st;

  // Arco solar continuo (amanecer 6:00 -> cenit 13:00 -> atardecer 20:00 -> arco lunar nocturno)
  const isDayArc = hour >= 5.5 && hour <= 20.5;
  let sunDir;
  let sunScreenPos;
  if (isDayArc) {
    const p = (hour - 5.5) / 15.0; // 0 amanecer -> 0.5 mediodía -> 1 atardecer
    const az = lerp(0.85, -2.25, p);
    const el = Math.sin(p * Math.PI) * 0.88 + 0.28;
    sunDir = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
    sunScreenPos = [lerp(0.84, 0.14, p), 0.56 + Math.sin(p * Math.PI) * 0.30];
  } else {
    const np = hour > 20.5 ? (hour - 20.5) / 9.0 : (hour + 3.5) / 9.0;
    sunDir = [-0.44 + Math.sin(np * Math.PI) * 0.25, -0.34, 0.80];
    sunScreenPos = [lerp(0.82, 0.16, np), 0.64 + Math.sin(np * Math.PI) * 0.20];
  }

  const nightFactor = lerp(a.nightFactor, b.nightFactor, t);
  const bgTop = lerpRGB(a.bgTop, b.bgTop, t);
  const bgMid = lerpRGB(a.bgMid, b.bgMid, t);
  const bgBottom = lerpRGB(a.bgBottom, b.bgBottom, t);

  return {
    id: 'timelapse',
    name: `Hora ${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`,
    short: '24h',
    pageBg: rgbHex(bgTop),
    bgTop,
    bgMid,
    bgBottom,
    cloudLight: lerpRGB(a.cloudLight, b.cloudLight, t),
    cloudShade: lerpRGB(a.cloudShade, b.cloudShade, t),
    sunGlow: lerpRGB(a.sunGlow, b.sunGlow, t),
    skyMode: nightFactor > 0.68 ? 'night' : nightFactor > 0.22 ? 'sunset' : 'day',
    sunDir,
    sunScreenPos,
    ambient: lerp(a.ambient, b.ambient, t),
    diffuse: lerp(a.diffuse, b.diffuse, t),
    shadowTint: lerpRGB(a.shadowTint, b.shadowTint, t),
    shadowShift: lerp(a.shadowShift, b.shadowShift, t),
    highlightTint: lerpRGB(a.highlightTint, b.highlightTint, t),
    highlightShift: lerp(a.highlightShift, b.highlightShift, t),
    rimColor: lerpRGB(a.rimColor, b.rimColor, t),
    rimStrength: lerp(a.rimStrength, b.rimStrength, t),
    outlineMul: lerpVec3(a.outlineMul, b.outlineMul, t),
    castShadowMul: lerpVec3(a.castShadowMul, b.castShadowMul, t),
    shadowStrength: lerp(a.shadowStrength, b.shadowStrength, t),
    lightBoost: lerp(a.lightBoost, b.lightBoost, t),
    emissiveGlow: lerp(a.emissiveGlow, b.emissiveGlow, t),
    bloomStrength: lerp(a.bloomStrength, b.bloomStrength, t),
    nightFactor,
    stars: nightFactor > 0.55,
    scanlines: false,
    monoRamp: null,
  };
}
