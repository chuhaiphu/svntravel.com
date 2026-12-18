import { Injectable } from '@nestjs/common';

import type { IsolationLevel, TransactionOptions } from './persistence.interface.js';
import { Prisma } from './prisma/generated/client.js';
import { PrismaService } from './prisma/prisma.service.js';
import { TransactionService } from './transaction.service.js';

const PRISMA_ISOLATION_LEVEL = {
  READ_COMMITTED: Prisma.TransactionIsolationLevel.ReadCommitted,
  REPEATABLE_READ: Prisma.TransactionIsolationLevel.RepeatableRead,
  SERIALIZABLE: Prisma.TransactionIsolationLevel.Serializable,
} as const satisfies Record<IsolationLevel, Prisma.TransactionIsolationLevel>;

@Injectable()
export class PrismaTransactionService extends TransactionService {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async run<T>(work: () => Promise<T>, options?: TransactionOptions): Promise<T> {
    const isolationLevel = options?.isolationLevel
      ? PRISMA_ISOLATION_LEVEL[options.isolationLevel]
      : undefined;

    return this.prismaService.runInTransaction(work, isolationLevel);
  }
}
