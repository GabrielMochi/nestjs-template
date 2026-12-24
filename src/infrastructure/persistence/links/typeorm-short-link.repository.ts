import { errAsync, okAsync, ResultAsync } from 'neverthrow';
import type { Repository } from 'typeorm';
import type { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { ShortLinkRepository } from '@core/application/links/short-link.repository';
import type { Alias } from '@core/domain/links/alias';
import { AliasTakenError, LinkNotFoundError } from '@core/domain/links/link.errors';
import type { ShortLink } from '@core/domain/links/short-link';
import { isUniqueViolation, toStorageError } from '../postgres-errors';
import { toDomain, toRecord } from './short-link.mapper';
import type { ShortLinkRecord } from './short-link.record';

export class TypeOrmShortLinkRepository extends ShortLinkRepository {
  constructor(private readonly records: Repository<ShortLinkRecord>) {
    super();
  }

  insert(link: ShortLink): ResultAsync<void, AliasTakenError | StorageUnavailableError> {
    // The primary key decides whether the alias is free. Checking first would leave a race.
    return ResultAsync.fromPromise(this.records.insert(toRecord(link)), (error) =>
      isUniqueViolation(error) ? new AliasTakenError() : toStorageError(error),
    ).map(() => undefined);
  }

  findByAlias(alias: Alias): ResultAsync<ShortLink, LinkNotFoundError | StorageUnavailableError> {
    return ResultAsync.fromPromise(
      this.records.findOneBy({ alias: alias.value }),
      toStorageError,
    ).andThen((record) => (record ? okAsync(toDomain(record)) : errAsync(new LinkNotFoundError())));
  }

  delete(alias: Alias): ResultAsync<void, LinkNotFoundError | StorageUnavailableError> {
    return ResultAsync.fromPromise(
      this.records.delete({ alias: alias.value }),
      toStorageError,
    ).andThen(({ affected }) => (affected ? okAsync() : errAsync(new LinkNotFoundError())));
  }
}
