import { describe, expect, it } from '@jest/globals';
import { DAY_OF_WEEK } from '@svntravel/contract';

import { formatOpeningHours } from './format-opening-hours';

const { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY } = DAY_OF_WEEK;

describe('formatOpeningHours', () => {
  it('names every day of the week as one phrase', () => {
    expect(
      formatOpeningHours([
        { dayOfWeek: Object.values(DAY_OF_WEEK), opens: '09:00', closes: '20:00' },
      ]),
    ).toEqual([{ time: '09:00 - 20:00', days: 'Every day' }]);
  });

  it.each([
    [[MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY], 'Monday – Friday'],
    [[SATURDAY, SUNDAY], 'Saturday, Sunday'],
    [[MONDAY, TUESDAY, WEDNESDAY, FRIDAY], 'Monday – Wednesday, Friday'],
    [[SUNDAY, MONDAY], 'Monday, Sunday'],
    [[WEDNESDAY], 'Wednesday'],
  ])('joins the days %p as %p', (dayOfWeek, expected) => {
    expect(formatOpeningHours([{ dayOfWeek, opens: '09:00', closes: '12:00' }])[0].days).toBe(
      expected,
    );
  });

  it('keeps a range past midnight as given', () => {
    expect(
      formatOpeningHours([{ dayOfWeek: [FRIDAY], opens: '22:00', closes: '02:00' }])[0].time,
    ).toBe('22:00 - 02:00');
  });

  it('formats each opening hours entry on its own', () => {
    expect(
      formatOpeningHours([
        { dayOfWeek: [MONDAY], opens: '09:00', closes: '12:00' },
        { dayOfWeek: [MONDAY], opens: '13:00', closes: '20:00' },
      ]).map(({ time }) => time),
    ).toEqual(['09:00 - 12:00', '13:00 - 20:00']);
  });
});
