import type { MailDeliveryFailureReason, Province, RoomType } from '@svntravel/contract';

export interface BookingMailContent {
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
}

export interface CustomTourRequestMailContent {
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

export type MailIntent =
  | { kind: 'PASSWORD_RESET_LINK'; resetUrl: string }
  | { kind: 'ACCOUNT_CREATED'; email: string; loginUrl: string }
  | { kind: 'PASSWORD_RESET_BY_ADMIN' }
  | { kind: 'EMAIL_CHANGE_OTP'; code: string }
  | { kind: 'EMAIL_CHANGE_NOTICE'; newEmail: string }
  | { kind: 'EMAIL_CHANGE_BY_ADMIN'; newEmail: string }
  | {
      kind: 'CONTACT_NOTIFICATION';
      name: string;
      email: string;
      phone: string;
      message: string | null;
    }
  | ({ kind: 'BOOKING_NOTIFICATION' } & BookingMailContent)
  | ({ kind: 'BOOKING_CONFIRMATION' } & BookingMailContent)
  | ({ kind: 'CUSTOM_TOUR_REQUEST_NOTIFICATION' } & CustomTourRequestMailContent)
  | ({ kind: 'CUSTOM_TOUR_REQUEST_CONFIRMATION' } & CustomTourRequestMailContent)
  | { kind: 'SMTP_TEST' };

export type SendOutcome =
  { delivered: true } | { delivered: false; reason: MailDeliveryFailureReason };

export interface RenderedEmailBody {
  html: string;
  text: string;
}
