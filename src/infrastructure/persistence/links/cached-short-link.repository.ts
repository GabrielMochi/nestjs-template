import { Logger } from '@nestjs/common';
import { errAsync, okAsync, type ResultAsync } from 'neverthrow';
import { z } from 'zod';
import type { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { ShortLinkRepository } from '@core/application/links/short-link.repository';
import type { Alias } from '@core/domain/links/alias';
import type { AliasTakenError, LinkNotFoundError } from '@core/domain/links/link.errors';
import { ShortLink } from '@core/domain/links/short-link';
import type { RedisCache } from '@infrastructure/redis/redis-cache';
import { toRecord } from './short-link.mapper';

const cachedLinkSchema = z.object({
  alias: z.string(),
  targetUrl: z.string(),
  expiresAt: z.coerce.date().nullable(),
});

/**
 * Adds a read cache to another repository. A failing cache never fails a request.
 *
 * A deleted link can still open until its entry expires, if Redis fails during the delete or if a
 * read stores the link again just after it. The TTL limits how long that can last.
 */
export class CachedShortLinkRepository extends ShortLinkRepository {
  private readonly logger = new Logger(CachedShortLinkRepository.name);

  constructor(
    private readonly links: ShortLinkRepository,
    private readonly cache: RedisCache,
    private readonly ttlSeconds: number,
  ) {
    super();
  }

  insert(link: ShortLink): ResultAsync<void, AliasTakenError | StorageUnavailableError> {
    return this.links.insert(link);
  }

  findByAlias(alias: Alias): ResultAsync<ShortLink, LinkNotFoundError | StorageUnavailableError> {
    return this.readCache(alias).andThen((cached) =>
      cached
        ? okAsync(cached)
        : this.links.findByAlias(alias).andThrough((link) => this.writeCache(link)),
    );
  }

  delete(alias: Alias): ResultAsync<void, LinkNotFoundError | StorageUnavailableError> {
    // Clears the cache even when the link is already gone, so repeating a delete removes a stale entry.
    return this.links
      .delete(alias)
      .andThen(() => this.clearCache(alias))
      .orElse((error) => this.clearCache(alias).andThen(() => errAsync(error)));
  }

  private readCache(alias: Alias): ResultAsync<ShortLink | null, never> {
    return this.cache
      .get(cacheKey(alias))
      .map((value) => (value === null ? null : parseCachedLink(value)))
      .orElse(() => okAsync(null));
  }

  private writeCache(link: ShortLink): ResultAsync<void, never> {
    return this.cache
      .set(cacheKey(link.alias), JSON.stringify(toRecord(link)), this.ttlSeconds)
      .orElse(() => okAsync());
  }

  private clearCache(alias: Alias): ResultAsync<void, never> {
    return this.cache.delete(cacheKey(alias)).orElse(() => {
      this.logger.warn(
        `Could not clear "${alias.value}" from the cache. It may still open for up to ${this.ttlSeconds} seconds.`,
      );

      return okAsync();
    });
  }
}

function cacheKey(alias: Alias): string {
  return `short-link:${alias.value}`;
}

/** An entry in an unexpected format, such as one from an older release, counts as a miss. */
function parseCachedLink(value: string): ShortLink | null {
  try {
    return ShortLink.restore(cachedLinkSchema.parse(JSON.parse(value)));
  } catch {
    return null;
  }
}
