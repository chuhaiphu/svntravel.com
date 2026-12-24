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

  it.each([
    '/',
    '/tours/ha-long-bay',
    '#',
    '#top',
    'https://facebook.com/svntravelcom',
    'mailto:contact@svntravel.com',
    'tel:0900000000',
    null,
  ])('accepts the URL %p', (customUrl) => {
    const result = createMenuSchema.safeParse({ ...CREATE_MENU_INPUT, customUrl });

    expect(result.success && result.data.customUrl).toBe(customUrl);
  });

  it.each([
    '',
    'contact us',
    'facebook.com',
    '//facebook.com',
    'http://facebook.com',
    'https://facebook',
    'https://contact us',
    'javascript:alert(1)',
  ])('rejects the URL %p', (customUrl) => {
    const result = createMenuSchema.safeParse({ ...CREATE_MENU_INPUT, customUrl });

    expect(firstIssueMessage(result)).toBe(
      'Enter a link that starts with /, #, https://, mailto: or tel:',
    );
  });

  it('removes the bidi control characters of a copied phone number from the URL', () => {
    const result = createMenuSchema.safeParse({
      ...CREATE_MENU_INPUT,
      customUrl: 'https://wa.me/\u202a84912345678\u202c',
    });

    expect(result.data?.customUrl).toBe('https://wa.me/84912345678');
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

  it('rejects a URL in the wrong format', () => {
    const result = updateMenuSchema.safeParse({ customUrl: 'contact us' });

    expect(firstIssueMessage(result)).toBe(
      'Enter a link that starts with /, #, https://, mailto: or tel:',
    );
  });
});
