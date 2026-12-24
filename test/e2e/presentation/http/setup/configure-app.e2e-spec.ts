import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import type { OpenAPIObject } from '@nestjs/swagger';
import request from 'supertest';
import { createApp } from '../../../support/create-app';

describe('configureApp (e2e)', () => {
  let app: INestApplication<Server>;
  let document: OpenAPIObject;

  beforeAll(async () => {
    app = await createApp();

    document = (await request(app.getHttpServer()).get('/docs/json').expect(200))
      .body as OpenAPIObject;
  });

  afterAll(() => app.close());

  it('documents request bodies from their Zod schema', () => {
    expect(document.paths['/api/links']?.post?.requestBody).toMatchObject({
      content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateShortLink' } } },
    });

    expect(document.components?.schemas?.CreateShortLink).toMatchObject({
      required: ['targetUrl'],
      properties: { expiresAt: { type: 'string', format: 'date-time' } },
    });
  });

  it('documents exactly the statuses an endpoint returns', () => {
    const statuses = (path: string, method: 'get' | 'post' | 'delete') =>
      Object.keys(document.paths[path]?.[method]?.responses ?? {});

    expect(statuses('/api/links', 'post')).toEqual(['201', '400', '409', '503']);
    expect(statuses('/api/links/{alias}', 'get')).toEqual(['302', '400', '404', '410', '503']);
    expect(statuses('/api/links/{alias}', 'delete')).toEqual(['204', '400', '404', '503']);
    expect(statuses('/api/health/ready', 'get')).toEqual(['200', '503']);
  });

  it('sets security headers and returns JSON for unknown routes', async () => {
    const response = await request(app.getHttpServer()).get('/api/nope').expect(404);

    expect(response.headers).toHaveProperty('content-security-policy');
    expect(response.body).toMatchObject({ statusCode: 404, error: 'Not Found' });
  });
});
