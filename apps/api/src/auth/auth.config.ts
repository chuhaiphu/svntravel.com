import { registerAs } from '@nestjs/config';
import { ACCESS_TOKEN_TTL_MS, CMS_SUBDOMAIN, REFRESH_TOKEN_TTL_MS } from '@svntravel/contract';

import {
  LINK_TOKEN_TTL_MS,
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MS,
  PASSWORD_RESET_LINK_COOLDOWN_MS,
} from '#src/_common/constants/auth.constant.js';

export interface AuthConfig {
  jwt: {
    secret: string;
    ttl: number;
    algorithm: 'HS256';
  };
  refresh: {
    ttl: number;
  };
  resetLink: {
    cooldown: number;
    url: {
      protocol: string;
      host: string;
      path: string;
    };
  };
  signInLink: {
    url: {
      protocol: string;
      host: string;
      path: string;
    };
  };
  verification: {
    otpTtl: number;
    linkTokenTtl: number;
    maxAttempts: number;
  };
}

export default registerAs('auth', (): AuthConfig => {
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) throw new Error('JWT_ACCESS_SECRET: required, received ""');

  const webAppProtocol = process.env.WEB_APP_PROTOCOL || 'http';
  const webAppRootDomain = process.env.WEB_APP_ROOT_DOMAIN || 'localhost:3000';
  const cmsHost = `${CMS_SUBDOMAIN}.${webAppRootDomain}`;

  return {
    jwt: {
      secret,
      ttl: ACCESS_TOKEN_TTL_MS,
      algorithm: 'HS256',
    },
    refresh: {
      ttl: REFRESH_TOKEN_TTL_MS,
    },
    resetLink: {
      cooldown: PASSWORD_RESET_LINK_COOLDOWN_MS,
      url: {
        protocol: webAppProtocol,
        host: cmsHost,
        path: '/reset-password',
      },
    },
    signInLink: {
      url: {
        protocol: webAppProtocol,
        host: cmsHost,
        path: '/login',
      },
    },
    verification: {
      otpTtl: OTP_TTL_MS,
      linkTokenTtl: LINK_TOKEN_TTL_MS,
      maxAttempts: OTP_MAX_ATTEMPTS,
    },
  };
});
