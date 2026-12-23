'use client';

import type { ReactNode } from 'react';

import { useWindowScrollY } from '@/hooks/use-window-scroll-y';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './sticky-header.module.css';

const SCROLLED_THRESHOLD_PX = 10;

interface StickyHeaderProps {
  children: ReactNode;
}

export function StickyHeader({ children }: StickyHeaderProps) {
  const isScrolled = useWindowScrollY() > SCROLLED_THRESHOLD_PX;

  return (
    <header
      className={generateClassNames(
        styles.stickyHeader,
        isScrolled ? styles.scrolled : undefined,
      )}
    >
      {children}
    </header>
  );
}
