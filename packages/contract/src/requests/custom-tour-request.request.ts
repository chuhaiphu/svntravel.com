import type { z } from 'zod';

import {
  createCustomTourRequestSchema,
  customTourRequestFilterSchema,
  updateCustomTourRequestSchema,
} from './zod-schemas/custom-tour-request.schema.js';

export type CreateCustomTourRequestRequest = z.infer<typeof createCustomTourRequestSchema>;
export type UpdateCustomTourRequestRequest = z.infer<typeof updateCustomTourRequestSchema>;
export type CustomTourRequestFilterRequest = z.infer<typeof customTourRequestFilterSchema>;
