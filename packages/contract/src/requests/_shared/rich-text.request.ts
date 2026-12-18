import type { z } from 'zod';

import { richTextField } from '../zod-schemas/_shared/rich-text.schema.js';

export type RichTextDocument = z.infer<typeof richTextField>;
