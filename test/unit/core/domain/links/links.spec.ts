import { Alias } from '@core/domain/links/alias';
import {
  ExpiryNotInFutureError,
  InvalidAliasError,
  InvalidTargetUrlError,
  LinkExpiredError,
} from '@core/domain/links/link.errors';
import { ShortLink } from '@core/domain/links/short-link';
import { TargetUrl } from '@core/domain/links/target-url';

const NOW = new Date('2026-01-01T12:00:00Z');
const LATER = new Date('2026-01-01T12:00:01Z');

describe('Alias', () => {
  it.each(['abc', 'summer-sale-2026', 'a'.repeat(32)])('accepts %s', (input) => {
    expect(Alias.create(input)._unsafeUnwrap().value).toBe(input);
  });

  it('converts to lowercase', () => {
    expect(Alias.create('Summer-Sale')._unsafeUnwrap().value).toBe('summer-sale');
  });

  it.each(['', 'ab', 'a'.repeat(33), 'a b c', 'a/b/c', 'ação', 'abc\n'])('rejects %j', (input) => {
    expect(Alias.create(input)._unsafeUnwrapErr()).toBeInstanceOf(InvalidAliasError);
  });

  it('generates valid aliases', () => {
    const { value } = Alias.generate();

    expect(value).toHaveLength(7);
    expect(Alias.create(value)._unsafeUnwrap().value).toBe(value);
  });
});

describe('TargetUrl', () => {
  it.each(['http://example.com/', 'https://example.com/a?b=c#d'])('accepts %s', (input) => {
    expect(TargetUrl.create(input)._unsafeUnwrap().value).toBe(input);
  });

  it.each(['', 'example.com', '/path', 'javascript:alert(1)', 'ftp://example.com'])(
    'rejects %j',
    (input) => {
      expect(TargetUrl.create(input)._unsafeUnwrapErr()).toBeInstanceOf(InvalidTargetUrlError);
    },
  );
});

describe('ShortLink', () => {
  const alias = Alias.generate();
  const targetUrl = TargetUrl.create('https://example.com/')._unsafeUnwrap();

  it('must expire in the future', () => {
    const result = ShortLink.create({ alias, targetUrl, expiresAt: NOW }, NOW);

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(ExpiryNotInFutureError);
  });

  it('opens until the moment it expires', () => {
    const link = ShortLink.create({ alias, targetUrl, expiresAt: LATER }, NOW)._unsafeUnwrap();

    expect(link.open(NOW)._unsafeUnwrap()).toBe(targetUrl);
    expect(link.open(LATER)._unsafeUnwrapErr()).toBeInstanceOf(LinkExpiredError);
  });

  it('never expires without an expiry', () => {
    const link = ShortLink.create({ alias, targetUrl, expiresAt: null }, NOW)._unsafeUnwrap();

    expect(link.open(new Date('9999-01-01'))._unsafeUnwrap()).toBe(targetUrl);
  });
});
