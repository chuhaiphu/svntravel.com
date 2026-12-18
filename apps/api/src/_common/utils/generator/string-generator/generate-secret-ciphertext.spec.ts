import { randomBytes } from 'node:crypto';

import { describe, expect, it } from '@jest/globals';

import { generateSecretCiphertext } from './generate-secret-ciphertext.js';
import { generateSecretPlaintext } from './generate-secret-plaintext.js';

const KEY = randomBytes(32);

describe('generateSecretCiphertext', () => {
  it('turns back into the same plaintext', () => {
    const ciphertext = generateSecretCiphertext('mật khẩu SMTP', KEY);

    expect(generateSecretPlaintext(ciphertext, KEY)).toBe('mật khẩu SMTP');
  });

  it('gives a different ciphertext each time for the same plaintext', () => {
    expect(generateSecretCiphertext('abc123', KEY)).not.toBe(
      generateSecretCiphertext('abc123', KEY),
    );
  });

  it('holds a 12-byte iv and a 16-byte auth tag ahead of the encrypted bytes', () => {
    const ciphertextBuffer = Buffer.from(generateSecretCiphertext('abc123', KEY), 'base64');

    expect(ciphertextBuffer).toHaveLength(12 + 16 + Buffer.byteLength('abc123'));
  });
});
