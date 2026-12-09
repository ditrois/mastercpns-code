@AGENTS.md

# Workflow — PR, CI, and Testing

## Mandatory PR workflow

Every change, no matter how small, MUST follow this process:

1. **Branch** — create a feature branch from `main` (`git checkout -b feat/...`)
2. **Implement** — write code + tests (see testing rules below)
3. **Verify locally** before pushing:
   ```
   pnpm lint && pnpm typecheck && pnpm test
   ```
4. **Push** and **open a PR** via `gh pr create`
5. **Wait for CI green** — all application jobs and the CI gate must pass:
   - `Lint & Typecheck`
   - `Vitest (unit + integration)`
   - `Playwright E2E`
6. **Merge** only after CI is green — `gh pr merge --squash`

Never push directly to `main`. Never merge a PR with failing CI.

## Testing rules — mandatory on every feature and every change

### Unit tests (`tests/unit/`)
- Every new service function → at least one unit test
- Every bug fix → a regression test that would have caught the bug
- Run with: `pnpm test --project=unit`

### Integration tests (`tests/integration/`)
- Every DB-touching service → integration test against real Postgres
- Test the happy path AND at least one failure/edge case
- Run with: `pnpm test --project=integration`

### E2E tests (`e2e/`)
- Every new page or user-visible feature → Playwright test
- Cover: render, user interaction, and redirect/state change
- Run with: `pnpm e2e`

### Coverage checklist — tick before opening a PR
- [ ] New functions have unit tests
- [ ] New DB queries have integration tests
- [ ] New pages/features have e2e tests
- [ ] Updated/fixed code has regression tests
- [ ] `pnpm lint && pnpm typecheck && pnpm test` all pass locally

## DB migrations

- Write SQL manually in `drizzle/NNNN_<name>.sql`
- **Always** add a matching entry to `drizzle/meta/_journal.json` — without it Drizzle will never run the migration
- Entry format:
  ```json
  { "idx": N, "version": "7", "when": <unix-ms>, "tag": "NNNN_<name>", "breakpoints": true }
  ```
- Update `src/db/schema.ts` to match the migration

## Stack notes

- Next.js 16 App Router — read `node_modules/next/dist/docs/` before writing any Next.js code
- Drizzle ORM + postgres.js with `prepare: false` (Neon pooled)
- All business logic in `src/server/services/*` — server actions are thin wrappers
- WIB timezone via `src/lib/wib.ts` — never use `new Date()` for date boundaries
