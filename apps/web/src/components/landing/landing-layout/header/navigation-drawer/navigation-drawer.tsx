'use client';

import type { MenuTreeResponse, SiteSettingSocialResponse } from '@svntravel/contract';
import { useState } from 'react';
import { LuSearch } from 'react-icons/lu';

import { SocialLinkList } from '@/components/landing/landing-layout/social-link-list/social-link-list';
import { MenuSquareIcon } from '@/components/primitive/icon/menu-square-icon';
import { SideDrawer } from '@/components/primitive/side-drawer/side-drawer';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { SITE_HOST } from '@/constants/app-constants';

import { NavMenuList } from './nav-menu-list/nav-menu-list';
import styles from './navigation-drawer.module.css';

const DRAWER_TITLE = `${SITE_HOST.charAt(0).toUpperCase()}${SITE_HOST.slice(1)}`;

interface NavigationDrawerProps {
  menuList: MenuTreeResponse[];
  socialList: SiteSettingSocialResponse[];
}

export function NavigationDrawer({ menuList, socialList }: NavigationDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (isNextOpen) {
      setSearchTerm('');
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-label="Open menu"
        onClick={() => handleOpenChange(true)}
      >
        <MenuSquareIcon className={styles.triggerIcon} />
      </button>

      <SideDrawer
        side="right"
        open={isOpen}
        onOpenChange={handleOpenChange}
        title={DRAWER_TITLE}
        closeLabel="Close menu"
        classNames={{
          backdrop: styles.backdrop,
          popup: styles.popup,
          header: styles.header,
          title: styles.title,
          close: styles.close,
          closeIcon: styles.closeIcon,
          body: styles.body,
        }}
      >
        <TextInput
          type="search"
          aria-label="Search menu"
          placeholder="Search menu"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          adornment={<LuSearch className={styles.searchIcon} aria-hidden />}
          classNames={{ field: styles.searchField, input: styles.searchInput }}
        />

        <nav aria-label="Main menu">
          <NavMenuList
            menuList={menuList}
            searchTerm={searchTerm}
            onNavigate={() => handleOpenChange(false)}
          />
        </nav>

        <SocialLinkList
          socialList={socialList}
          classNames={{ root: styles.socialLinkList, link: styles.socialLink }}
        />
      </SideDrawer>
    </>
  );
}
