import type { DataSource } from 'typeorm';
import { type DependencyStatus, ReadinessProbe } from '@core/application/health/readiness.probe';
import type { RedisCache } from '@infrastructure/redis/redis-cache';

export class InfrastructureReadinessProbe extends ReadinessProbe {
  constructor(
    private readonly dataSource: DataSource,
    private readonly cache: RedisCache,
  ) {
    super();
  }

  async check(): Promise<Record<string, DependencyStatus>> {
    return {
      database: await this.checkDatabase(),
      cache: this.cache.isReady() ? 'up' : 'degraded',
    };
  }

  private async checkDatabase(): Promise<DependencyStatus> {
    try {
      await this.dataSource.query('SELECT 1');
      return 'up';
    } catch {
      return 'down';
    }
  }
}
