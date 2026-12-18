import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { MediaRepositoryModule } from '#src/media/repositories/media-repository.module.js';
import { StorageModule } from '#src/storage/storage.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { PageCmsController } from './page.cms.controller.js';
import { PageController } from './page.controller.js';
import { PageService } from './page.service.js';
import { PageRepositoryModule } from './repositories/page-repository.module.js';

@Module({
  imports: [
    PageRepositoryModule,
    AuthModule,
    MediaRepositoryModule,
    UserRepositoryModule,
    StorageModule,
  ],
  controllers: [PageController, PageCmsController],
  providers: [PageService],
})
export class PageModule {}
