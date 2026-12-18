import type { UpdateSiteSettingRequest } from '@svntravel/contract';

export type SiteSettingRecordInput = Omit<
  UpdateSiteSettingRequest,
  'faviconUrl' | 'logoUrl'
> & {
  faviconKey?: string | null;
  logoKey?: string | null;
};
