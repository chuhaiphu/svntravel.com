import { describe, expect, it } from '@jest/globals';

import { generateIsoWeekday } from './generate-iso-weekday';

describe('generateIsoWeekday', () => {
  it.each([
    ['2026-10-12', 1],
    ['2026-10-17', 6],
    ['2026-10-18', 7],
  ])('numbers %s as ISO weekday %i, Monday 1 to Sunday 7', (date, isoWeekday) => {
    expect(generateIsoWeekday(date)).toBe(isoWeekday);
  });
});
