import type { SiteSettingResponse } from '@svntravel/contract';
import { Suspense, type ReactNode } from 'react';

import { SITE_BASE_URL } from '@/constants/app-constants';
import { FALLBACK_SITE_NAME } from '@/constants/site-setting-constants';

import styles from './landing-layout-content.module.css';
import { MaintenanceGate } from './maintenance-gate/maintenance-gate';
import { MaintenanceScreen } from './maintenance-screen/maintenance-screen';

interface LandingLayoutContentProps {
  children: ReactNode;
  siteSetting: SiteSettingResponse | undefined;
}

export function LandingLayoutContent({ children, siteSetting }: LandingLayoutContentProps) {
  const siteName = siteSetting?.siteName || FALLBACK_SITE_NAME;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    alternateName: 'SVN Travel',
    url: `${SITE_BASE_URL}/`,
  };

  const landingShell = (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      {children}
    </main>
  );

  return (
    <div className={styles.landingLayout}>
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
