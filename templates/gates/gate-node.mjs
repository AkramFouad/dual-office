// Deterministic Node.js / pnpm gate runner template from Dual-Office v3.1.1
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const pkgPath = resolve(process.cwd(), 'package.json');
let pkg;
try {
  pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
} catch {
  console.log('NOT VERIFIED: missing or invalid package.json');
  process.exit(2);
}
const scripts = pkg?.scripts ?? {};

const orderedChecks = [
  'typecheck',
  'lint',
  'security:routes',
  'db:check-migrations',
  'test',
  'test:integration',
  'build',
];

// Adapt this list to your project. All declared checks below still run.
const required = ['test'];
const missing = required.filter(name => !orderedChecks.includes(name) ||
  typeof scripts[name] !== 'string' || !scripts[name].trim());
if (!required.length || missing.length) {
  console.log('NOT VERIFIED: configure required scripts (' + missing.join(', ') + ')');
  process.exit(2);
}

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
    results.push({ name, status: 'PASS', detail: cmd });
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
