import type { BookingFilterRequest } from '@svntravel/contract';

export interface BookingListParam {
  filter: BookingFilterRequest;
}

export interface BookingRecordInput {
  tourId: string;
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
}
