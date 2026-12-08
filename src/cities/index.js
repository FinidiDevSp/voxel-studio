/**
 * Registro central de Ciudades de España modulares (8 Ciudades · 72 Tiles)
 * + Presets "Mezcla tu España" 3×3 y "Mega España" 4×4 para Voxel Studio v4.0.
 */

import { MADRID_CITY } from './madrid.js';
import { BARCELONA_CITY } from './barcelona.js';
import { SEVILLA_CITY } from './sevilla.js';
import { BILBAO_CITY } from './bilbao.js';
import { VALENCIA_CITY } from './valencia.js';
import { GRANADA_CITY } from './granada.js';
import { SANSEBASTIAN_CITY } from './sansebastian.js';
import { TOLEDO_CITY } from './toledo.js';

export const CITY_LIST = [
  MADRID_CITY,
  BARCELONA_CITY,
  SEVILLA_CITY,
  BILBAO_CITY,
  VALENCIA_CITY,
  GRANADA_CITY,
  SANSEBASTIAN_CITY,
  TOLEDO_CITY,
];
export const CITY_MAP = Object.fromEntries(CITY_LIST.map(c => [c.id, c]));

// Catálogo plano de las 72 piezas modulares (8 ciudades × 9 tiles)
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
      'granada:alhambra',
      'granada:sierra-mulhacen',
      'barcelona:sagrada-familia',
      'sevilla:giralda',
      'toledo:alcazar-toledo',
      'sevilla:plaza-espana',
      'bilbao:guggenheim',
      'valencia:hemisferic',
      'sansebastian:la-concha',
    ],
  },
  agua: {
    id: 'agua',
    name: 'Ruta del Agua',
    grid: 3,
    slots: [
      'valencia:hemisferic',
      'madrid:retiro',
      'granada:generalife',
      'sansebastian:la-concha',
      'bilbao:guggenheim',
      'toledo:puente-san-martin',
      'sansebastian:peine-igueldo',
      'valencia:albufera',
      'sansebastian:kursaal-zurriola',
    ],
  },
  norteSur: {
    id: 'norteSur',
    name: 'Norte y Sur',
    grid: 3,
    slots: [
      'toledo:alcazar-toledo',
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
      // 4 centrales: C1..C4
      'granada:alhambra',
      'toledo:alcazar-toledo',
      'sevilla:plaza-espana',
      'valencia:hemisferic',
      // Anillo exterior (12): F1C1..F4C4
      'granada:sierra-mulhacen',
      'barcelona:sagrada-familia',
      'sevilla:giralda',
      'sansebastian:buen-pastor',
      'madrid:torres-kio',
      'valencia:miguelete',
      'madrid:alcala-cibeles',
      'bilbao:guggenheim',
      'sansebastian:peine-igueldo',
      'toledo:puente-san-martin',
      'sansebastian:la-concha',
      'sansebastian:kursaal-zurriola',
    ],
  },
};
