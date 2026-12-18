import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaOperatorRepository } from './operator.prisma.repository.js';
import { OperatorRepository } from './operator.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: OperatorRepository, useClass: PrismaOperatorRepository }],
  exports: [OperatorRepository],
})
export class OperatorRepositoryModule {}
