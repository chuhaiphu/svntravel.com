import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { MenuCmsController } from './menu.cms.controller.js';
import { MenuController } from './menu.controller.js';
import { MenuService } from './menu.service.js';
import { MenuRepositoryModule } from './repositories/menu-repository.module.js';

@Module({
  imports: [MenuRepositoryModule, UserRepositoryModule, PersistenceModule, AuthModule],
  controllers: [MenuController, MenuCmsController],
  providers: [MenuService],
})
export class MenuModule {}
