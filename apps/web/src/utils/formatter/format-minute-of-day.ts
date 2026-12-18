const MINUTES_PER_HOUR = 60;

/**
 * @param minuteOfDay - Minutes since 00:00, e.g. `570`.
 * @returns `'HH:mm'` on the 24-hour clock, e.g. `'09:30'`.
 *
 * @example
 * formatMinuteOfDay(570); // → '09:30'
 * formatMinuteOfDay(0);   // → '00:00'
 */
export function formatMinuteOfDay(minuteOfDay: number): string {
  const hour = String(Math.floor(minuteOfDay / MINUTES_PER_HOUR)).padStart(2, '0');
  const minute = String(minuteOfDay % MINUTES_PER_HOUR).padStart(2, '0');

  return `${hour}:${minute}`;
}
