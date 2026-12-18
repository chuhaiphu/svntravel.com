import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module.js';
import { PrismaTransactionService } from './transaction.prisma.service.js';
import { TransactionService } from './transaction.service.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: TransactionService, useClass: PrismaTransactionService }],
  exports: [TransactionService],
})
export class PersistenceModule {}
