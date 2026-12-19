import {
  PAGE_SIZE_MAX,
  type CreateTourRequest,
  type HttpResponse,
  type PaginatedResponse,
  type ReplaceTourCategoriesRequest,
  type TourFilterRequest,
  type TourResponse,
  type UpdateTourRequest,
} from '@svntravel/contract';

import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate } from './_base';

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
