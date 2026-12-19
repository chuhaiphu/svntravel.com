export const CUSTOM_TOUR_REQUEST_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELED: 'CANCELED',
} as const;

export type CustomTourRequestStatus =
  (typeof CUSTOM_TOUR_REQUEST_STATUS)[keyof typeof CUSTOM_TOUR_REQUEST_STATUS];

export const ROOM_TYPE = {
  STANDARD: 'STANDARD',
  SUPERIOR: 'SUPERIOR',
  DELUXE: 'DELUXE',
  FAMILY: 'FAMILY',
  SUITE: 'SUITE',
} as const;

export type RoomType = (typeof ROOM_TYPE)[keyof typeof ROOM_TYPE];

export const HOTEL_STAR_RATING_MAX = 5;
