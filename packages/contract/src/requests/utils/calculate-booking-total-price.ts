export interface BookingPriceField {
  adultCount: number;
  childCount: number;
  adultUnitPrice: number;
  childUnitPrice: number | null;
}

/**
 * @param bookingPrice - The traveler counts and the unit prices that a booking stores, e.g.
 *   `{ adultCount: 2, childCount: 1, adultUnitPrice: 2990000, childUnitPrice: 2000000 }`.
 * @returns The total in whole VND, e.g. `7980000`.
 *   A tour with no child price takes adults only, so its booking adds `0` for children.
 *
 * @example
 * calculateBookingTotalPrice({ adultCount: 2, childCount: 1, adultUnitPrice: 2990000, childUnitPrice: 2000000 });
 * // Returns 7980000, which is 2 × 2,990,000 + 1 × 2,000,000
 *
 * calculateBookingTotalPrice({ adultCount: 3, childCount: 0, adultUnitPrice: 1500000, childUnitPrice: null });
 * // Returns 4500000, which is 3 × 1,500,000
 */
export const calculateBookingTotalPrice = (bookingPrice: BookingPriceField): number => {
  const adultTotalPrice = bookingPrice.adultCount * bookingPrice.adultUnitPrice;
  const childTotalPrice = bookingPrice.childCount * (bookingPrice.childUnitPrice ?? 0);

  return adultTotalPrice + childTotalPrice;
};
