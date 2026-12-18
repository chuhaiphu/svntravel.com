import type {
  ReplaceBannersRequest,
  ReplaceBrandsRequest,
  ReplaceSocialsRequest,
  SiteSettingResponse,
  UpdateSiteSettingRequest,
} from '@svntravel/contract';
import { cacheLife, cacheTag } from 'next/cache';

import { CACHE_TAG } from '@/constants/cache-tag-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';

import { apiPrivate, apiPublic } from './_base';

export async function getSiteSettingApiPublic() {
  'use cache';
  const response = await apiPublic<SiteSettingResponse>('/site-settings', { method: 'GET' });

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('hours');
  cacheTag(CACHE_TAG.siteSettings);
  return response;
}

export async function getSiteSettingApiPrivate() {
  return apiPrivate<SiteSettingResponse>('/cms/site-settings', { method: 'GET' });
}

export async function updateSiteSettingApiPrivate(input: UpdateSiteSettingRequest) {
  return apiPrivate<SiteSettingResponse>('/cms/site-settings', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function replaceSocialsApiPrivate(input: ReplaceSocialsRequest) {
  return apiPrivate<SiteSettingResponse>('/cms/site-settings/socials', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function replaceBannersApiPrivate(input: ReplaceBannersRequest) {
  return apiPrivate<SiteSettingResponse>('/cms/site-settings/banners', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function replaceBrandsApiPrivate(input: ReplaceBrandsRequest) {
  return apiPrivate<SiteSettingResponse>('/cms/site-settings/brands', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}
