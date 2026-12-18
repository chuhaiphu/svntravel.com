import type {
  MediaFilterRequest,
  MediaResponse,
  PaginatedResponse,
  UpdateMediaRequest,
} from '@svntravel/contract';

import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate } from './_base';

export async function getMediaListApiPrivate(filter: MediaFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<MediaResponse>>(`/cms/media${queryString}`, {
    method: 'GET',
  });
}

export async function getMediaApiPrivate(mediaId: string) {
  return apiPrivate<MediaResponse>(`/cms/media/${mediaId}`, {
    method: 'GET',
  });
}

export async function uploadMediaApiPrivate(formData: FormData) {
  return apiPrivate<MediaResponse>('/cms/media', {
    method: 'POST',
    body: formData,
  });
}

export async function updateMediaApiPrivate(mediaId: string, input: UpdateMediaRequest) {
  return apiPrivate<MediaResponse>(`/cms/media/${mediaId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteMediaApiPrivate(mediaId: string) {
  return apiPrivate<undefined>(`/cms/media/${mediaId}`, {
    method: 'DELETE',
  });
}
