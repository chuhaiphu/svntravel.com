import { resolve } from 'node:path';

import { BadRequestException, HttpStatus, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import type { StorageConfig } from '#src/storage/storage.config.js';

import type { AppConfig } from './app.config.js';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  const appConf = configService.get<AppConfig>('app')!;

  app.set('trust proxy', appConf.trustedProxyHopCount);

  app.useBodyParser('json', { limit: '2mb' });

  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      validateCustomDecorators: true,
      exceptionFactory: (issues) =>
        new BadRequestException({
          error: 'VALIDATION_FAILED',
          message: 'Validation failed',
          statusCode: HttpStatus.BAD_REQUEST,
          errors: issues,
        }),
    }),
  );

  const storageConf = configService.get<StorageConfig>('storage')!;
  if (process.env.NODE_ENV !== 'production' && storageConf.driver === 'local') {
    app.useStaticAssets(resolve(storageConf.localRoot), {
      prefix: new URL(storageConf.publicBaseUrl).pathname,
    });
  }

  await app.listen(appConf.port);
}
void bootstrap();
