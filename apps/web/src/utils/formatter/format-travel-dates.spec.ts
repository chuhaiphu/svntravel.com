import { describe, expect, it } from '@jest/globals';

import { formatTravelDates } from './format-travel-dates';

describe('formatTravelDates', () => {
  it('prints the departure date and the return date as dd/mm/yyyy joined by "to"', () => {
    expect(formatTravelDates({ departureDate: '2027-03-10', returnDate: '2027-03-20' })).toBe(
      '10/03/2027 to 20/03/2027',
    );
  });
});
