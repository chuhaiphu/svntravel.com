import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { MediaRepositoryModule } from '#src/media/repositories/media-repository.module.js';
import { NotifierModule } from '#src/notifier/notifier.module.js';
import { OperatorRepositoryModule } from '#src/operator/repositories/operator-repository.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';
import { StorageModule } from '#src/storage/storage.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import authConfig from './auth.config.js';
import { OperatorAuthController } from './operator-auth.controller.js';
import { OperatorAuthService } from './operator-auth.service.js';
import { AuthRepositoryModule } from './repositories/auth-repository.module.js';
import { UserAuthController } from './user-auth.controller.js';
import { UserAuthService } from './user-auth.service.js';
import { UserVerificationService } from './user-verification.service.js';

@Module({
  imports: [
    JwtModule,
    AuthRepositoryModule,
    UserRepositoryModule,
    OperatorRepositoryModule,
    MediaRepositoryModule,
    PersistenceModule,
    NotifierModule,
    StorageModule,
    ConfigModule.forFeature(authConfig),
  ],
  controllers: [UserAuthController, OperatorAuthController],
  providers: [UserAuthService, UserVerificationService, OperatorAuthService],
  exports: [JwtModule, UserRepositoryModule, OperatorRepositoryModule],
})
export class AuthModule {}
