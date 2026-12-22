import { describe, expect, it } from '@jest/globals';

import { generatePermissionCellKeySet } from './generate-permission-cell-key-set.js';

const BLOG_CELL_KEY_LIST = ['READ:BLOG', 'CREATE:BLOG', 'UPDATE:BLOG', 'DELETE:BLOG'];

describe('generatePermissionCellKeySet', () => {
  it('adds READ with a write cell', () => {
    const previousCellKeySet = new Set<string>();
    const nextCellKeySet = new Set(['UPDATE:BLOG']);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['UPDATE:BLOG', 'READ:BLOG']));
  });

  it('removes every cell requiring READ when READ is removed, and keeps the other cells', () => {
    const previousCellKeySet = new Set([...BLOG_CELL_KEY_LIST, 'READ:MENU']);
    const nextCellKeySet = new Set(previousCellKeySet);
    nextCellKeySet.delete('READ:BLOG');

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['READ:MENU']));
  });

  it('keeps READ when a write cell is removed', () => {
    const previousCellKeySet = new Set(['READ:BLOG', 'UPDATE:BLOG']);
    const nextCellKeySet = new Set(['READ:BLOG']);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['READ:BLOG']));
  });

  it('keeps a whole group added at once as it is', () => {
    const previousCellKeySet = new Set<string>();
    const nextCellKeySet = new Set(BLOG_CELL_KEY_LIST);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(BLOG_CELL_KEY_LIST));
  });

  it('keeps a whole group removed at once as it is', () => {
    const previousCellKeySet = new Set([...BLOG_CELL_KEY_LIST, 'READ:MENU']);
    const nextCellKeySet = new Set(['READ:MENU']);

    const resultCellKeySet = generatePermissionCellKeySet(previousCellKeySet, nextCellKeySet);

    expect(resultCellKeySet).toEqual(new Set(['READ:MENU']));
  });
});
