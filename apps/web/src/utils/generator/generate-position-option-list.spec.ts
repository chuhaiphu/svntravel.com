import { describe, expect, it } from '@jest/globals';

import { generatePositionOptionList } from './generate-position-option-list';

describe('generatePositionOptionList', () => {
  it('offers only the first position when the parent has no other record', () => {
    expect(generatePositionOptionList(0)).toEqual([0]);
  });

  it('offers one position past the last sibling', () => {
    expect(generatePositionOptionList(3)).toEqual([0, 1, 2, 3]);
  });
});
