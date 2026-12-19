import type {
  CustomTourRequestStatus,
  RoomType,
} from '../constants/custom-tour-request.constant.js';
import type { Province } from '../constants/province.constant.js';

export interface CustomTourRequestResponse {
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
