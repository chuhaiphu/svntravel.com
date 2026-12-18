import { describe, expect, it } from '@jest/globals';

import { ApiError } from '@/utils/class/api-error';

import { generateApiError } from './generate-api-error';

describe('generateApiError', () => {
  it('carries the message, code and status of the response', () => {
    const apiError = generateApiError({
      statusCode: 404,
      message: 'Page not found',
      error: 'PAGE_NOT_FOUND',
    });

    expect(apiError).toBeInstanceOf(ApiError);
    expect(apiError.message).toBe('Page not found');
    expect(apiError.code).toBe('PAGE_NOT_FOUND');
    expect(apiError.statusCode).toBe(404);
  });

  it('leaves the code undefined when the response carries none', () => {
    const apiError = generateApiError({ statusCode: 403, message: 'Forbidden' });

    expect(apiError.code).toBeUndefined();
    expect(apiError.statusCode).toBe(403);
  });
});
