# Remove the example feature

Removes short links from a project made from this template. You can follow this yourself or ask an agent to.

**Build your first real feature before you start.** Short links are the pattern that people and agents copy, and two shared tests need a working endpoint to replace them. In the steps below, "your feature" means that first one.

## 1. Choose what happens to the table

- **The example only ever ran locally:** delete its migration in step 2. After step 3, reset your local database. This erases all local data:

  ```bash
  docker compose down --volumes
  docker compose up -d --wait
  pnpm build && pnpm migration:run
  ```

- **It was deployed, or shares a database you can't erase:** keep the migration file and its entry in `data-source-options.ts`. After step 3, create a migration that drops the table:

  ```bash
  pnpm migration:create src/infrastructure/persistence/migrations/drop-short-links
  ```

  Write it by hand, because `migration:generate` ignores tables that no longer have a record. Copy the queries from the migration you kept, swapping its `up` and `down`, then register the new one after it.

## 2. Delete its files

```bash
git rm -r \
  src/core/domain/links \
  src/core/application/links \
  src/infrastructure/persistence/links \
  src/modules/links \
  src/presentation/http/controllers/links \
  test/unit/core/domain/links \
  test/unit/core/application/links \
  test/e2e/presentation/http/controllers/links \
  test/support/in-memory-short-link.repository.ts

# Skip this one if the example was deployed
git rm src/infrastructure/persistence/migrations/1798070400000-create-short-links.ts
```

## 3. Edit the shared files

Code:

- `src/app.module.ts`: remove `LinksHttpModule`.
- `src/infrastructure/persistence/data-source-options.ts`: remove `ShortLinkRecord` and, if you deleted the migration, `CreateShortLinks1798070400000`.

Tests. These cover the whole app, so point them at your feature instead of deleting them:

- `test/e2e/presentation/http/controllers/health/health.controller.e2e-spec.ts`: two tests call `/api/links`, to check that requests still work without Redis and return 503 without Postgres.
- `test/e2e/presentation/http/setup/configure-app.e2e-spec.ts`: two tests check how Swagger documents the request body and response statuses of `/api/links`.

Docs:

- `CLAUDE.md`: under "Architecture", name your feature as the one to copy and remove the link to this guide.
- `README.md`: remove the "Example feature" section.
- `GLOSSARY.md`: replace the title, introduction and terms with your own.

## 4. Keep the rest

Everything else is shared, even if your feature doesn't use it yet: `RedisCache` and its config, `postgres-errors.ts`, `AppError`, `StorageUnavailableError`, `ResultInterceptor` and the health checks.

## 5. Check for leftovers

Delete this guide, then search for anything missed:

```bash
git rm docs/remove-example.md
git grep -niE 'short.?link|api/links|LinksHttp|remove-example'
```

The search should print nothing. If you kept the migration, it also finds the two migration files and their entries in `data-source-options.ts`. Then run `pnpm check`.
