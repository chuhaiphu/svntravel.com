import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

// The web shows the English message of each error code from ERROR_MESSAGES_MAP_EN.
// A code missing from that map shows the generic message, so every code the API answers needs one.
const API_SOURCE_DIR = join(import.meta.dirname, '../src');
const GENERATED_CLIENT_DIR = join(API_SOURCE_DIR, 'persistence/prisma/generated');
const WEB_ERROR_CONSTANTS_PATH = join(
  import.meta.dirname,
  '../../web/src/constants/error-constants.ts',
);

// Example: `error: 'TOUR_NOT_BOOKABLE',` in tour.exception.ts gives TOUR_NOT_BOOKABLE.
const ANSWERED_CODE_PATTERN = /error: '([A-Z][A-Z0-9_]*)'/g;

// Example: `  TOUR_NOT_BOOKABLE: 'This tour is not open for booking yet.',` gives TOUR_NOT_BOOKABLE.
const MESSAGE_KEY_PATTERN = /^\s+([A-Z][A-Z0-9_]*):/gm;

const readSourceTextList = (directory: string): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (path === GENERATED_CLIENT_DIR) return [];
    if (statSync(path).isDirectory()) return readSourceTextList(path);

    const isSourceFile = entry.endsWith('.ts') && !entry.endsWith('.spec.ts');
    return isSourceFile ? [readFileSync(path, 'utf8')] : [];
  });

const apiSourceText = readSourceTextList(API_SOURCE_DIR).join('\n');
const answeredCodeMatchList = [...apiSourceText.matchAll(ANSWERED_CODE_PATTERN)];
const answeredCodeSet = new Set(answeredCodeMatchList.map((match) => match[1]));

const errorConstantsText = readFileSync(WEB_ERROR_CONSTANTS_PATH, 'utf8');
const messageMapStartIndex = errorConstantsText.indexOf('export const ERROR_MESSAGES_MAP_EN');
const messageMapEndIndex = errorConstantsText.indexOf('\n};', messageMapStartIndex);
const messageMapText = errorConstantsText.slice(messageMapStartIndex, messageMapEndIndex);
const messageKeyMatchList = [...messageMapText.matchAll(MESSAGE_KEY_PATTERN)];
const messageKeySet = new Set(messageKeyMatchList.map((match) => match[1]));

describe('ERROR_MESSAGES_MAP_EN of the web', () => {
  it('discovers the error codes that the API answers and the codes that the map holds', () => {
    expect(answeredCodeSet.size).toBeGreaterThan(0);
    expect(messageKeySet.size).toBeGreaterThan(0);
  });

  it('holds a message for every error code that the API answers', () => {
    const answeredCodeList = [...answeredCodeSet];
    const unmappedCodeList = answeredCodeList.filter((code) => !messageKeySet.has(code));

    expect(unmappedCodeList).toEqual([]);
  });
});
