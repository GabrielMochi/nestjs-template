import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { ShortLinkRecord } from '@infrastructure/persistence/links/short-link.record';
import { RedisCache } from '@infrastructure/redis/redis-cache';
import { createApp } from '../../../../support/create-app';

const TARGET_URL = 'https://example.com/a?b=c';
const newAlias = () => randomUUID().slice(0, 18);

describe('LinksController (e2e)', () => {
  let app: INestApplication<Server>;

  const create = (body: object) => request(app.getHttpServer()).post('/api/links').send(body);
  const open = (alias: string) => request(app.getHttpServer()).get(`/api/links/${alias}`);
  const remove = (alias: string) => request(app.getHttpServer()).delete(`/api/links/${alias}`);

  const store = (record: ShortLinkRecord) =>
    app.get(DataSource).getRepository(ShortLinkRecord).insert(record);

  beforeAll(async () => {
    app = await createApp();
    await vi.waitUntil(() => app.get(RedisCache).isReady());
  });

  afterAll(() => app.close());

  it('creates a link and redirects to its target', async () => {
    const alias = newAlias();

    const created = await create({ targetUrl: TARGET_URL, alias: alias.toUpperCase() }).expect(201);
    const opened = await open(alias).expect(302);

    expect(created.body).toEqual({ alias, targetUrl: TARGET_URL, expiresAt: null });
    expect(opened.headers.location).toBe(TARGET_URL);
  });

  it('generates an alias when none is given', async () => {
    const { body } = await create({ targetUrl: TARGET_URL }).expect(201);

    expect(body).toMatchObject({ alias: expect.stringMatching(/^[a-z0-9]{7}$/) as string });
  });

  it('converts the expiry to UTC', async () => {
    const { body } = await create({
      targetUrl: TARGET_URL,
      expiresAt: '2999-01-01T00:00:00-03:00',
    }).expect(201);

    expect(body).toMatchObject({ expiresAt: '2999-01-01T03:00:00.000Z' });
  });

  it('rejects an alias that is already taken', async () => {
    const alias = newAlias();
    await create({ targetUrl: TARGET_URL, alias }).expect(201);

    const { body } = await create({ targetUrl: TARGET_URL, alias }).expect(409);

    expect(body).toEqual({
      statusCode: 409,
      error: 'Conflict',
      message: 'Alias is already taken',
      code: 'ALIAS_TAKEN',
    });
  });

  it('gives an alias to only one of several simultaneous requests', async () => {
    const alias = newAlias();

    const responses = await Promise.all(
      Array.from({ length: 5 }, () => create({ targetUrl: TARGET_URL, alias })),
    );

    expect(responses.map(({ status }) => status).toSorted((a, b) => a - b)).toEqual([
      201, 409, 409, 409, 409,
    ]);
  });

  it('lists the invalid fields when the request has the wrong shape', async () => {
    const { body } = await create({ alias: 42, expiresAt: 'tomorrow' }).expect(400);

    expect(body).toMatchObject({
      code: 'VALIDATION_FAILED',
      errors: [{ path: 'targetUrl' }, { path: 'alias' }, { path: 'expiresAt' }],
    });
  });

  it.each([
    ['INVALID_TARGET_URL', { targetUrl: 'javascript:alert(1)' }],
    ['INVALID_ALIAS', { targetUrl: TARGET_URL, alias: 'a b' }],
    ['EXPIRY_NOT_IN_FUTURE', { targetUrl: TARGET_URL, expiresAt: '2000-01-01T00:00:00Z' }],
  ])('responds with %s when a domain rule is broken', async (code, input) => {
    const { body } = await create(input).expect(400);

    expect(body).toMatchObject({ code });
  });

  it('responds with 404 for an unknown alias', async () => {
    const { body } = await open(newAlias()).expect(404);

    expect(body).toMatchObject({ code: 'LINK_NOT_FOUND' });
  });

  it('responds with 410 for an expired link and keeps its alias taken', async () => {
    const alias = newAlias();
    await store({ alias, targetUrl: TARGET_URL, expiresAt: new Date('2000-01-01') });

    const { body } = await open(alias).expect(410);
    await create({ targetUrl: TARGET_URL, alias }).expect(409);

    expect(body).toMatchObject({ code: 'LINK_EXPIRED' });
  });

  it('serves a link from the cache once it has been opened', async () => {
    const alias = newAlias();
    await create({ targetUrl: TARGET_URL, alias }).expect(201);
    await open(alias).expect(302);

    await app.get(DataSource).getRepository(ShortLinkRecord).delete({ alias });

    await open(alias).expect(302);
  });

  it('deletes a link, clears it from the cache and frees its alias', async () => {
    const alias = newAlias();
    await create({ targetUrl: TARGET_URL, alias }).expect(201);
    await open(alias).expect(302);

    const deleted = await remove(alias).expect(204);

    expect(deleted.text).toBe('');
    await open(alias).expect(404);
    await remove(alias).expect(404);
    await create({ targetUrl: TARGET_URL, alias }).expect(201);
  });
});
