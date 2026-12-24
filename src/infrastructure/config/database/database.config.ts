import type { ConfigType } from '@nestjs/config';
import { z } from 'zod';
import { defineConfig } from '../define-config';

export const databaseConfig = defineConfig('database', {
  directory: __dirname,
  schema: z.object({
    url: z.url({ protocol: /^postgres(ql)?$/ }),
    poolSize: z.coerce.number().int().positive(),
    connectTimeoutMs: z.coerce.number().int().positive(),
  }),
  env: { url: 'DATABASE_URL', poolSize: 'DATABASE_POOL_SIZE' },
});

export type DatabaseConfig = ConfigType<typeof databaseConfig>;
