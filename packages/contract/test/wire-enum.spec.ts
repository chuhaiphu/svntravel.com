import { describe, expect, it } from '@jest/globals';

import * as contractPackage from '../src/index.js';

const UPPER_SNAKE = /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/;

const isWireEnum = (value: unknown): value is Record<string, string> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const memberList = Object.values(value);
  return memberList.length > 0 && memberList.every((member) => typeof member === 'string');
};

const wireEnumEntryList = Object.entries(contractPackage).filter(([, value]) =>
  isWireEnum(value),
);

describe('wire enum', () => {
  it('discovers the exported wire enums', () => {
    expect(wireEnumEntryList.length).toBeGreaterThan(0);
  });

  it.each(wireEnumEntryList)('%s spells every key the same as its value', (_name, wireEnum) => {
    for (const [key, member] of Object.entries(wireEnum as Record<string, string>)) {
      expect(key).toBe(member);
    }
  });

  it.each(wireEnumEntryList)('%s spells every key in UPPER_SNAKE', (_name, wireEnum) => {
    for (const key of Object.keys(wireEnum as Record<string, string>)) {
      expect(key).toMatch(UPPER_SNAKE);
    }
  });
});
