import { describe, expect, it } from '@jest/globals';

import { generateToursPath } from './generate-tours-path';

describe('generateToursPath', () => {
  it('opens the tours of one province', () => {
    expect(generateToursPath(['HA_NOI'])).toBe('/tours?provinces=HA_NOI');
  });

  it('gives the same provinces one address in any order', () => {
    expect(generateToursPath(['HA_NOI', 'HUE'])).toBe('/tours?provinces=HA_NOI,HUE');
    expect(generateToursPath(['HUE', 'HA_NOI'])).toBe('/tours?provinces=HA_NOI,HUE');
  });

  it('opens every tour without a province', () => {
    expect(generateToursPath([])).toBe('/tours');
  });
});
