import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { type ProcessConfig, processConfig } from '@infrastructure/config/process/process.config';
import { configureApp } from '@presentation/http/setup/configure-app';
import { AppModule } from './app.module';

async function bootstrap() {
  // Logs are held back until the config that decides their format has loaded.
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get<ProcessConfig>(processConfig.KEY);

  app.useLogger(new ConsoleLogger({ json: config.env === 'production' }));
  configureApp(app);

  await app.listen(config.port);
}

void bootstrap();
