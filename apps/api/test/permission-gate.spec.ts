import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from '@jest/globals';

const sourceDirectory = join(import.meta.dirname, '../src');
const predicateDirectory = join(sourceDirectory, '_common/utils/predicate');

const readPathList = (directory: string, isWanted: (entry: string) => boolean): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return readPathList(path, isWanted);
    return isWanted(entry) ? [path] : [];
  });

const readFileList = (directory: string, isWanted: (entry: string) => boolean) =>
  readPathList(directory, isWanted).map((path) => ({
    relativePath: relative(sourceDirectory, path),
    text: readFileSync(path, 'utf8'),
  }));

const serviceFileList = readFileList(sourceDirectory, (entry) => entry.endsWith('.service.ts'));
const predicateFileList = readFileList(
  predicateDirectory,
  (entry) => entry.endsWith('.ts') && !entry.endsWith('.spec.ts'),
);

const cellReadPattern = /\bgrantedCellKeySet\b/;
const accessReadingFileList = serviceFileList.filter((file) =>
  file.text.includes('findAccess('),
);
const cellReadingPredicateList = predicateFileList.filter((file) =>
  cellReadPattern.test(file.text),
);

describe('*.service.ts', () => {
  it('holds at least one service that reads the access', () => {
    expect(accessReadingFileList.length).toBeGreaterThan(0);
  });

  it.each(serviceFileList.map((file) => [file.relativePath, file.text]))(
    '%s reads no cell itself',
    (_relativePath, text) => {
      expect(text).not.toMatch(cellReadPattern);
    },
  );
});

describe('_common/utils/predicate/', () => {
  it('reads the cells in is-site-action-allowed.ts alone', () => {
    const cellReadingPathList = cellReadingPredicateList.map((file) => file.relativePath);

    expect(cellReadingPathList).toEqual(['_common/utils/predicate/is-site-action-allowed.ts']);
  });
});
