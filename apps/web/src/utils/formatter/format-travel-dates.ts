import { formatCalendarDate } from './format-calendar-date';

/**
 * @param travelDates - The first and the last day of a trip, e.g.
 *   `{ departureDate: '2027-03-10', returnDate: '2027-03-20' }`.
 * @returns Both days as dd/mm/yyyy joined by "to", e.g. `'10/03/2027 to 20/03/2027'`.
 *
 * @example
 * formatTravelDates({ departureDate: '2027-03-10', returnDate: '2027-03-20' });
 * // → '10/03/2027 to 20/03/2027'
 */
export function formatTravelDates(travelDates: {
  departureDate: string;
  returnDate: string;
}): string {
  const departureLabel = formatCalendarDate(travelDates.departureDate);
  const returnLabel = formatCalendarDate(travelDates.returnDate);

  return `${departureLabel} to ${returnLabel}`;
}
