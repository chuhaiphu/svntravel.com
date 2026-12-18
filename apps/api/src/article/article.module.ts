import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { MediaRepositoryModule } from '#src/media/repositories/media-repository.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';
import { StorageModule } from '#src/storage/storage.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { ArticleCategoryCmsController } from './controllers/article-category.cms.controller.js';
import { ArticleCategoryController } from './controllers/article-category.controller.js';
import { ArticleCmsController } from './controllers/article.cms.controller.js';
import { ArticleController } from './controllers/article.controller.js';
import { ArticleRepositoryModule } from './repositories/article-repository.module.js';
import { ArticleCategoryService } from './services/article-category.service.js';
import { ArticleService } from './services/article.service.js';

@Module({
  imports: [
    ArticleRepositoryModule,
    PersistenceModule,
    AuthModule,
    MediaRepositoryModule,
    UserRepositoryModule,
    StorageModule,
  ],
  controllers: [
    ArticleController,
    ArticleCmsController,
    ArticleCategoryController,
    ArticleCategoryCmsController,
  ],
  providers: [ArticleService, ArticleCategoryService],
})
export class ArticleModule {}
