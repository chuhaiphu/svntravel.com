import type {
  ArticleCategoryResponse,
  ArticlePublicResponse,
  ArticleResponse,
} from '@svntravel/contract';

import { generateRichTextWithImageSource } from '#src/_common/utils/generator/generate-rich-text-with-image-source.js';
import { toAdditionalMedia } from '#src/media/media.mapper.js';
import type { StorageService } from '#src/storage/storage.service.js';
import { toAuthorResponse } from '#src/user/user.mapper.js';

import type { ArticleCategoryPayload } from './repositories/article-category.payload.js';
import type { ArticlePayload } from './repositories/article.payload.js';

export const toArticlePublicResponse = (
  article: ArticlePayload,
  storageService: StorageService,
): ArticlePublicResponse => {
  const toPublicUrl = (key: string) => storageService.getPublicUrl(key);

  return {
    id: article.id,
    kind: article.kind,
    title: article.title,
    slug: article.slug,
    mainImageUrl: article.mainImageKey ? toPublicUrl(article.mainImageKey) : null,
    additionalMedia: toAdditionalMedia(article.additionalMedia, storageService),
    visibility: article.visibility,
    views: article.views,
    likes: article.likes,
    content: article.content && generateRichTextWithImageSource(article.content, toPublicUrl),
    provinces: article.provinces,
    categories: article.categories,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
  };
};

export const toArticleResponse = (
  article: ArticlePayload,
  storageService: StorageService,
): ArticleResponse => ({
  ...toArticlePublicResponse(article, storageService),
  author: toAuthorResponse(article.author),
});

export const toArticleCategoryResponse = (
  articleCategory: ArticleCategoryPayload,
  storageService: StorageService,
): ArticleCategoryResponse => {
  const toPublicUrl = (key: string) => storageService.getPublicUrl(key);
  const { content, mainImageKey, additionalMedia, ...articleCategoryField } = articleCategory;

  return {
    ...articleCategoryField,
    content: content && generateRichTextWithImageSource(content, toPublicUrl),
    mainImageUrl: mainImageKey ? toPublicUrl(mainImageKey) : null,
    additionalMedia: toAdditionalMedia(additionalMedia, storageService),
  };
};
