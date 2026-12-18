import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type {
  CurrentOperatorResponse,
  OperatorSignInResponse,
  SignInRequest,
  SignInTokenResponse,
  UpdateOperatorProfileRequest,
} from '@svntravel/contract';
import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  expandPermissionCells,
} from '@svntravel/permission';
import { compare, genSalt, hash } from 'bcrypt';

import { PASSWORD_SALT_ROUNDS, TOKEN_ISSUER } from '#src/_common/constants/auth.constant.js';
import {
  AccessTokenInvalidException,
  CurrentPasswordInvalidException,
  InvalidCredentialsException,
  RefreshTokenInvalidException,
} from '#src/_common/exceptions/auth.exception.js';
import { generateOpaqueToken } from '#src/_common/utils/generator/string-generator/generate-opaque-token.js';
import { generateSha256Hash } from '#src/_common/utils/generator/string-generator/generate-sha256-hash.js';
import { OperatorRepository } from '#src/operator/repositories/operator.repository.js';
import { TransactionService } from '#src/persistence/transaction.service.js';

import authConfig from './auth.config.js';
import type { JwtPayload, SignInContext } from './auth.interface.js';
import { toCurrentOperatorResponse } from './auth.mapper.js';
import { OperatorCredentialRepository } from './repositories/operator-credential.repository.js';
import { OperatorSessionRepository } from './repositories/operator-session.repository.js';

@Injectable()
export class OperatorAuthService {
  constructor(
    private readonly operatorRepository: OperatorRepository,
    private readonly operatorCredentialRepository: OperatorCredentialRepository,
    private readonly operatorSessionRepository: OperatorSessionRepository,
    private readonly transactionService: TransactionService,
    private readonly jwtService: JwtService,
    @Inject(authConfig.KEY)
    private readonly authConf: ConfigType<typeof authConfig>,
  ) {}

  async localSignIn(
    signInRequest: SignInRequest,
    context: SignInContext,
  ): Promise<OperatorSignInResponse> {
    const operator = await this.operatorRepository.findSignInOperatorByEmail(
      signInRequest.email,
    );
    if (!operator) throw new InvalidCredentialsException();

    const localAuth = await this.operatorCredentialRepository.findLocalPasswordHash(
      operator.id,
    );
    if (!localAuth?.passwordHash) throw new InvalidCredentialsException();
    if (!(await compare(signInRequest.password, localAuth.passwordHash))) {
      throw new InvalidCredentialsException();
    }

    const token = await this.issueTokens(operator.id, context);

    return { token };
  }

  async getCurrentOperator(operatorId: string): Promise<CurrentOperatorResponse> {
    const operator = await this.operatorRepository.findCurrentOperator(operatorId);
    if (!operator) throw new AccessTokenInvalidException('Operator is no longer valid');

    const permissionList = operator.isSuperAdmin
      ? expandPermissionCells([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ])
      : [];

    return toCurrentOperatorResponse(operator, { permissions: permissionList });
  }

  async updateProfile(
    operatorId: string,
    updateOperatorProfileRequest: UpdateOperatorProfileRequest,
  ): Promise<void> {
    await this.operatorRepository.updateProfile(operatorId, updateOperatorProfileRequest);
  }

  async refreshAccessToken(rawRefreshToken: string): Promise<{ accessToken: string }> {
    const session = await this.operatorSessionRepository.findLiveByTokenHash(
      generateSha256Hash(rawRefreshToken),
    );
    if (!session) {
      throw new RefreshTokenInvalidException('Refresh token is invalid or has expired');
    }

    const operator = await this.operatorRepository.findCurrentOperator(session.operatorId);
    if (!operator) {
      throw new RefreshTokenInvalidException('Refresh token owner no longer exists');
    }

    return { accessToken: await this.signAccessToken(session.operatorId) };
  }

  async revokeSession(rawRefreshToken: string): Promise<void> {
    await this.operatorSessionRepository.revokeByTokenHash(generateSha256Hash(rawRefreshToken));
  }

  async changePassword(
    operatorId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const localAuth = await this.operatorCredentialRepository.findLocalPasswordHash(operatorId);
    if (!localAuth?.passwordHash || !(await compare(currentPassword, localAuth.passwordHash))) {
      throw new CurrentPasswordInvalidException('Current password is invalid');
    }

    const newPasswordHash = await hash(newPassword, await genSalt(PASSWORD_SALT_ROUNDS));

    await this.transactionService.run(async () => {
      await this.operatorCredentialRepository.updateLocalPasswordHash(
        operatorId,
        newPasswordHash,
      );
      await this.operatorSessionRepository.revokeAllByOperator(operatorId);
    });
  }

  private async issueTokens(
    operatorId: string,
    context: SignInContext,
  ): Promise<SignInTokenResponse> {
    const accessToken = await this.signAccessToken(operatorId);
    const refreshToken = generateOpaqueToken();

    await this.operatorSessionRepository.create(
      operatorId,
      generateSha256Hash(refreshToken),
      new Date(Date.now() + this.authConf.refresh.ttl),
      context,
    );

    return { accessToken, refreshToken };
  }

  private signAccessToken(operatorId: string): Promise<string> {
    const payload: Pick<JwtPayload, 'sub'> = { sub: operatorId };

    return this.jwtService.signAsync(payload, {
      secret: this.authConf.jwt.secret,
      algorithm: this.authConf.jwt.algorithm,
      issuer: TOKEN_ISSUER.operator,
      expiresIn: this.authConf.jwt.ttl / 1000,
    });
  }
}
