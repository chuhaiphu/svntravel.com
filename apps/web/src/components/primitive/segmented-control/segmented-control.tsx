'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { useId } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './segmented-control.module.css';

export interface SegmentedControlOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface SegmentedControlClassNames {
  root?: string;
  indicator?: string;
  item?: string;
  error?: string;
}

export interface SegmentedControlProps<TValue extends string> {
  value: TValue | null;
  onValueChange: (value: TValue) => void;
  options: SegmentedControlOption<TValue>[];
  ariaLabel: string;
  error?: string;
  disabled?: boolean;
  classNames?: SegmentedControlClassNames;
}

export function SegmentedControl<TValue extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  error,
  disabled,
  classNames,
}: SegmentedControlProps<TValue>) {
  const errorId = useId();
  const groupValue = value === null ? [] : [value];
  const activeIndex = options.findIndex((option) => option.value === value);

  function handleValueChange(nextValueList: TValue[]) {
    const [nextValue] = nextValueList;
    if (nextValue) onValueChange(nextValue);
  }

  return (
    <>
      <ToggleGroup
        value={groupValue}
        onValueChange={handleValueChange}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={error ? errorId : undefined}
        className={generateClassNames(classNames?.root, styles.root)}
      >
        {activeIndex !== -1 && (
          <span
            aria-hidden
            className={generateClassNames(classNames?.indicator, styles.indicator)}
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
        )}

        {options.map((option) => (
          <Toggle
            key={option.value}
            value={option.value}
            className={generateClassNames(classNames?.item, styles.item)}
          >
            <span className={styles.label}>{option.label}</span>
          </Toggle>
        ))}
      </ToggleGroup>

      {error && (
        <span id={errorId} role="alert" className={classNames?.error}>
          {error}
        </span>
      )}
    </>
  );
}
