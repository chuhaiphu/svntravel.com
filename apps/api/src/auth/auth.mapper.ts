import {
  ACTOR_KIND,
  type AbilityResponse,
  type CurrentOperatorResponse,
  type CurrentUserResponse,
} from '@svntravel/contract';

import type { OperatorPayload } from '#src/operator/repositories/operator.payload.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { CurrentUserPayload } from '#src/user/repositories/user.payload.js';
import { toEmbeddedUserResponse } from '#src/user/user.mapper.js';

export const toCurrentUserResponse = (
  user: CurrentUserPayload,
  ability: AbilityResponse,
  storageService: StorageService,
): CurrentUserResponse => ({
  ...toEmbeddedUserResponse(user, storageService),
  kind: ACTOR_KIND.USER,
  createdAt: user.createdAt,
  userRole: user.userRole,
  ability,
  auths: user.auths,
});

export const toCurrentOperatorResponse = (
  operator: OperatorPayload,
  ability: AbilityResponse,
): CurrentOperatorResponse => ({
  kind: ACTOR_KIND.OPERATOR,
  id: operator.id,
  email: operator.email,
  fullName: operator.fullName,
  isSuperAdmin: operator.isSuperAdmin,
  createdAt: operator.createdAt,
  ability,
});
