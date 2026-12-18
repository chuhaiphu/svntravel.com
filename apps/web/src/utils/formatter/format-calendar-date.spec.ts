import { describe, expect, it } from '@jest/globals';

import { formatCalendarDate } from './format-calendar-date';

describe('formatCalendarDate', () => {
  it('prints a YYYY-MM-DD label as dd/mm/yyyy, with no time zone involved', () => {
    expect(formatCalendarDate('2026-10-05')).toBe('05/10/2026');
  });
});
