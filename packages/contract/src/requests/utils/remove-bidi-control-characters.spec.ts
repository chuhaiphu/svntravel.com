import { describe, expect, it } from '@jest/globals';

import { removeBidiControlCharacters } from './remove-bidi-control-characters.js';

describe('removeBidiControlCharacters', () => {
  it.each([
    ['https://wa.me/\u202a\u202a84912345678\u202c', 'https://wa.me/84912345678'],
    ['\u202d+84 912 345 678\u202c', '+84 912 345 678'],
    ['\u2068+84 912 345 678\u2069', '+84 912 345 678'],
  ])('turns %j into %j', (value, cleanValue) => {
    expect(removeBidiControlCharacters(value)).toBe(cleanValue);
  });

  it.each([
    ['Vietnamese text', 'https://example.com/Hội-An'],
    ['the joiner U+200C of a Persian word', 'https://fa.wikipedia.org/wiki/نیم\u200cفاصله'],
    ['the joiner U+200D of an emoji', 'https://example.com/👨\u200d👩\u200d👧'],
  ])('keeps %s', (_case, value) => {
    expect(removeBidiControlCharacters(value)).toBe(value);
  });
});
