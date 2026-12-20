// Paths are relative to the selected project. Never discover or change user settings.
export const hosts = {
  codex: ['AGENTS.md', '.agents/skills', '.codex/hooks.json'],
  'claude-code': ['CLAUDE.md', '.claude/skills', '.claude/settings.json'],
  antigravity: ['.agents/rules/dual-office.md', '.agents/skills', '.agents/hooks.json'],
  'gemini-cli': ['GEMINI.md', '.gemini/skills', '.gemini/settings.json'],
  opencode: ['AGENTS.md', '.opencode/skills', '.opencode/plugins/dual-office.js'],
  cursor: ['.cursor/rules/dual-office.mdc', '.cursor/skills', '.cursor/hooks.json'],
  generic: ['AGENTS.md', '.dual-office/skills'],
};

export function hookConfig(host, path) {
  // Keep user-controlled paths out of command expansion in POSIX and Windows shells.
  const normalized = path.replaceAll('\\','/');
  if (/[^\p{L}\p{N} _./:@+()#!{}~-]/u.test(normalized)) {
    throw Error('Choose a simple checkout path for shell hooks. Spaces are supported.');
  }
  const command = 'node "' + normalized + '" ' + host;
  if (host === 'cursor') return {version:1, hooks:{beforeShellExecution:[{command,failClosed:true}]}};
  const event = host === 'gemini-cli' ? 'BeforeTool' : 'PreToolUse';
  const tool = host === 'antigravity' ? 'run_command' : host === 'gemini-cli' ? 'run_shell_command' : 'Bash';
  const adaptive = normalized.replace(/hooks\/guard-command\.mjs$/, 'gates/adaptive.mjs');
  const handler = action => [{hooks:[{type:'command',command:'node "' + adaptive + '" ' + action + ' ' + host}]}];
  const prompt = host === 'gemini-cli' ? 'BeforeAgent' : 'UserPromptSubmit';
  const finish = host === 'gemini-cli' ? 'AfterAgent' : 'Stop';
  const after = host === 'gemini-cli' ? 'AfterTool' : 'PostToolUse';
  const edits = host === 'gemini-cli' ? '^(write_file|replace)$' : host === 'codex' ? '^apply_patch$' : '^(Edit|Write|MultiEdit)$';
  const lifecycle = host === 'antigravity' ? {} : {[prompt]:handler('prompt'),
    [after]:[{matcher:edits,...handler('changed')[0]}],[finish]:handler('finish')};
  return {hooks:{...lifecycle, [event]:[{matcher:host === 'antigravity' ? tool : '^' + tool + '$', hooks:[{type:'command',command}]}]}};
}
