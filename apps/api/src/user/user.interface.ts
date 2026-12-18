import type { UpdateUserProfileRequest, UserFilterRequest } from '@svntravel/contract';

export interface UserListParam {
  filter: UserFilterRequest;
}

export type UserProfileRecordInput = Omit<UpdateUserProfileRequest, 'avatarUrl'> & {
  avatarKey?: string | null;
};

export interface UserRoleTemplate {
  name: string;
  isOwner: boolean;
  permissionIdList: string[];
}
