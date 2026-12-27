import { PROVINCE_OPTION_LIST } from '@/constants/province-constants';

/**
 * @param searchTerm - The text in the search field of a province select, e.g. `'quang'`.
 * @returns The options whose label contains the text, in the order of the province list,
 *   e.g. the options of Quang Ngai, Quang Ninh, Quang Tri and Tuyen Quang.
 *   An empty text keeps every option.
 *
 * @example
 * generateMatchedProvinceOptionList('hue'); // Returns [{ value: 'HUE', label: 'Hue' }]
 * generateMatchedProvinceOptionList('');    // Returns PROVINCE_OPTION_LIST
 */
export function generateMatchedProvinceOptionList(searchTerm: string) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return PROVINCE_OPTION_LIST.filter((option) =>
    option.label.toLowerCase().includes(normalizedTerm),
  );
}
