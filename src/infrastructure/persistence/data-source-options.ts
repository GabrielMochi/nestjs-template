import type { DataSourceOptions } from 'typeorm';
import type { DatabaseConfig } from '@infrastructure/config/database/database.config';
import { ShortLinkRecord } from './links/short-link.record';
import { CreateShortLinks1798070400000 } from './migrations/1798070400000-create-short-links';

/** Shared by the app and the migration commands. Register new records and migrations here. */
export function dataSourceOptions(config: DatabaseConfig): DataSourceOptions {
  return {
    type: 'postgres',
    url: config.url,
    poolSize: config.poolSize,
    connectTimeoutMS: config.connectTimeoutMs,
    entities: [ShortLinkRecord],
    migrations: [CreateShortLinks1798070400000],
    // Tables only change through migrations.
    synchronize: false,
  };
}
