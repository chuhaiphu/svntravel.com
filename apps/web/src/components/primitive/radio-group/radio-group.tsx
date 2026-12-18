'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup as BaseUiRadioGroup } from '@base-ui/react/radio-group';
import { useId, type ReactNode } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './radio-group.module.css';

export interface RadioGroupOption<TValue extends string> {
  value: TValue;
  label: string;
  hint?: ReactNode;
}

export interface RadioGroupClassNames {
  root?: string;
  item?: string;
  error?: string;
}

export interface RadioGroupProps<TValue extends string> {
  value: TValue | null;
  onValueChange: (value: TValue) => void;
  options: RadioGroupOption<TValue>[];
  ariaLabel: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  classNames?: RadioGroupClassNames;
}

export function RadioGroup<TValue extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  error,
  required,
  disabled,
  classNames,
}: RadioGroupProps<TValue>) {
  const errorId = useId();

  function handleValueChange(nextValue: TValue | null) {
    if (nextValue !== null) onValueChange(nextValue);
  }

  return (
    <>
      <BaseUiRadioGroup
        value={value}
        onValueChange={handleValueChange}
        required={required}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={error ? errorId : undefined}
        className={generateClassNames(classNames?.root, styles.root)}
      >
        {options.map((option) => (
          <div key={option.value} className={generateClassNames(classNames?.item, styles.item)}>
            <label className={styles.option}>
              <Radio.Root value={option.value} className={styles.radio}>
                <Radio.Indicator className={styles.indicator} />
              </Radio.Root>
              <span className={styles.label}>{option.label}</span>
            </label>

            {option.hint && (
              <Hint ariaLabel={`Explain the ${option.label} option`}>{option.hint}</Hint>
            )}
          </div>
        ))}
      </BaseUiRadioGroup>

      {error && (
        <span id={errorId} role="alert" className={classNames?.error}>
          {error}
        </span>
      )}
    </>
  );
}
