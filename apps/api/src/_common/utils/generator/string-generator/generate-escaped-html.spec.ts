import { describe, expect, it } from '@jest/globals';

import { generateEscapedHtml } from './generate-escaped-html.js';

describe('generateEscapedHtml', () => {
  it('replaces the five characters that HTML reads as markup', () => {
    expect(generateEscapedHtml(`<a href="x" title='y'>Tom & Jerry</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;Tom &amp; Jerry&lt;/a&gt;',
    );
  });

  it('replaces the ampersand of an entity the visitor typed', () => {
    expect(generateEscapedHtml('&lt;')).toBe('&amp;lt;');
  });

  it('keeps Vietnamese letters and other text as typed', () => {
    expect(generateEscapedHtml('Nguyễn Thị Mai, +84 909 123 456')).toBe(
      'Nguyễn Thị Mai, +84 909 123 456',
    );
  });
});
