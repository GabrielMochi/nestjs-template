import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import { ResultAsync } from 'neverthrow';
import { createClient } from 'redis';
import { type RedisConfig, redisConfig } from '@infrastructure/config/redis/redis.config';

export class CacheUnavailableError extends Error {
  constructor(cause: unknown) {
    super('Cache is unavailable', { cause });
    this.name = 'CacheUnavailableError';
  }
}

/**
 * The app's only Redis connection. Redis is optional at runtime: the app starts without it, calls
 * fail fast while it is down, and the client keeps reconnecting in the background.
 */
@Injectable()
export class RedisCache implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RedisCache.name);
  private readonly client: ReturnType<typeof createClient>;
  private outageLogged = false;

  constructor(@Inject(redisConfig.KEY) config: RedisConfig) {
    this.client = createClient({
      url: config.url,
      disableOfflineQueue: true,
      commandOptions: { timeout: config.commandTimeoutMs },
    });

    this.client.on('error', (error: unknown) => this.logOutageOnce(error));

    this.client.on('ready', () => {
      this.outageLogged = false;
      this.logger.log('Connected to Redis');
    });
  }

  onModuleInit(): void {
    // Not awaited: with Redis down this stays pending while the client retries.
    this.client.connect().catch((error: unknown) => this.logOutageOnce(error));
  }

  // Runs after the HTTP server has stopped, so requests in progress can still use the cache.
  async onApplicationShutdown(): Promise<void> {
    if (this.client.isReady) await this.client.close();
    else if (this.client.isOpen) this.client.destroy();
  }

  isReady(): boolean {
    return this.client.isReady;
  }

  get(key: string): ResultAsync<string | null, CacheUnavailableError> {
    return this.run(() => this.client.get(key));
  }

  set(key: string, value: string, ttlSeconds: number): ResultAsync<void, CacheUnavailableError> {
    return this.run(() =>
      this.client.set(key, value, { expiration: { type: 'EX', value: ttlSeconds } }),
    ).map(() => undefined);
  }

  delete(key: string): ResultAsync<void, CacheUnavailableError> {
    return this.run(() => this.client.del(key)).map(() => undefined);
  }

  private run<T>(command: () => Promise<T>): ResultAsync<T, CacheUnavailableError> {
    return ResultAsync.fromPromise(command(), (error) => new CacheUnavailableError(error));
  }

  private logOutageOnce(error: unknown): void {
    if (this.outageLogged) return;
    this.outageLogged = true;
    this.logger.warn(`Redis is unavailable, continuing without a cache: ${String(error)}`);
  }
}
