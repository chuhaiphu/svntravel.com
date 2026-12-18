'use server';

import type {
  ReplaceBannersRequest,
  ReplaceBrandsRequest,
  ReplaceSocialsRequest,
  SiteSettingResponse,
  UpdateSiteSettingRequest,
} from '@svntravel/contract';
import { updateTag } from 'next/cache';

import {
  replaceBannersApiPrivate,
  replaceBrandsApiPrivate,
  replaceSocialsApiPrivate,
  updateSiteSettingApiPrivate,
} from '@/apis/site-setting-apis';
import { CACHE_TAG } from '@/constants/cache-tag-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function updateSiteSettingActionPrivate(
  input: UpdateSiteSettingRequest,
): Promise<ActionResponse<SiteSettingResponse>> {
  const result = await executeApi(() => updateSiteSettingApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.siteSettings);
  return result;
}

export async function replaceSocialsActionPrivate(
  input: ReplaceSocialsRequest,
): Promise<ActionResponse<SiteSettingResponse>> {
  const result = await executeApi(() => replaceSocialsApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.siteSettings);
  return result;
}

export async function replaceBannersActionPrivate(
  input: ReplaceBannersRequest,
): Promise<ActionResponse<SiteSettingResponse>> {
  const result = await executeApi(() => replaceBannersApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.siteSettings);
  return result;
}

export async function replaceBrandsActionPrivate(
  input: ReplaceBrandsRequest,
): Promise<ActionResponse<SiteSettingResponse>> {
  const result = await executeApi(() => replaceBrandsApiPrivate(input));
  if (result.success) updateTag(CACHE_TAG.siteSettings);
  return result;
}
