import type { Route } from 'next';
import Link from 'next/link';
import { LuArrowRight } from 'react-icons/lu';

import styles from './section-heading.module.css';

interface SectionHeadingProps {
  title: string;
  viewAllHref: Route;
}

export function SectionHeading({ title, viewAllHref }: SectionHeadingProps) {
  return (
    <div className={styles.heading}>
      <h2 className={styles.title}>{title}</h2>
      <Link href={viewAllHref} className={styles.viewAllLink}>
        View all
        <LuArrowRight className={styles.viewAllIcon} aria-hidden />
      </Link>
    </div>
  );
}
