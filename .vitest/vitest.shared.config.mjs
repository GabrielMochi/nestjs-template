import { resolve } from 'node:path';

export const sharedConfig = {
  resolve: {
    alias: {
      '@core': resolve(import.meta.dirname, '../src/core'),
      '@infrastructure': resolve(import.meta.dirname, '../src/infrastructure'),
      '@modules': resolve(import.meta.dirname, '../src/modules'),
      '@presentation': resolve(import.meta.dirname, '../src/presentation'),
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
};
