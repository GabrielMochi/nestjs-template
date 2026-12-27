/**
 * What a failure means to a caller, whatever entry point it came through.
 * Each entry point maps kinds, not individual errors, so a new error needs no new mapping.
 */
export type AppErrorKind = 'invalid' | 'not_found' | 'conflict' | 'gone' | 'unavailable';

/** Base class of every expected failure. Return these in a `Result`; don't throw them. */
export abstract class AppError extends Error {
  abstract readonly kind: AppErrorKind;
  /** Stable identifier that clients can rely on, such as `STORAGE_UNAVAILABLE`. */
  abstract readonly code: string;

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}
