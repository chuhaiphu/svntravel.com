import {
  PAGE_SIZE_MAX,
  type CreatePageRequest,
  type HttpResponse,
  type PageFilterRequest,
  type PagePublicResponse,
  type PageResponse,
  type PaginatedResponse,
  type PublicPageFilterRequest,
  type UpdatePageRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate, apiPublic } from './_base';

export async function getPagesApiPublic(filter: PublicPageFilterRequest) {
  'use cache';
  const queryString = generateFilterQueryString({ ...filter });
  const response = await apiPublic<PaginatedResponse<PagePublicResponse>>(
    `/pages${queryString}`,
    {
      method: 'GET',
    },
  );

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.pages);
  return response;
}

export async function getAllPagesApiPublic(
  filter?: PublicPageFilterRequest,
): Promise<HttpResponse<PagePublicResponse[]>> {
  const firstPageResponse = await getPagesApiPublic({
    ...filter,
    page: 1,
    limit: PAGE_SIZE_MAX,
  });
  if (!firstPageResponse.data) return { ...firstPageResponse, data: undefined };

  const { items, meta } = firstPageResponse.data;
  if (meta.totalPages <= 1) return { ...firstPageResponse, data: items };

  const restPageResponseList = await Promise.all(
    Array.from({ length: meta.totalPages - 1 }, (_, index) =>
      getPagesApiPublic({ ...filter, page: index + 2, limit: PAGE_SIZE_MAX }),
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

export async function getPageBySlugApiPublic(slug: string) {
  'use cache';
  const response = await apiPublic<PagePublicResponse>(`/pages/${slug}`, { method: 'GET' });

  if (response.error === 'PAGE_NOT_FOUND') {
    cacheLife('minutes');
    cacheTag(CACHE_TAG.pages);
    return response;
  }
  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.pages, CACHE_TAG.pageByPageId(response.data.id));
  return response;
}

export async function getPagesApiPrivate(filter: PageFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<PageResponse>>(`/cms/pages${queryString}`, {
    method: 'GET',
  });
}

export async function getPageApiPrivate(pageId: string) {
  return apiPrivate<PageResponse>(`/cms/pages/${pageId}`, {
    method: 'GET',
  });
}

export async function createPageApiPrivate(input: CreatePageRequest) {
  return apiPrivate<PageResponse>('/cms/pages', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updatePageApiPrivate(pageId: string, input: UpdatePageRequest) {
  return apiPrivate<PageResponse>(`/cms/pages/${pageId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deletePageApiPrivate(pageId: string) {
  return apiPrivate<undefined>(`/cms/pages/${pageId}`, {
    method: 'DELETE',
  });
}
