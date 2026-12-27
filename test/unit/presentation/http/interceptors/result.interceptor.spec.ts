import { type ExecutionContext, HttpException, Logger } from '@nestjs/common';
import { err, errAsync, ok, okAsync } from 'neverthrow';
import { firstValueFrom, of } from 'rxjs';
import { StorageUnavailableError } from '@core/application/errors/storage-unavailable.error';
import { AppError } from '@core/domain/errors/app.error';
import { ResultInterceptor } from '@presentation/http/interceptors/result.interceptor';

class NameTakenError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'NAME_TAKEN';
}

const intercept = (value: unknown) =>
  firstValueFrom(
    new ResultInterceptor().intercept({} as ExecutionContext, { handle: () => of(value) }),
  );

describe('ResultInterceptor', () => {
  const log = vi.spyOn(Logger.prototype, 'error').mockReturnValue(undefined);

  beforeEach(() => {
    log.mockClear();
  });

  it.each([ok('value'), okAsync('value'), 'value'])('returns the value of %s', async (result) => {
    await expect(intercept(result)).resolves.toBe('value');
  });

  it('turns an expected failure into an HTTP error without logging it', async () => {
    const error: unknown = await intercept(errAsync(new NameTakenError('Name is taken'))).catch(
      (thrown: unknown) => thrown,
    );

    expect(error).toBeInstanceOf(HttpException);
    expect((error as HttpException).getStatus()).toBe(409);
    expect(log).not.toHaveBeenCalled();
  });

  it('logs the cause of a server error', async () => {
    const cause = new Error('connection refused');

    await expect(intercept(err(new StorageUnavailableError(cause)))).rejects.toThrow(HttpException);
    expect(log).toHaveBeenCalledWith(expect.any(String), cause);
  });

  it('throws an unknown error as it is, so it becomes a 500', async () => {
    const bug = new Error('bug');

    await expect(intercept(err(bug))).rejects.toBe(bug);
  });
});
