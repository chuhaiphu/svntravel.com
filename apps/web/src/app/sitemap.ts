import { ARTICLE_KIND } from '@svntravel/contract';
import type { MetadataRoute } from 'next';

import { getArticleCategoriesApiPublic } from '@/apis/article-category-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { SITE_BASE_URL } from '@/constants/app-constants';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tourCategoriesResponse, blogCategoriesResponse] = await Promise.all([
    getTourCategoriesApiPublic(),
    getArticleCategoriesApiPublic(ARTICLE_KIND.BLOG),
  ]);

  const staticRouteList: MetadataRoute.Sitemap = [
    { url: SITE_BASE_URL },
    { url: `${SITE_BASE_URL}/tours` },
    { url: `${SITE_BASE_URL}/blogs` },
  ];

  const tourCategoryRouteList: MetadataRoute.Sitemap = (tourCategoriesResponse.data ?? []).map(
    (category) => ({
      url: `${SITE_BASE_URL}/tours/categories/${category.slug}`,
      lastModified: category.updatedAt,
    }),
  );

  const blogCategoryRouteList: MetadataRoute.Sitemap = (blogCategoriesResponse.data ?? []).map(
    (category) => ({
      url: `${SITE_BASE_URL}/blogs/categories/${category.slug}`,
      lastModified: category.updatedAt,
    }),
  );

  return [...staticRouteList, ...tourCategoryRouteList, ...blogCategoryRouteList];
}
