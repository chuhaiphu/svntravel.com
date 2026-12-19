import type { BookingResponse } from '@svntravel/contract';

import { calculateBookingTotalPrice } from '#src/_common/utils/calculator/calculate-booking-total-price.js';

import type { BookingPayload } from './repositories/booking.payload.js';

// A booking stores its unit prices, and the total is derived from them on every read.
export const toBookingResponse = (booking: BookingPayload): BookingResponse => ({
  ...booking,
  totalPrice: calculateBookingTotalPrice(booking),
});
