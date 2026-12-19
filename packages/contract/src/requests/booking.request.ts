import type { z } from 'zod';

import {
  bookingFilterSchema,
  createBookingSchema,
  updateBookingSchema,
} from './zod-schemas/booking.schema.js';

export type CreateBookingRequest = z.infer<typeof createBookingSchema>;
export type UpdateBookingRequest = z.infer<typeof updateBookingSchema>;
export type BookingFilterRequest = z.infer<typeof bookingFilterSchema>;
