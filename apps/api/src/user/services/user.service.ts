import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  USER_STATUS,
  type AssignUserRoleRequest,
  type ChangeUserEmailRequest,
  type CreateUserRequest,
  type PaginatedResponse,
  type ResetUserPasswordRequest,
  type UpdateUserProfileRequest,
  type UserFilterRequest,
  type UserResponse,
} from '@svntravel/contract';
import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  type PermissionAction,
} from '@svntravel/permission';
import { compare, genSalt, hash } from 'bcrypt';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { PASSWORD_SALT_ROUNDS } from '#src/_common/constants/auth.constant.js';
import { VERIFICATION_KIND } from '#src/_common/constants/verification.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { CurrentPasswordInvalidException } from '#src/_common/exceptions/auth.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  UserEmailTakenException,
  UserNotFoundException,
  UserRoleNotFoundException,
  UserSelfDeleteDeniedException,
  UserSelfDisableDeniedException,
  UserSelfEmailChangeDeniedException,
  UserSelfPasswordResetDeniedException,
  UserSelfRoleChangeDeniedException,
} from '#src/_common/exceptions/user.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import authConfig from '#src/auth/auth.config.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { OperatorCredentialRepository } from '#src/auth/repositories/operator-credential.repository.js';
import { UserCredentialRepository } from '#src/auth/repositories/user-credential.repository.js';
import { UserSessionRepository } from '#src/auth/repositories/user-session.repository.js';
import { UserVerificationRepository } from '#src/auth/repositories/user-verification.repository.js';
import { toMediaKey } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { NotifierService } from '#src/notifier/notifier.service.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { StorageService } from '#src/storage/storage.service.js';

import { UserRoleRepository } from '../repositories/user-role.repository.js';
import type { UserStatePayload } from '../repositories/user.payload.js';
import { UserRepository } from '../repositories/user.repository.js';
import { toUserResponse } from '../user.mapper.js';

const DEFAULT_PAGE = 1;

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userRoleRepository: UserRoleRepository,
    private readonly userCredentialRepository: UserCredentialRepository,
    private readonly userSessionRepository: UserSessionRepository,
    private readonly userVerificationRepository: UserVerificationRepository,
    private readonly mediaRepository: MediaRepository,
    private readonly operatorCredentialRepository: OperatorCredentialRepository,
    private readonly storageService: StorageService,
    private readonly transactionService: TransactionService,
    private readonly notifierService: NotifierService,
    @Inject(authConfig.KEY)
    private readonly authConf: ConfigType<typeof authConfig>,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  private async isOwnerRuleMet(actor: Actor): Promise<boolean> {
    if (actor.kind === ACTOR_KIND.OPERATOR) return actor.isSuperAdmin;

    return this.userRepository.hasOwnerRole(actor.userId);
  }

  async findAll(
    actor: Actor,
    userFilterRequest: UserFilterRequest,
  ): Promise<PaginatedResponse<UserResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.USER,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const page = userFilterRequest.page ?? DEFAULT_PAGE;
    const limit = userFilterRequest.limit ?? PAGE_SIZE_DEFAULT;
    const userListParam = { filter: userFilterRequest };

    const [total, userList] = await Promise.all([
      this.userRepository.count(userListParam),
      this.userRepository.findAll(userListParam, page, limit),
    ]);

    return {
      items: userList.map((user) => toUserResponse(user, this.storageService)),
      meta: generatePaginationMeta(page, limit, total),
    };
  }

  async findOne(userId: string, actor: Actor): Promise<UserResponse> {
    const loadedUser = await this.userRepository.findDetail(userId);
    if (!loadedUser) throw new UserNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.USER,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return toUserResponse(loadedUser, this.storageService);
  }

  async create(actor: Actor, createUserRequest: CreateUserRequest): Promise<UserResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      PERMISSION_RESOURCE.USER,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const nextRole = await this.userRoleRepository.findIdentity(createUserRequest.userRoleId);
    if (!nextRole) throw new UserRoleNotFoundException();

    if (nextRole.isOwner) {
      const isOwnerRuleMet = await this.isOwnerRuleMet(actor);
      if (!isOwnerRuleMet) throw new AccessDeniedException();
    }

    const passwordHash = await hash(
      createUserRequest.password,
      await genSalt(PASSWORD_SALT_ROUNDS),
    );

    try {
      const createdUserId = await this.transactionService.run(async () => {
        const createdUser = await this.userRepository.create(createUserRequest);
        await this.userCredentialRepository.createLocalCredential(createdUser.id, passwordHash);
        return createdUser.id;
      });

      this.notifierService.sendAccountCreated(createUserRequest.email, this.buildSignInUrl());

      return await this.buildUserResponse(createdUserId);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) throw new UserEmailTakenException();
      throw error;
    }
  }

  async update(
    userId: string,
    actor: Actor,
    updateUserProfileRequest: UpdateUserProfileRequest,
  ): Promise<void> {
    const userState = await this.userRepository.findState(userId);
    if (!userState) throw new UserNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.USER,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const { avatarUrl, ...plainField } = updateUserProfileRequest;
    const avatarKey = avatarUrl && toMediaKey(avatarUrl, this.storageService);
    if (avatarKey) {
      const existingMediaKeyList = await this.mediaRepository.findExistingKeys([avatarKey]);
      if (existingMediaKeyList.length === 0) throw new MediaNotFoundException();
    }

    await this.userRepository.updateProfile(userId, { ...plainField, avatarKey });
  }

  async assignUserRole(
    userId: string,
    actor: Actor,
    assignUserRoleRequest: AssignUserRoleRequest,
  ): Promise<void> {
    const userState = await this.userRepository.findState(userId);
    if (!userState) throw new UserNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.USER,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const nextRoleId = assignUserRoleRequest.userRoleId;
    const nextRole = await this.userRoleRepository.findIdentity(nextRoleId);
    const isCurrentOwnerRole = userState.userRole.isOwner;
    const isNextOwnerRole = nextRole?.isOwner ?? false;
    if (isCurrentOwnerRole || isNextOwnerRole) {
      const isOwnerRuleMet = await this.isOwnerRuleMet(actor);
      if (!isOwnerRuleMet) throw new AccessDeniedException();
    }

    if (nextRoleId === userState.userRole.id) return;
    if (actor.kind === ACTOR_KIND.USER && actor.userId === userId)
      throw new UserSelfRoleChangeDeniedException();
    if (!nextRole) throw new UserRoleNotFoundException();

    await this.userRepository.updateRole(userId, nextRoleId);
  }

  async changeEmail(
    userId: string,
    actor: Actor,
    changeUserEmailRequest: ChangeUserEmailRequest,
  ): Promise<void> {
    const userState = await this.authorizeUserWrite(userId, actor, PERMISSION_ACTION.UPDATE);
    if (actor.kind === ACTOR_KIND.USER && actor.userId === userId)
      throw new UserSelfEmailChangeDeniedException();

    const currentEmail = userState.email;
    const nextEmail = changeUserEmailRequest.email;
    if (nextEmail === currentEmail) return;

    try {
      await this.transactionService.run(async () => {
        await this.userRepository.updateEmail(userId, nextEmail);
        await this.userVerificationRepository.consumeLiveByUser(
          userId,
          VERIFICATION_KIND.PASSWORD_RESET_LINK,
        );
      });
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) throw new UserEmailTakenException();
      throw error;
    }

    this.notifierService.sendEmailChangeByAdmin(currentEmail, nextEmail);
  }

  async remove(userId: string, actor: Actor): Promise<void> {
    await this.authorizeUserWrite(userId, actor, PERMISSION_ACTION.DELETE);
    if (actor.kind === ACTOR_KIND.USER && actor.userId === userId)
      throw new UserSelfDeleteDeniedException();

    await this.userRepository.remove(userId);
  }

  async resetPassword(
    userId: string,
    actor: Actor,
    resetUserPasswordRequest: ResetUserPasswordRequest,
  ): Promise<void> {
    const userState = await this.authorizeUserWrite(userId, actor, PERMISSION_ACTION.UPDATE);
    if (actor.kind === ACTOR_KIND.USER && actor.userId === userId)
      throw new UserSelfPasswordResetDeniedException();

    const actorAuth =
      actor.kind === ACTOR_KIND.USER
        ? await this.userCredentialRepository.findLocalPasswordHash(actor.userId)
        : await this.operatorCredentialRepository.findLocalPasswordHash(actor.operatorId);
    if (
      !actorAuth?.passwordHash ||
      !(await compare(resetUserPasswordRequest.currentPassword, actorAuth.passwordHash))
    ) {
      throw new CurrentPasswordInvalidException('Current password is invalid');
    }

    const passwordHash = await hash(
      resetUserPasswordRequest.newPassword,
      await genSalt(PASSWORD_SALT_ROUNDS),
    );
    const targetAuth = await this.userCredentialRepository.findLocalPasswordHash(userId);

    await this.transactionService.run(async () => {
      if (targetAuth?.passwordHash) {
        await this.userCredentialRepository.updateLocalPasswordHash(userId, passwordHash);
      } else {
        await this.userCredentialRepository.createLocalCredential(userId, passwordHash);
      }

      await this.userSessionRepository.revokeAllByUser(userId);
    });

    this.notifierService.sendPasswordResetByAdmin(userState.email);
  }

  async disable(userId: string, actor: Actor): Promise<void> {
    await this.authorizeUserWrite(userId, actor, PERMISSION_ACTION.UPDATE);
    if (actor.kind === ACTOR_KIND.USER && actor.userId === userId)
      throw new UserSelfDisableDeniedException();

    await this.transactionService.run(async () => {
      await this.userRepository.updateStatus(userId, USER_STATUS.DISABLED);
      await this.userSessionRepository.revokeAllByUser(userId);
    });
  }

  async enable(userId: string, actor: Actor): Promise<void> {
    await this.authorizeUserWrite(userId, actor, PERMISSION_ACTION.UPDATE);

    await this.userRepository.updateStatus(userId, USER_STATUS.ACTIVE);
  }

  private async authorizeUserWrite(
    userId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<UserStatePayload> {
    const userState = await this.userRepository.findState(userId);
    if (!userState) throw new UserNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.USER);
    if (!isActionAllowed) throw new AccessDeniedException();

    if (userState.userRole.isOwner) {
      const isOwnerRuleMet = await this.isOwnerRuleMet(actor);
      if (!isOwnerRuleMet) throw new AccessDeniedException();
    }

    return userState;
  }

  private buildSignInUrl(): string {
    const { protocol, host, path } = this.authConf.signInLink.url;
    return `${protocol}://${host}${path}`;
  }

  private async buildUserResponse(userId: string): Promise<UserResponse> {
    const user = await this.userRepository.findDetail(userId);
    if (!user) throw new UserNotFoundException();

    return toUserResponse(user, this.storageService);
  }
}
