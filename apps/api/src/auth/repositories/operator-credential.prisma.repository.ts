import { Injectable } from '@nestjs/common';
import { AUTH_PROVIDER } from '@svntravel/contract';

import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import { OperatorCredentialRepository } from './operator-credential.repository.js';

@Injectable()
export class PrismaOperatorCredentialRepository extends OperatorCredentialRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findLocalPasswordHash(
    operatorId: string,
  ): Promise<{ passwordHash: string | null } | null> {
    return this.prismaService.client.operatorAuth.findUnique({
      where: {
        operatorId_provider: { operatorId, provider: AUTH_PROVIDER.LOCAL },
        isActive: true,
      },
      select: { passwordHash: true },
    });
  }

  async createLocalCredential(operatorId: string, passwordHash: string): Promise<void> {
    await this.prismaService.client.operatorAuth
      .create({ data: { operatorId, provider: AUTH_PROVIDER.LOCAL, passwordHash } })
      .catch(rethrowPersistenceError);
  }

  async updateLocalPasswordHash(operatorId: string, passwordHash: string): Promise<void> {
    await this.prismaService.client.operatorAuth.updateMany({
      where: { operatorId, provider: AUTH_PROVIDER.LOCAL },
      data: { passwordHash, isActive: true },
    });
  }
}
