import type { TourCategoryResponse } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import styles from './tour-category-tree-item.module.css';

interface TourCategoryTreeItemProps {
  tourCategory: FlatTreeNode<TreeNode<TourCategoryResponse>>;
  isSelected: boolean;
}

export function TourCategoryTreeItem({ tourCategory, isSelected }: TourCategoryTreeItemProps) {
  return (
    <li aria-level={tourCategory.depth + 1} className={styles.row}>
      <Link
        href={`/tour-categories?id=${tourCategory.id}` as Route}
        aria-current={isSelected ? 'page' : undefined}
        className={generateClassNames(styles.card, isSelected ? styles.selected : undefined)}
        style={{ marginInlineStart: `${tourCategory.depth}rem` }}
      >
        <span className={styles.title}>{tourCategory.title}</span>
      </Link>
    </li>
  );
}
