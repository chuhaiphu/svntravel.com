import {
  DAY_OF_WEEK,
  type DayOfWeek,
  type SiteSettingOpeningHoursResponse,
} from '@svntravel/contract';

import { DAYS_PER_WEEK } from '@/constants/calendar-constants';
import { generateIsoWeekday } from '@/utils/generator/generate-iso-weekday';

const DAY_OF_WEEK_LIST: DayOfWeek[] = Object.values(DAY_OF_WEEK);

/**
 * @param openingHours - Opening hours entries, e.g.
 *   `[{ dayOfWeek: ['FRIDAY'], opens: '18:00', closes: '02:00' }]`.
 * @param zonedDateTime - The date and time the clock of the business shows, `YYYY-MM-DDTHH:mm`,
 *   e.g. `'2026-12-26T01:30'`.
 * @returns `true` when the business is open at that minute, the opening time included
 *   and the closing time excluded.
 *   An entry that closes at an earlier clock time than it opens runs into the next day.
 *
 * @example
 * const openingHours = [{ dayOfWeek: ['FRIDAY'], opens: '18:00', closes: '02:00' }];
 *
 * isWithinOpeningHours(openingHours, '2026-12-25T18:00'); // Returns true, Friday evening
 * isWithinOpeningHours(openingHours, '2026-12-26T01:30'); // Returns true, still open from Friday
 * isWithinOpeningHours(openingHours, '2026-12-26T02:00'); // Returns false, Friday's entry has closed
 */
export function isWithinOpeningHours(
  openingHours: SiteSettingOpeningHoursResponse[],
  zonedDateTime: string,
): boolean {
  const [date, time] = zonedDateTime.split('T');
  const dayIndex = generateIsoWeekday(date) - 1;
  const today = DAY_OF_WEEK_LIST[dayIndex];
  const yesterday = DAY_OF_WEEK_LIST[(dayIndex + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK];

  return openingHours.some(({ dayOfWeek, opens, closes }) => {
    const hasOpenedToday = dayOfWeek.includes(today) && time >= opens;
    const isOvernight = closes < opens;
    if (!isOvernight) return hasOpenedToday && time < closes;

    const isStillOpenFromYesterday = dayOfWeek.includes(yesterday) && time < closes;
    return hasOpenedToday || isStillOpenFromYesterday;
  });
}
