import type {
  CreateMenuRequest,
  MenuResponse,
  MenuTreeResponse,
  UpdateMenuRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';

import { apiPrivate, apiPublic } from './_base';

export async function getMenusApiPublic() {
  'use cache';
  const response = await apiPublic<MenuTreeResponse[]>('/menus', { method: 'GET' });

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.menus);
  return response;
}

export async function createMenuApiPrivate(input: CreateMenuRequest) {
  return apiPrivate<MenuResponse>('/cms/menus', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateMenuApiPrivate(menuId: string, input: UpdateMenuRequest) {
  return apiPrivate<MenuResponse>(`/cms/menus/${menuId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteMenuApiPrivate(menuId: string) {
  return apiPrivate<undefined>(`/cms/menus/${menuId}`, {
    method: 'DELETE',
  });
}
