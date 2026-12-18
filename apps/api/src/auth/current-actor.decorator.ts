import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

import type { Actor, AuthenticatedRequest } from './auth.interface.js';

export const CurrentActor = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Actor => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.actor;
  },
);
