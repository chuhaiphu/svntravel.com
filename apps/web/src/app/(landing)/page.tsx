import type { Metadata } from 'next';

import { getSiteSettingApiPublic } from '@/apis/site-setting-apis';
import {
  FALLBACK_SEO_DESCRIPTION,
  FALLBACK_SITE_NAME,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';

import styles from './page.module.css';

export async function generateMetadata(): Promise<Metadata> {
  const siteSettingResponse = await getSiteSettingApiPublic();
  const siteSetting = siteSettingResponse.data;

  const siteName = siteSetting?.siteName || FALLBACK_SITE_NAME;
  const seoTitle = siteSetting?.seoTitle || FALLBACK_SITE_NAME;
  const description = siteSetting?.seoDescription || FALLBACK_SEO_DESCRIPTION;
  const firstBanner = siteSetting?.banners[0];

  return {
    title: seoTitle,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      siteName,
      url: '/',
      title: seoTitle,
      description,
      images: firstBanner ? [firstBanner.imageUrl] : [],
    },
    alternates: { canonical: '/' },
  };
}

export default async function HomePage() {
  const siteSettingResponse = await getSiteSettingApiPublic();
  const siteSetting = siteSettingResponse.data;

  const siteName = siteSetting?.siteName || FALLBACK_SITE_NAME;

  return (
    <div className={styles.homePage}>
      <h1 className={styles.title}>{siteName}</h1>
      <p className={styles.message}>Our website is under construction.</p>
    </div>
  );
}
