import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  HealthCheck,
  type HealthCheckResult,
  HealthCheckService,
  type HealthIndicatorResult,
  HealthIndicatorService,
} from '@nestjs/terminus';
import { type DependencyStatus, ReadinessProbe } from '@core/application/health/readiness.probe';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: HealthIndicatorService,
    private readonly readiness: ReadinessProbe,
  ) {}

  // Checks no dependencies on purpose: restarting this process would not fix a database outage.
  @ApiOperation({ summary: 'Whether the process is running' })
  @Get('live')
  @HealthCheck()
  live(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }

  @ApiOperation({ summary: 'Whether the app can serve requests' })
  @Get('ready')
  @HealthCheck()
  async ready(): Promise<HealthCheckResult> {
    const dependencies = Object.entries(await this.readiness.check());

    return this.health.check(
      dependencies.map(
        ([name, status]) =>
          () =>
            this.toIndicator(name, status),
      ),
    );
  }

  private toIndicator(name: string, status: DependencyStatus): HealthIndicatorResult {
    const indicator = this.indicators.check(name);
    if (status === 'down') return indicator.down();
    return status === 'degraded' ? indicator.up({ degraded: true }) : indicator.up();
  }
}
