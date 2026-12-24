'use server';

import type {
  CreateTourRequest,
  ReplaceTourCategoriesRequest,
  TourLikeResponse,
  TourResponse,
  TourViewResponse,
  UpdateTourRequest,
} from '@svntravel/contract';
import { refresh, updateTag } from 'next/cache';
import { cookies } from 'next/headers';

import {
  createTourApiPrivate,
  deleteTourApiPrivate,
  likeTourApiPublic,
  registerTourViewApiPublic,
  replaceTourCategoriesApiPrivate,
  unlikeTourApiPublic,
  updateTourApiPrivate,
} from '@/apis/tour-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import {
  VISITOR_ID_COOKIE_NAME,
  VISITOR_ID_COOKIE_OPTIONS,
} from '@/constants/visitor-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';
import { formatErrorMessage } from '@/utils/formatter/format-error-message';

import { executeApi, readClientIpHeader } from './_base';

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
    updateTag(CACHE_TAG.tourByTourId(tourId));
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
    updateTag(CACHE_TAG.tourByTourId(tourId));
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
    updateTag(CACHE_TAG.tourByTourId(tourId));
    updateTag(CACHE_TAG.tourCategories);
  }
  return result;
}

export async function registerTourViewActionPublic(
  tourId: string,
): Promise<ActionResponse<TourViewResponse>> {
  const clientIpHeader = await readClientIpHeader();

  return executeApi(() => registerTourViewApiPublic(tourId, clientIpHeader));
}

export async function likeTourActionPublic(
  tourId: string,
): Promise<ActionResponse<TourLikeResponse>> {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get(VISITOR_ID_COOKIE_NAME)?.value ?? crypto.randomUUID();
  const clientIpHeader = await readClientIpHeader();

  const result = await executeApi(() => likeTourApiPublic(tourId, visitorId, clientIpHeader));
  if (result.success) {
    cookieStore.set(VISITOR_ID_COOKIE_NAME, visitorId, VISITOR_ID_COOKIE_OPTIONS);
    refresh();
  }

  return result;
}

export async function unlikeTourActionPublic(
  tourId: string,
): Promise<ActionResponse<TourLikeResponse>> {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get(VISITOR_ID_COOKIE_NAME)?.value;
  if (!visitorId) return { success: false, error: formatErrorMessage('VALIDATION_FAILED') };

  const clientIpHeader = await readClientIpHeader();

  const result = await executeApi(() => unlikeTourApiPublic(tourId, visitorId, clientIpHeader));
  if (result.success) {
    cookieStore.set(VISITOR_ID_COOKIE_NAME, visitorId, VISITOR_ID_COOKIE_OPTIONS);
    refresh();
  }

  return result;
}
