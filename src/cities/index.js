/**
 * Registro central de Ciudades de España modulares (3×3) para Voxel Studio v2.1+.
 */

import { MADRID_CITY } from './madrid.js';
import { BARCELONA_CITY } from './barcelona.js';

export const CITY_LIST = [MADRID_CITY, BARCELONA_CITY];
export const CITY_MAP = Object.fromEntries(CITY_LIST.map(c => [c.id, c]));
