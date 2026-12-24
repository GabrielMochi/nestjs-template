import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { databaseConfig } from './database/database.config';
import { processConfig } from './process/process.config';
import { redisConfig } from './redis/redis.config';

@Module({
  imports: [
    NestConfigModule.forRoot({
      load: [processConfig, databaseConfig, redisConfig],
    }),
  ],
  exports: [NestConfigModule],
})
export class ConfigModule {}
