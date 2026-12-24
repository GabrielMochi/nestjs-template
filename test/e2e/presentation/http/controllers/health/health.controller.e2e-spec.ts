import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  type DatabaseConfig,
  databaseConfig,
} from '@infrastructure/config/database/database.config';
import { type RedisConfig, redisConfig } from '@infrastructure/config/redis/redis.config';
import { RedisCache } from '@infrastructure/redis/redis-cache';
import { startPostgres } from '../../../../support/containers';
import { createApp } from '../../../../support/create-app';

const TARGET_URL = 'https://example.com/';

describe('HealthController (e2e)', () => {
  let app: INestApplication<Server> | undefined;

  const http = () => request(app!.getHttpServer());

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it('is live and ready when everything works', async () => {
    app = await createApp();
    await vi.waitUntil(() => app!.get(RedisCache).isReady());

    await http().get('/api/health/live').expect(200);
    const { body } = await http().get('/api/health/ready').expect(200);

    expect(body).toMatchObject({
      status: 'ok',
      details: { database: { status: 'up' }, cache: { status: 'up' } },
    });
  });

  it('stays ready and keeps serving links without Redis', async () => {
    const config: RedisConfig = {
      url: 'redis://127.0.0.1:1',
      commandTimeoutMs: 500,
      cacheTtlSeconds: 300,
    };

    app = await createApp((builder) => builder.overrideProvider(redisConfig.KEY).useValue(config));

    const { body: health } = await http().get('/api/health/ready').expect(200);
    const { body: link } = await http().post('/api/links').send({ targetUrl: TARGET_URL });
    const path = `/api/links/${(link as { alias: string }).alias}`;

    expect(health).toMatchObject({ details: { cache: { status: 'up', degraded: true } } });
    await http().get(path).expect(302);
    await http().delete(path).expect(204);
    await http().get(path).expect(404);
  });

  it('stays live but not ready when Postgres stops', async () => {
    const postgres = await startPostgres();

    const config: DatabaseConfig = {
      url: postgres.getConnectionUri(),
      poolSize: 2,
      connectTimeoutMs: 1000,
    };

    app = await createApp((builder) =>
      builder.overrideProvider(databaseConfig.KEY).useValue(config),
    );

    await http().get('/api/health/ready').expect(200);
    await postgres.stop();

    await http().get('/api/health/live').expect(200);
    const { body: health } = await http().get('/api/health/ready').expect(503);
    const { body: error } = await http().get('/api/links/missing').expect(503);

    expect(health).toMatchObject({ status: 'error', error: { database: { status: 'down' } } });

    expect(error).toEqual({
      statusCode: 503,
      error: 'Service Unavailable',
      message: 'Storage is temporarily unavailable',
      code: 'STORAGE_UNAVAILABLE',
    });
  });
});
