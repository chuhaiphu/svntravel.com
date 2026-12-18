import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaSmtpSettingRepository } from './smtp-setting.prisma.repository.js';
import { SmtpSettingRepository } from './smtp-setting.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: SmtpSettingRepository, useClass: PrismaSmtpSettingRepository }],
  exports: [SmtpSettingRepository],
})
export class SmtpSettingRepositoryModule {}
