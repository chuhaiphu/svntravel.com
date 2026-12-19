/**
 * @param date - A calendar date, e.g. `'2027-01-15'`.
 * @returns `'dd/mm/yyyy'` cut from the string with no time zone, e.g. `'15/01/2027'`.
 *
 * @example
 * formatCalendarDate('2027-01-15'); // → '15/01/2027'
 */
export const formatCalendarDate = (date: string): string =>
  `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
