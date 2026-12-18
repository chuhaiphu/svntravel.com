export const UPLOAD_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const UPLOAD_ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const UPLOAD_ACCEPT = Object.fromEntries(
  UPLOAD_ALLOWED_MIME_TYPES.map((mimeType): [string, string[]] => [mimeType, []]),
);
