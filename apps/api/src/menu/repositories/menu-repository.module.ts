import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaMenuRepository } from './menu.prisma.repository.js';
import { MenuRepository } from './menu.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: MenuRepository, useClass: PrismaMenuRepository }],
  exports: [MenuRepository],
})
export class MenuRepositoryModule {}
