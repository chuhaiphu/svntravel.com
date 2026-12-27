// A calendar date is read as midnight in UTC, so the formatter reads UTC too.
const FULL_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'full',
  timeZone: 'UTC',
});

/**
 * @param date - A calendar date, e.g. `'2027-04-03'`.
 * @returns The date in English with its weekday and the name of its month,
 *   e.g. `'Saturday, April 3, 2027'`.
 *
 * @example
 * formatFullDate('2027-04-03'); // Returns 'Saturday, April 3, 2027'
 */
export function formatFullDate(date: string): string {
  return FULL_DATE_FORMATTER.format(new Date(date));
}
