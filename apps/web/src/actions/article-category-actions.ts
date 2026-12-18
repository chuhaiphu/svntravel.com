'use server';

import type {
  ArticleCategoryResponse,
  CreateArticleCategoryRequest,
  UpdateArticleCategoryRequest,
} from '@svntravel/contract';
import { updateTag } from 'next/cache';

import {
  createArticleCategoryApiPrivate,
  deleteArticleCategoryApiPrivate,
  updateArticleCategoryApiPrivate,
} from '@/apis/article-category-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createArticleCategoryActionPrivate(
  input: CreateArticleCategoryRequest,
): Promise<ActionResponse<ArticleCategoryResponse>> {
  const result = await executeApi(() => createArticleCategoryApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.articleCategories);
  return result;
}

export async function updateArticleCategoryActionPrivate(
  articleCategoryId: string,
  input: UpdateArticleCategoryRequest,
): Promise<ActionResponse<ArticleCategoryResponse>> {
  const result = await executeApi(() =>
    updateArticleCategoryApiPrivate(articleCategoryId, input),
  );
  if (result.success) {
    updateTag(CACHE_TAG.articleCategories);
    updateTag(CACHE_TAG.articleCategoryByArticleCategoryId(articleCategoryId));
    updateTag(CACHE_TAG.articles);
  }
  return result;
}

export async function deleteArticleCategoryActionPrivate(
  articleCategoryId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteArticleCategoryApiPrivate(articleCategoryId));
  if (result.success) {
    updateTag(CACHE_TAG.articleCategories);
    updateTag(CACHE_TAG.articleCategoryByArticleCategoryId(articleCategoryId));
    updateTag(CACHE_TAG.articles);
  }
  return result;
}
