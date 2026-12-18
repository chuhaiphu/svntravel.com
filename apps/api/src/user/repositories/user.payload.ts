import type { AuthProvider, UserStatus } from '@svntravel/contract';

import type { EmbeddedUserRolePayload } from './user-role.payload.js';

export interface EmbeddedUserPayload {
  id: string;
  email: string;
  fullName: string | null;
  avatarKey: string | null;
  status: UserStatus;
}

export type AuthorPayload = Pick<EmbeddedUserPayload, 'id' | 'email' | 'fullName'>;

export interface CurrentUserPayload extends EmbeddedUserPayload {
  createdAt: string;
  userRole: EmbeddedUserRolePayload;
  auths: { provider: AuthProvider }[];
}

export interface ResetTargetPayload {
  id: string;
  hasLocalAuth: boolean;
}

export interface UserPayload extends EmbeddedUserPayload {
  createdAt: string;
  userRole: EmbeddedUserRolePayload;
}

export interface UserStatePayload {
  id: string;
  email: string;
  userRole: EmbeddedUserRolePayload;
  status: UserStatus;
}
