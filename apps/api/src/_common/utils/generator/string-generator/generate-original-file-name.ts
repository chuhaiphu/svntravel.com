import { basename } from 'node:path';

const MAX_FILE_NAME_LENGTH = 255;
const LAST_CONTROL_CODE_POINT = 0x1f;
const DELETE_CODE_POINT = 0x7f;
const WINDOWS_SEPARATOR_PATTERN = /\\/g;

const isPrintable = (character: string): boolean => {
  const codePoint = character.codePointAt(0) ?? 0;

  return codePoint > LAST_CONTROL_CODE_POINT && codePoint !== DELETE_CODE_POINT;
};

export const generateOriginalFileName = (originalName: string): string => {
  const decodedName = Buffer.from(originalName, 'latin1').toString('utf8');
  const printableName = [...decodedName].filter(isPrintable).join('');
  const bareName = basename(printableName.replace(WINDOWS_SEPARATOR_PATTERN, '/')).trim();

  return bareName.slice(0, MAX_FILE_NAME_LENGTH);
};
