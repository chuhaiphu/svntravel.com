import type { BookingStatus } from '../constants/booking.constant.js';

export interface BookingResponse {
  id: string;
  tourId: string | null;
  tourTitle: string;
  departureDate: string;
  adultCount: number;
  childCount: number;
  adultUnitPrice: number;
  childUnitPrice: number | null;
  totalPrice: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerNote: string | null;
  status: BookingStatus;
  staffNote: string | null;
  createdAt: string;
  updatedAt: string;
}
