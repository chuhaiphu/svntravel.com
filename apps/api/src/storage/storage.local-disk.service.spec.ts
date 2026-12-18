import { describe, expect, it } from '@jest/globals';

import type { StorageConfig } from './storage.config.js';
import { LocalDiskStorageService } from './storage.local-disk.service.js';

const storageConf: StorageConfig = {
  driver: 'local',
  publicBaseUrl: 'https://cms-media.svntravel.com',
  r2: { accountId: '', accessKeyId: '', secretAccessKey: '', bucket: '' },
  localRoot: 'storage',
  maxFileSizeBytes: 0,
  allowedMimeTypes: [],
};

const storageService = new LocalDiskStorageService(storageConf);

describe('LocalDiskStorageService — reading a key back from a public url', () => {
  it('returns the key of a url it built', () => {
    const key = 'user_c6d4/media/170426053058086.png';

    expect(storageService.getKeyFromPublicUrl(storageService.getPublicUrl(key))).toBe(key);
  });

  it('returns null for a url on another host', () => {
    expect(storageService.getKeyFromPublicUrl('https://example.com/a.png')).toBeNull();
  });

  it('returns null for a host that only shares the prefix as text', () => {
    expect(
      storageService.getKeyFromPublicUrl('https://cms-media.svntravel.com.evil.test/a.png'),
    ).toBeNull();
  });

  it('returns null for the bare base url and an empty string', () => {
    expect(storageService.getKeyFromPublicUrl('https://cms-media.svntravel.com/')).toBeNull();
    expect(storageService.getKeyFromPublicUrl('')).toBeNull();
  });
});
