import { describe, expect, it } from '@jest/globals';

import { generateOffsetDate } from './generate-offset-date';

describe('generateOffsetDate', () => {
  it.each([
    ['2026-10-14', 1, '2026-10-15'],
    ['2026-10-31', 1, '2026-11-01'],
    ['2026-01-01', -1, '2025-12-31'],
    ['2028-02-28', 1, '2028-02-29'],
  ])('moves %s by %i days to %s', (date, dayOffset, expected) => {
    expect(generateOffsetDate(date, dayOffset)).toBe(expected);
  });
});
