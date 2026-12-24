import 'server-only';

import type { HttpResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { cookies } from 'next/headers';
import { redirect, unstable_rethrow } from 'next/navigation';

import {
  ACCESS_TOKEN_COOKIE_NAME,
  CREDENTIAL_REJECTED_PARAM,
} from '@/constants/auth-constants';
import { ApiError } from '@/utils/class/api-error';

const API_URL = process.env.API_URL;
if (!API_URL) {
  throw new Error('Missing API_URL env variable');
}

const BUSINESS_401_ENDPOINTS = [
  '/auth/user/local-sign-in',
  '/auth/operator/local-sign-in',
  '/auth/user/change-password',
  '/auth/operator/change-password',
  '/auth/user/request-email-change',
];
const RESET_USER_PASSWORD_ENDPOINT_PATTERN = /^\/cms\/users\/[^/]+\/reset-password$/;

const isAbortError = (error: unknown) => error instanceof Error && error.name === 'AbortError';

const isBusiness401Endpoint = (endpoint: string) =>
  BUSINESS_401_ENDPOINTS.includes(endpoint) ||
  RESET_USER_PASSWORD_ENDPOINT_PATTERN.test(endpoint);

export const generateVisitorIdHeader = (visitorId: string) => ({
  'x-visitor-id': visitorId,
});

export async function apiPublic<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<HttpResponse<T>> {
  const headers: HeadersInit = { ...options.headers };
  if (!(options.body instanceof FormData)) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }
  const config: RequestInit = { ...options, headers };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const httpResponse: HttpResponse<T> = await response.json();
    return httpResponse;
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error',
      'NETWORK_ERROR',
    );
  }
}

export async function apiPrivate<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<HttpResponse<T>> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  const headers: HeadersInit = {
    ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    ...options.headers,
  };
  if (!(options.body instanceof FormData)) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }
  const config: RequestInit = { ...options, headers };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (response.status === 401 && !isBusiness401Endpoint(endpoint)) {
      redirect(`/login?${CREDENTIAL_REJECTED_PARAM}=1` as Route);
    }

    const httpResponse: HttpResponse<T> = await response.json();
    return httpResponse;
  } catch (error) {
    unstable_rethrow(error);
    if (isAbortError(error)) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error',
      'NETWORK_ERROR',
    );
  }
}
