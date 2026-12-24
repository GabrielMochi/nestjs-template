import type { ResultAsync } from 'neverthrow';
import type { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import type { Alias } from '@core/domain/links/alias';
import type { AliasTakenError, LinkNotFoundError } from '@core/domain/links/link.errors';
import type { ShortLink } from '@core/domain/links/short-link';

/** Port. An abstract class, not an interface, so it can also be its own injection token. */
export abstract class ShortLinkRepository {
  /** Stores a new link. Never overwrites: an expired link keeps its alias too. */
  abstract insert(link: ShortLink): ResultAsync<void, AliasTakenError | StorageUnavailableError>;

  abstract findByAlias(
    alias: Alias,
  ): ResultAsync<ShortLink, LinkNotFoundError | StorageUnavailableError>;

  abstract delete(alias: Alias): ResultAsync<void, LinkNotFoundError | StorageUnavailableError>;
}
