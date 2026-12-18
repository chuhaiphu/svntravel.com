import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './skeleton.module.css';

export interface SkeletonClassNames {
  skeleton?: string;
}

export interface SkeletonProps {
  classNames?: SkeletonClassNames;
}

export function Skeleton({ classNames }: SkeletonProps) {
  return (
    <span
      className={generateClassNames(classNames?.skeleton, styles.skeleton)}
      aria-hidden="true"
    />
  );
}
