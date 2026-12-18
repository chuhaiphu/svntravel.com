import type { AdditionalMediaFieldValues } from './generate-additional-media';

/**
 * @param issuePath - The `path` of a Zod issue from an update schema,
 *   e.g. `['additionalMedia', 'gallery', 'imageUrls', 2]`.
 * @returns The flat form field that shows the issue,
 *   or `null` for a path outside the blocks of `additionalMedia`.
 *
 * @example
 * generateAdditionalMediaFieldName(['additionalMedia', 'video', 'url']);
 * // Returns 'videoUrl'
 *
 * generateAdditionalMediaFieldName(['additionalMedia', 'gallery', 'imageUrls', 2]);
 * // Returns 'additionalImageUrls'
 *
 * generateAdditionalMediaFieldName(['title']);
 * // Returns null
 */
export function generateAdditionalMediaFieldName(
  issuePath: readonly PropertyKey[],
): keyof AdditionalMediaFieldValues | null {
  const [rootKey, blockKey, propertyKey] = issuePath;
  if (rootKey !== 'additionalMedia') return null;

  if (blockKey === 'video') {
    if (propertyKey === 'url') return 'videoUrl';
    if (propertyKey === 'thumbnailUrl') return 'videoThumbnailUrl';
    if (propertyKey === 'position') return 'videoPosition';
  }

  if (blockKey === 'gallery') {
    if (propertyKey === 'imageUrls') return 'additionalImageUrls';
    if (propertyKey === 'position') return 'additionalImagesPosition';
  }

  return null;
}
