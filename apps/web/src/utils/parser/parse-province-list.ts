import type { Province } from '@svntravel/contract';

import { PROVINCE_OPTION_LIST } from '@/constants/province-constants';

/**
 * @param value - The `provinces` URL search param, e.g. `'HUE,HA_NOI,PARIS'`.
 *   A URL that repeats the param gives an array, e.g. `['HUE', 'HA_NOI']`.
 * @returns Every known province once, in the order of the province list, e.g. `['HA_NOI', 'HUE']`.
 *
 * @example
 * parseProvinceList('HUE,HA_NOI,PARIS'); // Returns ['HA_NOI', 'HUE']
 * parseProvinceList(['HUE', 'HA_NOI']);  // Returns ['HA_NOI', 'HUE']
 * parseProvinceList(undefined);          // Returns []
 */
export function parseProvinceList(value: string | string[] = ''): Province[] {
  // String() joins the array of a repeated param with commas, e.g. 'HUE,HA_NOI'.
  const valueList = String(value).split(',');
  const optionList = PROVINCE_OPTION_LIST.filter((option) => valueList.includes(option.value));

  return optionList.map((option) => option.value);
}
