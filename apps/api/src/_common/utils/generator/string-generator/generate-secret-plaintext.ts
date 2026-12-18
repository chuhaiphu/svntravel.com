import { createDecipheriv } from 'node:crypto';

export const generateSecretPlaintext = (ciphertext: string, key: Buffer): string => {
  const ciphertextBuffer = Buffer.from(ciphertext, 'base64');
  const ivBuffer = ciphertextBuffer.subarray(0, 12);
  const authTagBuffer = ciphertextBuffer.subarray(12, 28);
  const encryptedBuffer = ciphertextBuffer.subarray(28);

  const decipher = createDecipheriv('aes-256-gcm', key, ivBuffer, { authTagLength: 16 });
  decipher.setAuthTag(authTagBuffer);

  return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]).toString('utf8');
};
