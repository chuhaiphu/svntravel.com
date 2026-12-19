import type { CustomTourRequestFilterRequest, Province, RoomType } from '@svntravel/contract';

export interface CustomTourRequestListParam {
  filter: CustomTourRequestFilterRequest;
}

export interface CustomTourRequestRecordInput {
  departureDate: string;
  returnDate: string;
  adultCount: number;
  childCount: number;
  provinces: Province[];
  tourCategoryTitles: string[];
  hotelStarRating: number | null;
  roomType: RoomType | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerNote: string | null;
}
