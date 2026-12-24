import { databaseConfig } from '@infrastructure/config/database/database.config';
import { processConfig } from '@infrastructure/config/process/process.config';

describe('defineConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('uses the YAML defaults', () => {
    vi.stubEnv('NODE_ENV', undefined);
    vi.stubEnv('PORT', undefined);

    expect(processConfig()).toEqual({ env: 'development', port: 3000 });
  });

  it('lets environment variables override the defaults', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('PORT', '4567');

    expect(processConfig()).toEqual({ env: 'production', port: 4567 });
  });

  it('ignores empty environment variables', () => {
    vi.stubEnv('PORT', '');

    expect(processConfig().port).toBe(3000);
  });

  it('names the environment variable when a value is missing or invalid', () => {
    vi.stubEnv('PORT', 'abc');
    vi.stubEnv('DATABASE_URL', undefined);

    expect(() => processConfig()).toThrow(/Invalid "process" config:\n {2}- port \(PORT\)/);
    expect(() => databaseConfig()).toThrow(/url \(DATABASE_URL\)/);
  });
});
