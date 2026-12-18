import type { MenuTreeResponse } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';

import styles from './menu-tree-item.module.css';

interface MenuTreeItemProps {
  menu: FlatTreeNode<MenuTreeResponse>;
  isSelected: boolean;
}

export function MenuTreeItem({ menu, isSelected }: MenuTreeItemProps) {
  return (
    <li aria-level={menu.depth + 1} className={styles.row}>
      <Link
        href={`/menus?id=${menu.id}` as Route}
        aria-current={isSelected ? 'page' : undefined}
        className={generateClassNames(styles.card, isSelected ? styles.selected : undefined)}
        style={{ marginInlineStart: `${menu.depth}rem` }}
      >
        <span className={styles.title}>{menu.title}</span>
      </Link>
    </li>
  );
}
