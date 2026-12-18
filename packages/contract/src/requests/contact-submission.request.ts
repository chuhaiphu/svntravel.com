import type { z } from 'zod';

import {
  contactSubmissionFilterSchema,
  createContactSubmissionSchema,
} from './zod-schemas/contact-submission.schema.js';

export type CreateContactSubmissionRequest = z.infer<typeof createContactSubmissionSchema>;
export type ContactSubmissionFilterRequest = z.infer<typeof contactSubmissionFilterSchema>;
