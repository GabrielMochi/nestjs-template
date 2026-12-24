import { STATUS_CODES } from 'node:http';
import { HttpException, HttpStatus } from '@nestjs/common';
import { z } from 'zod';
import type { AppError, AppErrorKind } from '@core/domain/errors/app.error';
import type { ErrorResponse } from './error-response.dto';

const STATUS_BY_KIND: Record<AppErrorKind, HttpStatus> = {
  invalid: HttpStatus.BAD_REQUEST,
  not_found: HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  gone: HttpStatus.GONE,
  unavailable: HttpStatus.SERVICE_UNAVAILABLE,
};

/** The only place that decides what an expected failure looks like over HTTP. */
export function toHttpException(error: AppError): HttpException {
  return createException(
    STATUS_BY_KIND[error.kind],
    { message: error.message, code: error.code },
    error,
  );
}

/** For requests with the wrong shape, rejected before they reach a use case. */
export function toValidationException(error: unknown): HttpException {
  const issues = error instanceof z.core.$ZodError ? error.issues : [];

  return createException(
    HttpStatus.BAD_REQUEST,
    {
      message: 'Request validation failed',
      code: 'VALIDATION_FAILED',
      errors: issues.map(({ path, message }) => ({ path: path.join('.'), message })),
    },
    error,
  );
}

function createException(
  statusCode: HttpStatus,
  body: Omit<ErrorResponse, 'statusCode' | 'error'>,
  cause: unknown,
): HttpException {
  const response: ErrorResponse = { statusCode, error: STATUS_CODES[statusCode], ...body };
  return new HttpException(response, statusCode, { cause });
}
