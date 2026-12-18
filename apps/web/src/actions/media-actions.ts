'use server';

import type { MediaResponse, UpdateMediaRequest } from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  deleteMediaApiPrivate,
  updateMediaApiPrivate,
  uploadMediaApiPrivate,
} from '@/apis/media-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function uploadMediaActionPrivate(
  formData: FormData,
): Promise<ActionResponse<MediaResponse>> {
  const result = await executeApi(() => uploadMediaApiPrivate(formData));
  if (result.success) refresh();
  return result;
}

export async function updateMediaActionPrivate(
  mediaId: string,
  input: UpdateMediaRequest,
): Promise<ActionResponse<MediaResponse>> {
  const result = await executeApi(() => updateMediaApiPrivate(mediaId, input));
  if (result.success) refresh();
  return result;
}

export async function deleteMediaActionPrivate(
  mediaId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteMediaApiPrivate(mediaId));
  if (result.success) refresh();
  return result;
}
