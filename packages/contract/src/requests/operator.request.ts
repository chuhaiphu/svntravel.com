import type { z } from 'zod';

import { updateOperatorProfileSchema } from './zod-schemas/operator.schema.js';

export type UpdateOperatorProfileRequest = z.infer<typeof updateOperatorProfileSchema>;
