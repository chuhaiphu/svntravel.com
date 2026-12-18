import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { replaceSmtpSettingSchema, testSmtpSettingSchema } from './smtp-setting.schema.js';

const REPLACE_SMTP_SETTING_INPUT = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  username: 'contact@svntravel.com',
  fromName: 'SVN Travel',
  fromEmail: 'contact@svntravel.com',
  receiveEmail: null,
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

describe('replaceSmtpSettingSchema', () => {
  it.each([
    ['host', '   ', 'Enter the SMTP host'],
    ['port', 0, 'Enter a port from 1 to 65535'],
    ['port', 65536, 'Enter a port from 1 to 65535'],
    ['port', 587.5, 'Enter a port from 1 to 65535'],
    ['username', '   ', 'Enter the username'],
    ['fromName', '   ', 'Enter the sender name'],
    ['fromEmail', 'contact@', 'Enter the sender email address in the correct format'],
    ['receiveEmail', 'contact@', 'Enter the receiving email address in the correct format'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = replaceSmtpSettingSchema.safeParse({
      ...REPLACE_SMTP_SETTING_INPUT,
      [field]: value,
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it('accepts a body with no password', () => {
    expect(replaceSmtpSettingSchema.safeParse(REPLACE_SMTP_SETTING_INPUT).success).toBe(true);
  });
});

describe('testSmtpSettingSchema', () => {
  it('asks for an email in the correct format', () => {
    const result = testSmtpSettingSchema.safeParse({ email: 'mai@' });

    expect(firstIssueMessage(result)).toBe('Enter an email address in the correct format');
  });
});
