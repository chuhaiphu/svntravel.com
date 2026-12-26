import type { MenuTreeResponse } from '@svntravel/contract';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';

import styles from './menu-tree-item.module.css';

interface MenuTreeItemProps {
  menu: FlatTreeNode<MenuTreeResponse>;
  isSelected: boolean;
  // True while the menu item on screen is being saved.
  isLocked: boolean;
  onSelect: (menuId: string) => void;
}

export function MenuTreeItem({ menu, isSelected, isLocked, onSelect }: MenuTreeItemProps) {
  return (
    <li aria-level={menu.depth + 1} className={styles.row}>
      <button
        type="button"
        aria-current={isSelected || undefined}
        disabled={isLocked}
        onClick={() => onSelect(menu.id)}
        className={generateClassNames(styles.card, isSelected ? styles.selected : undefined)}
        style={{ marginInlineStart: `${menu.depth}rem` }}
      >
        <span className={styles.title}>{menu.title}</span>
      </button>
    </li>
  );
}
