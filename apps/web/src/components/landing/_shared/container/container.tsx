import type { ReactNode } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './container.module.css';

export type ContainerSize = 'lg' | 'xl';

const SIZE_CLASS: Record<ContainerSize, string> = {
  lg: styles.lg,
  xl: styles.xl,
};

export interface ContainerClassNames {
  root?: string;
}

export interface ContainerProps {
  size: ContainerSize;
  children: ReactNode;
  classNames?: ContainerClassNames;
}

export function Container({ size, children, classNames }: ContainerProps) {
  return (
    <div className={generateClassNames(classNames?.root, styles.container, SIZE_CLASS[size])}>
      {children}
    </div>
  );
}
