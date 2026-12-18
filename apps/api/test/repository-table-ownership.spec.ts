import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { describe, expect, it } from '@jest/globals';

const sourceDirectory = join(import.meta.dirname, '../src');

const readDriverPathList = (directory: string): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return readDriverPathList(path);
    return entry.endsWith('.prisma.repository.ts') ? [path] : [];
  });

const modelPattern = /prismaService\.client\.([a-zA-Z]+)/g;

const domainSetByModelMap = new Map<string, Set<string>>();
for (const driverPath of readDriverPathList(sourceDirectory)) {
  const domain = relative(sourceDirectory, driverPath).split(sep)[0];
  for (const [, model] of readFileSync(driverPath, 'utf8').matchAll(modelPattern)) {
    const domainSet = domainSetByModelMap.get(model) ?? new Set<string>();
    domainSet.add(domain);
    domainSetByModelMap.set(model, domainSet);
  }
}

describe('repositories/', () => {
  it('names at least one table', () => {
    expect(domainSetByModelMap.size).toBeGreaterThan(0);
  });

  it.each(
    [...domainSetByModelMap.entries()].map(([model, domainSet]) => [
      model,
      [...domainSet].sort(),
    ]),
  )('queries %s from one domain folder', (_model, domainList) => {
    expect(domainList).toHaveLength(1);
  });
});
