import { Injectable } from '@nestjs/common';

import { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import type { SignInContext } from '../auth.interface.js';
import { UserSessionRepository } from './user-session.repository.js';

@Injectable()
export class PrismaUserSessionRepository extends UserSessionRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findLiveByTokenHash(tokenHash: string): Promise<{ userId: string } | null> {
    return this.prismaService.client.userSession.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { userId: true },
    });
  }

  async create(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    signInContext: SignInContext,
  ): Promise<void> {
    await this.prismaService.client.userSession.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
        ipAddress: signInContext.ipAddress,
        userAgent: signInContext.userAgent,
      },
    });
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    await this.prismaService.client.userSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllByUser(userId: string): Promise<void> {
    await this.prismaService.client.userSession.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
