import type { ReplaceSmtpSettingRequest } from '@svntravel/contract';

export type SmtpSettingRecordInput = Omit<ReplaceSmtpSettingRequest, 'password'> & {
  passwordCiphertext?: string;
};
