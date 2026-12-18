import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaUserRoleRepository } from './user-role.prisma.repository.js';
import { UserRoleRepository } from './user-role.repository.js';
import { PrismaUserRepository } from './user.prisma.repository.js';
import { UserRepository } from './user.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: UserRoleRepository, useClass: PrismaUserRoleRepository },
  ],
  exports: [UserRepository, UserRoleRepository],
})
export class UserRepositoryModule {}
