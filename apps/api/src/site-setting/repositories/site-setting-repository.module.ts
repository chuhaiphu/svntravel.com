import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaSiteSettingRepository } from './site-setting.prisma.repository.js';
import { SiteSettingRepository } from './site-setting.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: SiteSettingRepository, useClass: PrismaSiteSettingRepository }],
  exports: [SiteSettingRepository],
})
export class SiteSettingRepositoryModule {}
