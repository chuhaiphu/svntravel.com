'use client';

import { Combobox } from '@base-ui/react/combobox';
import { useId, type ReactNode } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';

import type {
  BaseMultiSelectProps,
  MultiSelectClassNames,
  MultiSelectLabel,
} from '@/components/primitive/multi-select/multi-select';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import type { SelectOption } from '@/components/primitive/single-select/single-select';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './multi-select-searchable.module.css';

export interface MultiSelectSearchableClassNames extends MultiSelectClassNames {
  content?: string;
  searchField?: string;
  emptyMessage?: string;
  option?: string;
  box?: string;
  footer?: string;
}

export type MultiSelectSearchableProps = BaseMultiSelectProps &
  MultiSelectLabel & {
    options: SelectOption[];
    selectedOptions: SelectOption[];
    searchTerm: string;
    onSearchTermChange: (searchTerm: string) => void;
    searchPlaceholder?: string;
    emptyMessage?: string;
    open?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    renderTrigger?: (selectedOptionList: SelectOption[]) => ReactNode;
    // The action row under the options (e.g. Clear / Apply).
    renderFooter?: () => ReactNode;
    classNames?: MultiSelectSearchableClassNames;
  };

export function MultiSelectSearchable({
  values,
  onValuesChange,
  options,
  placeholder,
  label,
  ariaLabel,
  id,
  error,
  required,
  disabled,
  selectedOptions,
  searchTerm,
  onSearchTermChange,
  searchPlaceholder,
  emptyMessage,
  open,
  onOpenChange,
  renderTrigger,
  renderFooter,
  classNames,
}: MultiSelectSearchableProps) {
  const errorId = useId();
  const optionCollection = Combobox.createItems(options, {
    getValue: (option) => option.value,
    getLabel: (option) => option.label,
  });
  const valueSet = new Set(values);
  const selectedOptionList = selectedOptions.filter((option) => valueSet.has(option.value));
  const triggerLabel = selectedOptionList.map((option) => option.label).join(', ');

  function handleOpenChange(isOpen: boolean) {
    if (isOpen) onSearchTermChange('');
    onOpenChange?.(isOpen);
  }

  const select = (
    <Combobox.Root
      items={optionCollection}
      filter={null}
      multiple
      value={values}
      onValueChange={onValuesChange}
      inputValue={searchTerm}
      onInputValueChange={onSearchTermChange}
      open={open}
      onOpenChange={handleOpenChange}
      autoHighlight
      modal
      required={required}
      disabled={disabled}
    >
      {label && (
        <Combobox.Label className={classNames?.label}>
          {label}
          {required && <RequiredMark />}
        </Combobox.Label>
      )}

      <Combobox.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={generateClassNames(classNames?.trigger, styles.trigger)}
      >
        {renderTrigger ? (
          renderTrigger(selectedOptionList)
        ) : (
          <>
            <span
              className={generateClassNames(
                styles.triggerLabel,
                triggerLabel ? undefined : styles.placeholder,
              )}
            >
              {triggerLabel || placeholder}
            </span>
            <LuChevronDown className={styles.icon} aria-hidden />
          </>
        )}
      </Combobox.Trigger>

      <Combobox.Portal>
        <Combobox.Positioner
          side="bottom"
          collisionAvoidance={{ fallbackAxisSide: 'none' }}
          collisionPadding={8}
          align="start"
          sideOffset={4}
        >
          <Combobox.Popup
            aria-label={label ?? ariaLabel}
            className={generateClassNames(classNames?.content, styles.content)}
          >
            <Combobox.Input
              render={
                <SearchInput
                  variant="row"
                  placeholder={searchPlaceholder}
                  aria-label={label ?? ariaLabel}
                  classNames={{ field: classNames?.searchField }}
                />
              }
            />

            <Combobox.Empty>
              {emptyMessage && (
                <p className={generateClassNames(classNames?.emptyMessage, styles.state)}>
                  {emptyMessage}
                </p>
              )}
            </Combobox.Empty>

            <Combobox.List className={styles.list}>
              {(option: SelectOption) => (
                <Combobox.Item
                  key={option.value}
                  value={option.value}
                  className={generateClassNames(classNames?.option, styles.option)}
                >
                  <span className={generateClassNames(classNames?.box, styles.box)}>
                    <Combobox.ItemIndicator className={styles.indicator}>
                      <LuCheck aria-hidden />
                    </Combobox.ItemIndicator>
                  </span>
                  <span className={styles.optionLabel}>
                    {option.leftSection}
                    {option.label}
                  </span>
                </Combobox.Item>
              )}
            </Combobox.List>

            {renderFooter && (
              <div className={generateClassNames(classNames?.footer, styles.footer)}>
                {renderFooter()}
              </div>
            )}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );

  const errorMessage = error && (
    <span id={errorId} role="alert" className={classNames?.error}>
      {error}
    </span>
  );

  return label ? (
    <div className={classNames?.wrapper}>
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
