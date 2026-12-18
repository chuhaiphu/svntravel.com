'use client';

import { Switch as BaseUiSwitch } from '@base-ui/react/switch';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './switch.module.css';

export interface SwitchClassNames {
  root?: string;
}

export interface SwitchProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
  classNames?: SwitchClassNames;
}

export function Switch({
  id,
  checked,
  onCheckedChange,
  ariaLabel,
  disabled,
  classNames,
}: SwitchProps) {
  return (
    <BaseUiSwitch.Root
      id={id}
      nativeButton
      render={<button type="button" />}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={ariaLabel}
      className={generateClassNames(classNames?.root, styles.root)}
    >
      <BaseUiSwitch.Thumb className={styles.thumb} />
    </BaseUiSwitch.Root>
  );
}
