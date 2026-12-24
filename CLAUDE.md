# NestJS Template

NestJS 11 API template using Clean Architecture. Use pnpm, never npm or yarn.

## Commands

- Typecheck: `pnpm typecheck`
- Lint with autofix: `pnpm lint`
- Format: `pnpm format`
- Unit tests: `pnpm test`
- E2E tests: `pnpm test:e2e`
- Single test file: append part of its path, e.g. `pnpm test:e2e health`

A hook formats and lints each file you edit, so don't run those by hand. Before finishing a code change, run typecheck and the affected tests.

## Architecture

Dependencies point inward: `presentation` and `infrastructure` may import from `core`, never the reverse, and must not import each other. Only `*.module.ts` files in `presentation` may import `infrastructure`, to wire implementations. Lint enforces all this and bans `@nestjs/*` in `core`, so register use cases as providers from an outer-layer module (`useFactory`), without `@Injectable()`.

- `src/core/domain`: entities, value objects, domain events. Plain TypeScript, no framework imports.
- `src/core/application`: use cases, and the ports (interfaces) they depend on.
- `src/infrastructure`: implementations of ports, in `persistence/` (databases, repositories) and `adapters/` (external APIs, queues), plus `config/`.
- `src/presentation/http`: thin `controllers/` that validate input, call one use case and return the result. Also `filters/`, `interceptors/`, `guards/` and `middleware/`.

Some of these folders don't exist yet; create them when first needed.

Import across layers with `@core/*`, `@infrastructure/*` and `@presentation/*`. Aliases are declared in both `tsconfig.json` and `.vitest/vitest.shared.config.mjs`; keep them in sync.

## Conventions

- Tests live in `test/`, never beside the source: `test/unit/**/*.spec.ts` and `test/e2e/**/*.e2e-spec.ts`, mirroring the `src/` path.
- Swagger decorators go in a sibling `*.swagger.ts` file, composed with `applyDecorators`. See `src/presentation/http/controllers/health/`.
- To add a config namespace, copy `src/infrastructure/config/process/` (YAML file plus Zod schema), then register it in `config.module.ts` and `config.type.ts`.
- Commit messages follow Conventional Commits.

## Gotchas

- `main.ts` sets the global `/api` prefix, so e2e tests that build a testing module directly use `/health`, not `/api/health`. Swagger is served at `/docs`, without the prefix.
- The `health` e2e test logs a "Health Check has failed!" error on purpose.

## Agent skills

### Issue tracker

Issues and specs live in this repo's GitHub Issues, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default roles, each label named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
