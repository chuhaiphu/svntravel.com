import { ERROR_MESSAGES_MAP_EN } from '@/constants/error-constants';
import { ApiError } from '@/utils/class/api-error';

/**
 * @param error - An error code or an `ApiError`, e.g. `'AUTH_CREDENTIALS_INVALID'`.
 * @param errorMessageMap - Messages by code, `ERROR_MESSAGES_MAP_EN` unless given.
 * @returns The code's message, or the map's `_FALLBACK_` for any other value, e.g.
 *   `'Incorrect email or password.'`.
 *
 * @example
 * formatErrorMessage('AUTH_CREDENTIALS_INVALID'); // → 'Incorrect email or password.'
 * formatErrorMessage(new Error('boom'));          // → 'Something went wrong. Please try again.'
 */
export function formatErrorMessage(
  error: unknown,
  errorMessageMap: Record<string, string> = ERROR_MESSAGES_MAP_EN,
): string {
  let code: string | undefined;
  if (typeof error === 'string') code = error;
  else if (error instanceof ApiError) code = error.code;

  return (code && errorMessageMap[code]) || errorMessageMap._FALLBACK_;
}
