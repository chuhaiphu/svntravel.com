import type { MetadataRoute } from 'next';

import { SITE_BASE_URL } from '@/constants/app-constants';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_BASE_URL }];
}
