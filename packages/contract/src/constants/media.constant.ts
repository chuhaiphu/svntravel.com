export const MEDIA_TYPE = {
  IMAGE: 'IMAGE',
} as const;

export type MediaType = (typeof MEDIA_TYPE)[keyof typeof MEDIA_TYPE];
