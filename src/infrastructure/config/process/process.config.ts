import type { ConfigType } from '@nestjs/config';
import { z } from 'zod';
import { defineConfig } from '../define-config';

export const processConfig = defineConfig('process', {
  directory: __dirname,
  schema: z.object({
    env: z.enum(['development', 'production', 'test']),
    port: z.coerce.number().int().min(0).max(65_535),
  }),
  env: { env: 'NODE_ENV', port: 'PORT' },
});

export type ProcessConfig = ConfigType<typeof processConfig>;
