import { AppError } from '@core/domain/errors/app.error';

export class StorageUnavailableError extends AppError {
  readonly kind = 'unavailable';
  readonly code = 'STORAGE_UNAVAILABLE';

  constructor(cause: unknown) {
    super('Storage is temporarily unavailable', { cause });
  }
}
