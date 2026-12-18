import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { AuthRepositoryModule } from '#src/auth/repositories/auth-repository.module.js';
import { MediaRepositoryModule } from '#src/media/repositories/media-repository.module.js';
import { NotifierModule } from '#src/notifier/notifier.module.js';
import { PermissionModule } from '#src/permission/permission.module.js';
import { PermissionRepositoryModule } from '#src/permission/repositories/permission-repository.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';
import { StorageModule } from '#src/storage/storage.module.js';

import { UserRoleCmsController } from './controllers/user-role.cms.controller.js';
import { UserCmsController } from './controllers/user.cms.controller.js';
import { UserRepositoryModule } from './repositories/user-repository.module.js';
import { UserRoleService } from './services/user-role.service.js';
import { UserService } from './services/user.service.js';

@Module({
  imports: [
    UserRepositoryModule,
    AuthRepositoryModule,
    MediaRepositoryModule,
    PermissionRepositoryModule,
    StorageModule,
    PersistenceModule,
    AuthModule,
    NotifierModule,
    PermissionModule,
  ],
  controllers: [UserCmsController, UserRoleCmsController],
  providers: [UserService, UserRoleService],
})
export class UserModule {}
