import { describe, expect, it } from '@jest/globals';

import { parseProvinceList } from './parse-province-list';

describe('parseProvinceList', () => {
  it.each(['HA_NOI,HUE', 'HUE,HA_NOI', 'HUE,HA_NOI,HUE'])(
    'reads %s as the same two provinces in the same order',
    (value) => {
      expect(parseProvinceList(value)).toEqual(['HA_NOI', 'HUE']);
    },
  );

  it('reads a param that the URL repeats', () => {
    expect(parseProvinceList(['HUE', 'HA_NOI'])).toEqual(['HA_NOI', 'HUE']);
  });

  it.each([['PARIS'], ['ha_noi'], [''], [[]], [undefined]])(
    'reads %j as no province',
    (value) => {
      expect(parseProvinceList(value)).toEqual([]);
    },
  );
});
