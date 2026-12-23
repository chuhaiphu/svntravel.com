'use client';

import { useState, type ReactNode } from 'react';

import styles from './collapsible-intro.module.css';

interface CollapsibleIntroProps {
  excerpt: string;
  phoneExcerpt: string;
  children: ReactNode;
}

export function CollapsibleIntro({ excerpt, phoneExcerpt, children }: CollapsibleIntroProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {!isExpanded && (
        <>
          <span className={styles.excerpt}>{excerpt} </span>
          <span className={styles.phoneExcerpt}>{phoneExcerpt} </span>
        </>
      )}
      <div hidden={!isExpanded}>{children}</div>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className={styles.toggle}
      >
        {isExpanded ? 'less' : 'more'}
      </button>
    </>
  );
}
