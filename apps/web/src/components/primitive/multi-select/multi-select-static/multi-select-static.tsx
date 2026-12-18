'use client';

import { Select as BaseUiSelect } from '@base-ui/react/select';
import { useId } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';

import type {
  BaseMultiSelectProps,
  MultiSelectLabel,
} from '@/components/primitive/multi-select/multi-select';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import type { SelectOption } from '@/components/primitive/single-select/single-select';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './multi-select-static.module.css';

export type MultiSelectStaticProps = BaseMultiSelectProps &
  MultiSelectLabel & {
    options: SelectOption[];
  };

export function MultiSelectStatic({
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
  classNames,
}: MultiSelectStaticProps) {
  const errorId = useId();
  const valueSet = new Set(values);
  const selectedOptionList = options.filter((option) => valueSet.has(option.value));
  const triggerLabel = selectedOptionList.map((option) => option.label).join(', ');

  const select = (
    <BaseUiSelect.Root
      multiple
      value={values}
      onValueChange={onValuesChange}
      required={required}
      disabled={disabled}
    >
      {label && (
        <BaseUiSelect.Label className={classNames?.label}>
          {label}
          {required && <RequiredMark />}
        </BaseUiSelect.Label>
      )}

      <BaseUiSelect.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={generateClassNames(classNames?.trigger, styles.trigger)}
      >
        <span className={styles.triggerLabel}>{triggerLabel || placeholder}</span>
        <LuChevronDown className={styles.icon} aria-hidden />
      </BaseUiSelect.Trigger>

      <BaseUiSelect.Portal>
        <BaseUiSelect.Positioner
          alignItemWithTrigger={false}
          align="start"
          collisionAvoidance={{ fallbackAxisSide: 'none' }}
          sideOffset={4}
        >
          <BaseUiSelect.Popup className={styles.content}>
            <BaseUiSelect.List className={styles.list}>
              {options.map((option) => (
                <BaseUiSelect.Item
                  key={option.value}
                  value={option.value}
                  className={styles.option}
                >
                  <span className={styles.box}>
                    <BaseUiSelect.ItemIndicator className={styles.indicator}>
                      <LuCheck aria-hidden />
                    </BaseUiSelect.ItemIndicator>
                  </span>
                  <span className={styles.optionLabel}>
                    {option.leftSection}
                    <BaseUiSelect.ItemText render={<span />}>
                      {option.label}
                    </BaseUiSelect.ItemText>
                  </span>
                </BaseUiSelect.Item>
              ))}
            </BaseUiSelect.List>
          </BaseUiSelect.Popup>
        </BaseUiSelect.Positioner>
      </BaseUiSelect.Portal>
    </BaseUiSelect.Root>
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
