import type { TourCategoryResponse } from '@svntravel/contract';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import styles from './tour-category-tree-item.module.css';

interface TourCategoryTreeItemProps {
  tourCategory: FlatTreeNode<TreeNode<TourCategoryResponse>>;
  isSelected: boolean;
  // True while the category on screen is being saved.
  isLocked: boolean;
  onSelect: (tourCategoryId: string) => void;
}

export function TourCategoryTreeItem({
  tourCategory,
  isSelected,
  isLocked,
  onSelect,
}: TourCategoryTreeItemProps) {
  return (
    <li aria-level={tourCategory.depth + 1} className={styles.row}>
      <button
        type="button"
        aria-current={isSelected || undefined}
        disabled={isLocked}
        onClick={() => onSelect(tourCategory.id)}
        className={generateClassNames(styles.card, isSelected ? styles.selected : undefined)}
        style={{ marginInlineStart: `${tourCategory.depth}rem` }}
      >
        <span className={styles.title}>{tourCategory.title}</span>
      </button>
    </li>
  );
}
