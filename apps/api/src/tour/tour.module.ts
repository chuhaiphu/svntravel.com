import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { MediaRepositoryModule } from '#src/media/repositories/media-repository.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';
import { StorageModule } from '#src/storage/storage.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { TourCategoryCmsController } from './controllers/tour-category.cms.controller.js';
import { TourCategoryController } from './controllers/tour-category.controller.js';
import { TourCmsController } from './controllers/tour.cms.controller.js';
import { TourController } from './controllers/tour.controller.js';
import { TourRepositoryModule } from './repositories/tour-repository.module.js';
import { TourCategoryService } from './services/tour-category.service.js';
import { TourService } from './services/tour.service.js';

@Module({
  imports: [
    TourRepositoryModule,
    PersistenceModule,
    AuthModule,
    MediaRepositoryModule,
    UserRepositoryModule,
    StorageModule,
  ],
  controllers: [
    TourController,
    TourCmsController,
    TourCategoryController,
    TourCategoryCmsController,
  ],
  providers: [TourService, TourCategoryService],
})
export class TourModule {}
