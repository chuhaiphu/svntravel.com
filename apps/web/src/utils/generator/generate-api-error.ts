import type { HttpResponse } from '@svntravel/contract';

import { ApiError } from '@/utils/class/api-error';

/**
 * @param response - A failed response from `apiPublic` or `apiPrivate`, e.g.
 *   `{ statusCode: 404, message: 'Page not found', error: 'PAGE_NOT_FOUND' }`.
 * @returns An `ApiError` carrying the response's message, code and status, e.g.
 *   `ApiError { message: 'Page not found', code: 'PAGE_NOT_FOUND', statusCode: 404 }`.
 *
 * @example
 * generateApiError({ statusCode: 404, message: 'Page not found', error: 'PAGE_NOT_FOUND' });
 * // → ApiError { message: 'Page not found', code: 'PAGE_NOT_FOUND', statusCode: 404 }
 * generateApiError({ statusCode: 403, message: 'Forbidden' });
 * // → ApiError { message: 'Forbidden', code: undefined, statusCode: 403 }
 */
export function generateApiError(response: HttpResponse<unknown>): ApiError {
  return new ApiError(response.message, response.error, response.statusCode);
}
