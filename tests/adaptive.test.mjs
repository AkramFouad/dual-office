import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { realpathSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { hookConfig } from '../adapters/hosts.mjs';
import { route } from '../templates/gates/route.mjs';
import { brief } from '../templates/gates/brief.mjs';

const cli = resolve('templates/gates/adaptive.mjs');
function lab(t) {
  const home = realpathSync.native(mkdtempSync(join(tmpdir(),'adaptive-')));
  t.after(()=>rmSync(home,{recursive:true,force:true}));
  const cwd = join(home,'workspace');
  mkdirSync(cwd);
  const run = (args,data={},status=0) => {
    const r = spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8',
      input:JSON.stringify(data),env:{...process.env,HOME:home,USERPROFILE:home}});
    assert.equal(r.status,status,r.stderr+r.stdout);
    return JSON.parse(r.stdout);
  };
  return {home,cwd,run};
}

test('risk and changed scope cannot turn discussion into authorization',()=>{
  for (const task of ['ناقش فقط تغيير حساب الرواتب دون تنفيذ','ما رأيك في تغيير الصلاحيات؟',
    'Do not edit, discuss migration only','راجع فقط دون تنفيذ']) {
    const initial = route({task});
    assert.equal(initial.readOnly,true,task);
    const next = route({task,changed:['src/auth/permissions.ts'],previous:'dual-full'});
    assert.equal(next.mode,'dual-full');
    assert.equal(next.readOnly,true);
  }
  assert.equal(route({task:'صحح خطأ إملائيا في README'}).mode,'lite');
  assert.ok(route({task:'راجع الواجهة على الجوال'}).skills.includes('dual-office-live-ux-audit'));
  const task = 'Edit three components';
  const changed = ['src/a.ts','src/b.ts','src/c.ts'];
  assert.equal(route({task,changed,profile:{size:'large'}}).mode,'deep');
  assert.equal(route({task,changed,profile:{size:'small'}}).mode,'standard');
  assert.equal(route({task:'Fix README typo',profile:{size:'large'}}).mode,'lite');
});

test('prompt responses carry selected playbooks only, never raw prompt or claims',t=>{
  const {cwd,run}=lab(t);
  for(const host of ['codex','claude-code','gemini-cli']) {
    const hooks=hookConfig(host,resolve('templates/hooks/guard-command.mjs')).hooks;
    const event=host==='gemini-cli'?'BeforeAgent':'UserPromptSubmit';
    assert.ok(hooks[event][0].hooks[0].command.endsWith('adaptive.mjs" prompt '+host));
    const data={cwd,prompt:'Fix payroll calculations PRIVATE_CANARY',readOnly:true,mode:'lite'};
    const result=run(['prompt',host],data).hookSpecificOutput;
    assert.equal(result.hookEventName,event);
    assert.match(result.additionalContext,/Mode: dual-full/);
    assert.match(result.additionalContext,/dual-office-phase-gate/);
    assert.doesNotMatch(result.additionalContext,/PRIVATE_CANARY|dual-office-bootstrap/);
    assert.deepEqual(run(['finish',host],{cwd,verdict:'APPROVED'}),{});
  }
  assert.doesNotMatch(brief({mode:'attack',skills:['attack']}),/attack/);
  assert.match(brief({mode:'attack'}),/HOLD/);
});

test('only an external owner plan enables review and the exact revision must pass',t=>{
  const {cwd,home,run}=lab(t);
  const git=(...args)=>execFileSync('git',['-c','core.hooksPath=disabled-hooks',
    '-c','core.autocrlf=false','-c','commit.gpgsign=false','-c','user.name=Fixture',
    '-c','user.email=test@example.invalid',...args],{cwd,encoding:'utf8'}).trim();
  git('init','-q');
  const {plan}=run(['plan-path']);
  assert.equal(dirname(dirname(dirname(plan))),home);
  const sample=join(cwd,'sample.txt');
  const criteria=[{criterion:'limit',type:'line',path:'sample.txt',line:1,expected:'limit=10'}];
  function submit(text) {
    writeFileSync(sample,text);
    git('add','sample.txt');
    git('commit','-qm','fixture');
    return JSON.stringify({revision:git('rev-parse','HEAD'),criteria});
  }
  const first=submit('limit=5');
  writeFileSync(join(cwd,'plan.json'),first);
  assert.equal(run(['review'],{},2).verdict,'HOLD');
  mkdirSync(dirname(plan),{recursive:true});
  writeFileSync(plan,first);
  assert.equal(run(['review'],{},1).verdict,'HOLD');
  assert.match(run(['finish','codex'],{cwd}).systemMessage,/HOLD/);
  const corrected=submit('limit=10');
  assert.equal(run(['review'],{},2).verdict,'HOLD');
  writeFileSync(plan,corrected);
  assert.equal(run(['review']).verdict,'APPROVED');
  assert.match(run(['finish','claude-code'],{cwd}).systemMessage,/APPROVED/);
  assert.equal(readFileSync(plan,'utf8'),corrected);
  assert.equal(git('diff','--name-only'),'');
});

test('path reassessment detects scope creep without relaying patch contents', t => {
  const {run,cwd}=lab(t);
  const patch='*** Begin Patch\n*** Update File: src/auth/permissions.ts\n+private-text\n*** End Patch';
  const result=run(['changed','codex'],{cwd,tool_name:'apply_patch',tool_input:{command:patch}});
  assert.match(result.hookSpecificOutput.additionalContext,/dual-lite/);
  assert.doesNotMatch(result.hookSpecificOutput.additionalContext,/private-text/);
  assert.deepEqual(run(['changed','claude-code'],{cwd,tool_input:{file_path:join(cwd,'README.md')}}),{});
  const migration=run(['changed','gemini-cli'],{cwd,tool_input:{file_path:'db/migrations/table.sql'}});
  assert.match(migration.hookSpecificOutput.additionalContext,/dual-full/);
});

test('optional portable adapter stages a self-contained prompt hook and refuses replacement',t=>{
  const {cwd} = lab(t);
  const dest = join(cwd,'router');
  const generate = () => spawnSync(process.execPath,['scripts/portable.mjs',dest]);
  assert.equal(generate().status,0);
  assert.notEqual(generate().status,0);
  const hook = JSON.parse(readFileSync(join(dest,'hooks.json'))).hooks.UserPromptSubmit[0];
  const args = hook.args.map(x=>x.replace('${PLUGIN_ROOT}',dest));
  const r = spawnSync(process.execPath,args,{input:JSON.stringify({prompt:'Fix payroll',cwd}),encoding:'utf8'});
  assert.match(JSON.parse(r.stdout).additional_context,/dual-full/);
});
