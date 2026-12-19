import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { ArticleRepositoryModule } from '#src/article/repositories/article-repository.module.js';
import { AuthModule } from '#src/auth/auth.module.js';
import { PageRepositoryModule } from '#src/page/repositories/page-repository.module.js';
import { SiteSettingRepositoryModule } from '#src/site-setting/repositories/site-setting-repository.module.js';
import storageConfig from '#src/storage/storage.config.js';
import { StorageModule } from '#src/storage/storage.module.js';
import { TourRepositoryModule } from '#src/tour/repositories/tour-repository.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { MediaCmsController } from './media.cms.controller.js';
import { MediaService } from './media.service.js';
import { MediaRepositoryModule } from './repositories/media-repository.module.js';

@Module({
  imports: [
    MediaRepositoryModule,
    PageRepositoryModule,
    ArticleRepositoryModule,
    TourRepositoryModule,
    SiteSettingRepositoryModule,
    UserRepositoryModule,
    AuthModule,
    StorageModule,
    ConfigModule.forFeature(storageConfig),
  ],
  controllers: [MediaCmsController],
  providers: [MediaService],
})
export class MediaModule {}
