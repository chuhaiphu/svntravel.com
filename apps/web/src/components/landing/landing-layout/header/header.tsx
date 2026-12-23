import type { MenuTreeResponse, SiteSettingSocialResponse } from '@svntravel/contract';
import Image from 'next/image';
import Link from 'next/link';

import { Container } from '@/components/landing/_shared/container/container';

import styles from './header.module.css';
import { NavigationDrawer } from './navigation-drawer/navigation-drawer';
import { SiteSearch } from './site-search/site-search';
import { StickyHeader } from './sticky-header/sticky-header';

interface HeaderProps {
  logoUrl: string | null;
  siteName: string;
  socialList: SiteSettingSocialResponse[];
  menuList: MenuTreeResponse[];
}

export function Header({ logoUrl, siteName, socialList, menuList }: HeaderProps) {
  return (
    <StickyHeader>
      <Container size="xl" classNames={{ root: styles.container }}>
        <Link href="/" className={styles.logoLink} aria-label={`${siteName} - Home`}>
          {logoUrl ? (
            <span className={styles.logo}>
              <Image
                src={logoUrl}
                alt=""
                fill
                sizes="(max-width: 48rem) 9rem, 12.5rem"
                loading="eager"
                className={styles.logoImage}
              />
            </span>
          ) : (
            <span className={styles.siteName}>{siteName}</span>
          )}
        </Link>

        <Link href="#" className={styles.customizedTourLink}>
          Customized Tour
        </Link>
        <SiteSearch />
        <NavigationDrawer menuList={menuList} socialList={socialList} />
      </Container>
    </StickyHeader>
  );
}
