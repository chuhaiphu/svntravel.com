import { describe, expect, it } from '@jest/globals';

import { generateOriginalFileName } from './generate-original-file-name.js';

const asMultipartHeaderValue = (fileName: string): string =>
  Buffer.from(fileName, 'utf8').toString('latin1');

describe('generateOriginalFileName — reading the name the browser sent', () => {
  it('keeps an ascii name as it is', () => {
    expect(generateOriginalFileName('summer-sale.png')).toBe('summer-sale.png');
  });

  it('repairs a utf-8 name that arrived decoded as latin1', () => {
    const sent = asMultipartHeaderValue('vịnh-hạ-long.jpg');

    expect(generateOriginalFileName(sent)).toBe('vịnh-hạ-long.jpg');
  });

  it('drops every directory the browser prefixed', () => {
    expect(generateOriginalFileName('C:\\Users\\lan\\Desktop\\logo.png')).toBe('logo.png');
    expect(generateOriginalFileName('../../etc/passwd.png')).toBe('passwd.png');
  });

  it('strips control characters', () => {
    expect(generateOriginalFileName('bill\u0000board\u001f.png')).toBe('billboard.png');
  });

  it('caps the name at 255 characters', () => {
    const longName = `${'a'.repeat(300)}.png`;

    expect(generateOriginalFileName(longName)).toHaveLength(255);
  });

  it('answers with an empty string when nothing survives', () => {
    expect(generateOriginalFileName('   ')).toBe('');
    expect(generateOriginalFileName('/')).toBe('');
  });
});
