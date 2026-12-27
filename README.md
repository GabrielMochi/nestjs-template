# NestJS Template

A NestJS 11 starter for HTTP APIs, structured with Clean Architecture.

Includes PostgreSQL with TypeORM, a Redis cache, typed errors with neverthrow, type-safe configuration (YAML and Zod), Swagger docs, health checks, Vitest, and Oxc linting and formatting with a pre-commit hook.

## Getting started

Requires Docker, Node.js 26 and [pnpm](https://pnpm.io) 12. [mise](https://mise.jdx.dev) installs Node.js and pnpm at the versions set in `mise.toml`.

Create a `.env` file with the local connection details:

```bash
DATABASE_URL=postgres://app:app@localhost:5432/app
REDIS_URL=redis://localhost:6379
```

Then:

```bash
mise install
pnpm install
docker compose up -d --wait
pnpm build && pnpm migration:run
pnpm start:dev
```

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/docs
- Health: http://localhost:3000/api/health/live and http://localhost:3000/api/health/ready

For production, run `pnpm build`, `pnpm migration:run`, then `pnpm start:prod`.

## Configuration

Defaults live in the YAML files under `src/infrastructure/config`. Environment variables override them, and invalid values stop the app at startup.

| Variable | Default | |
| --- | --- | --- |
| `DATABASE_URL` | none, required | PostgreSQL connection URL |
| `REDIS_URL` | none, required | Redis connection URL |
| `NODE_ENV` | `development` | `development`, `production` or `test` |
| `PORT` | `3000` | |
| `DATABASE_POOL_SIZE` | `10` | Connections per app instance |
| `CACHE_TTL_SECONDS` | `300` | How long entries stay in the Redis cache |

The app keeps working if Redis goes down, only slower.

## Example feature: short links

`POST /api/links` creates a short link, `GET /api/links/:alias` redirects to its target, and `DELETE /api/links/:alias` deletes it. It is there to be copied, then removed: once your first feature works, follow [docs/remove-example.md](docs/remove-example.md). **It has no authentication, so anyone can create or delete links.**

Its terms are defined in [GLOSSARY.md](GLOSSARY.md).

## Tests

```bash
pnpm test      # unit
pnpm test:e2e  # end-to-end, needs Docker
pnpm test:cov  # unit, with coverage
pnpm check     # everything CI runs
```

## Structure

```
src/
├── core/
│   ├── domain/        # business rules, no framework code
│   └── application/   # use cases and ports
├── infrastructure/    # port implementations and configuration
├── modules/           # one module per feature, connecting use cases to adapters
└── presentation/      # HTTP controllers
test/
├── unit/
└── e2e/
```

`presentation` and `infrastructure` depend on `core`, never the reverse. See [CLAUDE.md](CLAUDE.md) for the full conventions, which apply to people and AI agents alike. The main design decisions are in [docs/adr](docs/adr).
