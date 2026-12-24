import { ShortLink } from '@core/domain/links/short-link';
import type { ShortLinkRecord } from './short-link.record';

export function toRecord(link: ShortLink): ShortLinkRecord {
  return {
    alias: link.alias.value,
    targetUrl: link.targetUrl.value,
    expiresAt: link.expiresAt,
  };
}

export function toDomain(record: ShortLinkRecord): ShortLink {
  return ShortLink.restore(record);
}
