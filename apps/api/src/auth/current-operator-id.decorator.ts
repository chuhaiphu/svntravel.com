import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { ACTOR_KIND } from '@svntravel/contract';

import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';

import type { AuthenticatedRequest } from './auth.interface.js';

export const CurrentOperatorId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    if (request.actor.kind !== ACTOR_KIND.OPERATOR) throw new AccessDeniedException();

    return request.actor.operatorId;
  },
);
