'use client';

import { useId, type ComponentPropsWithRef } from 'react';

import { RequiredMark } from '@/components/primitive/required-mark/required-mark';

export interface TextareaClassNames {
  wrapper?: string;
  label?: string;
  input?: string;
  error?: string;
}

export interface TextareaProps extends Omit<
  ComponentPropsWithRef<'textarea'>,
  'className' | 'placeholder'
> {
  label?: string;
  error?: string;
  classNames?: TextareaClassNames;
}

export function Textarea({
  label,
  error,
  classNames,
  id,
  required,
  ...textareaProps
}: TextareaProps) {
  const reactId = useId();

  const textareaId = id ?? reactId;
  const errorId = `${textareaId}-error`;

  return (
    <div className={classNames?.wrapper}>
      {label && (
        <label htmlFor={textareaId} className={classNames?.label}>
          {label}
          {required && <RequiredMark />}
        </label>
      )}

      <textarea
        id={textareaId}
        className={classNames?.input}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...textareaProps}
      />

      {error && (
        <span id={errorId} role="alert" className={classNames?.error}>
          {error}
        </span>
      )}
    </div>
  );
}
