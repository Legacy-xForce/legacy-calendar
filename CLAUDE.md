# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Database (production)

Production uses PostgreSQL. Confirm the current database service and access path with the deployment owner before connecting.

- **Database access.** Use the approved private access path for the current deployment. Keep the database port private.
- **Credentials.** Use the deployment's secret store. Do not print, log or commit credentials.
- **Read first.** Prefer `SELECT` and schema inspection. For manual data changes, DDL or restores, state the exact operation, get the user's confirmation, and use a transaction where supported. Apply routine schema changes through the migration workflow below.
- **Backup before risky changes.** Verify that a current backup exists and can be restored. Keep production database volumes intact.
- **Schema:** managed by Prisma (`src/backend/prisma/schema.prisma`, migrations in `src/backend/prisma/migrations/`). Add changes as new migrations; never hand-edit production tables. Prisma uses the `public` schema by default, so a `?schema=public` suffix is optional — the local `.env` and `.env.example` omit it. **Migrations apply automatically on deploy:** `src/backend/docker-entrypoint.sh` runs `bunx --bun prisma migrate deploy` before starting the server, and a push to `main` builds the image and triggers the Coolify webhook (`.github/workflows/deploy.yml`). Do not run migrations against production by hand; commit the migration and deploy instead. A failed migration fails container startup rather than silently continuing.
- **Local development must not use the production DB.** Use a throwaway Postgres (e.g. PGlite or a local container) via `DATABASE_URL`.
