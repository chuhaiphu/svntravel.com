import { z } from 'zod';

import { NUMBER_MAX_VALUE } from '../../constants/number-max-value.constant.js';

const menuFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  description: z.string().trim().min(1).nullish(),
  customUrl: z.string().trim().min(1).nullish(),
  parentId: z.string().min(1).nullish(),
  position: z
    .int({ error: 'Enter a whole number' })
    .min(0, { error: 'Position cannot be negative' })
    .max(NUMBER_MAX_VALUE.intColumn, {
      error: `Position must be at most ${NUMBER_MAX_VALUE.intColumn}`,
    })
    .optional(),
});

export const createMenuSchema = menuFields;

export const updateMenuSchema = menuFields.partial();
