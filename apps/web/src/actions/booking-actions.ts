'use server';

import type { BookingResponse, UpdateBookingRequest } from '@svntravel/contract';
import { refresh } from 'next/cache';

import { deleteBookingApiPrivate, updateBookingApiPrivate } from '@/apis/booking-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function updateBookingActionPrivate(
  bookingId: string,
  input: UpdateBookingRequest,
): Promise<ActionResponse<BookingResponse>> {
  const result = await executeApi(() => updateBookingApiPrivate(bookingId, input));
  if (result.success) refresh();
  return result;
}

export async function deleteBookingActionPrivate(
  bookingId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteBookingApiPrivate(bookingId));
  if (result.success) refresh();
  return result;
}
