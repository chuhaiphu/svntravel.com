'use server';

import type {
  CreateTourRequest,
  ReplaceTourCategoriesRequest,
  TourResponse,
  UpdateTourRequest,
} from '@svntravel/contract';
import { updateTag } from 'next/cache';

import {
  createTourApiPrivate,
  deleteTourApiPrivate,
  replaceTourCategoriesApiPrivate,
  updateTourApiPrivate,
} from '@/apis/tour-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createTourActionPrivate(
  input: CreateTourRequest,
): Promise<ActionResponse<TourResponse>> {
  const result = await executeApi(() => createTourApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.tours);
  return result;
}

export async function updateTourActionPrivate(
  tourId: string,
  input: UpdateTourRequest,
): Promise<ActionResponse<TourResponse>> {
  const result = await executeApi(() => updateTourApiPrivate(tourId, input));
  if (result.success) {
    updateTag(CACHE_TAG.tours);
    updateTag(CACHE_TAG.tourCategories);
  }
  return result;
}

export async function replaceTourCategoriesActionPrivate(
  tourId: string,
  input: ReplaceTourCategoriesRequest,
): Promise<ActionResponse<TourResponse>> {
  const result = await executeApi(() => replaceTourCategoriesApiPrivate(tourId, input));
  if (result.success) {
    updateTag(CACHE_TAG.tours);
    updateTag(CACHE_TAG.tourCategories);
  }
  return result;
}

export async function deleteTourActionPrivate(
  tourId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteTourApiPrivate(tourId));
  if (result.success) {
    updateTag(CACHE_TAG.tours);
    updateTag(CACHE_TAG.tourCategories);
  }
  return result;
}
