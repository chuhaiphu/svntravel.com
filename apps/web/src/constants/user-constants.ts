import { USER_STATUS, type UserStatus } from '@svntravel/contract';

import type { BadgeTone } from '@/components/primitive/badge/badge';

export const UserStatusDisplay: Record<UserStatus, string> = {
  [USER_STATUS.ACTIVE]: 'Active',
  [USER_STATUS.DISABLED]: 'Disabled',
};

export const UserStatusBadgeTone: Record<UserStatus, BadgeTone> = {
  [USER_STATUS.ACTIVE]: 'success',
  [USER_STATUS.DISABLED]: 'neutral',
};
