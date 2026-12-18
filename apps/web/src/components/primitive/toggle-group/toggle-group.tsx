'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseUiToggleGroup } from '@base-ui/react/toggle-group';
import { useId } from 'react';

import { RequiredMark } from '@/components/primitive/required-mark/required-mark';

import styles from './toggle-group.module.css';

export interface ToggleGroupOption {
  value: string;
  label: string;
  ariaLabel?: string;
}

export interface ToggleGroupClassNames {
  wrapper?: string;
  label?: string;
  error?: string;
}

export interface ToggleGroupProps {
  values: string[];
  onValuesChange: (values: string[]) => void;
  options: ToggleGroupOption[];
  label: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  classNames?: ToggleGroupClassNames;
}

export function ToggleGroup({
  values,
  onValuesChange,
  options,
  label,
  error,
  required,
  disabled,
  classNames,
}: ToggleGroupProps) {
  const labelId = useId();
  const errorId = `${labelId}-error`;

  return (
    <div className={classNames?.wrapper}>
      <span id={labelId} className={classNames?.label}>
        {label}
        {required && <RequiredMark />}
      </span>

      <BaseUiToggleGroup
        multiple
        value={values}
        onValueChange={onValuesChange}
        disabled={disabled}
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        className={styles.root}
      >
        {options.map((option) => (
          <Toggle
            key={option.value}
            value={option.value}
            aria-label={option.ariaLabel}
            className={styles.item}
          >
            <span className={styles.label}>{option.label}</span>
          </Toggle>
        ))}
      </BaseUiToggleGroup>

      {error && (
        <span id={errorId} role="alert" className={classNames?.error}>
          {error}
        </span>
      )}
    </div>
  );
}
