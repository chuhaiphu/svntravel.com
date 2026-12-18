import type { Period } from '@/interfaces/calendar-interfaces';
import { isSamePeriod } from '@/utils/predicate/is-same-period';

import { generateMonthPeriod } from './generate-month-period';
import { generateOffsetDate } from './generate-offset-date';
import { generateOffsetMonth } from './generate-offset-month';
import { generatePeriodDateList } from './generate-period-date-list';

/**
 * @param period - e.g. `{ startDate: '2026-10-14', endDate: '2026-10-23' }` (10 days).
 * @param periodOffset - `1` for the period after, `-1` for the period before.
 * @returns The period moved by its own length, a whole month to the whole month beside it, e.g.
 *   `{ startDate: '2026-10-24', endDate: '2026-11-02' }`.
 *
 * @example
 * generateOffsetPeriod({ startDate: '2026-10-14', endDate: '2026-10-23' }, 1);
 * // → { startDate: '2026-10-24', endDate: '2026-11-02' }  ten days later
 *
 * generateOffsetPeriod({ startDate: '2026-10-12', endDate: '2026-10-18' }, -1);
 * // → { startDate: '2026-10-05', endDate: '2026-10-11' }  the week before
 *
 * generateOffsetPeriod({ startDate: '2027-02-01', endDate: '2027-02-28' }, 1);
 * // → { startDate: '2027-03-01', endDate: '2027-03-31' }  the whole of March
 */
export function generateOffsetPeriod(period: Period, periodOffset: number): Period {
  const monthPeriod = generateMonthPeriod(period.startDate);

  if (isSamePeriod(period, monthPeriod)) {
    const offsetMonthStartDate = generateOffsetMonth(period.startDate, periodOffset);

    return generateMonthPeriod(offsetMonthStartDate);
  }

  const dayOffset = periodOffset * generatePeriodDateList(period).length;

  return {
    startDate: generateOffsetDate(period.startDate, dayOffset),
    endDate: generateOffsetDate(period.endDate, dayOffset),
  };
}
