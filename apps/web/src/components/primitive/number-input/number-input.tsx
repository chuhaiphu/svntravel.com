'use client';

import { NumberField as BaseUiNumberField } from '@base-ui/react/number-field';
import { useId, type ReactNode } from 'react';
import { LuMinus, LuPlus } from 'react-icons/lu';

import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './number-input.module.css';

export type NumberInputFormat = 'integer' | 'decimal';

const FORMAT_OPTIONS: Record<NumberInputFormat, Intl.NumberFormatOptions> = {
  integer: { maximumFractionDigits: 0 },
  decimal: { maximumFractionDigits: 2, useGrouping: false },
};

const INPUT_MODE: Record<NumberInputFormat, 'numeric' | 'decimal'> = {
  integer: 'numeric',
  decimal: 'decimal',
};

export interface NumberInputClassNames {
  wrapper?: string;
  label?: string;
  field?: string;
  group?: string;
  decrement?: string;
  input?: string;
  increment?: string;
  error?: string;
}

export type NumberInputLabel =
  { label: string; ariaLabel?: never } | { label?: never; ariaLabel: string };

type NumberInputStepper =
  | { hasStepper?: false; min?: never; max?: never }
  | { hasStepper: true; min: number; max?: number };

type NumberInputProps = NumberInputLabel &
  NumberInputStepper & {
    id?: string;
    value: number | null;
    onValueChange: (value: number | null) => void;
    onValueCommitted?: (value: number | null) => void;
    format: NumberInputFormat;
    placeholder?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    adornment?: ReactNode;
    classNames?: NumberInputClassNames;
  };

export function NumberInput({
  label,
  ariaLabel,
  hasStepper,
  min,
  max,
  id,
  value,
  onValueChange,
  onValueCommitted,
  format,
  placeholder,
  error,
  required,
  disabled,
  adornment,
  classNames,
}: NumberInputProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  const errorId = `${inputId}-error`;
  const fieldLabel = label ?? ariaLabel;

  const input = (
    <BaseUiNumberField.Input
      aria-label={ariaLabel}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      inputMode={INPUT_MODE[format]}
      placeholder={placeholder}
      className={generateClassNames(styles.input, classNames?.input)}
    />
  );

  let control: ReactNode = input;
  if (hasStepper)
    control = (
      <BaseUiNumberField.Group className={generateClassNames(styles.group, classNames?.group)}>
        <BaseUiNumberField.Decrement
          aria-label={`Decrease ${fieldLabel}`}
          className={generateClassNames(styles.decrement, classNames?.decrement)}
        >
          <LuMinus aria-hidden />
        </BaseUiNumberField.Decrement>
        {input}
        <BaseUiNumberField.Increment
          aria-label={`Increase ${fieldLabel}`}
          className={generateClassNames(styles.increment, classNames?.increment)}
        >
          <LuPlus aria-hidden />
        </BaseUiNumberField.Increment>
      </BaseUiNumberField.Group>
    );

  return (
    <div className={classNames?.wrapper}>
      {label && (
        <label htmlFor={inputId} className={classNames?.label}>
          {label}
          {required && <RequiredMark />}
        </label>
      )}

      <BaseUiNumberField.Root
        id={inputId}
        value={value}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
        format={FORMAT_OPTIONS[format]}
        locale="en-US"
        min={min}
        max={max}
        allowOutOfRange
        required={required}
        disabled={disabled}
        className={classNames?.field}
      >
        {control}
        {adornment}
      </BaseUiNumberField.Root>

      {error && (
        <span id={errorId} role="alert" className={classNames?.error}>
          {error}
        </span>
      )}
    </div>
  );
}
