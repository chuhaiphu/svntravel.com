import type { CaptchaSettingResponse } from '@svntravel/contract';
import { cacheLife } from 'next/cache';

import { generateApiError } from '@/utils/generator/generate-api-error';

import { apiPublic } from './_base';

export async function getCaptchaSettingApiPublic() {
  'use cache';
  const response = await apiPublic<CaptchaSettingResponse>('/captcha-settings', {
    method: 'GET',
  });

  if (!response.data) {
    throw generateApiError(response);
  }

  cacheLife('minutes');
  return response;
}
