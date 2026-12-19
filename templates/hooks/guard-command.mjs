// Self-contained shell filter. Importing it as a library never reads stdin.
import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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

// A reason means deny. A null result leaves normal host permissions in charge.
export function blockedReason(value) {
  if (typeof value !== 'string' || !value.trim()) return 'Missing shell command.';
  const command = value.trim();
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
      return rule.reason;
    }
  }

  const readonlyDir = process.env.DUAL_OFFICE_READONLY_DIR;
  // A shell string cannot reliably prove which path it will modify. Scope this
  // conservative mode to the review session, using OS permissions for isolation.
  if (readonlyDir && !/^git (?:status(?: --short| -sb)?|diff(?: --stat)?|log -[1-9]\d* --oneline)$/.test(command)) {
    return 'Advisory shell restricted to basic Git inspection.';
  }

  return null;
}

function detect(input) {
  if (input?.toolCall || input?.hookEventName) return 'antigravity';
  if (input?.tool_name === 'Bash') return 'codex';
  if (input?.tool_name || input?.hook_event_name) return 'gemini-cli';
  return 'legacy';
}

function extract(host, data) {
  switch (host) {
    case 'codex':
    case 'claude-code':
      if (data.hook_event_name === 'PreToolUse' && data.tool_name === 'Bash') return data.tool_input?.command;
      break;
    case 'gemini-cli':
      if (data.tool_name === 'run_shell_command' && (!data.hook_event_name || data.hook_event_name === 'BeforeTool')) return data.tool_input?.command;
      break;
    case 'antigravity':
      if (data.toolCall?.name === 'run_command' && (!data.hookEventName || data.hookEventName === 'PreToolUse')) return data.toolCall.args?.CommandLine;
      break;
    case 'cursor':
      return data.command;
    case 'legacy':
      if (!('toolCall' in data || 'tool_name' in data || 'hook_event_name' in data || 'hookEventName' in data))
        return data.tool_input?.CommandLine ?? data.tool_input?.command ?? data.command;
  }
}

export function handle(input, host = detect(input)) {
  const reason = blockedReason(input && typeof input === 'object' ? extract(host, input) : undefined);
  if (host === 'codex' || host === 'claude-code') {
    // "allow" can suppress approval prompts. Abstain when no rule matched.
    return reason ? {hookSpecificOutput: {
      hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason,
    }} : {};
  }
  if (host === 'cursor') return reason ? {permission: 'deny', user_message: reason, agent_message: reason} : {permission: 'allow'};
  return reason ? {decision: 'deny', reason} : {decision: 'allow'};
}

// Embedded runtimes can use a virtual executable path. Avoid resolving it on import.
// Older Node 22 builds need the path fallback when import.meta.main is absent.
if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) &&
    realpathSync(process.argv[1]) === fileURLToPath(import.meta.url))) {
  let input;
  try { input = JSON.parse(await readStdin()); } catch { input = null; }
  process.stdout.write(JSON.stringify(handle(input, process.argv[2])) + '\n');
}
