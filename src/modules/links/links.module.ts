import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateShortLinkUseCase } from '@core/application/links/create-short-link.use-case';
import { DeleteShortLinkUseCase } from '@core/application/links/delete-short-link.use-case';
import { OpenShortLinkUseCase } from '@core/application/links/open-short-link.use-case';
import { ShortLinkRepository } from '@core/application/links/short-link.repository';
import { ConfigModule } from '@infrastructure/config/config.module';
import { type RedisConfig, redisConfig } from '@infrastructure/config/redis/redis.config';
import { DatabaseModule } from '@infrastructure/persistence/database.module';
import { CachedShortLinkRepository } from '@infrastructure/persistence/links/cached-short-link.repository';
import { ShortLinkRecord } from '@infrastructure/persistence/links/short-link.record';
import { TypeOrmShortLinkRepository } from '@infrastructure/persistence/links/typeorm-short-link.repository';
import { RedisCache } from '@infrastructure/redis/redis-cache';
import { RedisModule } from '@infrastructure/redis/redis.module';

/** Connects the short link use cases to their adapters. Every entry point imports this module. */
@Module({
  imports: [ConfigModule, DatabaseModule, RedisModule],
  providers: [
    {
      provide: ShortLinkRepository,
      inject: [DataSource, RedisCache, redisConfig.KEY],
      useFactory: (dataSource: DataSource, cache: RedisCache, config: RedisConfig) =>
        new CachedShortLinkRepository(
          new TypeOrmShortLinkRepository(dataSource.getRepository(ShortLinkRecord)),
          cache,
          config.cacheTtlSeconds,
        ),
    },
    {
      provide: CreateShortLinkUseCase,
      inject: [ShortLinkRepository],
      useFactory: (links: ShortLinkRepository) => new CreateShortLinkUseCase(links),
    },
    {
      provide: OpenShortLinkUseCase,
      inject: [ShortLinkRepository],
      useFactory: (links: ShortLinkRepository) => new OpenShortLinkUseCase(links),
    },
    {
      provide: DeleteShortLinkUseCase,
      inject: [ShortLinkRepository],
      useFactory: (links: ShortLinkRepository) => new DeleteShortLinkUseCase(links),
    },
  ],
  exports: [CreateShortLinkUseCase, OpenShortLinkUseCase, DeleteShortLinkUseCase],
})
export class LinksModule {}
