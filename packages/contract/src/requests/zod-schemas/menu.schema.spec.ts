import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { createMenuSchema, updateMenuSchema } from './menu.schema.js';

const CREATE_MENU_INPUT = { title: 'Dịch vụ' };

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

describe('createMenuSchema', () => {
  it('asks for a title left empty', () => {
    const result = createMenuSchema.safeParse({ title: '   ' });

    expect(firstIssueMessage(result)).toBe('Enter a title');
  });

  it('accepts the largest position an Int column holds', () => {
    const result = createMenuSchema.safeParse({
      ...CREATE_MENU_INPUT,
      position: 2_147_483_647,
    });

    expect(result.success).toBe(true);
  });

  it.each([
    [2_147_483_648, 'Position must be at most 2147483647'],
    [1.5, 'Enter a whole number'],
  ])('answers a position of %p', (position, message) => {
    const result = createMenuSchema.safeParse({ ...CREATE_MENU_INPUT, position });

    expect(firstIssueMessage(result)).toBe(message);
  });
});

describe('updateMenuSchema', () => {
  it('leaves out every field it is not sent', () => {
    const result = updateMenuSchema.safeParse({ parentId: null });

    expect(result.success && result.data).toEqual({ parentId: null });
  });
});
