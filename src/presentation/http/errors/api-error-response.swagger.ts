import type { HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorResponseDto } from './error-response.dto';

/** Documents one error status and the codes it can carry. */
export function ApiErrorResponse(status: HttpStatus, ...codes: string[]) {
  return ApiResponse({
    status,
    type: ErrorResponseDto,
    description: codes.map((code) => `\`${code}\``).join(', '),
  });
}
