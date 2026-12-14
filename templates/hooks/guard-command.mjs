// Generic PreToolUse command guard template from gemini-proof v2.1
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function allow() {
  process.stdout.write(JSON.stringify({ decision: 'allow' }) + '\n');
}

function deny(reason) {
  process.stdout.write(JSON.stringify({ decision: 'deny', reason }) + '\n');
}

const rawInput = readStdin();
let payload = {};
try {
  payload = rawInput ? JSON.parse(rawInput) : {};
} catch {
  allow();
  process.exit(0);
}

const command = String(
  payload?.tool_input?.CommandLine ??
    payload?.tool_input?.command ??
    payload?.command ??
    '',
).trim();

if (!command) {
  allow();
  process.exit(0);
}

const blockedPatterns = [
  { pattern: /\bdrop\s+database\b/i, reason: 'Blocked DROP DATABASE.' },
  { pattern: /\bdrop\s+schema\b/i, reason: 'Blocked DROP SCHEMA.' },
  { pattern: /\btruncate\s+table\b/i, reason: 'Blocked TRUNCATE TABLE.' },
  { pattern: /\bdrizzle-kit\s+push\b/i, reason: 'Blocked drizzle-kit push; use explicit versioned SQL migrations.' },
  { pattern: /\bprisma\s+db\s+push\s+--force-reset\b/i, reason: 'Blocked prisma db push --force-reset.' },
  { pattern: /\bgit\s+push\b[^\n]*(\s--force|\s-f\b|\+--force)/i, reason: 'Blocked force-push.' },
  { pattern: /\bgit\s+reset\s+--hard\b/i, reason: 'Blocked git reset --hard.' },
  { pattern: /\brm\s+-rf\s+\/(\s|$)/i, reason: 'Blocked root rm -rf /.' },
  { pattern: /\bremove-item\b[^\n]*-recurse[^\n]*\s[A-Za-z]:\\(\s|$)/i, reason: 'Blocked recursive Remove-Item on drive root.' },
];

for (const rule of blockedPatterns) {
  if (rule.pattern.test(command)) {
    deny(rule.reason);
    process.exit(0);
  }
}

const readonlyDir = process.env.GEMINI_PROOF_READONLY_DIR;
if (readonlyDir) {
  const normalizedTarget = resolve(readonlyDir).replace(/\\/g, '/').toLowerCase();
  const normalizedCmd = command.replace(/\\/g, '/').toLowerCase();
  const mutatingTokens = /\b(rm|del|erase|rmdir|mv|move|cp|copy|git\s+(commit|add|checkout|switch|reset|clean|apply|merge)|npm\s+install|pnpm\s+(add|remove|install)|mkdir|touch|set-content|add-content|out-file)\b|>>?|>/i;
  if (normalizedCmd.includes(normalizedTarget) && mutatingTokens.test(command)) {
    deny(`Blocked mutating command targeting read-only directory: ${readonlyDir}`);
    process.exit(0);
  }
}

allow();
