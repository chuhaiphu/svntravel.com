'use server';

import type {
  ArticleLikeResponse,
  ArticleResponse,
  ArticleViewResponse,
  CreateArticleRequest,
  ReplaceArticleCategoriesRequest,
  UpdateArticleRequest,
} from '@svntravel/contract';
import { refresh, updateTag } from 'next/cache';
import { cookies } from 'next/headers';

import {
  createArticleApiPrivate,
  deleteArticleApiPrivate,
  likeArticleApiPublic,
  registerArticleViewApiPublic,
  replaceArticleCategoriesApiPrivate,
  unlikeArticleApiPublic,
  updateArticleApiPrivate,
} from '@/apis/article-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import {
  VISITOR_ID_COOKIE_MAX_AGE_SECONDS,
  VISITOR_ID_COOKIE_NAME,
} from '@/constants/visitor-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';
import { formatErrorMessage } from '@/utils/formatter/format-error-message';

import { executeApi, readClientIpHeader } from './_base';

const VISITOR_ID_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: VISITOR_ID_COOKIE_MAX_AGE_SECONDS,
} as const;

export async function createArticleActionPrivate(
  input: CreateArticleRequest,
): Promise<ActionResponse<ArticleResponse>> {
  const result = await executeApi(() => createArticleApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.articles);
  return result;
}

export async function updateArticleActionPrivate(
  articleId: string,
  input: UpdateArticleRequest,
): Promise<ActionResponse<ArticleResponse>> {
  const result = await executeApi(() => updateArticleApiPrivate(articleId, input));
  if (result.success) {
    updateTag(CACHE_TAG.articles);
    updateTag(CACHE_TAG.articleByArticleId(articleId));
  }
  return result;
}

export async function replaceArticleCategoriesActionPrivate(
  articleId: string,
  input: ReplaceArticleCategoriesRequest,
): Promise<ActionResponse<ArticleResponse>> {
  const result = await executeApi(() => replaceArticleCategoriesApiPrivate(articleId, input));
  if (result.success) {
    updateTag(CACHE_TAG.articles);
    updateTag(CACHE_TAG.articleByArticleId(articleId));
  }
  return result;
}

export async function deleteArticleActionPrivate(
  articleId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteArticleApiPrivate(articleId));
  if (result.success) {
    updateTag(CACHE_TAG.articles);
    updateTag(CACHE_TAG.articleByArticleId(articleId));
  }
  return result;
}

export async function registerArticleViewActionPublic(
  articleId: string,
): Promise<ActionResponse<ArticleViewResponse>> {
  const clientIpHeader = await readClientIpHeader();

  return executeApi(() => registerArticleViewApiPublic(articleId, clientIpHeader));
}

export async function likeArticleActionPublic(
  articleId: string,
): Promise<ActionResponse<ArticleLikeResponse>> {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get(VISITOR_ID_COOKIE_NAME)?.value ?? crypto.randomUUID();
  const clientIpHeader = await readClientIpHeader();

  const result = await executeApi(() =>
    likeArticleApiPublic(articleId, visitorId, clientIpHeader),
  );
  if (result.success) {
    cookieStore.set(VISITOR_ID_COOKIE_NAME, visitorId, VISITOR_ID_COOKIE_OPTIONS);
    refresh();
  }

  return result;
}

export async function unlikeArticleActionPublic(
  articleId: string,
): Promise<ActionResponse<ArticleLikeResponse>> {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get(VISITOR_ID_COOKIE_NAME)?.value;
  if (!visitorId) return { success: false, error: formatErrorMessage('VALIDATION_FAILED') };

  const clientIpHeader = await readClientIpHeader();

  const result = await executeApi(() =>
    unlikeArticleApiPublic(articleId, visitorId, clientIpHeader),
  );
  if (result.success) {
    cookieStore.set(VISITOR_ID_COOKIE_NAME, visitorId, VISITOR_ID_COOKIE_OPTIONS);
    refresh();
  }

  return result;
}
