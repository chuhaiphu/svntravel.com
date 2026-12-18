import { Injectable } from '@nestjs/common';

import { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import type { SignInContext } from '../auth.interface.js';
import { OperatorSessionRepository } from './operator-session.repository.js';

@Injectable()
export class PrismaOperatorSessionRepository extends OperatorSessionRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findLiveByTokenHash(tokenHash: string): Promise<{ operatorId: string } | null> {
    return this.prismaService.client.operatorSession.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { operatorId: true },
    });
  }

  async create(
    operatorId: string,
    tokenHash: string,
    expiresAt: Date,
    signInContext: SignInContext,
  ): Promise<void> {
    await this.prismaService.client.operatorSession.create({
      data: {
        operatorId,
        tokenHash,
        expiresAt,
        ipAddress: signInContext.ipAddress,
        userAgent: signInContext.userAgent,
      },
    });
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    await this.prismaService.client.operatorSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllByOperator(operatorId: string): Promise<void> {
    await this.prismaService.client.operatorSession.updateMany({
      where: { operatorId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
