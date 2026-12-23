import { ARTICLE_KIND } from '@svntravel/contract';
import type { NextRequest } from 'next/server';

import { getArticlesApiPublic } from '@/apis/article-apis';
import { getPagesApiPublic } from '@/apis/page-apis';
import { getToursApiPublic } from '@/apis/tour-apis';
import { LANDING_ARTICLES_PATH_BY_ARTICLE_KIND } from '@/constants/article-constants';
import type { SiteSearchResponse } from '@/interfaces/site-search-interfaces';

const SEARCH_RESULT_LIMIT = 5;

const EMPTY_SITE_SEARCH_RESPONSE: SiteSearchResponse = {
  pageList: [],
  tourList: [],
  blogList: [],
};

export async function GET(request: NextRequest) {
  const searchTerm = request.nextUrl.searchParams.get('search')?.trim();
  if (!searchTerm) return Response.json(EMPTY_SITE_SEARCH_RESPONSE);

  try {
    const searchFilter = { search: searchTerm, limit: SEARCH_RESULT_LIMIT };
    const [pagesResponse, toursResponse, blogsResponse] = await Promise.all([
      getPagesApiPublic(searchFilter),
      getToursApiPublic(searchFilter),
      getArticlesApiPublic({ ...searchFilter, kind: ARTICLE_KIND.BLOG }),
    ]);

    const siteSearchResponse: SiteSearchResponse = {
      pageList: (pagesResponse.data?.items ?? []).map((page) => ({
        id: page.id,
        title: page.title,
        href: `/${page.slug}`,
      })),
      tourList: (toursResponse.data?.items ?? []).map((tour) => ({
        id: tour.id,
        title: tour.title,
        href: `/tours/${tour.slug}`,
      })),
      blogList: (blogsResponse.data?.items ?? []).map((blog) => ({
        id: blog.id,
        title: blog.title,
        href: `${LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[blog.kind]}/${blog.slug}`,
      })),
    };

    return Response.json(siteSearchResponse);
  } catch {
    return new Response(null, { status: 502 });
  }
}
