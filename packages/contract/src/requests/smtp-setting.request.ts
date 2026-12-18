import type { z } from 'zod';

import {
  replaceSmtpSettingSchema,
  testSmtpSettingSchema,
} from './zod-schemas/smtp-setting.schema.js';

export type ReplaceSmtpSettingRequest = z.infer<typeof replaceSmtpSettingSchema>;
export type TestSmtpSettingRequest = z.infer<typeof testSmtpSettingSchema>;
