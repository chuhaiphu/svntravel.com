import { articleKindQuerySchema, type PaginatedResponse } from '@svntravel/contract';
import type { NextRequest } from 'next/server';

import { getArticlesApiPublic } from '@/apis/article-apis';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import type { ArticleListItem } from '@/interfaces/article-interfaces';
import { generateArticleListItem } from '@/utils/generator/generate-article-list-item';

export async function GET(request: NextRequest) {
  const result = articleKindQuerySchema.safeParse({
    kind: request.nextUrl.searchParams.get('kind'),
  });
  if (!result.success) return new Response(null, { status: 400 });

  const articleCategoryId = request.nextUrl.searchParams.get('articleCategoryId') ?? undefined;
  const page = Number(request.nextUrl.searchParams.get('page')) || undefined;

  try {
    const articlesResponse = await getArticlesApiPublic({
      kind: result.data.kind,
      articleCategoryId,
      page,
      limit: LOAD_MORE_PAGE_SIZE,
    });
    if (!articlesResponse.data) return new Response(null, { status: 502 });

    const articleListPage: PaginatedResponse<ArticleListItem> = {
      items: articlesResponse.data.items.map(generateArticleListItem),
      meta: articlesResponse.data.meta,
    };

    return Response.json(articleListPage);
  } catch {
    return new Response(null, { status: 502 });
  }
}
