import type { Period } from '@/interfaces/calendar-interfaces';

import { generateOffsetDate } from './generate-offset-date';

/**
 * @param period - e.g. `{ startDate: '2026-10-30', endDate: '2026-11-02' }`.
 * @returns Every day from the start to the end, e.g.
 *   `['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02']`.
 *
 * @example
 * generatePeriodDateList({ startDate: '2026-10-30', endDate: '2026-11-02' });
 * // → ['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02']
 *
 * generatePeriodDateList({ startDate: '2026-10-14', endDate: '2026-10-14' });
 * // → ['2026-10-14']
 */
export function generatePeriodDateList({ startDate, endDate }: Period): string[] {
  const dateList: string[] = [];

  for (let date = startDate; date <= endDate; date = generateOffsetDate(date, 1))
    dateList.push(date);

  return dateList;
}
