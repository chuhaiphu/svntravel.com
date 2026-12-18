import { randomBytes } from 'node:crypto';

import { afterEach, describe, expect, it } from '@jest/globals';

import smtpSettingConfig from './smtp-setting.config.js';

const ORIGINAL_KEY = process.env.SMTP_PASSWORD_ENCRYPTION_KEY;

describe('smtpSettingConfig', () => {
  afterEach(() => {
    if (ORIGINAL_KEY === undefined) {
      delete process.env.SMTP_PASSWORD_ENCRYPTION_KEY;
    } else {
      process.env.SMTP_PASSWORD_ENCRYPTION_KEY = ORIGINAL_KEY;
    }
  });

  it('refuses to start without a key', () => {
    delete process.env.SMTP_PASSWORD_ENCRYPTION_KEY;

    expect(() => smtpSettingConfig()).toThrow(
      'SMTP_PASSWORD_ENCRYPTION_KEY: expected 32 bytes in base64, received 0 bytes',
    );
  });

  it('refuses a key of the wrong length', () => {
    process.env.SMTP_PASSWORD_ENCRYPTION_KEY = randomBytes(16).toString('base64');

    expect(() => smtpSettingConfig()).toThrow(
      'SMTP_PASSWORD_ENCRYPTION_KEY: expected 32 bytes in base64, received 16 bytes',
    );
  });

  it('reads a 32-byte key as bytes', () => {
    const keyBuffer = randomBytes(32);
    process.env.SMTP_PASSWORD_ENCRYPTION_KEY = keyBuffer.toString('base64');

    expect(smtpSettingConfig().passwordEncryptionKey.equals(keyBuffer)).toBe(true);
  });
});
