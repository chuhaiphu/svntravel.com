import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { MediaRepositoryModule } from '#src/media/repositories/media-repository.module.js';
import { StorageModule } from '#src/storage/storage.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { SiteSettingRepositoryModule } from './repositories/site-setting-repository.module.js';
import { SiteSettingCmsController } from './site-setting.cms.controller.js';
import { SiteSettingController } from './site-setting.controller.js';
import { SiteSettingService } from './site-setting.service.js';

@Module({
  imports: [
    SiteSettingRepositoryModule,
    UserRepositoryModule,
    AuthModule,
    MediaRepositoryModule,
    StorageModule,
  ],
  controllers: [SiteSettingController, SiteSettingCmsController],
  providers: [SiteSettingService],
})
export class SiteSettingModule {}
