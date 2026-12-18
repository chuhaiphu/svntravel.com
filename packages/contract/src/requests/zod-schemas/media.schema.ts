import { z } from 'zod';

import {
  generateSortParam,
  paginationParamSchema,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import { MEDIA_TYPE } from '../../constants/media.constant.js';

const mediaWriteFieldSchema = {
  title: z.string().trim().min(1).nullish(),
  description: z.string().trim().min(1).nullish(),
};

export const uploadMediaSchema = z.strictObject(mediaWriteFieldSchema);

export const updateMediaSchema = z.strictObject(mediaWriteFieldSchema).partial();

export const mediaFilterSchema = z.strictObject({
  ...paginationParamSchema,
  ...searchParamSchema,
  ...generateSortParam(['name', 'createdAt']),
  type: z.enum(MEDIA_TYPE).optional(),
});
