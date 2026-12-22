'use server';

import type {
  CreateTourCategoryRequest,
  TourCategoryResponse,
  UpdateTourCategoryRequest,
} from '@svntravel/contract';
import { updateTag } from 'next/cache';

import {
  createTourCategoryApiPrivate,
  deleteTourCategoryApiPrivate,
  updateTourCategoryApiPrivate,
} from '@/apis/tour-category-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createTourCategoryActionPrivate(
  input: CreateTourCategoryRequest,
): Promise<ActionResponse<TourCategoryResponse>> {
  const result = await executeApi(() => createTourCategoryApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.tourCategories);
  return result;
}

export async function updateTourCategoryActionPrivate(
  tourCategoryId: string,
  input: UpdateTourCategoryRequest,
): Promise<ActionResponse<TourCategoryResponse>> {
  const result = await executeApi(() => updateTourCategoryApiPrivate(tourCategoryId, input));
  if (result.success) {
    updateTag(CACHE_TAG.tourCategories);
    updateTag(CACHE_TAG.tourCategoryByTourCategoryId(tourCategoryId));
    updateTag(CACHE_TAG.tours);
  }
  return result;
}

export async function deleteTourCategoryActionPrivate(
  tourCategoryId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteTourCategoryApiPrivate(tourCategoryId));
  if (result.success) {
    updateTag(CACHE_TAG.tourCategories);
    updateTag(CACHE_TAG.tourCategoryByTourCategoryId(tourCategoryId));
    updateTag(CACHE_TAG.tours);
  }
  return result;
}
