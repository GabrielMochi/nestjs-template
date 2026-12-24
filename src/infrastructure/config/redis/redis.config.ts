import type { ConfigType } from '@nestjs/config';
import { z } from 'zod';
import { defineConfig } from '../define-config';

export const redisConfig = defineConfig('redis', {
  directory: __dirname,
  schema: z.object({
    url: z.url({ protocol: /^rediss?$/ }),
    commandTimeoutMs: z.coerce.number().int().positive(),
    cacheTtlSeconds: z.coerce.number().int().positive(),
  }),
  env: { url: 'REDIS_URL', cacheTtlSeconds: 'CACHE_TTL_SECONDS' },
});

export type RedisConfig = ConfigType<typeof redisConfig>;
