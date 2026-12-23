import type { ReactNode, Ref } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './grid.module.css';

export interface GridClassNames {
  root?: string;
}

interface GridProps {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
  classNames?: GridClassNames;
}

export function Grid({ ref, children, classNames }: GridProps) {
  return (
    <div ref={ref} className={generateClassNames(classNames?.root, styles.grid)}>
      {children}
    </div>
  );
}
