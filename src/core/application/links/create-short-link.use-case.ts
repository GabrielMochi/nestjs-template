import { errAsync, type ResultAsync } from 'neverthrow';
import type { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { Alias } from '@core/domain/links/alias';
import {
  AliasTakenError,
  type ExpiryNotInFutureError,
  type InvalidAliasError,
  type InvalidTargetUrlError,
} from '@core/domain/links/link.errors';
import { ShortLink } from '@core/domain/links/short-link';
import { TargetUrl } from '@core/domain/links/target-url';
import type { ShortLinkRepository } from './short-link.repository';

const GENERATED_ALIAS_ATTEMPTS = 3;

export interface CreateShortLinkInput {
  targetUrl: string;
  /** Generated when missing. */
  alias?: string;
  /** Never expires when missing. */
  expiresAt?: Date;
}

export type CreateShortLinkError =
  | InvalidTargetUrlError
  | InvalidAliasError
  | ExpiryNotInFutureError
  | AliasTakenError
  | StorageUnavailableError;

export class CreateShortLinkUseCase {
  constructor(
    private readonly links: ShortLinkRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  execute(input: CreateShortLinkInput): ResultAsync<ShortLink, CreateShortLinkError> {
    const expiresAt = input.expiresAt ?? null;

    return TargetUrl.create(input.targetUrl).asyncAndThen((targetUrl) => {
      if (input.alias === undefined) return this.saveWithGeneratedAlias(targetUrl, expiresAt);

      return Alias.create(input.alias).asyncAndThen((alias) =>
        this.save(alias, targetUrl, expiresAt),
      );
    });
  }

  private saveWithGeneratedAlias(
    targetUrl: TargetUrl,
    expiresAt: Date | null,
    attemptsLeft = GENERATED_ALIAS_ATTEMPTS,
  ): ResultAsync<ShortLink, CreateShortLinkError> {
    return this.save(Alias.generate(), targetUrl, expiresAt).orElse((error) =>
      error instanceof AliasTakenError && attemptsLeft > 1
        ? this.saveWithGeneratedAlias(targetUrl, expiresAt, attemptsLeft - 1)
        : errAsync(error),
    );
  }

  private save(
    alias: Alias,
    targetUrl: TargetUrl,
    expiresAt: Date | null,
  ): ResultAsync<ShortLink, CreateShortLinkError> {
    return ShortLink.create({ alias, targetUrl, expiresAt }, this.now()).asyncAndThen((link) =>
      this.links.insert(link).map(() => link),
    );
  }
}
