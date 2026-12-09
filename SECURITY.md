# Security and privacy

Do not commit credentials, customer records, exports, private operational documents
or production configuration. Report suspected exposure privately to the owner.

This independent code history excludes the original private commits, issues and
documents. CI has no production secrets and uses only GitHub-hosted ephemeral
runners and disposable PostgreSQL services. Never add private organization runners
or deployment writes to pull-request CI. Preserve the full audit and all test gates.

The Vercel deployment command must not migrate/seed the production database.
Database changes require a separately reviewed and authorized operation.
