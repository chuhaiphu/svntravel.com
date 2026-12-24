import {
  PAGE_SIZE_MAX,
  type CreateTourRequest,
  type HttpResponse,
  type PaginatedResponse,
  type PublicTourFilterRequest,
  type ReplaceTourCategoriesRequest,
  type TourFilterRequest,
  type TourLikeResponse,
  type TourPublicResponse,
  type TourResponse,
  type TourViewResponse,
  type UpdateTourRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate, apiPublic, generateVisitorIdHeader } from './_base';

export async function getToursApiPublic(filter: PublicTourFilterRequest) {
  'use cache';
  const queryString = generateFilterQueryString({ ...filter });
  const response = await apiPublic<PaginatedResponse<TourPublicResponse>>(
    `/tours${queryString}`,
    { method: 'GET' },
  );

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.tours);
  return response;
}

export async function getTourBySlugApiPublic(slug: string) {
  'use cache';
  const response = await apiPublic<TourPublicResponse>(`/tours/${slug}`, { method: 'GET' });

  if (response.error === 'TOUR_NOT_FOUND') {
    cacheLife('minutes');
    cacheTag(CACHE_TAG.tours);
    return response;
  }
  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.tours, CACHE_TAG.tourByTourId(response.data.id));
  return response;
}

export async function getAllToursApiPublic(
  filter?: PublicTourFilterRequest,
): Promise<HttpResponse<TourPublicResponse[]>> {
  const firstPageResponse = await getToursApiPublic({
    ...filter,
    page: 1,
    limit: PAGE_SIZE_MAX,
  });
  if (!firstPageResponse.data) return { ...firstPageResponse, data: undefined };

  const { items, meta } = firstPageResponse.data;
  if (meta.totalPages <= 1) return { ...firstPageResponse, data: items };

  const restPageResponseList = await Promise.all(
    Array.from({ length: meta.totalPages - 1 }, (_, index) =>
      getToursApiPublic({ ...filter, page: index + 2, limit: PAGE_SIZE_MAX }),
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

export async function registerTourViewApiPublic(
  tourId: string,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<TourViewResponse>(`/tours/${tourId}/view`, {
    method: 'POST',
    headers: clientIpHeader,
  });
}

export async function getTourLikeApiPublic(tourId: string, visitorId: string) {
  return apiPublic<TourLikeResponse>(`/tours/${tourId}/like`, {
    method: 'GET',
    headers: generateVisitorIdHeader(visitorId),
  });
}

export async function likeTourApiPublic(
  tourId: string,
  visitorId: string,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<TourLikeResponse>(`/tours/${tourId}/like`, {
    method: 'PUT',
    headers: { ...generateVisitorIdHeader(visitorId), ...clientIpHeader },
  });
}

export async function unlikeTourApiPublic(
  tourId: string,
  visitorId: string,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<TourLikeResponse>(`/tours/${tourId}/like`, {
    method: 'DELETE',
    headers: { ...generateVisitorIdHeader(visitorId), ...clientIpHeader },
  });
}

export async function getToursApiPrivate(filter: TourFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<TourResponse>>(`/cms/tours${queryString}`, {
    method: 'GET',
  });
}

export async function getAllToursApiPrivate(
  filter?: TourFilterRequest,
): Promise<HttpResponse<TourResponse[]>> {
  const firstPageResponse = await getToursApiPrivate({
    ...filter,
    page: 1,
    limit: PAGE_SIZE_MAX,
  });
  if (!firstPageResponse.data) return { ...firstPageResponse, data: undefined };

  const { items, meta } = firstPageResponse.data;
  if (meta.totalPages <= 1) return { ...firstPageResponse, data: items };

  const restPageResponseList = await Promise.all(
    Array.from({ length: meta.totalPages - 1 }, (_, index) =>
      getToursApiPrivate({ ...filter, page: index + 2, limit: PAGE_SIZE_MAX }),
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

export async function getTourApiPrivate(tourId: string) {
  return apiPrivate<TourResponse>(`/cms/tours/${tourId}`, {
    method: 'GET',
  });
}

export async function createTourApiPrivate(input: CreateTourRequest) {
  return apiPrivate<TourResponse>('/cms/tours', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateTourApiPrivate(tourId: string, input: UpdateTourRequest) {
  return apiPrivate<TourResponse>(`/cms/tours/${tourId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function replaceTourCategoriesApiPrivate(
  tourId: string,
  input: ReplaceTourCategoriesRequest,
) {
  return apiPrivate<TourResponse>(`/cms/tours/${tourId}/categories`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function deleteTourApiPrivate(tourId: string) {
  return apiPrivate<undefined>(`/cms/tours/${tourId}`, {
    method: 'DELETE',
  });
}
