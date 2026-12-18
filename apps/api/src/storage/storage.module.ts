import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import storageConfig, { type StorageConfig } from './storage.config.js';
import { LocalDiskStorageService } from './storage.local-disk.service.js';
import { R2StorageService } from './storage.r2.service.js';
import { StorageService } from './storage.service.js';

@Module({
  imports: [ConfigModule.forFeature(storageConfig)],
  providers: [
    LocalDiskStorageService,
    R2StorageService,
    {
      provide: StorageService,
      useFactory: (
        config: StorageConfig,
        local: LocalDiskStorageService,
        r2: R2StorageService,
      ): StorageService => {
        switch (config.driver) {
          case 'local':
            return local;
          case 'r2':
            return r2;
        }
      },
      inject: [storageConfig.KEY, LocalDiskStorageService, R2StorageService],
    },
  ],
  exports: [StorageService],
})
export class StorageModule {}
