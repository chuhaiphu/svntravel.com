import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

const ZOD_SCHEMA_DIR = join(
  import.meta.dirname,
  '../../../packages/contract/src/requests/zod-schemas',
);
const PRISMA_SCHEMA_PATH = join(import.meta.dirname, '../src/persistence/prisma/schema.prisma');

interface SortableFieldList {
  schemaName: string;
  modelName: string;
  fieldList: string[];
}

function discoverSortableFieldLists(): SortableFieldList[] {
  const sortableFieldListList: SortableFieldList[] = [];

  for (const fileName of readdirSync(ZOD_SCHEMA_DIR)) {
    if (!fileName.endsWith('.schema.ts')) continue;

    const source = readFileSync(join(ZOD_SCHEMA_DIR, fileName), 'utf8');

    for (const chunk of source.split('export const ').slice(1)) {
      const schemaName = chunk.slice(0, chunk.indexOf(' '));
      const match = /generateSortParam\(\s*\[([^\]]*)\]/.exec(chunk);
      if (!match) continue;

      const fieldList = match[1]
        .split(',')
        .map((field) => field.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);

      const entityName = schemaName
        .replace(/FilterSchema$/, '')
        .replace(/^public(?=[A-Z])/, '');

      sortableFieldListList.push({
        schemaName,
        modelName: entityName.charAt(0).toUpperCase() + entityName.slice(1),
        fieldList,
      });
    }
  }

  return sortableFieldListList;
}

function readIndexedFieldsByModel(): Map<string, Set<string>> {
  const prismaSchema = readFileSync(PRISMA_SCHEMA_PATH, 'utf8');
  const indexedFieldsByModel = new Map<string, Set<string>>();

  for (const modelBlock of prismaSchema.split(/^model /m).slice(1)) {
    const modelName = modelBlock.slice(0, modelBlock.search(/\s/));
    const indexedFieldSet = new Set<string>();

    for (const [, fieldGroup] of modelBlock.matchAll(/@@(?:index|unique|id)\(\[([^\]]*)\]/g)) {
      for (const field of fieldGroup.split(',')) indexedFieldSet.add(field.trim());
    }

    for (const [, idField] of modelBlock.matchAll(/^\s{2}(\w+)\s+\S+.*@(?:id|unique)\b/gm)) {
      indexedFieldSet.add(idField);
    }

    indexedFieldsByModel.set(modelName, indexedFieldSet);
  }

  return indexedFieldsByModel;
}

const sortableFieldListList = discoverSortableFieldLists();
const indexedFieldsByModel = readIndexedFieldsByModel();

describe('every sortable field is backed by an index', () => {
  it('discovers at least one sortable field list', () => {
    expect(sortableFieldListList.length).toBeGreaterThan(0);
  });

  it('discovers at least one Prisma model', () => {
    expect(indexedFieldsByModel.size).toBeGreaterThan(0);
  });

  it.each(sortableFieldListList)(
    '$schemaName resolves to a Prisma model named $modelName',
    ({ modelName }) => {
      expect([...indexedFieldsByModel.keys()]).toContain(modelName);
    },
  );

  it.each(sortableFieldListList)(
    '$schemaName declares a non-empty field list',
    ({ fieldList }) => {
      expect(fieldList.length).toBeGreaterThan(0);
    },
  );

  it.each(
    sortableFieldListList.flatMap(({ schemaName, modelName, fieldList }) =>
      fieldList.map((fieldName) => ({ schemaName, modelName, fieldName })),
    ),
  )(
    '$modelName.$fieldName is indexed (sortable via $schemaName)',
    ({ modelName, fieldName }) => {
      expect([...(indexedFieldsByModel.get(modelName) ?? [])]).toContain(fieldName);
    },
  );
});
