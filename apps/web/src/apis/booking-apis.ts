import type {
  BookingFilterRequest,
  BookingResponse,
  PaginatedResponse,
  UpdateBookingRequest,
} from '@svntravel/contract';

import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate } from './_base';

export async function getBookingsApiPrivate(filter: BookingFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<BookingResponse>>(`/cms/bookings${queryString}`, {
    method: 'GET',
  });
}

export async function updateBookingApiPrivate(bookingId: string, input: UpdateBookingRequest) {
  return apiPrivate<BookingResponse>(`/cms/bookings/${bookingId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteBookingApiPrivate(bookingId: string) {
  return apiPrivate<undefined>(`/cms/bookings/${bookingId}`, {
    method: 'DELETE',
  });
}
