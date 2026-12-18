import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaPageRepository } from './page.prisma.repository.js';
import { PageRepository } from './page.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: PageRepository, useClass: PrismaPageRepository }],
  exports: [PageRepository],
})
export class PageRepositoryModule {}
