import type { MailDeliveryFailureReason } from '@svntravel/contract';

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
  | { kind: 'SMTP_TEST' };

export type SendOutcome =
  { delivered: true } | { delivered: false; reason: MailDeliveryFailureReason };

export interface RenderedEmailBody {
  html: string;
  text: string;
}
