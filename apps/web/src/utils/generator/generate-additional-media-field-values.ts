import { BLOCK_POSITION, type AdditionalMedia } from '@svntravel/contract';

import type { AdditionalMediaFieldValues } from './generate-additional-media';

/**
 * @param additionalMedia - The additional media of a page, an article or an article category,
 *   e.g. `{ video: { url: 'https://youtu.be/abc', position: 'TOP' } }`.
 * @returns The five flat fields of the CMS form.
 *   An absent video block gives an empty link, no thumbnail and the position `BOTTOM`.
 *   An absent gallery block gives no images and the position `TOP`.
 *
 * @example
 * generateAdditionalMediaFieldValues({ video: { url: 'https://youtu.be/abc', position: 'TOP' } });
 * // Returns {
 * //   videoUrl: 'https://youtu.be/abc',
 * //   videoThumbnailUrl: null,
 * //   videoPosition: 'TOP',
 * //   additionalImageUrls: [],
 * //   additionalImagesPosition: 'TOP',
 * // }
 */
export function generateAdditionalMediaFieldValues(
  additionalMedia: AdditionalMedia,
): AdditionalMediaFieldValues {
  const { video, gallery } = additionalMedia;

  return {
    videoUrl: video?.url ?? '',
    videoThumbnailUrl: video?.thumbnailUrl ?? null,
    videoPosition: video?.position ?? BLOCK_POSITION.BOTTOM,
    additionalImageUrls: gallery?.imageUrls ?? [],
    additionalImagesPosition: gallery?.position ?? BLOCK_POSITION.TOP,
  };
}
