import type { z } from 'zod';

import { createMenuSchema, updateMenuSchema } from './zod-schemas/menu.schema.js';

export type CreateMenuRequest = z.infer<typeof createMenuSchema>;
export type UpdateMenuRequest = z.infer<typeof updateMenuSchema>;
