import {
  PAGE_SIZE_MAX,
  type ArticleFilterRequest,
  type ArticleKind,
  type ArticleLikeResponse,
  type ArticlePublicResponse,
  type ArticleResponse,
  type ArticleViewResponse,
  type CreateArticleRequest,
  type HttpResponse,
  type PaginatedResponse,
  type PublicArticleFilterRequest,
  type ReplaceArticleCategoriesRequest,
  type UpdateArticleRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate, apiPublic } from './_base';

const generateVisitorIdHeader = (visitorId: string) => ({
  'x-visitor-id': visitorId,
});

export async function getArticlesApiPublic(filter: PublicArticleFilterRequest) {
  'use cache';
  const queryString = generateFilterQueryString({ ...filter });
  const response = await apiPublic<PaginatedResponse<ArticlePublicResponse>>(
    `/articles${queryString}`,
    { method: 'GET' },
  );

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.articles);
  return response;
}

export async function getArticleBySlugApiPublic(kind: ArticleKind, slug: string) {
  'use cache';
  const queryString = generateFilterQueryString({ kind });
  const response = await apiPublic<ArticlePublicResponse>(`/articles/${slug}${queryString}`, {
    method: 'GET',
  });

  if (response.error === 'ARTICLE_NOT_FOUND') {
    cacheLife('minutes');
    cacheTag(CACHE_TAG.articles);
    return response;
  }
  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.articles, CACHE_TAG.articleByArticleId(response.data.id));
  return response;
}

export async function getAllArticlesApiPublic(
  filter: PublicArticleFilterRequest,
): Promise<HttpResponse<ArticlePublicResponse[]>> {
  const firstPageResponse = await getArticlesApiPublic({
    ...filter,
    page: 1,
    limit: PAGE_SIZE_MAX,
  });
  if (!firstPageResponse.data) return { ...firstPageResponse, data: undefined };

  const { items, meta } = firstPageResponse.data;
  if (meta.totalPages <= 1) return { ...firstPageResponse, data: items };

  const restPageResponseList = await Promise.all(
    Array.from({ length: meta.totalPages - 1 }, (_, index) =>
      getArticlesApiPublic({ ...filter, page: index + 2, limit: PAGE_SIZE_MAX }),
    ),
  );
  const failedPageResponse = restPageResponseList.find((pageResponse) => !pageResponse.data);
  if (failedPageResponse) return { ...failedPageResponse, data: undefined };

  return {
    ...firstPageResponse,
    data: [
      items,
      ...restPageResponseList.map((pageResponse) => pageResponse.data?.items ?? []),
    ].flat(),
  };
}

export async function registerArticleViewApiPublic(
  articleId: string,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<ArticleViewResponse>(`/articles/${articleId}/view`, {
    method: 'POST',
    headers: clientIpHeader,
  });
}

export async function getArticleLikeApiPublic(articleId: string, visitorId: string) {
  return apiPublic<ArticleLikeResponse>(`/articles/${articleId}/like`, {
    method: 'GET',
    headers: generateVisitorIdHeader(visitorId),
  });
}

export async function likeArticleApiPublic(
  articleId: string,
  visitorId: string,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<ArticleLikeResponse>(`/articles/${articleId}/like`, {
    method: 'PUT',
    headers: { ...generateVisitorIdHeader(visitorId), ...clientIpHeader },
  });
}

export async function unlikeArticleApiPublic(
  articleId: string,
  visitorId: string,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<ArticleLikeResponse>(`/articles/${articleId}/like`, {
    method: 'DELETE',
    headers: { ...generateVisitorIdHeader(visitorId), ...clientIpHeader },
  });
}

export async function getArticlesApiPrivate(filter: ArticleFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<ArticleResponse>>(`/cms/articles${queryString}`, {
    method: 'GET',
  });
}

export async function getArticleApiPrivate(articleId: string) {
  return apiPrivate<ArticleResponse>(`/cms/articles/${articleId}`, {
    method: 'GET',
  });
}

export async function createArticleApiPrivate(input: CreateArticleRequest) {
  return apiPrivate<ArticleResponse>('/cms/articles', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateArticleApiPrivate(articleId: string, input: UpdateArticleRequest) {
  return apiPrivate<ArticleResponse>(`/cms/articles/${articleId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function replaceArticleCategoriesApiPrivate(
  articleId: string,
  input: ReplaceArticleCategoriesRequest,
) {
  return apiPrivate<ArticleResponse>(`/cms/articles/${articleId}/categories`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function deleteArticleApiPrivate(articleId: string) {
  return apiPrivate<undefined>(`/cms/articles/${articleId}`, {
    method: 'DELETE',
  });
}
