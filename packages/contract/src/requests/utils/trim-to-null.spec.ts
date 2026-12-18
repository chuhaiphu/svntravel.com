import { describe, expect, it } from '@jest/globals';

import { trimToNull } from './trim-to-null.js';

describe('trimToNull', () => {
  it('trims the surrounding whitespace', () => {
    expect(trimToNull('  Nguyễn Huệ  ')).toBe('Nguyễn Huệ');
  });

  it.each(['', '   '])('maps %p to null', (value) => {
    expect(trimToNull(value)).toBeNull();
  });
});
