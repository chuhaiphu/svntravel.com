import { describe, expect, it } from '@jest/globals';

import { formatTextExcerpt } from './format-text-excerpt';

const TEXT = 'Cruise the rivers, visit floating markets.';

describe('formatTextExcerpt', () => {
  it('returns a text that fits as it is', () => {
    expect(formatTextExcerpt(TEXT, 50)).toBe(TEXT);
    expect(formatTextExcerpt(TEXT, TEXT.length)).toBe(TEXT);
    expect(formatTextExcerpt('', 20)).toBe('');
  });

  it('keeps only whole words', () => {
    expect(formatTextExcerpt(TEXT, 24)).toBe('Cruise the rivers, visit...');
    expect(formatTextExcerpt(TEXT, 28)).toBe('Cruise the rivers, visit...');
  });

  it('drops the punctuation before the three dots', () => {
    expect(formatTextExcerpt(TEXT, 20)).toBe('Cruise the rivers...');
    expect(formatTextExcerpt('Sa Pa. Ha Giang – the far north', 18)).toBe('Sa Pa. Ha Giang...');
    expect(formatTextExcerpt('Sa Pa. Ha Giang', 7)).toBe('Sa Pa...');
  });

  it('cuts inside a word when the text has no space to cut at', () => {
    expect(formatTextExcerpt('Vietnamtravelguide', 7)).toBe('Vietnam...');
  });
});
