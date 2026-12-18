import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';

import { StorageDriverNotIntegratedException } from '#src/_common/exceptions/storage.exception.js';

import storageConfig from './storage.config.js';
import { StorageService } from './storage.service.js';

@Injectable()
export class R2StorageService extends StorageService {
  private readonly logger = new Logger(R2StorageService.name);

  constructor(
    @Inject(storageConfig.KEY) private readonly storageConf: ConfigType<typeof storageConfig>,
  ) {
    super();
  }

  put(key: string): Promise<void> {
    this.logger.error(`${R2StorageService.name} is not integrated — ${key} was not stored`);
    return Promise.reject(new StorageDriverNotIntegratedException());
  }

  delete(key: string): Promise<void> {
    this.logger.error(`${R2StorageService.name} is not integrated — ${key} was not deleted`);
    return Promise.reject(new StorageDriverNotIntegratedException());
  }

  getPublicUrl(key: string): string {
    return `${this.storageConf.publicBaseUrl}/${key}`;
  }

  getKeyFromPublicUrl(publicUrl: string): string | null {
    const prefix = `${this.storageConf.publicBaseUrl}/`;

    return publicUrl.startsWith(prefix) && publicUrl.length > prefix.length
      ? publicUrl.slice(prefix.length)
      : null;
  }
}
