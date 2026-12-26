import type { ArticleCategoryResponse } from '@svntravel/contract';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import styles from './article-category-tree-item.module.css';

interface ArticleCategoryTreeItemProps {
  articleCategory: FlatTreeNode<TreeNode<ArticleCategoryResponse>>;
  isSelected: boolean;
  // True while the category on screen is being saved.
  isLocked: boolean;
  onSelect: (articleCategoryId: string) => void;
}

export function ArticleCategoryTreeItem({
  articleCategory,
  isSelected,
  isLocked,
  onSelect,
}: ArticleCategoryTreeItemProps) {
  return (
    <li aria-level={articleCategory.depth + 1} className={styles.row}>
      <button
        type="button"
        aria-current={isSelected || undefined}
        disabled={isLocked}
        onClick={() => onSelect(articleCategory.id)}
        className={generateClassNames(styles.card, isSelected ? styles.selected : undefined)}
        style={{ marginInlineStart: `${articleCategory.depth}rem` }}
      >
        <span className={styles.title}>{articleCategory.title}</span>
      </button>
    </li>
  );
}
