import { DAYS_PER_WEEK } from '@/constants/calendar-constants';
import type { Period } from '@/interfaces/calendar-interfaces';

import { generateOffsetDate } from './generate-offset-date';
import { generateWeekStartDate } from './generate-week-start-date';

/**
 * @param date - A calendar date, e.g. `'2026-10-14'`.
 * @returns Its week, Monday to Sunday, e.g. `{ startDate: '2026-10-12', endDate: '2026-10-18' }`.
 *
 * @example
 * generateWeekPeriod('2026-10-14');
 * // → { startDate: '2026-10-12', endDate: '2026-10-18' }
 *
 * generateWeekPeriod('2026-12-31');
 * // → { startDate: '2026-12-28', endDate: '2027-01-03' }  the week runs into the next year
 */
export function generateWeekPeriod(date: string): Period {
  const startDate = generateWeekStartDate(date);

  return { startDate, endDate: generateOffsetDate(startDate, DAYS_PER_WEEK - 1) };
}
