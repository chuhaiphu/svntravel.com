import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaCustomTourRequestRepository } from './custom-tour-request.prisma.repository.js';
import { CustomTourRequestRepository } from './custom-tour-request.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: CustomTourRequestRepository, useClass: PrismaCustomTourRequestRepository },
  ],
  exports: [CustomTourRequestRepository],
})
export class CustomTourRequestRepositoryModule {}
