import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { cleanupOpenApiDoc, createZodValidationPipe } from 'nestjs-zod';
import { toValidationException } from '../errors/to-http-exception';
import { ResultInterceptor } from '../interceptors/result.interceptor';

const ZodValidationPipe = createZodValidationPipe({
  createValidationException: toValidationException,
});

/** All HTTP setup. `main.ts` and the e2e tests both use it, so tests run against the real app. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalInterceptors(new ResultInterceptor());
  // Closes database and Redis connections on SIGTERM.
  app.enableShutdownHooks();
  setupSwagger(app);
}

function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('NestJS Template')
    .setDescription('NestJS Template API Documentation')
    .setVersion('1.0')
    .build();

  const document = cleanupOpenApiDoc(SwaggerModule.createDocument(app, config));
  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: '/docs/json' });
}
