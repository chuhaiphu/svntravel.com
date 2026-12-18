import type { z } from 'zod';

import { additionalMediaField } from '../zod-schemas/_shared/additional-media.schema.js';

export type AdditionalMedia = z.infer<typeof additionalMediaField>;
