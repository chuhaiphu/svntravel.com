import type { UpdateBookingRequest } from '@svntravel/contract';

import type { BookingListParam, BookingRecordInput } from '../booking.interface.js';
import type { BookingPayload } from './booking.payload.js';

export abstract class BookingRepository {
  abstract count(bookingListParam: BookingListParam): Promise<number>;

  abstract findAll(
    bookingListParam: BookingListParam,
    page: number,
    limit: number,
  ): Promise<BookingPayload[]>;

  abstract findDetail(bookingId: string): Promise<BookingPayload | null>;

  abstract create(bookingRecordInput: BookingRecordInput): Promise<BookingPayload>;

  abstract update(
    bookingId: string,
    updateBookingRequest: UpdateBookingRequest,
  ): Promise<BookingPayload>;

  abstract remove(bookingId: string): Promise<void>;
}
