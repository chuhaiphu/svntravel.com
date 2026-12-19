export const CACHE_TAG = {
  articles: 'articles',
  articleCategories: 'article-categories',
  menus: 'menus',
  pages: 'pages',
  siteSettings: 'site-settings',
  tourCategories: 'tour-categories',
  articleByArticleId: (articleId: string) => `article:${articleId}`,
  articleCategoryByArticleCategoryId: (articleCategoryId: string) =>
    `article-category:${articleCategoryId}`,
  pageByPageId: (pageId: string) => `page:${pageId}`,
};
