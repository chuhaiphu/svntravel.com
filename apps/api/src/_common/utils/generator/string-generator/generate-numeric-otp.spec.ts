import { describe, expect, it } from '@jest/globals';

import { generateNumericOtp } from './generate-numeric-otp.js';

describe('generateNumericOtp', () => {
  const codeList = Array.from({ length: 500 }, generateNumericOtp);

  it('is always exactly six digits', () => {
    expect(codeList.filter((code) => !/^\d{6}$/.test(code))).toEqual([]);
  });

  it('draws more than one distinct value', () => {
    expect(new Set(codeList).size).toBeGreaterThan(1);
  });
});
