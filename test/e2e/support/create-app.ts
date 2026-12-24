import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import { configureApp } from '@presentation/http/setup/configure-app';
import { AppModule } from '../../../src/app.module';

/** Boots the real app, set up as in `main.ts`. Pass `override` to replace providers. */
export async function createApp(
  override: (builder: TestingModuleBuilder) => TestingModuleBuilder = (builder) => builder,
): Promise<INestApplication<Server>> {
  const module = await override(Test.createTestingModule({ imports: [AppModule] })).compile();
  const app = module.createNestApplication<INestApplication<Server>>();

  configureApp(app);
  // Listen here. Otherwise supertest starts and closes the server around each request, which can cut
  // off other requests that are still running.
  await app.listen(0);

  return app;
}
