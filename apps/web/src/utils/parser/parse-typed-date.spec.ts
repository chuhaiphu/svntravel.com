import { describe, expect, it } from '@jest/globals';

import { parseTypedDate } from './parse-typed-date';

describe('parseTypedDate', () => {
  it.each([
    ['05/10/2026', '2026-10-05'],
    ['5-10-2026', '2026-10-05'],
    ['5.10.2026', '2026-10-05'],
    [' 29/02/2028 ', '2028-02-29'],
  ])('reads %s as %s', (typedText, expected) => {
    expect(parseTypedDate(typedText)).toBe(expected);
  });

  it.each(['31/02/2026', '29/02/2026', '2026-10-05', '05/10/26', 'today', ''])(
    'reads %s as no date',
    (typedText) => {
      expect(parseTypedDate(typedText)).toBeNull();
    },
  );
});
