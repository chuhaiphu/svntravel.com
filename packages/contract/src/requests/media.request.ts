import type { z } from 'zod';

import {
  mediaFilterSchema,
  updateMediaSchema,
  uploadMediaSchema,
} from './zod-schemas/media.schema.js';

export type UploadMediaRequest = z.infer<typeof uploadMediaSchema>;
export type UpdateMediaRequest = z.infer<typeof updateMediaSchema>;
export type MediaFilterRequest = z.infer<typeof mediaFilterSchema>;
