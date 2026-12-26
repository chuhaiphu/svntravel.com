'use client';

import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';

import { Loader } from '@/components/primitive/loader/loader';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './button.module.css';

export type ButtonTone = 'neutral' | 'brand' | 'danger';
export type ButtonVariant = 'outline' | 'solid' | 'ghost' | 'text' | 'muted';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export type ButtonLook =
  | { tone?: 'neutral'; variant?: 'outline' | 'muted' }
  | { tone: 'brand'; variant: 'solid' | 'ghost' | 'text' }
  | { tone: 'danger'; variant?: 'outline' | 'solid' | 'ghost' };

export interface ButtonClassNames {
  button?: string;
}

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'className'> &
  ButtonLook & {
    size?: ButtonSize;
    leftSection?: ReactNode;
    isLoading?: boolean;
    classNames?: ButtonClassNames;
  };

const TONE_CLASS: Record<ButtonTone, string> = {
  neutral: styles.neutral,
  brand: styles.brand,
  danger: styles.danger,
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  outline: styles.outline,
  solid: styles.solid,
  ghost: styles.ghost,
  text: styles.text,
  muted: styles.muted,
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
  icon: styles.icon,
};

export function Button({
  tone = 'neutral',
  variant = 'outline',
  size = 'md',
  leftSection,
  isLoading = false,
  classNames,
  children,
  type = 'button',
  onClick,
  ...buttonProps
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (isLoading) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
  }

  // In a button without text, the loader replaces the icon, so the button keeps its width.
  const isIconReplaced = isLoading && children === undefined;

  return (
    <button
      type={type}
      className={generateClassNames(
        classNames?.button,
        styles.button,
        SIZE_CLASS[size],
        VARIANT_CLASS[variant],
        TONE_CLASS[tone],
      )}
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      {...buttonProps}
      onClick={handleClick}
    >
      {!isIconReplaced && leftSection}
      {children !== undefined && <span className={styles.label}>{children}</span>}
      {isLoading && <Loader />}
    </button>
  );
}
