import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import type { ShortLink } from '@core/domain/links/short-link';

// These schemas check the shape of a request. The rules, such as which aliases are allowed, belong
// to the domain, so they are only described here.

const createShortLinkSchema = z
  .object({
    targetUrl: z.string().describe('Where the link leads. Must be an http or https address.'),
    alias: z
      .string()
      .optional()
      .describe(
        '3 to 32 letters, digits or hyphens, stored in lowercase. Generated when left out.',
      ),
    expiresAt: z.iso
      .datetime({ offset: true })
      .transform((value) => new Date(value))
      .optional()
      .describe('When the link stops working. Must be in the future. Never expires when left out.'),
  })
  .meta({ id: 'CreateShortLink' });

const shortLinkSchema = z
  .object({
    alias: z.string(),
    targetUrl: z.string(),
    expiresAt: z.iso.datetime().nullable(),
  })
  .meta({ id: 'ShortLink' });

export class CreateShortLinkDto extends createZodDto(createShortLinkSchema) {}

export class ShortLinkDto extends createZodDto(shortLinkSchema) {}

export function toShortLinkDto(link: ShortLink): ShortLinkDto {
  return {
    alias: link.alias.value,
    targetUrl: link.targetUrl.value,
    expiresAt: link.expiresAt?.toISOString() ?? null,
  };
}
