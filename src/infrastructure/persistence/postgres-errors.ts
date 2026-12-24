import { QueryFailedError } from 'typeorm';
import { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';

// https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = '23505';

/** Connection failures (08...), too many connections, and a server shutting down or starting. */
const UNAVAILABLE_SQL_STATES = /^(08...|53300|57P0[123])$/;

const UNAVAILABLE_SOCKET_CODES = new Set([
  'EAI_AGAIN',
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'EPIPE',
  'ETIMEDOUT',
]);

// `pg` reports these without a code.
const UNAVAILABLE_MESSAGES = /connection terminated|timeout exceeded when trying to connect/i;

export function isUniqueViolation(error: unknown): boolean {
  return readCode(error) === UNIQUE_VIOLATION;
}

/**
 * Turns a lost connection into an expected failure. Anything else, such as invalid SQL or a missing
 * table, is a bug, so it is thrown again and ends up as a 500.
 */
export function toStorageError(error: unknown): StorageUnavailableError {
  if (isUnavailable(error)) return new StorageUnavailableError(error);
  throw error;
}

function isUnavailable(error: unknown): boolean {
  const code = readCode(error);

  if (code !== undefined) {
    return UNAVAILABLE_SOCKET_CODES.has(code) || UNAVAILABLE_SQL_STATES.test(code);
  }

  return error instanceof Error && UNAVAILABLE_MESSAGES.test(error.message);
}

function readCode(error: unknown): string | undefined {
  const source: unknown = error instanceof QueryFailedError ? error.driverError : error;

  return source instanceof Error && 'code' in source && typeof source.code === 'string'
    ? source.code
    : undefined;
}
