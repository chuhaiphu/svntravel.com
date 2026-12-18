import type { AdditionalMedia, BlockPosition, RichTextDocument } from '@svntravel/contract';

import { generateRichTextImageSourceList } from './generate-rich-text-image-source-list.js';

export interface AdditionalMediaKeyField {
  video?: { url: string; thumbnailKey?: string; position: BlockPosition };
  gallery?: { imageKeys: string[]; position: BlockPosition };
}

export interface MediaUrlField {
  mainImageUrl?: string | null;
  additionalMedia?: AdditionalMedia;
  content?: RichTextDocument | null;
}

export interface MediaKeyField {
  mainImageKey?: string | null;
  additionalMedia?: AdditionalMediaKeyField;
  content?: RichTextDocument | null;
}

export const generateMediaKeyList = (mediaKeyField: MediaKeyField): string[] => {
  const thumbnailKey = mediaKeyField.additionalMedia?.video?.thumbnailKey;
  const galleryImageKeyList = mediaKeyField.additionalMedia?.gallery?.imageKeys ?? [];

  return [
    ...new Set([
      ...(mediaKeyField.mainImageKey ? [mediaKeyField.mainImageKey] : []),
      ...(thumbnailKey ? [thumbnailKey] : []),
      ...galleryImageKeyList,
      ...(mediaKeyField.content ? generateRichTextImageSourceList(mediaKeyField.content) : []),
    ]),
  ];
};
