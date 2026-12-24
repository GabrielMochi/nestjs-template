import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer } from '@testcontainers/redis';
import { DataSource } from 'typeorm';
import { dataSourceOptions } from '@infrastructure/persistence/data-source-options';

/** Starts Postgres with every migration applied. */
export async function startPostgres() {
  const container = await new PostgreSqlContainer('postgres:18-alpine').start();

  const dataSource = new DataSource(
    dataSourceOptions({
      url: container.getConnectionUri(),
      poolSize: 1,
      connectTimeoutMs: 5000,
    }),
  );

  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();

  return container;
}

export function startRedis() {
  return new RedisContainer('redis:8-alpine').start();
}
