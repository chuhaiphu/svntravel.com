import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';

import storageConfig from './storage.config.js';
import { StorageService } from './storage.service.js';

@Injectable()
export class LocalDiskStorageService extends StorageService {
  constructor(
    @Inject(storageConfig.KEY) private readonly storageConf: ConfigType<typeof storageConfig>,
  ) {
    super();
  }

  async put(key: string, body: Buffer): Promise<void> {
    const filePath = resolve(this.storageConf.localRoot, key);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, body);
  }

  async delete(key: string): Promise<void> {
    await rm(resolve(this.storageConf.localRoot, key), { force: true });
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
