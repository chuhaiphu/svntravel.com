'use client';

import type { PermissionGroupResponse } from '@svntravel/contract';
import { generatePermissionCellKey, generatePermissionCellKeySet } from '@svntravel/permission';
import { useState } from 'react';

import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SelectionTree } from '@/components/primitive/selection-tree/selection-tree';
import type { SelectionGroup } from '@/interfaces/_base-interfaces';

import styles from './permission-tree.module.css';

interface PermissionTreeProps {
  permissionGroupList: PermissionGroupResponse[];
  checkedCellKeySet: Set<string>;
  onCheckedCellKeySetChange?: (checkedCellKeySet: Set<string>) => void;
}

export function PermissionTree({
  permissionGroupList,
  checkedCellKeySet,
  onCheckedCellKeySetChange,
}: PermissionTreeProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const selectionGroupList: SelectionGroup[] = permissionGroupList.map((permissionGroup) => {
    const itemList = permissionGroup.permissionList.map((permission) => {
      const cellKey = generatePermissionCellKey(permission);
      return { id: cellKey, name: permission.label };
    });

    return { id: permissionGroup.label, name: permissionGroup.label, itemList };
  });

  function handleSelectedIdSetChange(selectedIdSet: Set<string>) {
    const nextCheckedCellKeySet = generatePermissionCellKeySet(
      checkedCellKeySet,
      selectedIdSet,
    );
    onCheckedCellKeySetChange?.(nextCheckedCellKeySet);
  }

  return (
    <div className={styles.permissionTree}>
      <SearchInput
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search by permission name"
        aria-label="Search permissions"
      />
      <SelectionTree
        groupList={selectionGroupList}
        selectedIdSet={checkedCellKeySet}
        onSelectedIdSetChange={handleSelectedIdSetChange}
        searchTerm={searchTerm}
        emptyMessage="No matching results."
        disabled={!onCheckedCellKeySetChange}
      />
    </div>
  );
}
