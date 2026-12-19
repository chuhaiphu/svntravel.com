import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  MAIL_DELIVERY_FAILURE_REASON,
  type MailDeliveryFailureReason,
} from '@svntravel/contract';
import { createTransport } from 'nodemailer';
import type { NodemailerError, SMTPSentMessageInfo, Transporter } from 'nodemailer';

import { generateSecretPlaintext } from '#src/_common/utils/generator/string-generator/generate-secret-plaintext.js';
import type { MailTransportPayload } from '#src/smtp-setting/repositories/smtp-setting.payload.js';
import { SmtpSettingRepository } from '#src/smtp-setting/repositories/smtp-setting.repository.js';
import smtpSettingConfig from '#src/smtp-setting/smtp-setting.config.js';

import type { MailIntent, RenderedEmailBody, SendOutcome } from '../notifier.interface.js';
import { MailService } from './mail.service.js';
import { renderAccountCreated } from './templates/account-created.template.js';
import { renderBookingConfirmation } from './templates/booking-confirmation.template.js';
import { renderBookingNotification } from './templates/booking-notification.template.js';
import { renderContactNotification } from './templates/contact-notification.template.js';
import { renderCustomTourRequestConfirmation } from './templates/custom-tour-request-confirmation.template.js';
import { renderCustomTourRequestNotification } from './templates/custom-tour-request-notification.template.js';
import { renderEmailChangeByAdmin } from './templates/email-change-by-admin.template.js';
import { renderEmailChangeNotice } from './templates/email-change-notice.template.js';
import { renderEmailChangeOtp } from './templates/email-change-otp.template.js';
import { renderPasswordResetByAdmin } from './templates/password-reset-by-admin.template.js';
import { renderPasswordReset } from './templates/password-reset.template.js';
import { renderSmtpTest } from './templates/smtp-test.template.js';

interface MailMessage extends RenderedEmailBody {
  subject: string;
}

interface CachedTransporter {
  transporter: Transporter<SMTPSentMessageInfo>;
  builtFrom: number;
}

// The "Connection errors" group of https://nodemailer.com/errors, plus ETLS (TLS failures):
// SENDER_UNAVAILABLE's copy points the admin at the host, port and SSL/TLS setting.
const CONNECTION_ERROR_CODES = ['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS', 'ETLS'];

@Injectable()
export class SmtpMailService extends MailService {
  private readonly logger = new Logger(SmtpMailService.name);
  private cached: CachedTransporter | null = null;

  constructor(
    private readonly smtpSettingRepository: SmtpSettingRepository,
    @Inject(smtpSettingConfig.KEY)
    private readonly smtpSettingConf: ConfigType<typeof smtpSettingConfig>,
  ) {
    super();
  }

  async send(email: string, intent: MailIntent): Promise<SendOutcome> {
    const mailTransport = await this.smtpSettingRepository.findMailTransport();

    if (!mailTransport) {
      this.logger.error(`${intent.kind} - ${email} skipped : SMTP is not configured`);
      return { delivered: false, reason: MAIL_DELIVERY_FAILURE_REASON.SENDER_UNAVAILABLE };
    }

    let transporter: Transporter<SMTPSentMessageInfo>;
    try {
      transporter = this.resolveTransporter(mailTransport);
    } catch (error: unknown) {
      this.logger.error(
        `${intent.kind} - ${email} skipped : SMTP settings cannot be read`,
        error,
      );
      return { delivered: false, reason: MAIL_DELIVERY_FAILURE_REASON.SENDER_UNAVAILABLE };
    }

    try {
      await transporter.sendMail({
        from: { name: mailTransport.fromName, address: mailTransport.fromEmail },
        // One recipient per message: nodemailer fails the send when that recipient is refused,
        // so a resolved send has an empty `info.rejected`.
        to: email,
        ...this.buildMailMessage(intent),
      });

      return { delivered: true };
    } catch (error: unknown) {
      this.logger.error(`${intent.kind} - ${email} failed`, error);
      return { delivered: false, reason: this.toFailureReason(error) };
    }
  }

  private resolveTransporter(
    mailTransport: MailTransportPayload,
  ): Transporter<SMTPSentMessageInfo> {
    const builtFrom = mailTransport.updatedAt.getTime();
    if (this.cached?.builtFrom === builtFrom) return this.cached.transporter;

    const password =
      mailTransport.passwordCiphertext === null
        ? ''
        : generateSecretPlaintext(
            mailTransport.passwordCiphertext,
            this.smtpSettingConf.passwordEncryptionKey,
          );
    const transporter = createTransport({
      host: mailTransport.host,
      port: mailTransport.port,
      secure: mailTransport.secure,
      auth: { user: mailTransport.username, pass: password },
    });

    this.cached = { transporter, builtFrom };
    return transporter;
  }

  private toFailureReason(error: unknown): MailDeliveryFailureReason {
    const { code, command, responseCode } = (error ?? {}) as NodemailerError;

    // RFC 5321 §4.2.1: a 4xx reply is temporary whichever command it answers,
    // so the same send may succeed later.
    if (responseCode !== undefined && responseCode >= 400 && responseCode < 500) {
      return MAIL_DELIVERY_FAILURE_REASON.SENDER_UNAVAILABLE;
    }

    // Reached only with a 5xx reply:
    // the SMTP server permanently refuses this recipient address.
    if (code === 'EENVELOPE' && command === 'RCPT TO') {
      return MAIL_DELIVERY_FAILURE_REASON.RECIPIENT_UNREACHABLE;
    }

    if (code && CONNECTION_ERROR_CODES.includes(code)) {
      return MAIL_DELIVERY_FAILURE_REASON.SENDER_UNAVAILABLE;
    }

    return MAIL_DELIVERY_FAILURE_REASON.SENDER_FAULT;
  }

  private buildMailMessage(intent: MailIntent): MailMessage {
    switch (intent.kind) {
      case 'PASSWORD_RESET_LINK':
        return { subject: 'Đặt lại mật khẩu', ...renderPasswordReset(intent.resetUrl) };
      case 'ACCOUNT_CREATED':
        return {
          subject: 'Tài khoản của bạn đã được tạo',
          ...renderAccountCreated(intent.email, intent.loginUrl),
        };
      case 'PASSWORD_RESET_BY_ADMIN':
        return {
          subject: 'Mật khẩu đã được đặt lại',
          ...renderPasswordResetByAdmin(),
        };
      case 'EMAIL_CHANGE_OTP':
        return { subject: 'Mã xác nhận email mới', ...renderEmailChangeOtp(intent.code) };
      case 'EMAIL_CHANGE_NOTICE':
        return { subject: 'Yêu cầu đổi email', ...renderEmailChangeNotice(intent.newEmail) };
      case 'EMAIL_CHANGE_BY_ADMIN':
        return {
          subject: 'Email đăng nhập đã được đổi',
          ...renderEmailChangeByAdmin(intent.newEmail),
        };
      case 'CONTACT_NOTIFICATION':
        return {
          subject: `Liên hệ mới từ ${intent.name}`,
          ...renderContactNotification(intent),
        };
      case 'BOOKING_NOTIFICATION':
        return {
          subject: `Booking mới từ ${intent.customerName}`,
          ...renderBookingNotification(intent),
        };
      case 'BOOKING_CONFIRMATION':
        return {
          subject: 'We have received your booking',
          ...renderBookingConfirmation(intent),
        };
      case 'CUSTOM_TOUR_REQUEST_NOTIFICATION':
        return {
          subject: `Yêu cầu thiết kế tour mới từ ${intent.customerName}`,
          ...renderCustomTourRequestNotification(intent),
        };
      case 'CUSTOM_TOUR_REQUEST_CONFIRMATION':
        return {
          subject: 'We have received your custom tour request',
          ...renderCustomTourRequestConfirmation(intent),
        };
      case 'SMTP_TEST':
        return { subject: 'Thử cấu hình email', ...renderSmtpTest() };
    }
  }
}
