import { describe, expect, it } from '@jest/globals';

import { generateFilterQueryString } from './generate-filter-query-string';

describe('generateFilterQueryString', () => {
  it('returns an empty string when nothing is left to send', () => {
    expect(generateFilterQueryString({})).toBe('');
    expect(generateFilterQueryString({ search: undefined, categoryId: null })).toBe('');
  });

  it('drops absent and blank values, keeps the rest in order', () => {
    expect(
      generateFilterQueryString({ page: 2, search: undefined, note: '', isActive: true }),
    ).toBe('?page=2&isActive=true');
  });

  it('keeps a false flag, which is a filter and not an absence', () => {
    expect(generateFilterQueryString({ isSellable: false })).toBe('?isSellable=false');
  });

  it('keeps a zero, which is a value and not an absence', () => {
    expect(generateFilterQueryString({ minPrice: 0 })).toBe('?minPrice=0');
  });

  it('returns an empty string when a caller spreads an absent filter', () => {
    const buildQueryString = (filter?: { search?: string }) =>
      generateFilterQueryString({ ...filter });

    expect(buildQueryString()).toBe('');
  });

  it('encodes a value that would otherwise break the query string', () => {
    expect(generateFilterQueryString({ search: 'hanoi & hue' })).toBe('?search=hanoi+%26+hue');
  });
});
