import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ACTOR_KIND } from '@svntravel/contract';
import type { Request } from 'express';

import { TOKEN_ISSUER } from '#src/_common/constants/auth.constant.js';
import { AccessTokenInvalidException } from '#src/_common/exceptions/auth.exception.js';
import { OperatorRepository } from '#src/operator/repositories/operator.repository.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import authConfig from './auth.config.js';
import type { AuthenticatedRequest, JwtPayload } from './auth.interface.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly operatorRepository: OperatorRepository,
    @Inject(authConfig.KEY)
    private readonly authConf: ConfigType<typeof authConfig>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const token = this.extractToken(request);
    if (!token) throw new AccessTokenInvalidException('No auth token');

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.authConf.jwt.secret,
        algorithms: [this.authConf.jwt.algorithm],
        issuer: [TOKEN_ISSUER.user, TOKEN_ISSUER.operator],
      });
    } catch {
      throw new AccessTokenInvalidException('Token is invalid or has expired');
    }

    if (!payload.sub) throw new AccessTokenInvalidException('User is no longer valid');

    if (payload.iss === TOKEN_ISSUER.operator) {
      const operator = await this.operatorRepository.findCurrentOperator(payload.sub);
      if (!operator) throw new AccessTokenInvalidException('Operator is no longer valid');

      request.actor = {
        kind: ACTOR_KIND.OPERATOR,
        operatorId: operator.id,
        isSuperAdmin: operator.isSuperAdmin,
      };
      return true;
    }

    const isActive = await this.userRepository.isActive(payload.sub);
    if (!isActive) throw new AccessTokenInvalidException('User is no longer valid');

    request.actor = { kind: ACTOR_KIND.USER, userId: payload.sub };
    return true;
  }

  private extractToken(request: Request): string | undefined {
    // / +/ means one or more spaces, so 'Bearer   abc' splits into ['Bearer', 'abc'].
    const [scheme, token] = request.headers.authorization?.split(/ +/) ?? [];
    if (scheme?.toLowerCase() === 'bearer' && token) return token;

    return undefined;
  }
}
