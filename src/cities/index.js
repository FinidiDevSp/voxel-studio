/**
 * Registro central de Ciudades de España modulares (10 Ciudades · 90 Tiles)
 * + Metadatos geográficos para el Mapa de España interactivo
 * + Presets "Mezcla tu España" 3×3 y "Mega España" 4×4 para Voxel Studio v5.0.
 */

import { MADRID_CITY } from './madrid.js';
import { BARCELONA_CITY } from './barcelona.js';
import { SEVILLA_CITY } from './sevilla.js';
import { BILBAO_CITY } from './bilbao.js';
import { VALENCIA_CITY } from './valencia.js';
import { GRANADA_CITY } from './granada.js';
import { SANSEBASTIAN_CITY } from './sansebastian.js';
import { TOLEDO_CITY } from './toledo.js';
import { SANTIAGO_CITY } from './santiago.js';
import { ZARAGOZA_CITY } from './zaragoza.js';

export const CITY_LIST = [
  MADRID_CITY,
  BARCELONA_CITY,
  SEVILLA_CITY,
  BILBAO_CITY,
  VALENCIA_CITY,
  GRANADA_CITY,
  SANSEBASTIAN_CITY,
  TOLEDO_CITY,
  SANTIAGO_CITY,
  ZARAGOZA_CITY,
];
export const CITY_MAP = Object.fromEntries(CITY_LIST.map(c => [c.id, c]));

// Metadatos geográficos y etiquetas para el Mapa de España interactivo (10 ciudades)
export const CITY_GEO = {
  santiago:     { lat: 42.88, lon: -8.54, region: 'Galicia',            tagline: 'Catedral · Obradoiro · Camino',    isNew: true,  labelDir: [-1, -1] },
  bilbao:       { lat: 43.26, lon: -2.93, region: 'País Vasco',         tagline: 'Guggenheim · Ría · Colgante',      isNew: false, labelDir: [-1, -1] },
  sansebastian: { lat: 43.32, lon: -1.98, region: 'País Vasco',         tagline: 'La Concha · Kursaal · Olas',       isNew: false, labelDir: [ 1, -1] },
  zaragoza:     { lat: 41.65, lon: -0.88, region: 'Aragón',             tagline: 'El Pilar · Ebro · Aljafería',      isNew: true,  labelDir: [ 0, -1] },
  barcelona:    { lat: 41.38, lon:  2.17, region: 'Cataluña',           tagline: 'Sagrada Familia · Port Vell',      isNew: false, labelDir: [ 1,  0] },
  madrid:       { lat: 40.42, lon: -3.70, region: 'Comunidad de Madrid',tagline: 'Sol · Cibeles · Retiro',           isNew: false, labelDir: [-1, -1] },
  toledo:       { lat: 39.86, lon: -4.02, region: 'Castilla-La Mancha', tagline: 'Alcázar · Catedral · Río Tajo',    isNew: false, labelDir: [-1,  1] },
  valencia:     { lat: 39.47, lon: -0.38, region: 'C. Valenciana',      tagline: 'Hemisfèric · Fallas · Albufera',   isNew: false, labelDir: [ 1,  0] },
  sevilla:      { lat: 37.39, lon: -5.99, region: 'Andalucía',          tagline: 'Giralda · Plaza España · Río',     isNew: false, labelDir: [-1,  0] },
  granada:      { lat: 37.18, lon: -3.60, region: 'Andalucía',          tagline: 'Alhambra · Sierra Nevada · Darro', isNew: false, labelDir: [ 1,  1] },
};

// Catálogo plano de las 90 piezas modulares (10 ciudades × 9 tiles)
export const ALL_TILES = CITY_LIST.flatMap(city =>
  city.tiles.map(t => ({
    key: `${city.id}:${t.id}`,
    cityId: city.id,
    cityName: city.name,
    cityShort: city.short,
    tileId: t.id,
    title: t.title,
  }))
);

export const MIX_SLOTS = [
  { col: 0,  row: 0,  order: 0, label: 'Centro' },
  { col: 0,  row: -1, order: 1, label: 'Norte' },
  { col: -1, row: -1, order: 2, label: 'Noroeste' },
  { col: 1,  row: -1, order: 3, label: 'Nordeste' },
  { col: -1, row: 0,  order: 4, label: 'Oeste' },
  { col: 1,  row: 0,  order: 5, label: 'Este' },
  { col: -1, row: 1,  order: 6, label: 'Suroeste' },
  { col: 0,  row: 1,  order: 7, label: 'Sur' },
  { col: 1,  row: 1,  order: 8, label: 'Sureste' },
];

// 16 slots centrados simétricamente para el tablero 4×4 "Mega España"
export const MIX_SLOTS_4X4 = [
  // 4 piezas centrales (order 0..3)
  { col: -0.5, row: -0.5, order: 0, label: 'C1' },
  { col:  0.5, row: -0.5, order: 1, label: 'C2' },
  { col: -0.5, row:  0.5, order: 2, label: 'C3' },
  { col:  0.5, row:  0.5, order: 3, label: 'C4' },
  // 12 piezas del anillo exterior (order 4..15)
  { col: -1.5, row: -1.5, order: 4,  label: 'F1C1' },
  { col: -0.5, row: -1.5, order: 5,  label: 'F1C2' },
  { col:  0.5, row: -1.5, order: 6,  label: 'F1C3' },
  { col:  1.5, row: -1.5, order: 7,  label: 'F1C4' },
  { col: -1.5, row: -0.5, order: 8,  label: 'F2C1' },
  { col:  1.5, row: -0.5, order: 9,  label: 'F2C4' },
  { col: -1.5, row:  0.5, order: 10, label: 'F3C1' },
  { col:  1.5, row:  0.5, order: 11, label: 'F3C4' },
  { col: -1.5, row:  1.5, order: 12, label: 'F4C1' },
  { col: -0.5, row:  1.5, order: 13, label: 'F4C2' },
  { col:  0.5, row:  1.5, order: 14, label: 'F4C3' },
  { col:  1.5, row:  1.5, order: 15, label: 'F4C4' },
];

export const MIX_PRESETS = {
  iconica: {
    id: 'iconica',
    name: 'España Icónica',
    grid: 3,
    slots: [
      'zaragoza:el-pilar',
      'santiago:obradoiro',
      'barcelona:sagrada-familia',
      'sevilla:giralda',
      'granada:alhambra',
      'toledo:alcazar-toledo',
      'bilbao:guggenheim',
      'zaragoza:puente-piedra',
      'sansebastian:la-concha',
    ],
  },
  agua: {
    id: 'agua',
    name: 'Ruta del Agua',
    grid: 3,
    slots: [
      'valencia:hemisferic',
      'zaragoza:el-pilar',
      'santiago:colegiata-sar',
      'sansebastian:la-concha',
      'bilbao:guggenheim',
      'toledo:puente-san-martin',
      'zaragoza:torre-agua',
      'zaragoza:puente-piedra',
      'sansebastian:kursaal-zurriola',
    ],
  },
  norteSur: {
    id: 'norteSur',
    name: 'Norte y Sur',
    grid: 3,
    slots: [
      'santiago:obradoiro',
      'granada:sierra-veleta',
      'sansebastian:buen-pastor',
      'madrid:alcala-cibeles',
      'granada:alhambra',
      'barcelona:sagrada-familia',
      'bilbao:puente-colgante',
      'sevilla:torre-oro',
      'valencia:assut-museu',
    ],
  },
  mega16: {
    id: 'mega16',
    name: 'Mega España 4×4',
    grid: 4,
    slots: [
      // 4 centrales: C1..C4 (incluyendo Santiago + Zaragoza + Alhambra + Sagrada!)
      'santiago:obradoiro',
      'zaragoza:el-pilar',
      'granada:alhambra',
      'barcelona:sagrada-familia',
      // Anillo exterior (12): representa las 10 ciudades de España!
      'granada:sierra-mulhacen',
      'toledo:alcazar-toledo',
      'sevilla:giralda',
      'sansebastian:buen-pastor',
      'madrid:torres-kio',
      'valencia:hemisferic',
      'madrid:alcala-cibeles',
      'bilbao:guggenheim',
      'santiago:mercado-abastos',
      'zaragoza:torre-agua',
      'zaragoza:puente-piedra',
      'sansebastian:la-concha',
    ],
  },
};
