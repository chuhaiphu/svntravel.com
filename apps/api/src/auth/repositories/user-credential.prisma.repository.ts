import { Injectable } from '@nestjs/common';
import { AUTH_PROVIDER } from '@svntravel/contract';

import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import { UserCredentialRepository } from './user-credential.repository.js';

@Injectable()
export class PrismaUserCredentialRepository extends UserCredentialRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findLocalPasswordHash(userId: string): Promise<{ passwordHash: string | null } | null> {
    return this.prismaService.client.userAuth.findUnique({
      where: { userId_provider: { userId, provider: AUTH_PROVIDER.LOCAL }, isActive: true },
      select: { passwordHash: true },
    });
  }

  async createLocalCredential(userId: string, passwordHash: string): Promise<void> {
    await this.prismaService.client.userAuth
      .create({ data: { userId, provider: AUTH_PROVIDER.LOCAL, passwordHash } })
      .catch(rethrowPersistenceError);
  }

  async updateLocalPasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.prismaService.client.userAuth.updateMany({
      where: { userId, provider: AUTH_PROVIDER.LOCAL },
      data: { passwordHash, isActive: true },
    });
  }

  async tryUpdateLocalPasswordResetSentAt(
    userId: string,
    lastSentBefore: Date,
  ): Promise<boolean> {
    const { count } = await this.prismaService.client.userAuth.updateMany({
      where: {
        userId,
        provider: AUTH_PROVIDER.LOCAL,
        isActive: true,
        OR: [{ passwordResetSentAt: null }, { passwordResetSentAt: { lt: lastSentBefore } }],
      },
      data: { passwordResetSentAt: new Date() },
    });

    return count > 0;
  }
}
