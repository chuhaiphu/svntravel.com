import type { BookingStatus } from '@svntravel/contract';

export interface BookingPayload {
  id: string;
  tourId: string | null;
  tourTitle: string;
  departureDate: string;
  adultCount: number;
  childCount: number;
  adultUnitPrice: number;
  childUnitPrice: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerNote: string | null;
  status: BookingStatus;
  staffNote: string | null;
  createdAt: string;
  updatedAt: string;
}
