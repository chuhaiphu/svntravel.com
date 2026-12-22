import { describe, expect, it } from '@jest/globals';

import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';

import { generateParentOptionList } from './generate-parent-option-list';

const buildNode = (id: string, parentId: string | null) => ({ id, parentId, title: id });

const nodeList = [
  buildNode('destinations', null),
  buildNode('north', 'destinations'),
  buildNode('ha-giang', 'north'),
  buildNode('tours', null),
];

describe('generateParentOptionList', () => {
  it('offers the top level first, then every node labelled by its title path', () => {
    expect(generateParentOptionList(nodeList, new Set())).toEqual([
      ROOT_PARENT_OPTION,
      { value: 'destinations', label: 'destinations' },
      { value: 'north', label: 'destinations › north' },
      { value: 'ha-giang', label: 'destinations › north › ha-giang' },
      { value: 'tours', label: 'tours' },
    ]);
  });

  it('leaves out the excluded nodes', () => {
    const optionList = generateParentOptionList(nodeList, new Set(['north', 'ha-giang']));

    expect(optionList.map((option) => option.value)).toEqual([
      ROOT_PARENT_OPTION.value,
      'destinations',
      'tours',
    ]);
  });
});
