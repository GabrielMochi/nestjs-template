import type { ResultAsync } from 'neverthrow';
import type { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { Alias } from '@core/domain/links/alias';
import type {
  InvalidAliasError,
  LinkExpiredError,
  LinkNotFoundError,
} from '@core/domain/links/link.errors';
import type { TargetUrl } from '@core/domain/links/target-url';
import type { ShortLinkRepository } from './short-link.repository';

export type OpenShortLinkError =
  | InvalidAliasError
  | LinkNotFoundError
  | LinkExpiredError
  | StorageUnavailableError;

export class OpenShortLinkUseCase {
  constructor(
    private readonly links: ShortLinkRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  execute(alias: string): ResultAsync<TargetUrl, OpenShortLinkError> {
    return Alias.create(alias)
      .asyncAndThen((validAlias) => this.links.findByAlias(validAlias))
      .andThen((link) => link.open(this.now()));
  }
}
