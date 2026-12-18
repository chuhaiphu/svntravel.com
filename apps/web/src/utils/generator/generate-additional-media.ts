import { trimToNull, type AdditionalMedia, type BlockPosition } from '@svntravel/contract';

export interface AdditionalMediaFieldValues {
  videoUrl: string;
  videoThumbnailUrl: string | null;
  videoPosition: BlockPosition;
  additionalImageUrls: string[];
  additionalImagesPosition: BlockPosition;
}

/**
 * @param fieldValues - The five flat fields of a CMS form,
 *   e.g. a video link `' https://youtu.be/abc '` at `TOP` with no thumbnail, and no images.
 * @returns The additional media that the update request sends.
 *   It holds the video block only for a link that is not blank,
 *   and the gallery block only for at least one image.
 *
 * @example
 * generateAdditionalMedia({
 *   videoUrl: ' https://youtu.be/abc ',
 *   videoThumbnailUrl: null,
 *   videoPosition: 'TOP',
 *   additionalImageUrls: [],
 *   additionalImagesPosition: 'TOP',
 * });
 * // Returns { video: { url: 'https://youtu.be/abc', position: 'TOP' } }
 */
export function generateAdditionalMedia(
  fieldValues: AdditionalMediaFieldValues,
): AdditionalMedia {
  const videoUrl = trimToNull(fieldValues.videoUrl);
  const { videoThumbnailUrl, additionalImageUrls } = fieldValues;
  const additionalMedia: AdditionalMedia = {};

  if (videoUrl !== null) {
    additionalMedia.video = {
      url: videoUrl,
      ...(videoThumbnailUrl !== null && { thumbnailUrl: videoThumbnailUrl }),
      position: fieldValues.videoPosition,
    };
  }

  if (additionalImageUrls.length > 0) {
    additionalMedia.gallery = {
      imageUrls: additionalImageUrls,
      position: fieldValues.additionalImagesPosition,
    };
  }

  return additionalMedia;
}
