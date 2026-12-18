import type { HttpResponse } from '@svntravel/contract';
import { headers } from 'next/headers';
import { unstable_rethrow } from 'next/navigation';

import { ERROR_MESSAGES_MAP_EN } from '@/constants/error-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';
import { formatErrorMessage } from '@/utils/formatter/format-error-message';

function isSuccessStatusCode(statusCode: number): boolean {
  return statusCode >= 200 && statusCode < 300;
}

export async function executeApi<T>(
  fn: () => Promise<HttpResponse<T>>,
  errorMessageMap: Record<string, string> = ERROR_MESSAGES_MAP_EN,
): Promise<ActionResponse<T>> {
  try {
    const httpResponse = await fn();
    if (!isSuccessStatusCode(httpResponse.statusCode)) {
      return {
        success: false,
        error: formatErrorMessage(httpResponse.error, errorMessageMap),
        errorDetail: httpResponse.errorDetail,
      };
    }
    return { success: true, data: httpResponse.data as T };
  } catch (error: unknown) {
    unstable_rethrow(error);
    return { success: false, error: formatErrorMessage(error, errorMessageMap) };
  }
}

export async function readClientIpHeader(): Promise<Record<string, string>> {
  const forwardedFor = (await headers()).get('x-forwarded-for');

  return forwardedFor ? { 'x-forwarded-for': forwardedFor } : {};
}
