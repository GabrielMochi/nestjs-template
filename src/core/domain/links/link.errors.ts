import { AppError } from '../errors/app.error';

export class InvalidAliasError extends AppError {
  readonly kind = 'invalid';
  readonly code = 'INVALID_ALIAS';

  constructor() {
    super('Alias must have 3 to 32 letters, digits or hyphens');
  }
}

export class InvalidTargetUrlError extends AppError {
  readonly kind = 'invalid';
  readonly code = 'INVALID_TARGET_URL';

  constructor() {
    super('Target URL must be a valid http or https address');
  }
}

export class ExpiryNotInFutureError extends AppError {
  readonly kind = 'invalid';
  readonly code = 'EXPIRY_NOT_IN_FUTURE';

  constructor() {
    super('Expiry must be in the future');
  }
}

export class AliasTakenError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'ALIAS_TAKEN';

  constructor() {
    super('Alias is already taken');
  }
}

export class LinkNotFoundError extends AppError {
  readonly kind = 'not_found';
  readonly code = 'LINK_NOT_FOUND';

  constructor() {
    super('Short link not found');
  }
}

export class LinkExpiredError extends AppError {
  readonly kind = 'gone';
  readonly code = 'LINK_EXPIRED';

  constructor() {
    super('Short link has expired');
  }
}
