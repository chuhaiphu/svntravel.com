import { describe, expect, it } from '@jest/globals';

import { generateOffsetMonth } from './generate-offset-month';

describe('generateOffsetMonth', () => {
  it.each([
    ['2026-10-14', 1, '2026-11-14'],
    ['2026-01-31', 1, '2026-02-28'],
    ['2026-03-31', -1, '2026-02-28'],
    ['2026-12-15', 1, '2027-01-15'],
    ['2026-10-14', -12, '2025-10-14'],
  ])(
    'moves %s by %i months to %s, keeping the day where the month has it',
    (date, monthOffset, expected) => {
      expect(generateOffsetMonth(date, monthOffset)).toBe(expected);
    },
  );
});
