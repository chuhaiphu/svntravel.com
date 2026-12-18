import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';

import databaseConfig from './database.config.js';
import { PrismaService } from './prisma.service.js';

@Module({
  imports: [ConfigModule.forFeature(databaseConfig)],
  providers: [
    PrismaService,
    {
      provide: 'DATABASE',
      useFactory: (databaseConf: ConfigType<typeof databaseConfig>) => {
        const adapter = new PrismaPg({
          connectionString: databaseConf.url,
        });
        return adapter;
      },
      inject: [databaseConfig.KEY],
    },
  ],
  exports: [PrismaService],
})
export class PrismaModule {}
