'use server';

import type { CreateMenuRequest, MenuResponse, UpdateMenuRequest } from '@svntravel/contract';
import { updateTag } from 'next/cache';

import {
  createMenuApiPrivate,
  deleteMenuApiPrivate,
  updateMenuApiPrivate,
} from '@/apis/menu-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createMenuActionPrivate(
  input: CreateMenuRequest,
): Promise<ActionResponse<MenuResponse>> {
  const result = await executeApi(() => createMenuApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.menus);
  return result;
}

export async function updateMenuActionPrivate(
  menuId: string,
  input: UpdateMenuRequest,
): Promise<ActionResponse<MenuResponse>> {
  const result = await executeApi(() => updateMenuApiPrivate(menuId, input));
  if (result.success) updateTag(CACHE_TAG.menus);
  return result;
}

export async function deleteMenuActionPrivate(
  menuId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteMenuApiPrivate(menuId));
  if (result.success) updateTag(CACHE_TAG.menus);
  return result;
}
