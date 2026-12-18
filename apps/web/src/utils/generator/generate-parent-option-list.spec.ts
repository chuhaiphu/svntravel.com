import { describe, expect, it } from '@jest/globals';

import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';

import { generateParentOptionList } from './generate-parent-option-list';

const buildNode = (id: string, parentId: string | null) => ({ id, parentId, title: id });

const nodeList = [
  buildNode('services', null),
  buildNode('visa', 'services'),
  buildNode('e-visa', 'visa'),
  buildNode('topic', null),
];

describe('generateParentOptionList', () => {
  it('offers the top level first, then every node labelled by its title path', () => {
    expect(generateParentOptionList(nodeList, new Set())).toEqual([
      ROOT_PARENT_OPTION,
      { value: 'services', label: 'services' },
      { value: 'visa', label: 'services › visa' },
      { value: 'e-visa', label: 'services › visa › e-visa' },
      { value: 'topic', label: 'topic' },
    ]);
  });

  it('leaves out the excluded nodes', () => {
    const optionList = generateParentOptionList(nodeList, new Set(['visa', 'e-visa']));

    expect(optionList.map((option) => option.value)).toEqual([
      ROOT_PARENT_OPTION.value,
      'services',
      'topic',
    ]);
  });
});
