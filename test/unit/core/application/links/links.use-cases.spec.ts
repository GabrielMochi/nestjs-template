import { errAsync } from 'neverthrow';
import { CreateShortLinkUseCase } from '@core/application/links/create-short-link.use-case';
import { DeleteShortLinkUseCase } from '@core/application/links/delete-short-link.use-case';
import { OpenShortLinkUseCase } from '@core/application/links/open-short-link.use-case';
import {
  AliasTakenError,
  LinkExpiredError,
  LinkNotFoundError,
} from '@core/domain/links/link.errors';
import { InMemoryShortLinkRepository } from '../../../../support/in-memory-short-link.repository';

const targetUrl = 'https://example.com/';

describe('short link use cases', () => {
  let now: Date;
  let links: InMemoryShortLinkRepository;
  let create: CreateShortLinkUseCase;
  let open: OpenShortLinkUseCase;

  beforeEach(() => {
    now = new Date('2026-01-01T12:00:00Z');
    links = new InMemoryShortLinkRepository();
    create = new CreateShortLinkUseCase(links, () => now);
    open = new OpenShortLinkUseCase(links, () => now);
  });

  it('opens a created link, whatever the case of its alias', async () => {
    await create.execute({ targetUrl, alias: 'sale' });

    const result = await open.execute('SALE');

    expect(result._unsafeUnwrap().value).toBe(targetUrl);
  });

  it('stops opening a link once it expires', async () => {
    await create.execute({ targetUrl, alias: 'sale', expiresAt: new Date('2026-01-02') });
    now = new Date('2026-01-02');

    const result = await open.execute('sale');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(LinkExpiredError);
  });

  it('does not retry when a chosen alias is taken', async () => {
    const insert = vi.spyOn(links, 'insert').mockReturnValue(errAsync(new AliasTakenError()));

    const result = await create.execute({ targetUrl, alias: 'sale' });

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(AliasTakenError);
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it('retries with another alias when a generated one is taken', async () => {
    const insert = vi
      .spyOn(links, 'insert')
      .mockReturnValueOnce(errAsync(new AliasTakenError()))
      .mockReturnValueOnce(errAsync(new AliasTakenError()));

    const result = await create.execute({ targetUrl });
    const tried = insert.mock.calls.map(([link]) => link.alias.value);

    expect(result.isOk()).toBe(true);
    expect(new Set(tried).size).toBe(3);
  });

  it('stops retrying after three attempts', async () => {
    const insert = vi.spyOn(links, 'insert').mockReturnValue(errAsync(new AliasTakenError()));

    const result = await create.execute({ targetUrl });

    expect(result.isErr()).toBe(true);
    expect(insert).toHaveBeenCalledTimes(3);
  });

  it('deletes a link', async () => {
    const remove = new DeleteShortLinkUseCase(links);
    await create.execute({ targetUrl, alias: 'sale' });

    expect((await remove.execute('sale')).isOk()).toBe(true);
    expect((await open.execute('sale'))._unsafeUnwrapErr()).toBeInstanceOf(LinkNotFoundError);
  });
});
