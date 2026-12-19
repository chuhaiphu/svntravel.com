import type { CustomTourRequestStatus, Province, RoomType } from '@svntravel/contract';

export interface CustomTourRequestPayload {
  id: string;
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
  status: CustomTourRequestStatus;
  staffNote: string | null;
  createdAt: string;
  updatedAt: string;
}
