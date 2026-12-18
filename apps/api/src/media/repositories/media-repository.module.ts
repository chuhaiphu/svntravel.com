import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaMediaRepository } from './media.prisma.repository.js';
import { MediaRepository } from './media.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: MediaRepository, useClass: PrismaMediaRepository }],
  exports: [MediaRepository],
})
export class MediaRepositoryModule {}
