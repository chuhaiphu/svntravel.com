import { z } from 'zod';

import {
  ADDITIONAL_IMAGE_COUNT_MAX,
  VIDEO_HOSTNAME_REGEX,
} from '../../../constants/additional-media.constant.js';
import { BLOCK_POSITION } from '../../../constants/block-position.constant.js';
import { removeBidiControlCharacters } from '../../utils/remove-bidi-control-characters.js';

const videoBlockField = z.strictObject({
  url: z
    .string()
    .overwrite(removeBidiControlCharacters)
    .pipe(
      z.url({
        protocol: /^https$/,
        hostname: VIDEO_HOSTNAME_REGEX,
        error: 'Enter a YouTube or Vimeo link that starts with https://',
      }),
    ),
  thumbnailUrl: z.url().optional(),
  position: z.enum(BLOCK_POSITION),
});

const galleryBlockField = z.strictObject({
  imageUrls: z
    .array(z.url())
    .min(1, { error: 'Select at least one image' })
    .max(ADDITIONAL_IMAGE_COUNT_MAX, {
      error: `You can only add up to ${ADDITIONAL_IMAGE_COUNT_MAX} images`,
    }),
  position: z.enum(BLOCK_POSITION),
});

export const additionalMediaField = z.strictObject({
  video: videoBlockField.optional(),
  gallery: galleryBlockField.optional(),
});
