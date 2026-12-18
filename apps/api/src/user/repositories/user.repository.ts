import type { CreateUserRequest, ErrorViolation, UserStatus } from '@svntravel/contract';
import type { PermissionCell } from '@svntravel/permission';

import type { UserListParam, UserProfileRecordInput } from '../user.interface.js';
import type {
  CurrentUserPayload,
  EmbeddedUserPayload,
  ResetTargetPayload,
  UserPayload,
  UserStatePayload,
} from './user.payload.js';

export abstract class UserRepository {
  abstract isActive(userId: string): Promise<boolean>;

  abstract findStatus(userId: string): Promise<{ status: UserStatus } | null>;

  abstract findSignInUserByEmail(email: string): Promise<EmbeddedUserPayload | null>;

  abstract findCurrentUser(userId: string): Promise<CurrentUserPayload | null>;

  abstract findResetTarget(email: string): Promise<ResetTargetPayload | null>;

  abstract findEmail(userId: string): Promise<string | null>;

  abstract isEmailTaken(email: string): Promise<boolean>;

  abstract updateEmail(userId: string, email: string): Promise<void>;

  abstract count(userListParam: UserListParam): Promise<number>;

  abstract findAll(
    userListParam: UserListParam,
    page: number,
    limit: number,
  ): Promise<UserPayload[]>;

  abstract findDetail(userId: string): Promise<UserPayload | null>;

  abstract findState(userId: string): Promise<UserStatePayload | null>;

  abstract create(createUserRequest: CreateUserRequest): Promise<{ id: string }>;

  abstract updateProfile(
    userId: string,
    userProfileRecordInput: UserProfileRecordInput,
  ): Promise<void>;

  abstract updateRole(userId: string, userRoleId: string): Promise<void>;

  abstract remove(userId: string): Promise<void>;

  abstract countByUserRole(userRoleId: string): Promise<number>;

  abstract findByUserRole(userRoleId: string, limit: number): Promise<ErrorViolation[]>;

  abstract countByMediaKey(mediaKey: string): Promise<number>;

  abstract findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]>;

  abstract updateStatus(userId: string, status: UserStatus): Promise<void>;

  abstract hasOwnerRole(actorId: string): Promise<boolean>;

  abstract findGrantedPermissionCells(actorId: string): Promise<PermissionCell[]>;
}
