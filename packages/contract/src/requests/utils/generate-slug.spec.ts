import { describe, expect, it } from '@jest/globals';

import { generateSlug } from './generate-slug.js';
import { SLUG_REGEX } from '../../constants/slug.constant.js';

describe('generateSlug', () => {
  it.each([
    ['Vịnh Hạ Long', 'vinh-ha-long'],
    ['Đẹp & Độc', 'dep-and-doc'],
    ['a  --  b', 'a-b'],
    ['Tour (mới) 2026.', 'tour-moi-2026'],
  ])('turns %p into %p', (title, slug) => {
    expect(generateSlug(title)).toBe(slug);
    expect(SLUG_REGEX.test(generateSlug(title))).toBe(true);
  });

  it('answers with an empty string when the title has no letter or digit', () => {
    expect(generateSlug('!!!')).toBe('');
  });
});
