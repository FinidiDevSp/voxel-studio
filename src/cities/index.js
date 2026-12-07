/**
 * Registro central de Ciudades de España modulares (3×3) + Presets "Mezcla tu España" para Voxel Studio v3.0.
 */

import { MADRID_CITY } from './madrid.js';
import { BARCELONA_CITY } from './barcelona.js';
import { SEVILLA_CITY } from './sevilla.js';
import { BILBAO_CITY } from './bilbao.js';
import { VALENCIA_CITY } from './valencia.js';
import { GRANADA_CITY } from './granada.js';

export const CITY_LIST = [
  MADRID_CITY,
  BARCELONA_CITY,
  SEVILLA_CITY,
  BILBAO_CITY,
  VALENCIA_CITY,
  GRANADA_CITY,
];
export const CITY_MAP = Object.fromEntries(CITY_LIST.map(c => [c.id, c]));

// Catálogo plano de las 54 piezas modulares (6 ciudades × 9 tiles) para el modo "Mezcla tu España"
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

// Orden de slots del tablero 3×3 en modo MIX: slot 0 es el centro (0,0), luego el anillo exterior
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

export const MIX_PRESETS = {
  iconica: {
    id: 'iconica',
    name: 'España Icónica',
    slots: [
      'granada:alhambra',         // (0, 0) Centro
      'granada:sierra-mulhacen',  // (0,-1) Norte (Sierra Nevada detrás!)
      'barcelona:sagrada-familia', // (-1,-1) Noroeste
      'sevilla:giralda',           // (+1,-1) Nordeste
      'madrid:alcala-cibeles',     // (-1, 0) Oeste
      'sevilla:plaza-espana',     // (+1, 0) Este
      'bilbao:guggenheim',        // (-1,+1) Suroeste
      'valencia:hemisferic',      // (0,+1) Sur (reflejos al frente!)
      'bilbao:san-mames',         // (+1,+1) Sureste
    ],
  },
  agua: {
    id: 'agua',
    name: 'Ruta del Agua',
    slots: [
      'valencia:hemisferic',      // (0, 0)
      'madrid:retiro',            // (0,-1)
      'granada:generalife',       // (-1,-1)
      'sevilla:plaza-espana',     // (+1,-1)
      'bilbao:guggenheim',        // (-1, 0)
      'barcelona:barceloneta',    // (+1, 0)
      'sevilla:torre-oro',        // (-1,+1)
      'valencia:albufera',        // (0,+1)
      'bilbao:puente-colgante',   // (+1,+1)
    ],
  },
  norteSur: {
    id: 'norteSur',
    name: 'Norte y Sur',
    slots: [
      'barcelona:sagrada-familia', // (0, 0)
      'granada:sierra-veleta',     // (0,-1)
      'bilbao:artxanda',           // (-1,-1)
      'madrid:torres-kio',         // (+1,-1)
      'granada:alhambra',         // (-1, 0)
      'valencia:miguelete',       // (+1, 0)
      'bilbao:zubizuri',          // (-1,+1)
      'sevilla:triana',           // (0,+1)
      'valencia:assut-museu',     // (+1,+1)
    ],
  },
};
