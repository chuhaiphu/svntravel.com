import type {
  CreateTourCategoryRequest,
  TourCategoryResponse,
  UpdateTourCategoryRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';

import { apiPrivate, apiPublic } from './_base';

export async function getTourCategoriesApiPublic() {
  'use cache';
  const response = await apiPublic<TourCategoryResponse[]>('/tour-categories', {
    method: 'GET',
  });

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.tourCategories);
  return response;
}

export async function getTourCategoryBySlugApiPublic(slug: string) {
  'use cache';
  const response = await apiPublic<TourCategoryResponse>(`/tour-categories/${slug}`, {
    method: 'GET',
  });

  if (response.error === 'TOUR_CATEGORY_NOT_FOUND') {
    cacheLife('minutes');
    cacheTag(CACHE_TAG.tourCategories);
    return response;
  }
  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.tourCategories, CACHE_TAG.tourCategoryByTourCategoryId(response.data.id));
  return response;
}

export async function createTourCategoryApiPrivate(input: CreateTourCategoryRequest) {
  return apiPrivate<TourCategoryResponse>('/cms/tour-categories', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateTourCategoryApiPrivate(
  tourCategoryId: string,
  input: UpdateTourCategoryRequest,
) {
  return apiPrivate<TourCategoryResponse>(`/cms/tour-categories/${tourCategoryId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteTourCategoryApiPrivate(tourCategoryId: string) {
  return apiPrivate<undefined>(`/cms/tour-categories/${tourCategoryId}`, {
    method: 'DELETE',
  });
}
