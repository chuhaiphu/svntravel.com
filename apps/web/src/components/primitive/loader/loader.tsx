import type { ReactNode } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './loader.module.css';

export type LoaderSize = 'sm' | 'md' | 'lg';

export interface LoaderClassNames {
  root?: string;
  ring?: string;
  mark?: string;
}

export interface LoaderProps {
  // The size of a loader that stands alone in a region.
  // Omit it inside a control or a line of text,
  // where the loader is as tall as the text and takes its colour.
  size?: LoaderSize;
  // Drawn in the middle of the ring.
  mark?: ReactNode;
  classNames?: LoaderClassNames;
}

const SIZE_CLASS: Record<LoaderSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

export function Loader({ size, mark, classNames }: LoaderProps) {
  const sizeClassName = size ? SIZE_CLASS[size] : undefined;

  return (
    <span
      aria-hidden="true"
      className={generateClassNames(classNames?.root, styles.root, sizeClassName)}
    >
      <span className={generateClassNames(classNames?.ring, styles.ring)} />
      {mark && (
        <span className={generateClassNames(classNames?.mark, styles.mark)}>{mark}</span>
      )}
    </span>
  );
}
