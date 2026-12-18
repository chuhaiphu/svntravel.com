import type { Period } from '@/interfaces/calendar-interfaces';

import { generateOffsetDate } from './generate-offset-date';
import { generateOffsetMonth } from './generate-offset-month';

/**
 * @param date - A calendar date, e.g. `'2026-10-14'`.
 * @returns Its month, first day to last, e.g. `{ startDate: '2026-10-01', endDate: '2026-10-31' }`.
 *
 * @example
 * generateMonthPeriod('2026-10-14');
 * // → { startDate: '2026-10-01', endDate: '2026-10-31' }
 *
 * generateMonthPeriod('2028-02-10');
 * // → { startDate: '2028-02-01', endDate: '2028-02-29' }  a leap year
 */
export function generateMonthPeriod(date: string): Period {
  const startDate = `${date.slice(0, 7)}-01`;
  const nextMonthStartDate = generateOffsetMonth(startDate, 1);

  return { startDate, endDate: generateOffsetDate(nextMonthStartDate, -1) };
}
