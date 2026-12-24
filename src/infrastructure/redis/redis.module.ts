import { Module } from '@nestjs/common';
import { ConfigModule } from '@infrastructure/config/config.module';
import { RedisCache } from './redis-cache';

@Module({
  imports: [ConfigModule],
  providers: [RedisCache],
  exports: [RedisCache],
})
export class RedisModule {}
