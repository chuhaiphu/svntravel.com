import { z } from 'zod';

import {
  generateSortParam,
  instantField,
  paginationParamSchema,
  refineCreatedAtRange,
  searchParamSchema,
} from './_shared/collection-param.schema.js';

export const createContactSubmissionSchema = z.strictObject({
  name: z.string().trim().min(1, { error: 'Enter your full name' }),
  email: z.email({ error: 'Enter an email address in the correct format' }),
  phone: z.string().trim().min(1, { error: 'Enter your phone number' }),
  message: z.string().trim().min(1).nullish(),
  captchaToken: z.string().min(1).max(2048).optional(),
});

export const contactSubmissionFilterSchema = z
  .strictObject({
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['name', 'createdAt']),
    createdAtFrom: instantField,
    createdAtTo: instantField,
  })
  .superRefine(refineCreatedAtRange);
