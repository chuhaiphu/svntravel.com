import { describe, expect, it } from '@jest/globals';

import { formatDayMonth } from './format-day-month';

describe('formatDayMonth', () => {
  it('prints a YYYY-MM-DD label as dd/mm', () => {
    expect(formatDayMonth('2026-10-05')).toBe('05/10');
  });
});
