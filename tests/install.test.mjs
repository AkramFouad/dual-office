import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

function target(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dual office & upgrade-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  return dir;
}
const windows = process.platform === 'win32' && process.env.DUAL_OFFICE_TEST_SHELL !== 'bash';
function install(dir, flag, status=0) {
  const args = windows ? ['-NoProfile','-ExecutionPolicy','Bypass','-File','install.ps1','-TargetDir',dir]
    : ['install.sh','--target',dir];
  if (flag) args.push(windows ? '-' + flag.replace('-','') : '--' + flag);
  const r = spawnSync(windows ? 'powershell' : 'bash', args, {encoding:'utf8', timeout:20000});
  assert.equal(r.status,status,r.stdout + r.stderr);
}
const plugin = 'config/plugins/dual-office-governance';
test('upgrade, repeated install and undo restore earlier references, rules and plugin', t => {
  const dir = target(t);
  const contents = ['GEMINI.md','unrelated-references/custom.md','dual-office-references/custom','config/plugins/other/keep',plugin+'/local'];
  for (const file of contents) {
    const path = join(dir,file);
    mkdirSync(join(path,'..'), {recursive:true});
    writeFileSync(path,'user:' + file);
  }
  install(dir);
  const rules = readFileSync(join(dir,'GEMINI.md'),'utf8');
  assert.ok(rules.includes(join(dir,'dual-office-references')));
  assert.ok(!rules.includes('~/.gemini/'));
  assert.equal(JSON.parse(readFileSync(join(dir,plugin,'plugin.json'))).version,'3.0.1');
  assert.equal(readdirSync(join(dir,'config/plugins')).length,2);
  const files = readdirSync(join(dir,'dual-office-references')).filter(name => name.endsWith('.md'));
  assert.equal(files.length,6);
  for (const file of [...files,'packs/blender-3d.md']) {
    assert.ok(!readFileSync(join(dir,'dual-office-references',file),'utf8').includes('~/.gemini/'));
  }
  assert.ok(existsSync(join(dir,'dual-office-references/packs/blender-3d.md')));
  install(dir);
  install(dir,'undo');
  assert.equal(readFileSync(join(dir,'GEMINI.md'),'utf8'), rules);
  install(dir,'undo');
  for (const file of contents) assert.equal(readFileSync(join(dir,file),'utf8'),'user:' + file);
});
for (const mode of ['core-only','plugin-only']) {
  test(mode + ' scopes changes and undo preserves post-install edits in a recovery copy', t => {
    const dir = target(t);
    install(dir,mode);
    const core = join(dir,'GEMINI.md');
    const manifest = join(dir,plugin,'plugin.json');
    assert.equal(existsSync(core), mode==='core-only');
    assert.equal(existsSync(manifest), mode==='plugin-only');
    writeFileSync(mode==='core-only' ? core : manifest, 'custom');
    install(dir,'undo');
    assert.ok(!existsSync(core) && !existsSync(manifest));
    const history = join(dir,'.dual-office-backups');
    assert.ok(readdirSync(history, {recursive:true}).some(file => file.endsWith(mode==='core-only' ? 'GEMINI.md' : 'plugin.json') && readFileSync(join(history,file),'utf8')==='custom'));
  });
}
