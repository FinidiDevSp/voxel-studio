/**
 * Registro central de Ciudades de España modulares (3×3) para Voxel Studio v2.2+.
 */

import { MADRID_CITY } from './madrid.js';
import { BARCELONA_CITY } from './barcelona.js';
import { SEVILLA_CITY } from './sevilla.js';
import { BILBAO_CITY } from './bilbao.js';

export const CITY_LIST = [MADRID_CITY, BARCELONA_CITY, SEVILLA_CITY, BILBAO_CITY];
export const CITY_MAP = Object.fromEntries(CITY_LIST.map(c => [c.id, c]));
