import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../workflows/ci.yml', import.meta.url), 'utf8');

test('public CI only uses pinned hosted runners and read-only ephemeral credentials', () => {
  assert.deepEqual([...source.matchAll(/^\s+runs-on: (.+)$/gm)].map(x => x[1]), Array(5).fill('ubuntu-latest'));
  assert.match(source, /permissions:\n  contents: read/);
  assert.doesNotMatch(source, /self-hosted|ditrois-ci-ovh|secrets\.|pull_request_target|contents: write/);
  for (const x of source.matchAll(/uses: (.+)/g)) assert.match(x[1], /@[a-f0-9]{40}(?: #.*)?$/);
  assert.equal((source.match(/persist-credentials: false/g) || []).length, 4);
});

test('application and security checks remain required with real disposable Postgres services', () => {
  for (const check of ['pnpm lint', 'pnpm typecheck', 'pnpm test', 'pnpm seed:e2e', 'pnpm build', 'pnpm e2e', 'pnpm audit']) {
    assert.ok(source.includes(check), `Missing required check: ${check}`);
  }
  assert.equal((source.match(/image: postgres:16-alpine/g) || []).length, 2);
  assert.match(source, /needs: \[changes, lint-typecheck, test, e2e\]/);
  assert.doesNotMatch(source, /continue-on-error|audit --prod|audit-level|--ignore/);
});

test('Vercel deployment builds code without migrations or seed writes; existing cron is preserved', () => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.buildCommand, 'pnpm build');
  assert.deepEqual(config.regions, ['sin1']);
  assert.deepEqual(config.crons, [{path: '/api/cron/daily-reminder', schedule: '0 12 * * *'}]);
});
