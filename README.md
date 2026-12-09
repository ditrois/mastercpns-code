# MasterCPNS — application code

Canonical code and PR repository for MasterCPNS: Next.js 16, React 19,
Drizzle and PostgreSQL. Internal issues, customer-related discussions and original
private documents/history remain in the private tracker; they are not exported.

## Local development

Use Node 24 LTS (or Node 22) and pnpm 10.8.0:

```sh
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env
docker compose up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Use only the disposable local database from `.env.example` for those commands.
Seeding writes data. Never use production credentials for local development/tests.
Optional integration credentials are blank in the example; do not commit secrets.

## Validation

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm audit
pnpm seed:e2e
DATABASE_URL="$TEST_DATABASE_URL" pnpm build
pnpm exec playwright install chromium
CI=1 pnpm e2e
node --test .github/scripts/hosted-ci.test.mjs
pnpm exec drizzle-kit check
```

Integration/E2E tests require the separate `cpns_test` PostgreSQL database, with
UTC database timezone as in CI. They use synthetic users and local test data.
CI runs lint, type checking, full dependency audit, 405 unit/integration tests,
76 Chromium E2E tests and the final gate on standard GitHub-hosted Ubuntu.
Actions are SHA-pinned, permissions read-only, and checkout credentials ephemeral.

## Deployment boundary

The existing Vercel project is retained. Its build command only runs `pnpm build`:
deployments do not automatically migrate or seed the database. Existing Singapore
region and daily-reminder cron are preserved. Database migrations/seeding need
separate explicit approval. Production secrets must stay in Vercel, not CI or Git.
The legacy mirror is not used by this repository and no mirror workflow is included.

Public visibility does not grant a new license to brand, course, or image assets.
Their existing ownership and usage restrictions remain in effect.
