import { registerAs } from '@nestjs/config';

export interface SmtpSettingConfig {
  passwordEncryptionKey: Buffer;
}

export default registerAs('smtpSetting', (): SmtpSettingConfig => {
  const passwordEncryptionKey = Buffer.from(
    process.env.SMTP_PASSWORD_ENCRYPTION_KEY ?? '',
    'base64',
  );

  if (passwordEncryptionKey.length !== 32) {
    throw new Error(
      `SMTP_PASSWORD_ENCRYPTION_KEY: expected 32 bytes in base64, received ${passwordEncryptionKey.length} bytes`,
    );
  }

  return { passwordEncryptionKey };
});
