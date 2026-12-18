import { describe, expect, it } from '@jest/globals';

import { formatDate } from './format-date';

describe('formatDate', () => {
  it('reads the day in the business time zone', () => {
    expect(formatDate('2026-09-23T16:59:59.999Z')).toBe('23/09/2026');
    expect(formatDate('2026-09-23T17:00:00.000Z')).toBe('24/09/2026');
  });

  it('pads the day and the month to two digits', () => {
    expect(formatDate('2026-01-04T05:00:00.000Z')).toBe('04/01/2026');
  });
});
