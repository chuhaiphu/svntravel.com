import { describe, expect, it } from '@jest/globals';

import { calculateBookingTotalPrice } from './calculate-booking-total-price.js';

describe('calculateBookingTotalPrice', () => {
  it('adds the price of every adult to the price of every child', () => {
    const totalPrice = calculateBookingTotalPrice({
      adultCount: 2,
      childCount: 1,
      adultUnitPrice: 2_990_000,
      childUnitPrice: 2_000_000,
    });

    expect(totalPrice).toBe(7_980_000);
  });

  it('adds nothing for children who travel free', () => {
    const totalPrice = calculateBookingTotalPrice({
      adultCount: 2,
      childCount: 2,
      adultUnitPrice: 2_990_000,
      childUnitPrice: 0,
    });

    expect(totalPrice).toBe(5_980_000);
  });

  it('charges adults only when the tour has no child price', () => {
    const totalPrice = calculateBookingTotalPrice({
      adultCount: 3,
      childCount: 0,
      adultUnitPrice: 1_500_000,
      childUnitPrice: null,
    });

    expect(totalPrice).toBe(4_500_000);
  });
});
