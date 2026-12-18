import { describe, expect, it } from '@jest/globals';

import { isEverySelected } from './is-every-selected';

const ENTRY_LIST = [{ id: 'ha-giang' }, { id: 'sa-pa' }];

describe('isEverySelected', () => {
  it('is true when every entry is selected', () => {
    expect(isEverySelected(ENTRY_LIST, new Set(['ha-giang', 'sa-pa']))).toBe(true);
  });

  it('is true when the selection also holds an id outside the list', () => {
    expect(isEverySelected(ENTRY_LIST, new Set(['ha-giang', 'sa-pa', 'hue']))).toBe(true);
  });

  it('is false when one entry is left out', () => {
    expect(isEverySelected(ENTRY_LIST, new Set(['ha-giang']))).toBe(false);
  });

  it('is false for an empty list', () => {
    expect(isEverySelected([], new Set(['ha-giang']))).toBe(false);
  });
});
