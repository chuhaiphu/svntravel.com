import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import type { AppInfoResponse } from '@svntravel/contract';

import appConfig from './app.config.js';

@Injectable()
export class AppService {
  constructor(@Inject(appConfig.KEY) private readonly appConf: ConfigType<typeof appConfig>) {}

  findAppInfo(): AppInfoResponse {
    return { name: this.appConf.name, version: this.appConf.version };
  }
}
