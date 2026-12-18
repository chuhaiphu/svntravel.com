import type { ErrorViolation } from '@svntravel/contract';

import type { SiteSettingRecordInput } from '../site-setting.interface.js';
import type {
  SiteSettingBlockName,
  SiteSettingBlockValue,
  SiteSettingPayload,
} from './site-setting.payload.js';

export abstract class SiteSettingRepository {
  abstract findDetail(): Promise<SiteSettingPayload | null>;

  abstract update(siteSettingRecordInput: SiteSettingRecordInput): Promise<SiteSettingPayload>;

  abstract replaceBlock<TBlockName extends SiteSettingBlockName>(
    blockName: TBlockName,
    value: SiteSettingBlockValue[TBlockName],
  ): Promise<SiteSettingPayload>;

  abstract findByMediaKey(mediaKey: string): Promise<ErrorViolation[]>;
}
