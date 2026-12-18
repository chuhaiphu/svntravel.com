export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

export const ALLOWED_MIME_TYPES = Object.keys(EXTENSION_BY_MIME);

export const ALLOWED_MIME_REGEX = new RegExp(`^(${ALLOWED_MIME_TYPES.join('|')})$`);
