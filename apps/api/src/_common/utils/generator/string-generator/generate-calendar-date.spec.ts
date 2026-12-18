import { describe, expect, it } from '@jest/globals';

import { generateCalendarDate } from './generate-calendar-date.js';

describe('generateCalendarDate', () => {
  it('reads the day in the business time zone', () => {
    expect(generateCalendarDate(new Date('2026-09-23T16:59:59.999Z'))).toBe('2026-09-23');
    expect(generateCalendarDate(new Date('2026-09-23T17:00:00.000Z'))).toBe('2026-09-24');
  });

  it('pads the month and the day to two digits', () => {
    expect(generateCalendarDate(new Date('2026-01-04T05:00:00.000Z'))).toBe('2026-01-04');
  });
});
