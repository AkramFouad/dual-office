// Generic PreToolUse command guard template from gemini-proof v2.1
import { resolve } from 'node:path';

async function readStdin() {
  if (process.stdin.isTTY) {
    return '';
  }
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk);
  }
  const buf = Buffer.concat(chunks);
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return buf.subarray(2).toString('utf16le').replace(/^\uFEFF/, '').trim();
  }
  return buf.toString('utf8').replace(/^\uFEFF/, '').trim();
}

function allow() {
  process.stdout.write(JSON.stringify({ decision: 'allow' }) + '\n');
}

function deny(reason) {
  process.stdout.write(JSON.stringify({ decision: 'deny', reason }) + '\n');
}

async function main() {
  let rawInput = '';
  try {
    rawInput = await readStdin();
  } catch {
    allow();
    return;
  }

  let payload = {};
  try {
    payload = rawInput ? JSON.parse(rawInput) : {};
  } catch {
    allow();
    return;
  }

  const command = String(
    payload?.tool_input?.CommandLine ??
      payload?.tool_input?.command ??
      payload?.command ??
      '',
  ).trim();

  if (!command) {
    allow();
    return;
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
      return;
    }
  }

  const readonlyDir = process.env.GEMINI_PROOF_READONLY_DIR;
  if (readonlyDir) {
    const normalizedTarget = resolve(readonlyDir).replace(/\\/g, '/').toLowerCase();
    const normalizedCmd = command.replace(/\\/g, '/').toLowerCase();
    const mutatingTokens = /\b(rm|del|erase|rmdir|mv|move|cp|copy|git\s+(commit|add|checkout|switch|reset|clean|apply|merge)|npm\s+install|pnpm\s+(add|remove|install)|mkdir|touch|set-content|add-content|out-file)\b|>>?|>/i;
    if (normalizedCmd.includes(normalizedTarget) && mutatingTokens.test(command)) {
      deny(`Blocked mutating command targeting read-only directory: ${readonlyDir}`);
      return;
    }
  }

  allow();
}

await main();
