import type { MenuTreeResponse, SiteSettingResponse } from '@svntravel/contract';
import { Suspense, type ReactNode } from 'react';

import { Toast } from '@/components/primitive/toast/toast';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { FALLBACK_SITE_NAME } from '@/constants/site-setting-constants';
import { ProvinceFilterTransitionProvider } from '@/providers/landing/province-filter-transition-provider';
import { ToastProvider } from '@/providers/toast-provider';

import { Footer } from './footer/footer';
import { Header } from './header/header';
import styles from './landing-layout-content.module.css';
import { MaintenanceGate } from './maintenance-gate/maintenance-gate';
import { MaintenanceScreen } from './maintenance-screen/maintenance-screen';

interface LandingLayoutContentProps {
  children: ReactNode;
  siteSetting: SiteSettingResponse | undefined;
  menuList: MenuTreeResponse[];
}

export function LandingLayoutContent({
  children,
  siteSetting,
  menuList,
}: LandingLayoutContentProps) {
  const siteName = siteSetting?.siteName || FALLBACK_SITE_NAME;
  const socialList = siteSetting?.socials ?? [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    alternateName: 'Svntravel',
    url: `${SITE_BASE_URL}/`,
  };

  const landingShell = (
    <ToastProvider>
      <ProvinceFilterTransitionProvider>
        <Header
          logoUrl={siteSetting?.logoUrl ?? null}
          siteName={siteName}
          socialList={socialList}
          menuList={menuList}
        />
        <main id="main-content" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </ProvinceFilterTransitionProvider>
      <Footer socialList={socialList} />
      <Toast closeLabel="Close" />
    </ToastProvider>
  );

  return (
    <div className={styles.landingLayout}>
      <a href="#main-content" className={styles.skipLink}>
        <span className={styles.label}>Skip to content</span>
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {siteSetting?.maintenanceMode ? (
        <Suspense fallback={<MaintenanceScreen />}>
          <MaintenanceGate>{landingShell}</MaintenanceGate>
        </Suspense>
      ) : (
        landingShell
      )}
    </div>
  );
}
