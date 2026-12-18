import type { UserRoleResponse, UserResponse } from '@svntravel/contract';

import styles from './user-detail-page-content.module.css';
import { UserIdentity } from './user-identity/user-identity';
import { UserInfo } from './user-info/user-info';
import { UserRoleAssignment } from './user-role-assignment/user-role-assignment';
import { UserSecurity } from './user-security/user-security';
import { UserStatus } from './user-status/user-status';

interface UserDetailPageContentProps {
  user: UserResponse;
  userRoleList: UserRoleResponse[] | null;
}

export function UserDetailPageContent({ user, userRoleList }: UserDetailPageContentProps) {
  return (
    <div className={styles.sections}>
      <UserIdentity user={user} />
      <UserInfo user={user} />
      <UserRoleAssignment user={user} userRoleList={userRoleList} />
      <UserSecurity user={user} />
      <UserStatus user={user} />
    </div>
  );
}
