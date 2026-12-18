import type { z } from 'zod';

import {
  createPageSchema,
  pageFilterSchema,
  publicPageFilterSchema,
  updatePageSchema,
} from './zod-schemas/page.schema.js';

export type CreatePageRequest = z.infer<typeof createPageSchema>;
export type UpdatePageRequest = z.infer<typeof updatePageSchema>;
export type PageFilterRequest = z.infer<typeof pageFilterSchema>;
export type PublicPageFilterRequest = z.infer<typeof publicPageFilterSchema>;
