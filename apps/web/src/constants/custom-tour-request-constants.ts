import {
  CUSTOM_TOUR_REQUEST_STATUS,
  ROOM_TYPE,
  type CustomTourRequestStatus,
  type RoomType,
} from '@svntravel/contract';

import type { BadgeTone } from '@/components/primitive/badge/badge';

export const CUSTOM_TOUR_DESCRIPTION =
  'Design your own tour by selecting the days and itinerary that suit your plans.';

export const CustomTourRequestStatusDisplay: Record<CustomTourRequestStatus, string> = {
  [CUSTOM_TOUR_REQUEST_STATUS.PENDING]: 'Pending',
  [CUSTOM_TOUR_REQUEST_STATUS.CONFIRMED]: 'Confirmed',
  [CUSTOM_TOUR_REQUEST_STATUS.CANCELED]: 'Canceled',
};

export const CustomTourRequestStatusOptions = Object.values(CUSTOM_TOUR_REQUEST_STATUS).map(
  (status) => ({
    value: status,
    label: CustomTourRequestStatusDisplay[status],
  }),
);

export const CustomTourRequestStatusBadgeTone: Record<CustomTourRequestStatus, BadgeTone> = {
  [CUSTOM_TOUR_REQUEST_STATUS.PENDING]: 'warning',
  [CUSTOM_TOUR_REQUEST_STATUS.CONFIRMED]: 'success',
  [CUSTOM_TOUR_REQUEST_STATUS.CANCELED]: 'neutral',
};

export const RoomTypeDisplay: Record<RoomType, string> = {
  [ROOM_TYPE.STANDARD]: 'Standard',
  [ROOM_TYPE.SUPERIOR]: 'Superior',
  [ROOM_TYPE.DELUXE]: 'Deluxe',
  [ROOM_TYPE.FAMILY]: 'Family',
  [ROOM_TYPE.SUITE]: 'Suite',
};

export const RoomTypeOptions = Object.values(ROOM_TYPE).map((roomType) => ({
  value: roomType,
  label: RoomTypeDisplay[roomType],
}));
