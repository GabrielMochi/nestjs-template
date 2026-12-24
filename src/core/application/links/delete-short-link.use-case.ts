import type { ResultAsync } from 'neverthrow';
import type { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { Alias } from '@core/domain/links/alias';
import type { InvalidAliasError, LinkNotFoundError } from '@core/domain/links/link.errors';
import type { ShortLinkRepository } from './short-link.repository';

export type DeleteShortLinkError = InvalidAliasError | LinkNotFoundError | StorageUnavailableError;

export class DeleteShortLinkUseCase {
  constructor(private readonly links: ShortLinkRepository) {}

  execute(alias: string): ResultAsync<void, DeleteShortLinkError> {
    return Alias.create(alias).asyncAndThen((validAlias) => this.links.delete(validAlias));
  }
}
