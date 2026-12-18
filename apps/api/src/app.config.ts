import { registerAs } from '@nestjs/config';

import { APP_NAME } from '#src/_common/constants/app.constant.js';

export interface AppConfig {
  name: string;
  version: string;
  port: number;
  trustedProxyHopCount: number;
}

export default registerAs('app', (): AppConfig => ({
  name: APP_NAME,
  version: process.env.VERSION || 'unknown',
  port: Number(process.env.PORT || 8000),
  trustedProxyHopCount: Number(process.env.TRUSTED_PROXY_HOP_COUNT || 1),
}));
