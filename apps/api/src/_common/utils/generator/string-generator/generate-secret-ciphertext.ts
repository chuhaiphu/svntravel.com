import { createCipheriv, randomBytes } from 'node:crypto';

export const generateSecretCiphertext = (plaintext: string, key: Buffer): string => {
  const ivBuffer = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, ivBuffer);
  const encryptedBuffer = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);

  return Buffer.concat([ivBuffer, cipher.getAuthTag(), encryptedBuffer]).toString('base64');
};
