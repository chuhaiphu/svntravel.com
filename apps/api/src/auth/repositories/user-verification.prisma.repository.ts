import { Injectable } from '@nestjs/common';

import type { VerificationKind } from '#src/_common/constants/verification.constant.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import type { OtpVerificationPayload } from '../auth.interface.js';
import { UserVerificationRepository } from './user-verification.repository.js';

@Injectable()
export class PrismaUserVerificationRepository extends UserVerificationRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findLiveByTokenHash(
    tokenHash: string,
    kind: VerificationKind,
  ): Promise<{ id: string; userId: string } | null> {
    return this.prismaService.client.userVerification.findFirst({
      where: { tokenHash, kind, consumedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userId: true },
    });
  }

  async findLatestLiveOtpByUser(
    userId: string,
    kind: VerificationKind,
    maxAttempts: number,
  ): Promise<OtpVerificationPayload | null> {
    return this.prismaService.client.userVerification.findFirst({
      where: {
        userId,
        kind,
        consumedAt: null,
        expiresAt: { gt: new Date() },
        attempts: { lt: maxAttempts },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: { id: true, tokenHash: true, target: true },
    });
  }

  async create(
    userId: string,
    kind: VerificationKind,
    tokenHash: string,
    expiresAt: Date,
    target?: string,
  ): Promise<void> {
    await this.prismaService.client.userVerification.create({
      data: { userId, kind, tokenHash, expiresAt, target },
    });
  }

  async consume(verificationId: string): Promise<void> {
    await this.prismaService.client.userVerification.update({
      where: { id: verificationId },
      data: { consumedAt: new Date() },
    });
  }

  async consumeLiveByUser(userId: string, kind: VerificationKind): Promise<void> {
    await this.prismaService.client.userVerification.updateMany({
      where: { userId, kind, consumedAt: null, expiresAt: { gt: new Date() } },
      data: { consumedAt: new Date() },
    });
  }

  async incrementAttempts(verificationId: string): Promise<void> {
    await this.prismaService.client.userVerification.update({
      where: { id: verificationId },
      data: { attempts: { increment: 1 } },
    });
  }
}
