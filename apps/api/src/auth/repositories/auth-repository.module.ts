import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaOperatorCredentialRepository } from './operator-credential.prisma.repository.js';
import { OperatorCredentialRepository } from './operator-credential.repository.js';
import { PrismaOperatorSessionRepository } from './operator-session.prisma.repository.js';
import { OperatorSessionRepository } from './operator-session.repository.js';
import { PrismaUserCredentialRepository } from './user-credential.prisma.repository.js';
import { UserCredentialRepository } from './user-credential.repository.js';
import { PrismaUserSessionRepository } from './user-session.prisma.repository.js';
import { UserSessionRepository } from './user-session.repository.js';
import { PrismaUserVerificationRepository } from './user-verification.prisma.repository.js';
import { UserVerificationRepository } from './user-verification.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: UserCredentialRepository, useClass: PrismaUserCredentialRepository },
    { provide: UserSessionRepository, useClass: PrismaUserSessionRepository },
    { provide: UserVerificationRepository, useClass: PrismaUserVerificationRepository },
    { provide: OperatorCredentialRepository, useClass: PrismaOperatorCredentialRepository },
    { provide: OperatorSessionRepository, useClass: PrismaOperatorSessionRepository },
  ],
  exports: [
    UserCredentialRepository,
    UserSessionRepository,
    UserVerificationRepository,
    OperatorCredentialRepository,
    OperatorSessionRepository,
  ],
})
export class AuthRepositoryModule {}
