import type { z } from 'zod';

import {
  articleFilterSchema,
  articleKindQuerySchema,
  createArticleCategorySchema,
  createArticleSchema,
  publicArticleFilterSchema,
  replaceArticleCategoriesSchema,
  updateArticleCategorySchema,
  updateArticleSchema,
} from './zod-schemas/article.schema.js';

export type CreateArticleRequest = z.infer<typeof createArticleSchema>;
export type UpdateArticleRequest = z.infer<typeof updateArticleSchema>;
export type ReplaceArticleCategoriesRequest = z.infer<typeof replaceArticleCategoriesSchema>;
export type ArticleKindQueryRequest = z.infer<typeof articleKindQuerySchema>;
export type ArticleFilterRequest = z.infer<typeof articleFilterSchema>;
export type PublicArticleFilterRequest = z.infer<typeof publicArticleFilterSchema>;

export type CreateArticleCategoryRequest = z.infer<typeof createArticleCategorySchema>;
export type UpdateArticleCategoryRequest = z.infer<typeof updateArticleCategorySchema>;
