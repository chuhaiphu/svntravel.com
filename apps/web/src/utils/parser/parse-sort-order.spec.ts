import { describe, expect, it } from '@jest/globals';

import { parseSortOrder } from './parse-sort-order';

describe('parseSortOrder', () => {
  it.each(['asc', 'desc'])('reads %s as itself', (value) => {
    expect(parseSortOrder(value)).toBe(value);
  });

  it.each(['ASC', 'descending', '', undefined])('reads %s as no sort order', (value) => {
    expect(parseSortOrder(value)).toBeUndefined();
  });
});
