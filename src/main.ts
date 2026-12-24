import { ConsoleLogger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({ json: process.env.NODE_ENV === 'production' }),
  });

  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');
  app.use(helmet());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('NestJS Template')
    .setDescription('NestJS Template API Documentation')
    .setVersion('1.0')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument, { jsonDocumentUrl: '/docs/json' });

  await app.listen(configService.get('process.port') ?? 3000);
}

void bootstrap();
