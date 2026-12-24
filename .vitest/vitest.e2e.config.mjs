import { defineConfig } from 'vitest/config';
import { sharedConfig } from './vitest.shared.config.mjs';

export default defineConfig({
  ...sharedConfig,
  test: {
    ...sharedConfig.test,
    include: ['test/e2e/**/*.e2e-spec.ts'],
    globalSetup: ['test/e2e/support/global-setup.ts'],
    // Starting containers can be slow, mostly on the first run.
    hookTimeout: 60_000,
  },
});
