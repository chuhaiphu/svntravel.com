import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { hasResolvableSlug, slugField } from './slug.schema.js';

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

describe('slugField', () => {
  it('trims the surrounding whitespace', () => {
    const result = slugField.safeParse('  vinh-ha-long  ');

    expect(result.success && result.data).toBe('vinh-ha-long');
  });

  it('asks for a URL left empty', () => {
    expect(firstIssueMessage(slugField.safeParse('   '))).toBe('Enter a URL');
  });

  it.each(['Ha-Long', 'hạ-long', 'ha_long', 'ha--long', '-ha-long'])('rejects %p', (slug) => {
    expect(firstIssueMessage(slugField.safeParse(slug))).toBe(
      'URL must only include lowercase letters, numbers and hyphens',
    );
  });
});

describe('hasResolvableSlug', () => {
  it.each([
    ['a title that forms a URL', { title: 'Vịnh Hạ Long' }, true],
    ['a sent URL beside a title that forms none', { title: '!!!', slug: 'bang-gia' }, true],
    ['a title that forms no URL, with no URL sent', { title: '!!!' }, false],
  ])('answers %s', (_case, fields, isResolvable) => {
    expect(hasResolvableSlug(fields)).toBe(isResolvable);
  });
});
