import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaContactSubmissionRepository } from './contact-submission.prisma.repository.js';
import { ContactSubmissionRepository } from './contact-submission.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: ContactSubmissionRepository, useClass: PrismaContactSubmissionRepository },
  ],
  exports: [ContactSubmissionRepository],
})
export class ContactSubmissionRepositoryModule {}
