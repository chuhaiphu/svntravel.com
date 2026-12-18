import type { ReactNode } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './badge.module.css';

// A status or label.
// `tone` picks the colour family and `variant` the visual style, as Radix Themes' Badge does.
// `solid` and `outline` exist in the brand tone only.
export type BadgeTone = 'neutral' | 'success' | 'brand' | 'warning' | 'danger';
export type BadgeVariant = 'soft' | 'solid' | 'outline';

type BadgeProps = { children: ReactNode } & (
  { tone?: BadgeTone; variant?: 'soft' } | { tone: 'brand'; variant: 'solid' | 'outline' }
);

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: styles.neutral,
  success: styles.success,
  brand: styles.brand,
  warning: styles.warning,
  danger: styles.danger,
};

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  soft: styles.soft,
  solid: styles.solid,
  outline: styles.outline,
};

export function Badge({ children, tone = 'neutral', variant = 'soft' }: BadgeProps) {
  return (
    <span
      className={generateClassNames(styles.badge, VARIANT_CLASS[variant], TONE_CLASS[tone])}
    >
      <span className={styles.label}>{children}</span>
    </span>
  );
}
