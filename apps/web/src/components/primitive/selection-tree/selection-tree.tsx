'use client';

import { useState } from 'react';
import { LuChevronDown, LuChevronRight } from 'react-icons/lu';

import { Checkbox } from '@/components/primitive/checkbox/checkbox';
import type { SelectionGroup } from '@/interfaces/_base-interfaces';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './selection-tree.module.css';

export interface SelectionTreeClassNames {
  box?: string;
  list?: string;
  error?: string;
}

interface BaseSelectionTreeProps {
  groupList: SelectionGroup[];
  selectedIdSet: Set<string>;
  onSelectedIdSetChange: (selectedIdSet: Set<string>) => void;
  error?: string;
  disabled?: boolean;
  classNames?: SelectionTreeClassNames;
}

type SelectionTreeSearch =
  { searchTerm?: never; emptyMessage?: never } | { searchTerm: string; emptyMessage: string };

export type SelectionTreeProps = BaseSelectionTreeProps & SelectionTreeSearch;

export function SelectionTree({
  groupList,
  selectedIdSet,
  onSelectedIdSetChange,
  searchTerm,
  emptyMessage,
  error,
  disabled,
  classNames,
}: SelectionTreeProps) {
  const [collapsedGroupIdSet, setCollapsedGroupIdSet] = useState<Set<string>>(new Set());

  const normalizedSearchTerm = (searchTerm ?? '').trim().toLocaleLowerCase('vi');
  const allIdList = groupList.flatMap((group) => group.itemList.map((item) => item.id));
  const selectedCount = allIdList.filter((itemId) => selectedIdSet.has(itemId)).length;
  const isAllSelected = allIdList.length > 0 && selectedCount === allIdList.length;

  const visibleGroupList = normalizedSearchTerm
    ? groupList
        .map((group) => ({
          ...group,
          itemList: group.itemList.filter((item) =>
            item.name.toLocaleLowerCase('vi').includes(normalizedSearchTerm),
          ),
        }))
        .filter((group) => group.itemList.length > 0)
    : groupList;

  function changeSelection(idList: string[], checked: boolean) {
    const nextSelectedIdSet = new Set(selectedIdSet);
    for (const itemId of idList) {
      if (checked) nextSelectedIdSet.add(itemId);
      else nextSelectedIdSet.delete(itemId);
    }
    onSelectedIdSetChange(nextSelectedIdSet);
  }

  function handleCollapseToggle(groupId: string) {
    setCollapsedGroupIdSet((currentGroupIdSet) => {
      const nextGroupIdSet = new Set(currentGroupIdSet);
      if (nextGroupIdSet.has(groupId)) nextGroupIdSet.delete(groupId);
      else nextGroupIdSet.add(groupId);
      return nextGroupIdSet;
    });
  }

  return (
    <div className={styles.tree}>
      <div className={generateClassNames(classNames?.box, styles.box)}>
        <div className={generateClassNames(classNames?.list, styles.list)}>
          <Checkbox
            checked={isAllSelected}
            indeterminate={selectedCount > 0 && !isAllSelected}
            onCheckedChange={(checked) => changeSelection(allIdList, checked)}
            label="All"
            disabled={disabled || allIdList.length === 0}
            classNames={{ wrapper: styles.allRow }}
          />

          {visibleGroupList.map((visibleGroup) => {
            const group =
              groupList.find((candidate) => candidate.id === visibleGroup.id) ?? visibleGroup;
            const groupSelectedCount = group.itemList.filter((item) =>
              selectedIdSet.has(item.id),
            ).length;
            const isGroupSelected = groupSelectedCount === group.itemList.length;
            const isCollapsed = !normalizedSearchTerm && collapsedGroupIdSet.has(group.id);

            return (
              <div key={group.id} className={styles.group}>
                <div className={styles.groupRow}>
                  <Checkbox
                    checked={isGroupSelected}
                    indeterminate={groupSelectedCount > 0 && !isGroupSelected}
                    onCheckedChange={(checked) =>
                      changeSelection(
                        group.itemList.map((item) => item.id),
                        checked,
                      )
                    }
                    label={`${group.name} (${group.itemList.length})`}
                    disabled={disabled}
                    classNames={{ wrapper: styles.groupLabel }}
                  />
                  <button
                    type="button"
                    className={styles.collapse}
                    aria-expanded={!isCollapsed}
                    aria-label={isCollapsed ? `Expand ${group.name}` : `Collapse ${group.name}`}
                    onClick={() => handleCollapseToggle(group.id)}
                  >
                    {isCollapsed ? (
                      <LuChevronRight aria-hidden />
                    ) : (
                      <LuChevronDown aria-hidden />
                    )}
                  </button>
                </div>

                {!isCollapsed && (
                  <ul className={styles.itemList}>
                    {visibleGroup.itemList.map((item) => (
                      <li key={item.id}>
                        <Checkbox
                          checked={selectedIdSet.has(item.id)}
                          onCheckedChange={(checked) => changeSelection([item.id], checked)}
                          label={item.name}
                          disabled={disabled}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          {normalizedSearchTerm && visibleGroupList.length === 0 && (
            <p className={styles.empty}>{emptyMessage}</p>
          )}
        </div>
      </div>

      {error && (
        <span role="alert" className={generateClassNames(classNames?.error, styles.error)}>
          {error}
        </span>
      )}
    </div>
  );
}
