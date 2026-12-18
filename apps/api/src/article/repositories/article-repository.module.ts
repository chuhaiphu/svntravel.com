import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaArticleCategoryRepository } from './article-category.prisma.repository.js';
import { ArticleCategoryRepository } from './article-category.repository.js';
import { PrismaArticleRepository } from './article.prisma.repository.js';
import { ArticleRepository } from './article.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: ArticleRepository, useClass: PrismaArticleRepository },
    { provide: ArticleCategoryRepository, useClass: PrismaArticleCategoryRepository },
  ],
  exports: [ArticleRepository, ArticleCategoryRepository],
})
export class ArticleRepositoryModule {}
