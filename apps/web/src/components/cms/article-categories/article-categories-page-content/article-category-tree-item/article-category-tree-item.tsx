import type { ArticleCategoryResponse, ArticleKind } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';

import { CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND } from '@/constants/article-constants';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import styles from './article-category-tree-item.module.css';

interface ArticleCategoryTreeItemProps {
  kind: ArticleKind;
  articleCategory: FlatTreeNode<TreeNode<ArticleCategoryResponse>>;
  isSelected: boolean;
}

export function ArticleCategoryTreeItem({
  kind,
  articleCategory,
  isSelected,
}: ArticleCategoryTreeItemProps) {
  return (
    <li aria-level={articleCategory.depth + 1} className={styles.row}>
      <Link
        href={
          `${CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND[kind]}?id=${articleCategory.id}` as Route
        }
        aria-current={isSelected ? 'page' : undefined}
        className={generateClassNames(styles.card, isSelected ? styles.selected : undefined)}
        style={{ marginInlineStart: `${articleCategory.depth}rem` }}
      >
        <span className={styles.title}>{articleCategory.title}</span>
      </Link>
    </li>
  );
}
