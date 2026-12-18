import type {
  ArticleCategoryResponse,
  ArticleKind,
  CreateArticleCategoryRequest,
  UpdateArticleCategoryRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate, apiPublic } from './_base';

export async function getArticleCategoriesApiPublic(kind: ArticleKind) {
  'use cache';
  const queryString = generateFilterQueryString({ kind });
  const response = await apiPublic<ArticleCategoryResponse[]>(
    `/article-categories${queryString}`,
    { method: 'GET' },
  );

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.articleCategories);
  return response;
}

export async function getArticleCategoryBySlugApiPublic(kind: ArticleKind, slug: string) {
  'use cache';
  const queryString = generateFilterQueryString({ kind });
  const response = await apiPublic<ArticleCategoryResponse>(
    `/article-categories/${slug}${queryString}`,
    { method: 'GET' },
  );

  if (response.error === 'ARTICLE_CATEGORY_NOT_FOUND') {
    cacheLife('minutes');
    cacheTag(CACHE_TAG.articleCategories);
    return response;
  }
  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(
    CACHE_TAG.articleCategories,
    CACHE_TAG.articleCategoryByArticleCategoryId(response.data.id),
  );
  return response;
}

export async function createArticleCategoryApiPrivate(input: CreateArticleCategoryRequest) {
  return apiPrivate<ArticleCategoryResponse>('/cms/article-categories', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateArticleCategoryApiPrivate(
  articleCategoryId: string,
  input: UpdateArticleCategoryRequest,
) {
  return apiPrivate<ArticleCategoryResponse>(`/cms/article-categories/${articleCategoryId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteArticleCategoryApiPrivate(articleCategoryId: string) {
  return apiPrivate<undefined>(`/cms/article-categories/${articleCategoryId}`, {
    method: 'DELETE',
  });
}
