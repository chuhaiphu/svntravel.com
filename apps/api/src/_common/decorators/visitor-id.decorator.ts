import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

import { VISITOR_ID_HEADER_NAME } from '../constants/visitor.constant.js';

export const VisitorId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): unknown => {
    const request = ctx.switchToHttp().getRequest<Request>();

    return request.get(VISITOR_ID_HEADER_NAME);
  },
);
