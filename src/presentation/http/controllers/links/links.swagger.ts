import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiFoundResponse,
  ApiNoContentResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { ApiErrorResponse } from '../../errors/api-error-response.swagger';
import { ShortLinkDto } from './links.dto';

export function CreateShortLinkSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a short link' }),
    ApiCreatedResponse({ type: ShortLinkDto }),
    ApiErrorResponse(
      HttpStatus.BAD_REQUEST,
      'VALIDATION_FAILED',
      'INVALID_TARGET_URL',
      'INVALID_ALIAS',
      'EXPIRY_NOT_IN_FUTURE',
    ),
    ApiErrorResponse(HttpStatus.CONFLICT, 'ALIAS_TAKEN'),
    ApiErrorResponse(HttpStatus.SERVICE_UNAVAILABLE, 'STORAGE_UNAVAILABLE'),
  );
}

export function OpenShortLinkSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Open a short link' }),
    ApiFoundResponse({ description: 'Redirects to the target URL.' }),
    ApiErrorResponse(HttpStatus.BAD_REQUEST, 'INVALID_ALIAS'),
    ApiErrorResponse(HttpStatus.NOT_FOUND, 'LINK_NOT_FOUND'),
    ApiErrorResponse(HttpStatus.GONE, 'LINK_EXPIRED'),
    ApiErrorResponse(HttpStatus.SERVICE_UNAVAILABLE, 'STORAGE_UNAVAILABLE'),
  );
}

export function DeleteShortLinkSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete a short link and free its alias' }),
    ApiNoContentResponse(),
    ApiErrorResponse(HttpStatus.BAD_REQUEST, 'INVALID_ALIAS'),
    ApiErrorResponse(HttpStatus.NOT_FOUND, 'LINK_NOT_FOUND'),
    ApiErrorResponse(HttpStatus.SERVICE_UNAVAILABLE, 'STORAGE_UNAVAILABLE'),
  );
}
