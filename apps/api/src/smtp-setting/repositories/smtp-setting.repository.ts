import type { SmtpSettingRecordInput } from '../smtp-setting.interface.js';
import type { MailTransportPayload, SmtpSettingPayload } from './smtp-setting.payload.js';

export abstract class SmtpSettingRepository {
  abstract findDetail(): Promise<SmtpSettingPayload | null>;

  abstract findMailTransport(): Promise<MailTransportPayload | null>;

  abstract replace(smtpSettingRecordInput: SmtpSettingRecordInput): Promise<SmtpSettingPayload>;
}
