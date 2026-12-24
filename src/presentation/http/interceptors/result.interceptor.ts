import {
  type CallHandler,
  type ExecutionContext,
  HttpStatus,
  Injectable,
  Logger,
  type NestInterceptor,
} from '@nestjs/common';
import { Err, Ok } from 'neverthrow';
import { mergeMap, type Observable } from 'rxjs';
import { AppError } from '@core/domain/errors/app.error';
import { toHttpException } from '../errors/to-http-exception';

/**
 * Unwraps the `Result` a controller returns: the value becomes the response and an error becomes an
 * HTTP error. Controllers never unwrap results themselves.
 */
@Injectable()
export class ResultInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResultInterceptor.name);

  intercept(_context: ExecutionContext, next: CallHandler<unknown>): Observable<unknown> {
    return next.handle().pipe(mergeMap(async (value) => this.unwrap(await value)));
  }

  private unwrap(result: unknown): unknown {
    if (result instanceof Ok) return result.value as unknown;
    if (!(result instanceof Err)) return result;

    const error: unknown = result.error;
    if (!(error instanceof AppError)) throw error;

    const exception = toHttpException(error);

    if (exception.getStatus() >= Number(HttpStatus.INTERNAL_SERVER_ERROR)) {
      this.logger.error(error.message, error.cause);
    }

    throw exception;
  }
}
