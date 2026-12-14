// Deterministic Node.js / pnpm gate runner template from gemini-proof v2.1
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const pkgPath = resolve(process.cwd(), 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const scripts = pkg.scripts ?? {};

const orderedChecks = [
  'typecheck',
  'lint',
  'security:routes',
  'db:check-migrations',
  'test',
  'test:integration',
  'build',
];

const runner = process.env.npm_execpath?.includes('pnpm') ? 'pnpm' : 'npm';
const results = [];

for (const name of orderedChecks) {
  if (!scripts[name]) {
    results.push({ name, status: 'skipped (not defined)', detail: '-' });
    continue;
  }

  const cmd = runner === 'pnpm' ? `pnpm run ${name}` : `npm run ${name}`;
  process.stdout.write(`\n[GATE] Running: ${cmd}\n`);
  try {
    execSync(cmd, { stdio: 'inherit' });
    results.push({ name, status: 'pass', detail: cmd });
  } catch (err) {
    results.push({ name, status: 'FAIL', detail: `${cmd} (exit ${err?.status ?? 1})` });
    printTable(results);
    process.exit(1);
  }
}

printTable(results);

function printTable(rows) {
  process.stdout.write('\n| Check | Command / Detail | Status |\n|---|---|---|\n');
  for (const row of rows) {
    process.stdout.write(`| ${row.name} | \`${row.detail}\` | ${row.status} |\n`);
  }
}
