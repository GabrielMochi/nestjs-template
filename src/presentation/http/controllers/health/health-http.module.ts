import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthModule } from '@modules/health/health.module';
import { HealthController } from './health.controller';

@Module({
  imports: [TerminusModule, HealthModule],
  controllers: [HealthController],
})
export class HealthHttpModule {}
