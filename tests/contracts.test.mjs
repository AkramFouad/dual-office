import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const guard = resolve('templates/hooks/guard-command.mjs');
const nodeGate = resolve('templates/gates/gate-node.mjs');
const pyGate = resolve('templates/gates/gate-python.py');
const danger = 'DROP DATABASE sample;';
const agy = CommandLine => ({ hookEventName: 'PreToolUse', toolCall: { name: 'run_command', args: { CommandLine } } });
const gemini = command => ({ hook_event_name: 'BeforeTool', tool_name: 'run_shell_command', tool_input: { command } });

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dual office-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function run(exe, args, options = {}) {
  const result = spawnSync(exe, args, { encoding: 'utf8', timeout: 30000, ...options });
  if (result.error) throw result.error;
  return result;
}
function decision(input, opts = {}) {
  const r = run(process.execPath, [guard], { input: Buffer.isBuffer(input) ? input : JSON.stringify(input), ...opts });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout).decision;
}
for (const [name, payload] of Object.entries({ Antigravity: agy, Gemini: gemini, legacy: CommandLine => ({ tool_input: { CommandLine } }) })) {
  test(name + ' rejects the dangerous fixture and allows status', () => {
    assert.equal(decision(payload(danger)), 'deny');
    assert.equal(decision(payload('git status')), 'allow');
  });
}
test('malformed or unsupported input cannot authorize an action', () => {
  for (const bad of [Buffer.from('{'), Buffer.alloc(0), {}, {tool_input: {command: []}}, {toolCall: {}, command: 'git status'}]) {
    assert.equal(decision(bad), 'deny');
  }
});
test('Windows pipe BOMs retain decisions', () => {
  for (const enc of ['utf8', 'utf16le']) {
    assert.equal(decision(Buffer.from('\uFEFF' + JSON.stringify(agy(danger)), enc)), 'deny');
  }
});
test('read-only mode restricts mutating shell commands even with relative paths', t => {
  const cwd = temp(t);
  for (const key of ['DUAL_OFFICE_READONLY_DIR', 'GEMINI_PROOF_READONLY_DIR']) {
    const opts = {cwd, env: {...process.env, [key]: cwd}};
    assert.equal(decision(gemini('touch note.txt'), opts), 'deny');
    assert.equal(decision(gemini('git status --short'), opts), 'allow');
  }
});
test('Antigravity runs the configured file from the directory of hooks.json', t => {
  const cwd = join(temp(t), '.agents');
  mkdirSync(join(cwd, 'hooks'), {recursive: true});
  copyFileSync(guard, join(cwd, 'hooks/guard-command.mjs'));
  const entry = JSON.parse(readFileSync('templates/hooks/hooks.json')).hooks.PreToolUse[0];
  assert.match('run_command', new RegExp(entry.matcher));
  const [exe, ...args] = entry.hooks[0].command.split(' ');
  const r = run(exe, args, {cwd, input: JSON.stringify(agy(danger))});
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).decision, 'deny');
});
test('Gemini hook matches the shell tool and resolves from project root', t => {
  const cwd = temp(t);
  mkdirSync(join(cwd, '.gemini/hooks'), {recursive:true});
  copyFileSync(guard, join(cwd, '.gemini/hooks/guard-command.mjs'));
  const entry = JSON.parse(readFileSync('templates/hooks/gemini.settings.json')).hooks.BeforeTool[0];
  assert.match('run_shell_command', new RegExp(entry.matcher));
  const [exe, ...args] = entry.hooks[0].command.split(' ');
  const r = run(exe, args, {cwd, input: JSON.stringify(gemini(danger))});
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).decision, 'deny');
});
test('Node never passes an empty plan or a missing required check', t => {
  const cwd = temp(t);
  for (const scripts of [{}, {lint:'node -v'}]) {
    writeFileSync(join(cwd, 'package.json'), JSON.stringify({scripts}));
    const r = run(process.execPath, [nodeGate], {cwd});
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stdout, /NOT VERIFIED/);
  }
});
test('Node runs real scripts and distinguishes a failed check from missing checks', t => {
  const cwd = temp(t);
  for (const code of [0, 2]) {
    writeFileSync(join(cwd, 'package.json'), JSON.stringify({scripts:{test:'node -e "console.log(12345); process.exit(' + code + ')"'}}));
    const r = run(process.execPath, [nodeGate], {cwd});
    assert.equal(r.status, code ? 1 : 0, r.stderr);
    assert.match(r.stdout, /12345/);
    assert.match(r.stdout, code ? /FAIL/ : /PASS/);
  }
});
test('Python missing tools cannot pass CI', t => {
  const python = run(process.platform === 'win32' ? 'python' : 'python3', ['-c','import sys; print(sys.executable)']).stdout.trim();
  const r = run(python, [pyGate], {cwd:temp(t), env: {...process.env, PATH:''}});
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stdout, /NOT VERIFIED/);
});
test('generic gate refuses to certify a project before configuration', () => {
  const windows = process.platform === 'win32' && process.env.DUAL_OFFICE_TEST_SHELL !== 'bash';
  const r = windows ? run('powershell', ['-NoProfile','-ExecutionPolicy','Bypass','-File','templates/gates/gate-generic.ps1'])
    : run('bash', ['templates/gates/gate-generic.sh']);
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stdout, /NOT VERIFIED/);
});

test('configured generic gates propagate native failures and run successful checks', t => {
  const cwd = temp(t);
  const windows = process.platform === 'win32' && process.env.DUAL_OFFICE_TEST_SHELL !== 'bash';
  const file = windows ? 'gate-generic.ps1' : 'gate-generic.sh';
  const source = readFileSync('templates/gates/' + file, 'utf8');
  for (const code of [0, 7]) {
    const command = "node -e 'process.exit(" + code + ")'";
    const configured = source.replace(/# (?=[^\n]*<your-test-command>)/, '').replace('<your-test-command>',command);
    writeFileSync(join(cwd,file),configured);
    const result = windows ? run('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',file],{cwd}) : run('bash',[file],{cwd});
    assert.equal(result.status,code ? 1 : 0,result.stdout + result.stderr);
    assert.match(result.stdout,code ? /FAIL/ : /PASS/);
  }
});
