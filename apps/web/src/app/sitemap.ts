import { ARTICLE_KIND } from '@svntravel/contract';
import type { MetadataRoute } from 'next';

import { getAllArticlesApiPublic } from '@/apis/article-apis';
import { getArticleCategoriesApiPublic } from '@/apis/article-category-apis';
import { getAllPagesApiPublic } from '@/apis/page-apis';
import { getAllToursApiPublic } from '@/apis/tour-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { SITE_BASE_URL } from '@/constants/app-constants';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [
    toursResponse,
    tourCategoriesResponse,
    blogsResponse,
    blogCategoriesResponse,
    pagesResponse,
  ] = await Promise.all([
    getAllToursApiPublic(),
    getTourCategoriesApiPublic(),
    getAllArticlesApiPublic({ kind: ARTICLE_KIND.BLOG }),
    getArticleCategoriesApiPublic(ARTICLE_KIND.BLOG),
    getAllPagesApiPublic(),
  ]);

  const staticRouteList: MetadataRoute.Sitemap = [
    { url: SITE_BASE_URL },
    { url: `${SITE_BASE_URL}/tours` },
    { url: `${SITE_BASE_URL}/blogs` },
    { url: `${SITE_BASE_URL}/custom-tour` },
  ];

  const tourRouteList: MetadataRoute.Sitemap = (toursResponse.data ?? []).map((tour) => ({
    url: `${SITE_BASE_URL}/tours/${tour.slug}`,
    lastModified: tour.updatedAt,
  }));

  const tourCategoryRouteList: MetadataRoute.Sitemap = (tourCategoriesResponse.data ?? []).map(
    (category) => ({
      url: `${SITE_BASE_URL}/tours/categories/${category.slug}`,
      lastModified: category.updatedAt,
    }),
  );

  const blogRouteList: MetadataRoute.Sitemap = (blogsResponse.data ?? []).map((blog) => ({
    url: `${SITE_BASE_URL}/blogs/${blog.slug}`,
    lastModified: blog.updatedAt,
  }));

  const blogCategoryRouteList: MetadataRoute.Sitemap = (blogCategoriesResponse.data ?? []).map(
    (category) => ({
      url: `${SITE_BASE_URL}/blogs/categories/${category.slug}`,
      lastModified: category.updatedAt,
    }),
  );

  const pageRouteList: MetadataRoute.Sitemap = (pagesResponse.data ?? []).map((page) => ({
    url: `${SITE_BASE_URL}/${page.slug}`,
    lastModified: page.updatedAt,
  }));

  return [
    ...staticRouteList,
    ...tourRouteList,
    ...tourCategoryRouteList,
    ...blogRouteList,
    ...blogCategoryRouteList,
    ...pageRouteList,
  ];
}
