import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaPermissionRepository } from './permission.prisma.repository.js';
import { PermissionRepository } from './permission.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: PermissionRepository, useClass: PrismaPermissionRepository }],
  exports: [PermissionRepository],
})
export class PermissionRepositoryModule {}
