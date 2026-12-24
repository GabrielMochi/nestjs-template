import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** The body of every error response. Nest's own errors, such as an unknown route, have no `code`. */
const errorResponseSchema = z
  .object({
    statusCode: z.int(),
    error: z.string().optional(),
    message: z.string(),
    code: z.string().optional().describe('Stable identifier for this error'),
    errors: z
      .array(z.object({ path: z.string(), message: z.string() }))
      .optional()
      .describe('Invalid fields, when the request has the wrong shape'),
  })
  .meta({ id: 'ErrorResponse' });

export class ErrorResponseDto extends createZodDto(errorResponseSchema) {}

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
