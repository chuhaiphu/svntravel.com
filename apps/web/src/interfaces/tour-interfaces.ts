import type { TourPublicResponse } from '@svntravel/contract';

export type TourListItem = Pick<
  TourPublicResponse,
  'id' | 'title' | 'slug' | 'mainImageUrl' | 'views' | 'adultPrice' | 'discountPrice'
>;
