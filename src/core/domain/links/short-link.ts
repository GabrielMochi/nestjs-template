import { err, ok, type Result } from 'neverthrow';
import { Alias } from './alias';
import { ExpiryNotInFutureError, LinkExpiredError } from './link.errors';
import { TargetUrl } from './target-url';

interface NewShortLink {
  alias: Alias;
  targetUrl: TargetUrl;
  expiresAt: Date | null;
}

interface StoredShortLink {
  alias: string;
  targetUrl: string;
  expiresAt: Date | null;
}

export class ShortLink {
  private constructor(
    readonly alias: Alias,
    readonly targetUrl: TargetUrl,
    readonly expiresAt: Date | null,
  ) {}

  static create(
    { alias, targetUrl, expiresAt }: NewShortLink,
    now: Date,
  ): Result<ShortLink, ExpiryNotInFutureError> {
    if (expiresAt && expiresAt <= now) return err(new ExpiryNotInFutureError());
    return ok(new ShortLink(alias, targetUrl, expiresAt));
  }

  /** Rebuilds a stored link. It may have expired since, so the expiry is not checked again. */
  static restore({ alias, targetUrl, expiresAt }: StoredShortLink): ShortLink {
    return new ShortLink(Alias.restore(alias), TargetUrl.restore(targetUrl), expiresAt);
  }

  open(now: Date): Result<TargetUrl, LinkExpiredError> {
    if (this.expiresAt && this.expiresAt <= now) return err(new LinkExpiredError());
    return ok(this.targetUrl);
  }
}
