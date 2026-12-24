import { errAsync, okAsync, type ResultAsync } from 'neverthrow';
import { ShortLinkRepository } from '@core/application/links/short-link.repository';
import type { Alias } from '@core/domain/links/alias';
import { AliasTakenError, LinkNotFoundError } from '@core/domain/links/link.errors';
import type { ShortLink } from '@core/domain/links/short-link';

/** Lets use case tests run without a database. */
export class InMemoryShortLinkRepository extends ShortLinkRepository {
  private readonly links = new Map<string, ShortLink>();

  insert(link: ShortLink): ResultAsync<void, AliasTakenError> {
    if (this.links.has(link.alias.value)) return errAsync(new AliasTakenError());
    this.links.set(link.alias.value, link);
    return okAsync();
  }

  findByAlias(alias: Alias): ResultAsync<ShortLink, LinkNotFoundError> {
    const link = this.links.get(alias.value);
    return link ? okAsync(link) : errAsync(new LinkNotFoundError());
  }

  delete(alias: Alias): ResultAsync<void, LinkNotFoundError> {
    return this.links.delete(alias.value) ? okAsync() : errAsync(new LinkNotFoundError());
  }
}
