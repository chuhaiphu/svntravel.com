import type { ReactNode } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './grid.module.css';

export interface GridClassNames {
  root?: string;
}

interface GridProps {
  children: ReactNode;
  classNames?: GridClassNames;
}

export function Grid({ children, classNames }: GridProps) {
  return <div className={generateClassNames(classNames?.root, styles.grid)}>{children}</div>;
}
