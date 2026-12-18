'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

import { RequiredMark } from '@/components/primitive/required-mark/required-mark';

export interface TextInputClassNames {
  wrapper?: string;
  label?: string;
  field?: string;
  input?: string;
  error?: string;
}

// `className` is dropped from the native props on purpose.
// All styling flows through `classNames`.
export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, 'className'> {
  label?: string;
  error?: string;
  // Trailing element rendered next to the input inside `field` (e.g. the password reveal toggle).
  adornment?: ReactNode;
  classNames?: TextInputClassNames;
}

export function TextInput({
  label,
  error,
  adornment,
  classNames,
  id,
  required,
  ...inputProps
}: TextInputProps) {
  // ─── Stable ids for accessibility wiring ─────────────────────────────────────────────────────
  // Inside React, useId is generated from the “parent path” of the calling component,
  // if the client and the server tree are the same, the “parent path” will match.
  //
  // WHY need an id here:
  // 1. <label htmlFor>, <input id>, <input aria-describedby> and <span id> need a shared, unique id.
  //
  // WHY useId (not a hardcode or Math.random):
  // 1. a hardcoded id collides when the field renders twice on one page.
  // 2. a random id differs between the server-rendered HTML and the client hydration, causing a hydration mismatch.
  const reactId = useId();

  const inputId = id ?? reactId;
  const errorId = `${inputId}-error`;

  return (
    <div className={classNames?.wrapper}>
      {label && (
        <label htmlFor={inputId} className={classNames?.label}>
          {label}
          {required && <RequiredMark />}
        </label>
      )}

      <div className={classNames?.field}>
        <input
          id={inputId}
          className={classNames?.input}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {adornment}
      </div>

      {error && (
        <span id={errorId} role="alert" className={classNames?.error}>
          {error}
        </span>
      )}
    </div>
  );
}
