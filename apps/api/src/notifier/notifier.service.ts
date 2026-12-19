import { Injectable, Logger } from '@nestjs/common';
import { MAIL_DELIVERY_FAILURE_REASON } from '@svntravel/contract';

import { SmtpSettingRepository } from '#src/smtp-setting/repositories/smtp-setting.repository.js';

import { MailService } from './mail/mail.service.js';
import type {
  BookingMailContent,
  CustomTourRequestMailContent,
  MailIntent,
  SendOutcome,
} from './notifier.interface.js';

interface ContactNotification {
  name: string;
  email: string;
  phone: string;
  message: string | null;
}

@Injectable()
export class NotifierService {
  private readonly logger = new Logger(NotifierService.name);

  constructor(
    private readonly mail: MailService,
    private readonly smtpSettingRepository: SmtpSettingRepository,
  ) {}

  sendPasswordReset(email: string, resetUrl: string): void {
    this.dispatch(this.mail.send(email, { kind: 'PASSWORD_RESET_LINK', resetUrl }));
  }

  sendAccountCreated(email: string, loginUrl: string): void {
    this.dispatch(this.mail.send(email, { kind: 'ACCOUNT_CREATED', email, loginUrl }));
  }

  sendPasswordResetByAdmin(email: string): void {
    this.dispatch(this.mail.send(email, { kind: 'PASSWORD_RESET_BY_ADMIN' }));
  }

  sendEmailChangeOtp(email: string, code: string): void {
    this.dispatch(this.mail.send(email, { kind: 'EMAIL_CHANGE_OTP', code }));
  }

  sendEmailChangeNotice(email: string, newEmail: string): void {
    this.dispatch(this.mail.send(email, { kind: 'EMAIL_CHANGE_NOTICE', newEmail }));
  }

  sendEmailChangeByAdmin(email: string, newEmail: string): void {
    this.dispatch(this.mail.send(email, { kind: 'EMAIL_CHANGE_BY_ADMIN', newEmail }));
  }

  sendContactNotification(contact: ContactNotification): void {
    this.dispatch(this.sendToConfiguredRecipient({ kind: 'CONTACT_NOTIFICATION', ...contact }));
  }

  sendBookingNotification(booking: BookingMailContent): void {
    this.dispatch(this.sendToConfiguredRecipient({ kind: 'BOOKING_NOTIFICATION', ...booking }));
  }

  sendBookingConfirmation(booking: BookingMailContent): void {
    this.dispatch(
      this.mail.send(booking.customerEmail, { kind: 'BOOKING_CONFIRMATION', ...booking }),
    );
  }

  sendCustomTourRequestNotification(customTourRequest: CustomTourRequestMailContent): void {
    this.dispatch(
      this.sendToConfiguredRecipient({
        kind: 'CUSTOM_TOUR_REQUEST_NOTIFICATION',
        ...customTourRequest,
      }),
    );
  }

  sendCustomTourRequestConfirmation(customTourRequest: CustomTourRequestMailContent): void {
    this.dispatch(
      this.mail.send(customTourRequest.customerEmail, {
        kind: 'CUSTOM_TOUR_REQUEST_CONFIRMATION',
        ...customTourRequest,
      }),
    );
  }

  sendSmtpTest(email: string): Promise<SendOutcome> {
    return this.mail.send(email, { kind: 'SMTP_TEST' });
  }

  // Sends a notification for the staff to the Receive email address of the Email screen.
  private async sendToConfiguredRecipient(intent: MailIntent): Promise<SendOutcome> {
    const mailTransport = await this.smtpSettingRepository.findMailTransport();

    if (!mailTransport?.receiveEmail) {
      return { delivered: false, reason: MAIL_DELIVERY_FAILURE_REASON.SENDER_FAULT };
    }

    return this.mail.send(mailTransport.receiveEmail, intent);
  }

  private dispatch(sending: Promise<SendOutcome>): void {
    void sending
      .then((outcome) => {
        if (!outcome.delivered) this.logger.error(outcome.reason);
      })
      .catch((error: unknown) => this.logger.error(error));
  }
}
