import { describe, expect, it } from '@jest/globals';

import { generateTreeOptionList } from './generate-tree-option-list';

const buildNode = (id: string, parentId: string | null) => ({ id, parentId, title: id });

const nodeList = [
  buildNode('destinations', null),
  buildNode('north', 'destinations'),
  buildNode('ha-giang', 'north'),
  buildNode('tours', null),
];

describe('generateTreeOptionList', () => {
  it('labels every node by its title path and keeps the input order', () => {
    expect(generateTreeOptionList(nodeList)).toEqual([
      { value: 'destinations', label: 'destinations' },
      { value: 'north', label: 'destinations › north' },
      { value: 'ha-giang', label: 'destinations › north › ha-giang' },
      { value: 'tours', label: 'tours' },
    ]);
  });
});
