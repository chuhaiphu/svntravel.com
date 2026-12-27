import type { Province } from '@svntravel/contract';
import type { Route } from 'next';

import { parseProvinceList } from '@/utils/parser/parse-province-list';

/**
 * @param provinceList - The provinces of the wanted tours, e.g. `['HUE', 'HA_NOI']`.
 * @returns The address of the Tours page with these provinces, e.g. `'/tours?provinces=HA_NOI,HUE'`.
 *   The provinces take the order of the province list, so one choice always has one address.
 *
 * @example
 * generateToursPath(['HA_NOI']);        // Returns '/tours?provinces=HA_NOI'
 * generateToursPath(['HUE', 'HA_NOI']); // Returns '/tours?provinces=HA_NOI,HUE'
 * generateToursPath([]);                // Returns '/tours'
 */
export function generateToursPath(provinceList: Province[]): Route {
  const provinces = parseProvinceList(provinceList).join(',');

  return provinces ? `/tours?provinces=${provinces}` : '/tours';
}
