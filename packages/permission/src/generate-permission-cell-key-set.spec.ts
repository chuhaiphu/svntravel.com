import { describe, expect, it } from '@jest/globals';

import { generatePermissionCellKeySet } from './generate-permission-cell-key-set.js';

const TOPIC_CELL_KEY_LIST = ['READ:TOPIC', 'CREATE:TOPIC', 'UPDATE:TOPIC', 'DELETE:TOPIC'];

describe('generatePermissionCellKeySet', () => {
  it('adds READ with a write cell', () => {
    const previousCellKeySet = new Set<string>();
    const nextCellKeySet = new Set(['UPDATE:TOPIC']);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['UPDATE:TOPIC', 'READ:TOPIC']));
  });

  it('removes every cell requiring READ when READ is removed, and keeps the other cells', () => {
    const previousCellKeySet = new Set([...TOPIC_CELL_KEY_LIST, 'READ:MENU']);
    const nextCellKeySet = new Set(previousCellKeySet);
    nextCellKeySet.delete('READ:TOPIC');

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['READ:MENU']));
  });

  it('keeps READ when a write cell is removed', () => {
    const previousCellKeySet = new Set(['READ:TOPIC', 'UPDATE:TOPIC']);
    const nextCellKeySet = new Set(['READ:TOPIC']);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['READ:TOPIC']));
  });

  it('keeps a whole group added at once as it is', () => {
    const previousCellKeySet = new Set<string>();
    const nextCellKeySet = new Set(TOPIC_CELL_KEY_LIST);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(TOPIC_CELL_KEY_LIST));
  });

  it('keeps a whole group removed at once as it is', () => {
    const previousCellKeySet = new Set([...TOPIC_CELL_KEY_LIST, 'READ:MENU']);
    const nextCellKeySet = new Set(['READ:MENU']);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['READ:MENU']));
  });
});
