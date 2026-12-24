/**
 * - `up`: working.
 * - `degraded`: failing, but the app still works without it.
 * - `down`: failing, and the app can't serve requests until it recovers.
 */
export type DependencyStatus = 'up' | 'degraded' | 'down';

/** Port. Reports the state of everything the app depends on, by name. */
export abstract class ReadinessProbe {
  abstract check(): Promise<Record<string, DependencyStatus>>;
}
