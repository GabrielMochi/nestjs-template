import { QueryFailedError } from 'typeorm';
import { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { isUniqueViolation, toStorageError } from '@infrastructure/persistence/postgres-errors';

const withCode = (code: string) => Object.assign(new Error(code), { code });
const failedQuery = (code: string) => new QueryFailedError('SELECT 1', [], withCode(code));

describe('postgres errors', () => {
  it('recognizes a unique violation', () => {
    expect(isUniqueViolation(failedQuery('23505'))).toBe(true);
    expect(isUniqueViolation(failedQuery('42P01'))).toBe(false);
  });

  it.each([
    withCode('ECONNREFUSED'),
    failedQuery('57P01'),
    failedQuery('08006'),
    new Error('Connection terminated unexpectedly'),
  ])('treats a lost connection as unavailable: %s', (error) => {
    const result = toStorageError(error);

    expect(result).toBeInstanceOf(StorageUnavailableError);
    expect(result.cause).toBe(error);
  });

  it.each([failedQuery('42P01'), new TypeError('bug')])('throws bugs again: %s', (error) => {
    expect(() => toStorageError(error)).toThrow(error);
  });
});
