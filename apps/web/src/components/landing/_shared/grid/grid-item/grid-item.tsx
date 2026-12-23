import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './grid-item.module.css';

export interface GridItemClassNames {
  root?: string;
  topSection?: string;
  bottomSection?: string;
}

interface GridItemProps {
  href: string;
  imageUrl: string | null;
  imageAlt: string;
  children: ReactNode;
  classNames?: GridItemClassNames;
}

export function GridItem({ href, imageUrl, imageAlt, children, classNames }: GridItemProps) {
  return (
    <Link
      href={href as Route}
      className={generateClassNames(classNames?.root, styles.gridItem)}
    >
      <div className={generateClassNames(classNames?.topSection, styles.topSection)}>
        <Image
          fill
          sizes="(max-width: 992px) 50vw, (max-width: 1200px) 25vw, 277px"
          src={imageUrl || '/images/image-placeholder.png'}
          alt={imageAlt}
          placeholder={IMAGE_SKELETON_PLACEHOLDER}
          className={styles.image}
        />
      </div>
      <div className={generateClassNames(classNames?.bottomSection, styles.bottomSection)}>
        {children}
      </div>
    </Link>
  );
}
