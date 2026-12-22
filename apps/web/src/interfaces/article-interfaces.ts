import type { ArticlePublicResponse } from '@svntravel/contract';

export type ArticleListItem = Pick<
  ArticlePublicResponse,
  'id' | 'title' | 'slug' | 'mainImageUrl' | 'views' | 'likes'
>;
