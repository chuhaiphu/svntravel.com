import { Injectable, Logger } from '@nestjs/common';
import { MAIL_DELIVERY_FAILURE_REASON } from '@svntravel/contract';

import { SmtpSettingRepository } from '#src/smtp-setting/repositories/smtp-setting.repository.js';

import { MailService } from './mail/mail.service.js';
import type { SendOutcome } from './notifier.interface.js';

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
    this.dispatch(this.sendToConfiguredRecipient(contact));
  }

  sendSmtpTest(email: string): Promise<SendOutcome> {
    return this.mail.send(email, { kind: 'SMTP_TEST' });
  }

  private async sendToConfiguredRecipient(contact: ContactNotification): Promise<SendOutcome> {
    const mailTransport = await this.smtpSettingRepository.findMailTransport();

    if (!mailTransport?.receiveEmail) {
      return { delivered: false, reason: MAIL_DELIVERY_FAILURE_REASON.SENDER_FAULT };
    }

    return this.mail.send(mailTransport.receiveEmail, {
      kind: 'CONTACT_NOTIFICATION',
      ...contact,
    });
  }

  private dispatch(sending: Promise<SendOutcome>): void {
    void sending
      .then((outcome) => {
        if (!outcome.delivered) this.logger.error(outcome.reason);
      })
      .catch((error: unknown) => this.logger.error(error));
  }
}
