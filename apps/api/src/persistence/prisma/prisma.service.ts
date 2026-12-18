import { AsyncLocalStorage } from 'node:async_hooks';

import { Inject, Injectable } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';

import { Prisma, PrismaClient } from './generated/client.js';

@Injectable()
export class PrismaService {
  private readonly prismaClient: PrismaClient;
  private readonly prismaClientTransactionStorage =
    new AsyncLocalStorage<Prisma.TransactionClient>();

  constructor(
    @Inject('DATABASE')
    databaseAdapter: InstanceType<typeof PrismaPg>,
  ) {
    this.prismaClient = new PrismaClient({ adapter: databaseAdapter });
  }

  get client(): Prisma.TransactionClient {
    return this.prismaClientTransactionStorage.getStore() ?? this.prismaClient;
  }

  runInTransaction<T>(
    work: () => Promise<T>,
    isolationLevel?: Prisma.TransactionIsolationLevel,
  ): Promise<T> {
    if (this.prismaClientTransactionStorage.getStore()) return work();

    return this.prismaClient.$transaction(
      (prismaTransactionClient) =>
        this.prismaClientTransactionStorage.run(prismaTransactionClient, work),
      { isolationLevel },
    );
  }
}
