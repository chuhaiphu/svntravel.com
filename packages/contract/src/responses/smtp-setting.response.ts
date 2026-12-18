import type { MailDeliveryFailureReason } from '../constants/mail-delivery.constant.js';

export interface SmtpSettingResponse {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  hasPassword: boolean;
  fromName: string;
  fromEmail: string;
  receiveEmail: string | null;
  updatedAt: string;
}

export type SmtpTestResponse =
  { delivered: true; reason: null } | { delivered: false; reason: MailDeliveryFailureReason };
