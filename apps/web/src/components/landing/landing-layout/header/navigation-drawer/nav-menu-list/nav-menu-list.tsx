'use client';

import type { MenuTreeResponse } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import { parseNavHref } from '@/utils/parser/parse-nav-href';
import { isMailtoOrTelUrl } from '@/utils/predicate/is-mailto-or-tel-url';
import { isOffSiteUrl } from '@/utils/predicate/is-off-site-url';

import styles from './nav-menu-list.module.css';

function narrowMenuTreeList(
  menuList: MenuTreeResponse[],
  normalizedTerm: string,
): MenuTreeResponse[] {
  return menuList.flatMap((menu) => {
    // A matched item keeps all its children, so a parent stays a toggle while searching.
    if (menu.title.toLowerCase().includes(normalizedTerm)) return [menu];

    const childList = narrowMenuTreeList(menu.children, normalizedTerm);
    return childList.length > 0 ? [{ ...menu, children: childList }] : [];
  });
}

function isActiveMenu(menu: MenuTreeResponse, pathname: string): boolean {
  return menu.children.length > 0
    ? menu.children.some((child) => isActiveMenu(child, pathname))
    : parseNavHref(menu.customUrl) === pathname;
}

function generateActiveParentIdList(menuList: MenuTreeResponse[], pathname: string): string[] {
  return menuList.flatMap((menu) =>
    menu.children.length > 0 && isActiveMenu(menu, pathname)
      ? [menu.id, ...generateActiveParentIdList(menu.children, pathname)]
      : [],
  );
}

interface NavMenuListProps {
  menuList: MenuTreeResponse[];
  searchTerm: string;
  onNavigate: () => void;
}

export function NavMenuList({ menuList, searchTerm, onNavigate }: NavMenuListProps) {
  const pathname = usePathname();

  // The drawer unmounts this list on close, so each open starts from the current page.
  const [expandedMenuIdSet, setExpandedMenuIdSet] = useState<Set<string>>(
    () => new Set(generateActiveParentIdList(menuList, pathname)),
  );

  const normalizedTerm = searchTerm.trim().toLowerCase();
  const isSearching = normalizedTerm !== '';
  const narrowedMenuList = narrowMenuTreeList(menuList, normalizedTerm);

  function toggleMenu(menuId: string) {
    setExpandedMenuIdSet((currentSet) => {
      const nextSet = new Set(currentSet);

      if (nextSet.has(menuId)) {
        nextSet.delete(menuId);
      } else {
        nextSet.add(menuId);
      }

      return nextSet;
    });
  }

  function renderLink(href: string, label: string) {
    if (isMailtoOrTelUrl(href)) {
      return (
        <a href={href} className={styles.link}>
          <span className={styles.label}>{label}</span>
        </a>
      );
    }

    if (isOffSiteUrl(href)) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
          <span className={styles.label}>{label}</span>
        </a>
      );
    }

    return (
      <Link
        href={href as Route}
        aria-current={href === pathname ? 'page' : undefined}
        onNavigate={onNavigate}
        className={styles.link}
      >
        <span className={styles.label}>{label}</span>
      </Link>
    );
  }

  function renderMenuItem(menu: MenuTreeResponse) {
    if (menu.children.length === 0) {
      const href = parseNavHref(menu.customUrl);

      return <li key={menu.id}>{renderLink(href, menu.title)}</li>;
    }

    const isExpanded = isSearching || expandedMenuIdSet.has(menu.id);
    const isActive = isActiveMenu(menu, pathname);

    return (
      <li key={menu.id}>
        <button
          type="button"
          aria-expanded={isExpanded}
          className={generateClassNames(
            styles.link,
            styles.toggle,
            isActive && styles.linkActive,
          )}
          onClick={() => toggleMenu(menu.id)}
        >
          <span className={styles.label}>{menu.title}</span>
          <LuChevronDown className={styles.chevron} aria-hidden />
        </button>

        <div className={styles.collapse} inert={!isExpanded}>
          <ul className={styles.childList}>{menu.children.map(renderMenuItem)}</ul>
        </div>
      </li>
    );
  }

  if (narrowedMenuList.length === 0) {
    return <p className={styles.empty}>No matching items</p>;
  }

  return <ul className={styles.list}>{narrowedMenuList.map(renderMenuItem)}</ul>;
}
