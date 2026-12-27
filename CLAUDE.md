# NestJS Template

NestJS 11 API template using Clean Architecture. Use pnpm, never npm or yarn.

## Commands

- Typecheck: `pnpm typecheck`
- Lint with autofix: `pnpm lint`
- Format: `pnpm format`
- Unit tests: `pnpm test`
- E2E tests: `pnpm test:e2e` (needs Docker running; starts its own Postgres and Redis)
- Everything CI runs: `pnpm check`
- Migrations: `pnpm migration:generate src/infrastructure/persistence/migrations/<name>`, then `pnpm build && pnpm migration:run`
- Single test file: append part of its path, e.g. `pnpm test:e2e health`

A hook formats and lints each file you edit, so don't run those by hand. Before finishing a code change, run typecheck and the affected tests.

## Architecture

Dependencies point inward to `core`, and lint enforces it. Short links are the example feature: copy their files when adding one. To remove them, follow `docs/remove-example.md`.

- `src/core/domain`: entities, value objects and their errors.
- `src/core/application`: use cases, and the ports they depend on. `core` may only import its own code, `neverthrow` and `node:crypto`, so no `@Injectable()`.
- `src/infrastructure`: port implementations (`persistence/`, `redis/`), plus `config/`.
- `src/modules/<feature>`: one Nest module per feature that connects use cases to adapters. The only place, besides `app.module.ts`, that imports both `core` and `infrastructure`. See `docs/adr/0001-one-wiring-module-per-feature.md`.
- `src/presentation/http`: thin controllers that call one use case. Never imports `infrastructure`; only `*.module.ts` files import from `src/modules`.

Import across layers with `@core/*`, `@infrastructure/*`, `@modules/*` and `@presentation/*`. Aliases are declared in both `tsconfig.json` and `.vitest/vitest.shared.config.mjs`; keep them in sync.

### Adding a feature

1. Domain and errors in `core/domain/<feature>`; use cases and ports in `core/application/<feature>`.
2. Adapters in `infrastructure`. Register new TypeORM records and migrations in `persistence/data-source-options.ts`.
3. Wiring in `modules/<feature>/<feature>.module.ts`.
4. Controller, DTOs, Swagger file and `<feature>-http.module.ts` in `presentation/http/controllers/<feature>`, then import that module in `app.module.ts`.

## Conventions

- **Errors:** return expected failures as a `Result` or `ResultAsync` holding an `AppError` subclass; throw only for bugs and invalid startup config. Controllers return the result as it is, and `ResultInterceptor` turns it into a response. HTTP statuses come from the error's `kind`. See `docs/adr/0002-results-for-expected-failures.md`.
- **Library calls:** wrap them with `ResultAsync.fromPromise`, and turn only failures you expect into errors. For Postgres, use `toStorageError`.
- **Validation:** Zod DTOs check the shape of a request. Rules belong to the domain; don't repeat them in the DTO.
- **Ports** are abstract classes, so the class is also the injection token.
- **Swagger:** decorators go in a sibling `*.swagger.ts` file, composed with `applyDecorators`. Body schemas come from the Zod DTOs.
- **Config:** to add a namespace, copy `src/infrastructure/config/redis/` and add it to `load` in `config.module.ts`. Inject it with its `.KEY`. Never read `process.env` elsewhere. Secrets get no YAML default.
- **Tests:** they live in `test/`, never beside the source: `test/unit/**/*.spec.ts` and `test/e2e/**/*.e2e-spec.ts`, mirroring the `src/` path. E2E tests boot the real app with `createApp()`.
- **Commits** follow Conventional Commits.

## Gotchas

- Swagger is served at `/docs`, without the `/api` prefix.
- Migration commands run against `dist`, so build first. Migrations never run at app startup.
- E2E tests log a failed health check and an unavailable storage error on purpose.
- Test files share one database, so use unique data in each test.

## Agent skills

### Issue tracker

Issues and specs live in this repo's GitHub Issues, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default roles, each label named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
