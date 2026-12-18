import { WeekdayDisplay } from '@/constants/calendar-constants';
import { generateIsoWeekday } from '@/utils/generator/generate-iso-weekday';

/**
 * @param date - A calendar date, e.g. `'2026-10-12'`.
 * @returns `'<weekday>, dd-mm-yyyy'`, e.g. `'Monday, 12-10-2026'`.
 *
 * @example
 * formatWeekdayDate('2026-10-12'); // → 'Monday, 12-10-2026'
 * formatWeekdayDate('2026-10-18'); // → 'Sunday, 18-10-2026'
 */
export function formatWeekdayDate(date: string): string {
  const [year, month, day] = date.split('-');

  return `${WeekdayDisplay[generateIsoWeekday(date)]}, ${day}-${month}-${year}`;
}
