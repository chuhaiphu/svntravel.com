import { BOOKING_STATUS, type BookingStatus } from '@svntravel/contract';

import type { BadgeTone } from '@/components/primitive/badge/badge';

export const BookingStatusDisplay: Record<BookingStatus, string> = {
  [BOOKING_STATUS.PENDING]: 'Pending',
  [BOOKING_STATUS.CONFIRMED]: 'Confirmed',
  [BOOKING_STATUS.CANCELED]: 'Canceled',
};

export const BookingStatusOptions = Object.values(BOOKING_STATUS).map((status) => ({
  value: status,
  label: BookingStatusDisplay[status],
}));

export const BookingStatusBadgeTone: Record<BookingStatus, BadgeTone> = {
  [BOOKING_STATUS.PENDING]: 'warning',
  [BOOKING_STATUS.CONFIRMED]: 'success',
  [BOOKING_STATUS.CANCELED]: 'neutral',
};
