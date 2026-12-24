import { err, ok, type Result } from 'neverthrow';
import { InvalidTargetUrlError } from './link.errors';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

export class TargetUrl {
  private constructor(readonly value: string) {}

  static create(input: string): Result<TargetUrl, InvalidTargetUrlError> {
    const url = URL.parse(input);

    return url && ALLOWED_PROTOCOLS.has(url.protocol)
      ? ok(new TargetUrl(url.href))
      : err(new InvalidTargetUrlError());
  }

  /** Rebuilds a target URL that was already validated before it was stored. */
  static restore(value: string): TargetUrl {
    return new TargetUrl(value);
  }
}
