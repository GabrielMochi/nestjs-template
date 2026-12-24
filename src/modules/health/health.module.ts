import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ReadinessProbe } from '@core/application/health/readiness.probe';
import { InfrastructureReadinessProbe } from '@infrastructure/health/infrastructure-readiness.probe';
import { DatabaseModule } from '@infrastructure/persistence/database.module';
import { RedisCache } from '@infrastructure/redis/redis-cache';
import { RedisModule } from '@infrastructure/redis/redis.module';

@Module({
  imports: [DatabaseModule, RedisModule],
  providers: [
    {
      provide: ReadinessProbe,
      inject: [DataSource, RedisCache],
      useFactory: (dataSource: DataSource, cache: RedisCache) =>
        new InfrastructureReadinessProbe(dataSource, cache),
    },
  ],
  exports: [ReadinessProbe],
})
export class HealthModule {}
