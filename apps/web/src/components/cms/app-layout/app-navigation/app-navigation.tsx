'use client';

import { PERMISSION_ACTION } from '@svntravel/permission';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';

import {
  CMS_NAV_ENTRIES,
  type NavEntry,
  type NavItem,
  type NavSection,
} from '@/constants/navigation-constants';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { isPathUnderPrefix } from '@/utils/predicate/is-path-under-prefix';

import styles from './app-navigation.module.css';

function isNavSection(entry: NavEntry): entry is NavSection {
  return 'items' in entry;
}

interface AppNavigationProps {
  onNavigate?: () => void;
}

export function AppNavigation({ onNavigate }: AppNavigationProps) {
  const { can } = useCurrentActorContext();
  const pathname = usePathname();

  const generateVisibleNavItem = (item: NavItem): NavItem | null => {
    const canRead = !item.resource || can(PERMISSION_ACTION.READ, item.resource);
    if (!canRead) return null;

    return item;
  };

  const visibleEntryList: NavEntry[] = [];
  const visibleNavItemList: NavItem[] = [];

  for (const entry of CMS_NAV_ENTRIES) {
    if (isNavSection(entry)) {
      const visibleItemList = entry.items
        .map(generateVisibleNavItem)
        .filter((item) => item !== null);

      if (visibleItemList.length > 0) {
        visibleEntryList.push({ ...entry, items: visibleItemList });
        visibleNavItemList.push(...visibleItemList);
      }
    } else {
      const visibleItem = generateVisibleNavItem(entry);

      if (visibleItem) {
        visibleEntryList.push(visibleItem);
        visibleNavItemList.push(visibleItem);
      }
    }
  }

  // When one link's href is the prefix of another's, the longest matching href wins.
  let activeHref: string | null = null;

  for (const { href } of visibleNavItemList) {
    const isPathnameUnderHref = isPathUnderPrefix(pathname, href);
    if (!isPathnameUnderHref) continue;

    const isLongerThanActiveHref = activeHref === null || href.length > activeHref.length;
    if (isLongerThanActiveHref) activeHref = href;
  }

  // `page` marks the link to the page itself, and `true` marks the link a detail page sits under.
  const activeLinkAriaCurrent = activeHref === pathname ? 'page' : 'true';

  const visibleSectionList = visibleEntryList.filter(isNavSection);

  const activeSection = visibleSectionList.find((section) =>
    section.items.some((item) => item.href === activeHref),
  );
  const activeSectionId = activeSection?.id;

  const [expandedSectionIdSet, setExpandedSectionIdSet] = useState<Set<string>>(
    () => new Set(activeSectionId ? [activeSectionId] : []),
  );

  const [previousActiveSectionId, setPreviousActiveSectionId] = useState(activeSectionId);

  if (activeSectionId !== previousActiveSectionId) {
    setPreviousActiveSectionId(activeSectionId);

    if (activeSectionId) {
      setExpandedSectionIdSet((currentSet) => {
        const nextSet = new Set(currentSet);
        nextSet.add(activeSectionId);
        return nextSet;
      });
    }
  }

  const toggleSection = (sectionId: string) => {
    setExpandedSectionIdSet((currentSet) => {
      const nextSet = new Set(currentSet);

      if (nextSet.has(sectionId)) {
        nextSet.delete(sectionId);
      } else {
        nextSet.add(sectionId);
      }

      return nextSet;
    });
  };

  return (
    <nav className={styles.nav}>
      {visibleEntryList.map((entry) => {
        if (isNavSection(entry)) {
          const { id, heading, icon: SectionIcon, items } = entry;
          const isExpanded = expandedSectionIdSet.has(id);
          const hasActiveItem = id === activeSectionId;

          return (
            <div key={id} className={styles.section}>
              <button
                type="button"
                aria-expanded={isExpanded}
                className={generateClassNames(
                  styles.heading,
                  hasActiveItem && styles.headingActive,
                )}
                onClick={() => toggleSection(id)}
              >
                <SectionIcon className={styles.headingIcon} aria-hidden />
                <span className={styles.label}>{heading}</span>
                {hasActiveItem && <span className={styles.activeDot} aria-hidden />}
                <LuChevronDown className={styles.chevron} aria-hidden />
              </button>

              <div className={styles.items} inert={!isExpanded}>
                <div className={styles.itemsInner}>
                  {items.map(({ href, label, icon: Icon }) => {
                    const isActive = href === activeHref;

                    return (
                      <Link
                        key={href}
                        href={href as Route}
                        aria-current={isActive ? activeLinkAriaCurrent : undefined}
                        className={generateClassNames(
                          styles.link,
                          isActive && styles.linkActive,
                        )}
                        onNavigate={onNavigate}
                      >
                        {Icon && <Icon className={styles.icon} aria-hidden />}
                        <span className={styles.label}>{label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        }

        const { href, label, icon: Icon } = entry;
        const isActive = href === activeHref;

        return (
          <Link
            key={href}
            href={href as Route}
            aria-current={isActive ? activeLinkAriaCurrent : undefined}
            className={generateClassNames(styles.heading, isActive && styles.headingLinkActive)}
            onNavigate={onNavigate}
          >
            {Icon && <Icon className={styles.headingIcon} aria-hidden />}
            <span className={styles.label}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
