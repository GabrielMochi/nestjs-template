import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { registerAs } from '@nestjs/config';
import * as yaml from 'js-yaml';
import type { z } from 'zod';

interface ConfigDefinition<Schema extends z.ZodObject> {
  /** Folder holding `<namespace>.config.yaml`. Pass `__dirname`. */
  directory: string;
  schema: Schema;
  /** Environment variable that overrides each key, when it is set and not empty. */
  env: Partial<Record<keyof z.input<Schema>, string>>;
}

/**
 * Defines a config namespace: YAML defaults, overridden by environment variables, then validated.
 * Invalid config throws, so the app stops at startup and names the setting to fix.
 */
export function defineConfig<Schema extends z.ZodObject>(
  namespace: string,
  { directory, schema, env }: ConfigDefinition<Schema>,
) {
  return registerAs(namespace, (): z.output<Schema> => {
    const file = join(directory, `${namespace}.config.yaml`);
    const defaults = yaml.load(readFileSync(file, 'utf8')) as Record<string, unknown> | undefined;
    const result = schema.safeParse({ ...defaults, ...readOverrides(env) });

    if (!result.success) {
      const problems = result.error.issues.map(({ path, message }) => {
        const key = path.join('.');
        const variable = (env as Record<string, string | undefined>)[key];
        return `  - ${key}${variable ? ` (${variable})` : ''}: ${message}`;
      });

      throw new Error(`Invalid "${namespace}" config:\n${problems.join('\n')}`);
    }

    return result.data;
  });
}

function readOverrides(env: Record<string, string | undefined>): Record<string, string> {
  const overrides: Record<string, string> = {};

  for (const [key, variable] of Object.entries(env)) {
    const value = variable === undefined ? undefined : process.env[variable];
    if (value) overrides[key] = value;
  }

  return overrides;
}
