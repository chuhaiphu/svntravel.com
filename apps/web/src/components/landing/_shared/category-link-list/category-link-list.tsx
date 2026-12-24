import type { Route } from 'next';
import Link from 'next/link';
import { IoPricetagOutline } from 'react-icons/io5';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './category-link-list.module.css';

export interface CategoryLinkListClassNames {
  root?: string;
}

interface CategoryLinkListProps {
  categoriesPath: string;
  categoryList: { id: string; title: string; slug: string }[];
  classNames?: CategoryLinkListClassNames;
}

export function CategoryLinkList({
  categoriesPath,
  categoryList,
  classNames,
}: CategoryLinkListProps) {
  if (categoryList.length === 0) return null;

  return (
    <div className={generateClassNames(classNames?.root, styles.categoryLinkList)}>
      <IoPricetagOutline aria-hidden className={styles.icon} />
      <ul className={styles.list}>
        {categoryList.map((category, index) => (
          <li key={category.id} className={styles.item}>
            <Link href={`${categoriesPath}/${category.slug}` as Route} className={styles.link}>
              {category.title}
            </Link>
            {index < categoryList.length - 1 && ', '}
          </li>
        ))}
      </ul>
    </div>
  );
}
