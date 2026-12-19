import { Injectable, Logger } from '@nestjs/common';

import type { MailIntent, SendOutcome } from '../notifier.interface.js';
import { MailService } from './mail.service.js';

@Injectable()
export class LogMailService extends MailService {
  private readonly logger = new Logger(LogMailService.name);

  send(email: string, intent: MailIntent): Promise<SendOutcome> {
    this.logger.log(`${intent.kind} → ${email} : ${this.describePayload(intent)}`);
    return Promise.resolve({ delivered: true });
  }

  private describePayload(intent: MailIntent): string {
    switch (intent.kind) {
      case 'PASSWORD_RESET_LINK':
        return intent.resetUrl;
      case 'EMAIL_CHANGE_OTP':
        return intent.code;
      case 'EMAIL_CHANGE_NOTICE':
      case 'EMAIL_CHANGE_BY_ADMIN':
        return intent.newEmail;
      case 'CONTACT_NOTIFICATION':
        return `${intent.name} / ${intent.email} / ${intent.phone}`;
      case 'BOOKING_NOTIFICATION':
      case 'BOOKING_CONFIRMATION':
        return `${intent.tourTitle} / ${intent.departureDate} / ${intent.customerName}`;
      case 'CUSTOM_TOUR_REQUEST_NOTIFICATION':
      case 'CUSTOM_TOUR_REQUEST_CONFIRMATION':
        return `${intent.departureDate} / ${intent.returnDate} / ${intent.customerName}`;
      case 'ACCOUNT_CREATED':
        return `${intent.email} / ${intent.loginUrl}`;
      case 'PASSWORD_RESET_BY_ADMIN':
      case 'SMTP_TEST':
        return '(no payload)';
    }
  }
}
