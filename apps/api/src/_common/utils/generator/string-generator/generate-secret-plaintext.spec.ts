import { randomBytes } from 'node:crypto';

import { describe, expect, it } from '@jest/globals';

import { generateSecretCiphertext } from './generate-secret-ciphertext.js';
import { generateSecretPlaintext } from './generate-secret-plaintext.js';

const KEY = randomBytes(32);

describe('generateSecretPlaintext', () => {
  it('throws when one byte of the ciphertext is changed', () => {
    const ciphertextBuffer = Buffer.from(generateSecretCiphertext('abc123', KEY), 'base64');
    ciphertextBuffer[ciphertextBuffer.length - 1] ^= 1;

    expect(() => generateSecretPlaintext(ciphertextBuffer.toString('base64'), KEY)).toThrow();
  });

  it('throws when the key is not the one that encrypted it', () => {
    const ciphertext = generateSecretCiphertext('abc123', KEY);

    expect(() => generateSecretPlaintext(ciphertext, randomBytes(32))).toThrow();
  });

  it('throws when the ciphertext is cut short of a full auth tag', () => {
    const ciphertextBuffer = Buffer.from(generateSecretCiphertext('abc123', KEY), 'base64');

    expect(() =>
      generateSecretPlaintext(ciphertextBuffer.subarray(0, 20).toString('base64'), KEY),
    ).toThrow();
  });
});
