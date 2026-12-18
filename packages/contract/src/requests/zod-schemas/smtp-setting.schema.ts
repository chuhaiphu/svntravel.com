import { z } from 'zod';

export const replaceSmtpSettingSchema = z.strictObject({
  host: z.string().trim().min(1, { error: 'Enter the SMTP host' }),
  port: z
    .int({ error: 'Enter a port from 1 to 65535' })
    .min(1, { error: 'Enter a port from 1 to 65535' })
    .max(65535, { error: 'Enter a port from 1 to 65535' }),
  secure: z.boolean(),
  username: z.string().trim().min(1, { error: 'Enter the username' }),
  password: z.string().min(1).optional(),
  fromName: z.string().trim().min(1, { error: 'Enter the sender name' }),
  fromEmail: z.email({ error: 'Enter the sender email address in the correct format' }),
  receiveEmail: z
    .email({ error: 'Enter the receiving email address in the correct format' })
    .nullable(),
});

export const testSmtpSettingSchema = z.strictObject({
  email: z.email({ error: 'Enter an email address in the correct format' }),
});
