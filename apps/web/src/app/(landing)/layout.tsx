import '../global.css';

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { getImageProps } from 'next/image';
import type { ReactNode } from 'react';

import { getMenusApiPublic } from '@/apis/menu-apis';
import { getSiteSettingApiPublic } from '@/apis/site-setting-apis';
import { LandingLayoutContent } from '@/components/landing/landing-layout/landing-layout-content';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { FALLBACK_SITE_NAME } from '@/constants/site-setting-constants';

import styles from './layout.module.css';

const FAVICON_SIZE_PX = 48;

// The vietnamese subset holds the ₫ sign of the tour prices.
const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export async function generateMetadata(): Promise<Metadata> {
  const siteSettingResponse = await getSiteSettingApiPublic();
  const siteSetting = siteSettingResponse.data;

  const siteName = siteSetting?.siteName || FALLBACK_SITE_NAME;
  const faviconUrl = siteSetting?.faviconUrl;
  const faviconImageProps = faviconUrl
    ? getImageProps({
        src: faviconUrl,
        alt: '',
        width: FAVICON_SIZE_PX,
        height: FAVICON_SIZE_PX,
      }).props
    : null;

  return {
    metadataBase: new URL(SITE_BASE_URL),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    applicationName: siteName,
    icons: faviconImageProps ? { icon: faviconImageProps.src } : null,
    robots: { 'max-image-preview': 'large' },
  };
}

interface LandingLayoutProps {
  children: ReactNode;
}

export default async function LandingLayout({ children }: LandingLayoutProps) {
  const [siteSettingResponse, menusResponse] = await Promise.all([
    getSiteSettingApiPublic(),
    getMenusApiPublic(),
  ]);

  return (
    <html lang="en" className={inter.className}>
      <body>
        <div className={styles.root}>
          <LandingLayoutContent
            siteSetting={siteSettingResponse.data}
            menuList={menusResponse.data ?? []}
          >
            {children}
          </LandingLayoutContent>
        </div>
      </body>
    </html>
  );
}
