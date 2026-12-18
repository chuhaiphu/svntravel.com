'use server';

import type { CreatePageRequest, PageResponse, UpdatePageRequest } from '@svntravel/contract';
import { updateTag } from 'next/cache';

import {
  createPageApiPrivate,
  deletePageApiPrivate,
  updatePageApiPrivate,
} from '@/apis/page-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createPageActionPrivate(
  input: CreatePageRequest,
): Promise<ActionResponse<PageResponse>> {
  const result = await executeApi(() => createPageApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.pages);
  return result;
}

export async function updatePageActionPrivate(
  pageId: string,
  input: UpdatePageRequest,
): Promise<ActionResponse<PageResponse>> {
  const result = await executeApi(() => updatePageApiPrivate(pageId, input));
  if (result.success) {
    updateTag(CACHE_TAG.pages);
    updateTag(CACHE_TAG.pageByPageId(pageId));
  }
  return result;
}

export async function deletePageActionPrivate(
  pageId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deletePageApiPrivate(pageId));
  if (result.success) {
    updateTag(CACHE_TAG.pages);
    updateTag(CACHE_TAG.pageByPageId(pageId));
  }
  return result;
}
