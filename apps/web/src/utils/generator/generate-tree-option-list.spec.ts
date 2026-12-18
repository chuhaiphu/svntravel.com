import { describe, expect, it } from '@jest/globals';

import { generateTreeOptionList } from './generate-tree-option-list';

const buildNode = (id: string, parentId: string | null) => ({ id, parentId, title: id });

const nodeList = [
  buildNode('services', null),
  buildNode('visa', 'services'),
  buildNode('e-visa', 'visa'),
  buildNode('topic', null),
];

describe('generateTreeOptionList', () => {
  it('labels every node by its title path and keeps the input order', () => {
    expect(generateTreeOptionList(nodeList)).toEqual([
      { value: 'services', label: 'services' },
      { value: 'visa', label: 'services › visa' },
      { value: 'e-visa', label: 'services › visa › e-visa' },
      { value: 'topic', label: 'topic' },
    ]);
  });
});
