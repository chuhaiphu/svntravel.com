import { describe, expect, it } from '@jest/globals';

import { PROVINCE_OPTION_LIST } from '@/constants/province-constants';

import { generateMatchedProvinceOptionList } from './generate-matched-province-option-list';

describe('generateMatchedProvinceOptionList', () => {
  it.each(['quang', 'QUANG', ' quang '])(
    'finds the provinces whose name holds %j',
    (searchTerm) => {
      const labelList = generateMatchedProvinceOptionList(searchTerm).map(
        (option) => option.label,
      );

      expect(labelList).toEqual(['Quang Ngai', 'Quang Ninh', 'Quang Tri', 'Tuyen Quang']);
    },
  );

  it('keeps every province for an empty text', () => {
    expect(generateMatchedProvinceOptionList('')).toEqual(PROVINCE_OPTION_LIST);
  });

  it('finds nothing for a name outside the list', () => {
    expect(generateMatchedProvinceOptionList('Paris')).toEqual([]);
  });
});
