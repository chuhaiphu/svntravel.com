import type { Route } from 'next';
import Link from 'next/link';

import styles from './category-nav.module.css';

export interface CategoryNavClassNames {
  root?: string;
}

interface CategoryNavProps {
  ariaLabel: string;
  categoriesPath: string;
  categoryList: { id: string; title: string; slug: string }[];
  classNames?: CategoryNavClassNames;
}

export function CategoryNav({
  ariaLabel,
  categoriesPath,
  categoryList,
  classNames,
}: CategoryNavProps) {
  if (categoryList.length === 0) return null;

  return (
    <nav aria-label={ariaLabel} className={classNames?.root}>
      <ul className={styles.list}>
        {categoryList.map((category) => (
          <li key={category.id}>
            <Link href={`${categoriesPath}/${category.slug}` as Route} className={styles.link}>
              {category.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
