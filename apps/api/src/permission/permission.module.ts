import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';

import { PermissionCmsController } from './permission.cms.controller.js';
import { PermissionService } from './permission.service.js';
import { PermissionRepositoryModule } from './repositories/permission-repository.module.js';

@Module({
  imports: [PermissionRepositoryModule, PersistenceModule, AuthModule],
  controllers: [PermissionCmsController],
  providers: [PermissionService],
  exports: [PermissionService],
})
export class PermissionModule {}
