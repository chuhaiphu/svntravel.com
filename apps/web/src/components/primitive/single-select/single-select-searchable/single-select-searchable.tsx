'use client';

import { Combobox } from '@base-ui/react/combobox';
import { useId } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';

import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import type {
  BaseSingleSelectProps,
  SelectOption,
  SingleSelectLabel,
} from '@/components/primitive/single-select/single-select';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './single-select-searchable.module.css';

export type SingleSelectSearchableProps = BaseSingleSelectProps &
  SingleSelectLabel & {
    selectedOption?: SelectOption;
    searchTerm: string;
    onSearchTermChange: (searchTerm: string) => void;
    searchPlaceholder?: string;
    emptyMessage?: string;
    isLoading?: boolean;
  };

export function SingleSelectSearchable({
  value,
  onValueChange,
  options,
  placeholder,
  label,
  ariaLabel,
  id,
  error,
  required,
  disabled,
  selectedOption,
  searchTerm,
  onSearchTermChange,
  searchPlaceholder,
  emptyMessage,
  isLoading,
  classNames,
}: SingleSelectSearchableProps) {
  const errorId = useId();
  const optionCollection = Combobox.createItems(options, {
    getValue: (option) => option.value,
    getLabel: (option) => option.label,
  });
  const triggerLabel =
    selectedOption?.label ?? options.find((option) => option.value === value)?.label;

  function handleOpenChange(isOpen: boolean) {
    if (isOpen) onSearchTermChange('');
  }

  const select = (
    <Combobox.Root
      items={optionCollection}
      filter={null}
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) onValueChange(nextValue);
      }}
      inputValue={searchTerm}
      onInputValueChange={onSearchTermChange}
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
        <span
          className={generateClassNames(
            styles.triggerLabel,
            triggerLabel ? undefined : styles.placeholder,
          )}
        >
          {triggerLabel ?? placeholder}
        </span>
        <LuChevronDown className={styles.icon} aria-hidden />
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
            aria-busy={isLoading || undefined}
            className={generateClassNames(classNames?.content, styles.content)}
          >
            <Combobox.Input
              render={
                <SearchInput
                  variant="row"
                  isLoading={isLoading}
                  placeholder={searchPlaceholder}
                  aria-label={label ?? ariaLabel}
                />
              }
            />

            <Combobox.Empty>
              {emptyMessage && <p className={styles.state}>{emptyMessage}</p>}
            </Combobox.Empty>

            <Combobox.List className={styles.list}>
              {(option: SelectOption) => (
                <Combobox.Item
                  key={option.value}
                  value={option.value}
                  className={generateClassNames(classNames?.option, styles.option)}
                >
                  <span className={styles.optionLabel}>
                    {option.leftSection}
                    {option.label}
                  </span>
                  <Combobox.ItemIndicator className={styles.indicator}>
                    <LuCheck aria-hidden />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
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
