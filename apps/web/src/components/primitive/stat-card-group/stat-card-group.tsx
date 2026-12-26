import type { ReactNode } from 'react';

import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './stat-card-group.module.css';

export type StatCardGroupVariant = 'cards' | 'strip';

const VARIANT_CLASS: Record<StatCardGroupVariant, string> = {
  cards: styles.cards,
  strip: styles.strip,
};

export interface StatCardGroupProps {
  ariaLabel: string;
  variant?: StatCardGroupVariant;
  isLoading?: boolean;
  children: ReactNode;
}

export function StatCardGroup({
  ariaLabel,
  variant = 'cards',
  isLoading,
  children,
}: StatCardGroupProps) {
  return (
    <div role="group" aria-label={ariaLabel} className={styles.root}>
      <LoadingRegion
        isLoading={isLoading}
        loader={null}
        classNames={{ overlay: styles.loadingOverlay }}
      >
        <dl className={generateClassNames(styles.group, VARIANT_CLASS[variant])}>{children}</dl>
      </LoadingRegion>
    </div>
  );
}

export interface StatCardProps {
  label: string;
  value: string;
  helpText?: ReactNode;
}

export function StatCard({ label, value, helpText }: StatCardProps) {
  return (
    <div className={styles.card}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{value}</dd>
      {helpText && <dd className={styles.helpText}>{helpText}</dd>}
    </div>
  );
}
