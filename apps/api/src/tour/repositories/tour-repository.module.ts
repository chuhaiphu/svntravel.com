import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaTourCategoryRepository } from './tour-category.prisma.repository.js';
import { TourCategoryRepository } from './tour-category.repository.js';
import { PrismaTourRepository } from './tour.prisma.repository.js';
import { TourRepository } from './tour.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: TourRepository, useClass: PrismaTourRepository },
    { provide: TourCategoryRepository, useClass: PrismaTourCategoryRepository },
  ],
  exports: [TourRepository, TourCategoryRepository],
})
export class TourRepositoryModule {}
