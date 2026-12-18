import type { Period, PeriodShortcut, PickedPeriod } from '@/interfaces/calendar-interfaces';
import { generateMonthPeriod } from '@/utils/generator/generate-month-period';
import { generateWeekPeriod } from '@/utils/generator/generate-week-period';
import { isSamePeriod } from '@/utils/predicate/is-same-period';

import { formatCalendarDate } from './format-calendar-date';
import { formatDayMonth } from './format-day-month';

function formatPeriod(period: Period): string {
  const { startDate, endDate } = period;
  if (startDate === endDate) return formatCalendarDate(startDate);

  const isSameYear = startDate.slice(0, 4) === endDate.slice(0, 4);
  const startLabel = isSameYear ? formatDayMonth(startDate) : formatCalendarDate(startDate);
  const endLabel = formatCalendarDate(endDate);

  return `${startLabel} – ${endLabel}`;
}

/**
 * @param period - e.g. `{ startDate: '2026-09-01', endDate: '2026-09-30' }`,
 *   `{ startDate: '2026-10-23' }` for the screen's "From today" row,
 *   or `null` for its "All" row.
 * @param shortcutList - The shortcuts the screen lists, e.g.
 *   `[{ label: 'Today', period: { startDate: '2026-10-23', endDate: '2026-10-23' } }]`.
 * @returns What a period trigger prints: the name of the shortcut the period matches, else its
 *   month, its Monday-to-Sunday week, its day or its two ends with the year written once when both
 *   share it, e.g. `'09/2026'`.
 *
 * @example
 * formatPeriodLabel({ startDate: '2026-10-23', endDate: '2026-10-23' }, [
 *   { label: 'Today', period: { startDate: '2026-10-23', endDate: '2026-10-23' } },
 * ]);
 * // → 'Today'
 *
 * formatPeriodLabel({ startDate: '2026-09-01', endDate: '2026-09-30' }, []);
 * // → '09/2026'
 *
 * formatPeriodLabel({ startDate: '2026-10-19', endDate: '2026-10-25' }, []);
 * // → 'Week 19/10 – 25/10/2026'
 *
 * formatPeriodLabel({ startDate: '2026-10-15', endDate: '2026-10-15' }, []);
 * // → '15/10/2026'
 *
 * formatPeriodLabel({ startDate: '2026-10-01', endDate: '2026-10-15' }, []);
 * // → '01/10 – 15/10/2026'
 */
export function formatPeriodLabel(
  period: PickedPeriod | null,
  shortcutList: PeriodShortcut[],
): string {
  const matchedShortcut = shortcutList.find((shortcut) =>
    isSamePeriod(shortcut.period, period),
  );
  if (matchedShortcut) return matchedShortcut.label;
  if (period?.endDate === undefined) return '';

  const monthPeriod = generateMonthPeriod(period.startDate);
  if (isSamePeriod(period, monthPeriod)) {
    const [year, month] = period.startDate.split('-');

    return `${month}/${year}`;
  }

  const weekPeriod = generateWeekPeriod(period.startDate);
  const dateRangeLabel = formatPeriod(period);

  return isSamePeriod(period, weekPeriod) ? `Week ${dateRangeLabel}` : dateRangeLabel;
}
