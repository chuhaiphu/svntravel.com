'use client';

import { Popover } from '@base-ui/react/popover';
import { useId, useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';

import type {
  BaseMultiSelectProps,
  MultiSelectLabel,
} from '@/components/primitive/multi-select/multi-select';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import {
  SelectionTree,
  type SelectionTreeProps,
} from '@/components/primitive/selection-tree/selection-tree';
import type { SelectOption } from '@/components/primitive/single-select/single-select';
import type { SelectionGroup } from '@/interfaces/_base-interfaces';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { isEverySelected } from '@/utils/predicate/is-every-selected';

import styles from './multi-select-grouped.module.css';

type MultiSelectGroupedSearch =
  | { searchable?: false }
  | { searchable: true; searchPlaceholder: string; emptyMessage: string };

export type MultiSelectGroupedProps = BaseMultiSelectProps &
  MultiSelectLabel &
  MultiSelectGroupedSearch & {
    groupList: SelectionGroup[];
    selectedOptions: SelectOption[];
    allSelectedLabel: string;
    onOpenChange?: (isOpen: boolean) => void;
  };

export function MultiSelectGrouped(props: MultiSelectGroupedProps) {
  const {
    values,
    onValuesChange,
    onOpenChange,
    groupList,
    selectedOptions,
    allSelectedLabel,
    placeholder,
    label,
    ariaLabel,
    id,
    error,
    required,
    disabled,
    classNames,
  } = props;
  const reactId = useId();
  const [searchTerm, setSearchTerm] = useState('');

  const triggerId = id ?? reactId;
  const errorId = `${triggerId}-error`;
  const valueSet = new Set(values);
  const itemList = groupList.flatMap((group) => group.itemList);
  const isEveryItemSelected = isEverySelected(itemList, valueSet);
  const selectedOptionList = selectedOptions.filter((option) => valueSet.has(option.value));
  const triggerLabel = isEveryItemSelected
    ? allSelectedLabel
    : selectedOptionList.map((option) => option.label).join(', ');

  function handleOpenChange(isOpen: boolean) {
    if (isOpen) setSearchTerm('');
    onOpenChange?.(isOpen);
  }

  function handleSelectedIdSetChange(selectedIdSet: Set<string>) {
    onValuesChange([...selectedIdSet]);
    setSearchTerm('');
  }

  const treeSearchProps = props.searchable
    ? { searchTerm, emptyMessage: props.emptyMessage }
    : {};
  const treeProps: SelectionTreeProps = {
    groupList,
    selectedIdSet: valueSet,
    onSelectedIdSetChange: handleSelectedIdSetChange,
    classNames: { box: styles.treeBox, list: styles.treeList },
    ...treeSearchProps,
  };

  const select = (
    <Popover.Root modal onOpenChange={handleOpenChange}>
      <Popover.Trigger
        id={triggerId}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={error ? errorId : undefined}
        className={generateClassNames(classNames?.trigger, styles.trigger)}
      >
        <span
          className={generateClassNames(
            styles.triggerLabel,
            triggerLabel ? undefined : styles.placeholder,
          )}
        >
          {triggerLabel || placeholder}
        </span>
        <LuChevronDown className={styles.icon} aria-hidden />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          collisionAvoidance={{ fallbackAxisSide: 'none' }}
          collisionPadding={8}
          align="start"
          sideOffset={4}
        >
          <Popover.Popup aria-label={label ?? ariaLabel} className={styles.content}>
            {props.searchable && (
              <SearchInput
                variant="row"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={props.searchPlaceholder}
                aria-label={label ?? ariaLabel}
                classNames={{ wrapper: styles.search }}
              />
            )}
            <SelectionTree {...treeProps} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );

  const errorMessage = error && (
    <span id={errorId} role="alert" className={classNames?.error}>
      {error}
    </span>
  );

  return label ? (
    <div className={classNames?.wrapper}>
      <label htmlFor={triggerId} className={classNames?.label}>
        {label}
        {required && <RequiredMark />}
      </label>
      {select}
      {errorMessage}
    </div>
  ) : (
    <>
      {select}
      {errorMessage}
    </>
  );
}
