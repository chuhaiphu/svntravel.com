'use server';

import type {
  CreateTourRequest,
  ReplaceTourCategoriesRequest,
  TourResponse,
  UpdateTourRequest,
} from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  createTourApiPrivate,
  deleteTourApiPrivate,
  replaceTourCategoriesApiPrivate,
  updateTourApiPrivate,
} from '@/apis/tour-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createTourActionPrivate(
  input: CreateTourRequest,
): Promise<ActionResponse<TourResponse>> {
  const result = await executeApi(() => createTourApiPrivate(input));
  if (result.success) refresh();
  return result;
}

export async function updateTourActionPrivate(
  tourId: string,
  input: UpdateTourRequest,
): Promise<ActionResponse<TourResponse>> {
  const result = await executeApi(() => updateTourApiPrivate(tourId, input));
  if (result.success) refresh();
  return result;
}

export async function replaceTourCategoriesActionPrivate(
  tourId: string,
  input: ReplaceTourCategoriesRequest,
): Promise<ActionResponse<TourResponse>> {
  const result = await executeApi(() => replaceTourCategoriesApiPrivate(tourId, input));
  if (result.success) refresh();
  return result;
}

export async function deleteTourActionPrivate(
  tourId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteTourApiPrivate(tourId));
  if (result.success) refresh();
  return result;
}
