import { z } from 'zod';

import { NUMBER_MAX_VALUE } from '../../constants/number-max-value.constant.js';
import { removeBidiControlCharacters } from '../utils/remove-bidi-control-characters.js';

const customUrlField = z
  .string()
  .overwrite(removeBidiControlCharacters)
  .pipe(
    z.union(
      [
        z.url({ protocol: /^https$/, hostname: z.regexes.domain }),
        z.url({ protocol: /^(mailto|tel)$/ }),
        z
          .string()
          .trim()
          .regex(/^(#|\/(?![/\\]))/),
      ],
      { error: 'Enter a link that starts with /, #, https://, mailto: or tel:' },
    ),
  );

const menuFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  description: z.string().trim().min(1).nullish(),
  customUrl: customUrlField.nullish(),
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
