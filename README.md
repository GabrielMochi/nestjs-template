# NestJS Template

A NestJS 11 starter for HTTP APIs, structured with Clean Architecture.

Includes type-safe configuration (YAML and Zod), Swagger docs, a health check, Vitest, and Oxc linting and formatting with a pre-commit hook.

## Getting started

Requires Node.js 26 and [pnpm](https://pnpm.io) 12. [mise](https://mise.jdx.dev) installs both at the versions set in `mise.toml`.

```bash
mise install
pnpm install
pnpm start:dev
```

- API: http://localhost:3000/api
- Health check: http://localhost:3000/api/health
- Swagger: http://localhost:3000/docs

The port and environment are set in `src/infrastructure/config/process/process.config.yaml`.

For production, run `pnpm build`, then `pnpm start:prod`.

## Tests

```bash
pnpm test      # unit
pnpm test:e2e  # end-to-end
pnpm test:cov  # unit, with coverage
```

## Structure

```
src/
├── core/
│   ├── domain/        # business rules, no framework code
│   └── application/   # use cases and ports
├── infrastructure/    # port implementations and configuration
└── presentation/      # HTTP controllers
test/
├── unit/
└── e2e/
```

`presentation` and `infrastructure` depend on `core`, never the reverse. See [CLAUDE.md](CLAUDE.md) for the full conventions, which apply to people and AI agents alike.
