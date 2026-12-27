import type { TourPublicResponse } from '@svntravel/contract';

export type TourListItem = Pick<
  TourPublicResponse,
  'id' | 'title' | 'slug' | 'mainImageUrl' | 'views' | 'adultPrice' | 'discountPrice'
>;

// Only a tour with an adult price accepts bookings.
export interface BookableTour extends TourPublicResponse {
  adultPrice: number;
}
