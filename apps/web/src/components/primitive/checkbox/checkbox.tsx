'use client';

import { Checkbox as BaseUiCheckbox } from '@base-ui/react/checkbox';
import type { ReactNode } from 'react';
import { LuCheck, LuMinus } from 'react-icons/lu';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './checkbox.module.css';

export interface CheckboxClassNames {
  wrapper?: string;
  box?: string;
}

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  id?: string;
  indeterminate?: boolean;
  disabled?: boolean;
  classNames?: CheckboxClassNames;
}

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  id,
  indeterminate,
  disabled,
  classNames,
}: CheckboxProps) {
  return (
    <label className={generateClassNames(classNames?.wrapper, styles.wrapper)}>
      <BaseUiCheckbox.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        indeterminate={indeterminate}
        disabled={disabled}
        className={generateClassNames(classNames?.box, styles.box)}
      >
        <BaseUiCheckbox.Indicator className={styles.indicator}>
          {indeterminate ? <LuMinus aria-hidden /> : <LuCheck aria-hidden />}
        </BaseUiCheckbox.Indicator>
      </BaseUiCheckbox.Root>
      {label}
    </label>
  );
}
