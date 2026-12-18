import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { updateOperatorProfileSchema } from './operator.schema.js';

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

describe('updateOperatorProfileSchema', () => {
  it('trims the full name', () => {
    const result = updateOperatorProfileSchema.safeParse({ fullName: '  Trần Văn Kỹ  ' });

    expect(result.success && result.data).toEqual({ fullName: 'Trần Văn Kỹ' });
  });

  it('asks for a full name sent empty, as the User profile does', () => {
    const result = updateOperatorProfileSchema.safeParse({ fullName: '   ' });

    expect(firstIssueMessage(result)).toBe('Enter a full name');
  });

  it('clears the full name with null', () => {
    const result = updateOperatorProfileSchema.safeParse({ fullName: null });

    expect(result.success && result.data).toEqual({ fullName: null });
  });

  it('refuses an avatar, which an Operator does not have', () => {
    const result = updateOperatorProfileSchema.safeParse({
      fullName: 'Trần Văn Kỹ',
      avatarUrl: 'https://cms-media.svntravel.com/avatar.jpg',
    });

    expect(result.success).toBe(false);
  });
});
