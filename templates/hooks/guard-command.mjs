// Antigravity PreToolUse and Gemini CLI BeforeTool command filter from dual-office v3.0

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
  let command;
  try {
    const payload = JSON.parse(await readStdin());
    // Prefer the host envelope. Do not fall back to an unrelated field on malformed calls.
    if ('toolCall' in payload || 'hookEventName' in payload) {
      if (payload.toolCall?.name === 'run_command') command = payload.toolCall.args?.CommandLine;
    } else if ('tool_name' in payload || 'hook_event_name' in payload) {
      if (payload.tool_name === 'run_shell_command') command = payload.tool_input?.command;
    } else {
      command = payload.tool_input?.CommandLine ?? payload.tool_input?.command ?? payload.command;
    }
  } catch {
    return deny('Invalid shell hook input.');
  }
  if (typeof command !== 'string' || !command.trim()) return deny('Missing shell command.');
  command = command.trim();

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

  const readonlyDir = process.env.DUAL_OFFICE_READONLY_DIR || process.env.GEMINI_PROOF_READONLY_DIR;
  // A shell string cannot reliably prove which path it will modify. Scope this
  // conservative mode to the review session, using OS permissions for isolation.
  if (readonlyDir && !/^git (?:status(?: --short| -sb)?|diff(?: --stat)?|log -[1-9]\d* --oneline)$/.test(command)) {
    return deny('Advisory shell restricted to basic Git inspection.');
  }

  allow();
}

await main();
