import { describe, expect, it } from '@jest/globals';

import { formatMinuteOfDay } from './format-minute-of-day';

describe('formatMinuteOfDay', () => {
  it.each([
    [0, '00:00'],
    [570, '09:30'],
    [480, '08:00'],
    [1425, '23:45'],
  ])('prints minute %i as %s', (minuteOfDay, expected) => {
    expect(formatMinuteOfDay(minuteOfDay)).toBe(expected);
  });
});
