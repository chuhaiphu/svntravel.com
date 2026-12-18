import {
  DAY_OF_WEEK,
  type DayOfWeek,
  type SiteSettingOpeningHoursResponse,
} from '@svntravel/contract';

import { DayOfWeekDisplay } from '@/constants/day-of-week-constants';

const DAY_OF_WEEK_LIST: DayOfWeek[] = Object.values(DAY_OF_WEEK);

const RANGE_LENGTH_MIN = 3;

export interface FormattedOpeningHours {
  time: string;
  days: string;
}

function formatDayRun(dayRun: DayOfWeek[]): string[] {
  if (dayRun.length < RANGE_LENGTH_MIN) {
    return dayRun.map((dayOfWeek) => DayOfWeekDisplay[dayOfWeek]);
  }

  const firstDay = DayOfWeekDisplay[dayRun[0]];
  const lastDay = DayOfWeekDisplay[dayRun[dayRun.length - 1]];
  return [`${firstDay} – ${lastDay}`];
}

function formatDays(dayOfWeekList: DayOfWeek[]): string {
  if (dayOfWeekList.length === DAY_OF_WEEK_LIST.length) return 'Every day';

  const dayRunList: DayOfWeek[][] = [];
  for (const dayOfWeek of DAY_OF_WEEK_LIST) {
    if (!dayOfWeekList.includes(dayOfWeek)) continue;

    const lastDayRun = dayRunList[dayRunList.length - 1];
    const previousDay = DAY_OF_WEEK_LIST[DAY_OF_WEEK_LIST.indexOf(dayOfWeek) - 1];
    if (lastDayRun && lastDayRun[lastDayRun.length - 1] === previousDay)
      lastDayRun.push(dayOfWeek);
    else dayRunList.push([dayOfWeek]);
  }

  return dayRunList.flatMap(formatDayRun).join(', ');
}

/**
 * @param openingHours - Opening hours entries, e.g.
 *   `[{ dayOfWeek: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'], opens: '09:00', closes: '20:00' }]`.
 * @returns One `{ time, days }` per entry; three or more days in a row read as a range, e.g.
 *   `[{ time: '09:00 - 20:00', days: 'Monday – Friday' }]`.
 *
 * @example
 * formatOpeningHours([
 *   { dayOfWeek: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'FRIDAY'], opens: '09:00', closes: '12:00' },
 * ]);
 * // → [{ time: '09:00 - 12:00', days: 'Monday – Wednesday, Friday' }]
 *
 * formatOpeningHours([{ dayOfWeek: ['SATURDAY', 'SUNDAY'], opens: '09:00', closes: '12:00' }]);
 * // → [{ time: '09:00 - 12:00', days: 'Saturday, Sunday' }]
 */
export function formatOpeningHours(
  openingHours: SiteSettingOpeningHoursResponse[],
): FormattedOpeningHours[] {
  return openingHours.map(({ dayOfWeek, opens, closes }) => ({
    time: `${opens} - ${closes}`,
    days: formatDays(dayOfWeek),
  }));
}
