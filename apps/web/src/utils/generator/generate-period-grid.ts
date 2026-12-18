import { DAYS_PER_WEEK } from '@/constants/calendar-constants';
import type { Period } from '@/interfaces/calendar-interfaces';

import { generateOffsetDate } from './generate-offset-date';
import { generateWeekStartDate } from './generate-week-start-date';

/**
 * @param period - e.g. `{ startDate: '2026-10-14', endDate: '2026-10-23' }`.
 * @returns One list of seven dates per week, Monday to Sunday, from the Monday on or before the
 *   start to the Sunday on or after the end, e.g.
 *   `[['2026-10-12', …, '2026-10-18'], ['2026-10-19', …, '2026-10-25']]`.
 *
 * @example
 * generatePeriodGrid({ startDate: '2026-10-14', endDate: '2026-10-23' });
 * // → [
 * //   ['2026-10-12', '2026-10-13', '2026-10-14', …, '2026-10-18'],
 * //   ['2026-10-19', '2026-10-20', …, '2026-10-24', '2026-10-25'],
 * // ]  the 12th, 13th, 24th and 25th lie outside the period
 *
 * generatePeriodGrid({ startDate: '2026-10-01', endDate: '2026-10-31' });
 * // → five weeks, '2026-09-28' to '2026-11-01'
 */
export function generatePeriodGrid({ startDate, endDate }: Period): string[][] {
  const weekList: string[][] = [];

  for (
    let weekStartDate = generateWeekStartDate(startDate);
    weekStartDate <= endDate;
    weekStartDate = generateOffsetDate(weekStartDate, DAYS_PER_WEEK)
  )
    weekList.push(
      Array.from({ length: DAYS_PER_WEEK }, (_, dayIndex) =>
        generateOffsetDate(weekStartDate, dayIndex),
      ),
    );

  return weekList;
}
