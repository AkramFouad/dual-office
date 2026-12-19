import {test} from 'node:test';
import {hookConfig} from '../adapters/hosts.mjs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';

const read = file => readFileSync(file,'utf8');
const setup = resolve('scripts/setup.mjs');
const targets = {
  codex: ['AGENTS.md','.agents/skills','.codex/hooks.json','PreToolUse','Bash'],
  'claude-code': ['CLAUDE.md','.claude/skills','.claude/settings.json','PreToolUse','Bash'],
  'gemini-cli': ['GEMINI.md','.gemini/skills','.gemini/settings.json','BeforeTool','run_shell_command'],
  antigravity: ['.agents/rules/dual-office.md','.agents/skills','.agents/hooks.json','PreToolUse','run_command'],
  cursor: ['.cursor/rules/dual-office.mdc','.cursor/skills','.cursor/hooks.json','beforeShellExecution'],
  opencode: ['AGENTS.md','.opencode/skills','.opencode/plugins/dual-office.js'],
  generic: ['AGENTS.md','.dual-office/skills'],
};
function workspace(t) {
  const path=mkdtempSync(join(tmpdir(),'dual office-'));
  t.after(()=>rmSync(path,{recursive:true,force:true}));
  return path;
}
function install(path,host,...flags) {
  const r=spawnSync(process.execPath,[setup,'--target',path,'--host',host,...flags],{encoding:'utf8'});
  if(r.error) throw r.error;
  return r;
}
const dangerous='DROP DATABASE sample;';
for(const [host,[instructions,skills,config,event,tool]] of Object.entries(targets)) {
  test(host+' installs project instructions, six skills, optional shell integration and undoes cleanly',async t=>{
    const dir=workspace(t);
    const init=install(dir,host);
    assert.equal(init.status,0,init.stderr);
    assert.match(read(join(dir,instructions)),/EVIDENCE.md/);
    assert.ok(existsSync(join(dir,'.dual-office/references/dual-office-guide.md')));
    assert.equal(readdirSync(join(dir,skills)).length,6);
    for(const name of readdirSync(join(dir,skills))) {
      assert.equal(read(join(dir,skills,name,'SKILL.md')),read(join('skills',name,'SKILL.md')));
    }
    if(config){
      assert.ok(!existsSync(join(dir,config)));
      const more=install(dir,host,'--hooks');
      assert.equal(more.status,0,more.stderr);
      if(host==='opencode'){
        const {DualOffice}=await import(pathToFileURL(join(dir,config)));
        const before=(await DualOffice({}))['tool.execute.before'];
        await before({tool:'bash'},{args:{command:'git status'}});
        await assert.rejects(before({tool:'bash'},{args:{command:dangerous}}),/Blocked/);
        await assert.rejects(before({tool:'bash'},{args:{}}));
        await before({tool:'read'},{args:{}});
      }else{
        const rule=JSON.parse(read(join(dir,config))).hooks[event][0];
        if(tool)assert.match(tool,new RegExp(rule.matcher));
        const cmd=rule.command??rule.hooks[0].command;
        for(const command of ['git status',dangerous,null]){
          const data=host==='antigravity'?{hookEventName:event,toolCall:{name:tool,args:{CommandLine:command}}}:
            host==='cursor'?{command,cwd:dir}:{hook_event_name:event,tool_name:tool,tool_input:{command}};
          const cwd=host==='antigravity'?join(dir,'.agents'):dir;
          const result=spawnSync(cmd,{cwd,shell:true,encoding:'utf8',input:command===null?'{':JSON.stringify(data)});
          assert.equal(result.status,0,result.stderr);
          const reply=JSON.parse(result.stdout);
          const allow=command==='git status';
          if(tool==='Bash'){
            if(allow)assert.deepEqual(reply,{},'preserve native permission prompts');
            else {
              assert.equal(reply.hookSpecificOutput.hookEventName,'PreToolUse');
              assert.equal(reply.hookSpecificOutput.permissionDecision,'deny');
            }
          }else assert.equal(reply[host==='cursor'?'permission':'decision'],allow?'allow':'deny');
        }
      }
    }
    const undo=install(dir,host,'--undo');
    assert.equal(undo.status,0,undo.stderr);
    assert.ok(!existsSync(join(dir,instructions)));
    if(config)assert.ok(!existsSync(join(dir,config)));
    assert.ok(!existsSync(join(dir,skills,'dual-office-bootstrap/SKILL.md')));
  });
}
test('project setup previews without writes, refuses conflicts and protects user edits',t=>{
  const dir=workspace(t);
  assert.equal(install(dir,'codex','--dry-run').status,0);
  assert.deepEqual(readdirSync(dir),[]);
  writeFileSync(join(dir,'AGENTS.md'),'existing');
  assert.notEqual(install(dir,'codex').status,0);
  assert.deepEqual(readdirSync(dir),['AGENTS.md']);
  assert.equal(read(join(dir,'AGENTS.md')),'existing');
  assert.equal(install(dir,'claude-code').status,0);
  assert.notEqual(install(dir,'claude-code','--skip-instructions').status,0);
  assert.ok(existsSync(join(dir,'CLAUDE.md')));
  writeFileSync(join(dir,'CLAUDE.md'),'edited');
  assert.notEqual(install(dir,'claude-code','--undo').status,0);
  assert.equal(read(join(dir,'CLAUDE.md')),'edited');
});
test('unrelated hook settings are never replaced or partially installed',t=>{
  const dir=workspace(t);
  mkdirSync(join(dir,'.codex'));
  writeFileSync(join(dir,'.codex/hooks.json'),'{"custom":true}');
  assert.notEqual(install(dir,'codex','--hooks').status,0);
  assert.ok(!existsSync(join(dir,'AGENTS.md')));
  assert.equal(read(join(dir,'.codex/hooks.json')),'{"custom":true}');
});
test('shared files survive removing one of two hosts',t=>{
  const dir=workspace(t);
  assert.equal(install(dir,'codex').status,0);
  assert.equal(install(dir,'opencode').status,0);
  assert.equal(install(dir,'codex','--undo').status,0);
  assert.ok(existsSync(join(dir,'AGENTS.md')));
  assert.equal(install(dir,'opencode','--undo').status,0);
  assert.ok(!existsSync(join(dir,'AGENTS.md')));
});
test('shared guidance is portable and all six distributed skills match source',()=>{
  for(const base of ['core/references','skills','project/AGENTS.md']){
    const paths=base.endsWith('.md')?[base]:readdirSync(base,{recursive:true}).filter(x=>x.endsWith('.md')).map(x=>join(base,x));
    for(const file of paths)assert.doesNotMatch(read(file),/antigravity|gemini|codex|claude|opencode|\/swarm|\/teamwork|\bflash\b/i,file);
  }
  assert.equal(readdirSync('skills').length,6);
  for(const name of readdirSync('skills'))assert.equal(read(join('skills',name,'SKILL.md')),read(join('plugins/dual-office-governance/skills',name,'SKILL.md')));
});

test('existing project can keep owner instructions and install skills only alongside them',t=>{
  const dir=workspace(t);
  writeFileSync(join(dir,'AGENTS.md'),'owner');
  assert.equal(install(dir,'codex','--skip-instructions').status,0);
  assert.equal(install(dir,'codex','--hooks').status,0);
  assert.equal(readdirSync(join(dir,'.agents/skills')).length,6);
  assert.equal(install(dir,'codex','--undo').status,0);
  assert.equal(read(join(dir,'AGENTS.md')),'owner');
});

test('handoff keeps reviewer expectations separate and rejects missing, stale or ambiguous evidence',t=>{
  const dir=workspace(t);
  const plan=JSON.parse(read('examples/handoff/plan.json'));
  const good=JSON.parse(read('examples/handoff/verified.json'));
  const run=(evidence,expected=plan)=>{
    writeFileSync(join(dir,'plan.json'),JSON.stringify(expected));
    writeFileSync(join(dir,'observations.json'),JSON.stringify(evidence));
    const r=spawnSync(process.execPath,[resolve('templates/gates/handoff.mjs'),'plan.json','observations.json'],{cwd:dir,encoding:'utf8'});
    assert.ok([0,1,2].includes(r.status),r.stderr);
    return [r.status,JSON.parse(r.stdout).verdict];
  };
  // Perfectly matching numbers can be fabricated. Offline comparison cannot approve.
  assert.deepEqual(run(good),[2,'HOLD']);
  assert.deepEqual(run(good.map(row=>({...row,verified:true,proof:'invented'}))),[2,'HOLD']);
  const [first,...rest]=good;
  assert.deepEqual(run([{...first,actual:403,expected:403},...rest]),[1,'HOLD']);
  for(const bad of [[],rest,[...good,first],[{...first,revision:'other'},...rest],
    [{...first,actual:null},...rest],JSON.parse(read('examples/handoff/incomplete.json'))])
    assert.deepEqual(run(bad),[2,'HOLD']);
  assert.deepEqual(run(good,{...plan,criteria:[]}),[2,'HOLD']);
  assert.deepEqual(run(good,{...plan,criteria:[...plan.criteria,plan.criteria[0]]}),[2,'HOLD']);
  assert.deepEqual(run(null),[2,'HOLD']);
});

test('Windows short paths work without allowing shell interpolation',()=>{
  const path='C:/Users/RUNNER~1/AppData/Local/Temp/test project/guard.mjs';
  const command=hookConfig('codex',path).hooks.PreToolUse[0].hooks[0].command;
  assert.equal(command,'node "' + path + '" codex');
  for(const segment of ['%TEMP%', '$HOME', 'a"b', 'a\nb', '`pwd`']) {
    assert.throws(()=>hookConfig('codex',path.replace('RUNNER~1',segment)));
  }
});

test('upgrade introduces new gates without overwriting pre-existing files',t=>{
  const dir=workspace(t);
  const key='.dual-office/templates/gates/verify-evidence.mjs';
  const gate=join(dir,key);
  const index=join(dir,'.dual-office/setup.json');
  assert.equal(install(dir,'opencode','--hooks').status,0);
  const previous=JSON.parse(read(index));
  delete previous.digests[key];
  writeFileSync(index,JSON.stringify(previous));
  writeFileSync(gate,'owner file');
  assert.notEqual(install(dir,'opencode').status,0);
  assert.equal(read(gate),'owner file');
  rmSync(gate);
  const upgraded=install(dir,'opencode');
  assert.equal(upgraded.status,0,upgraded.stderr);
  assert.equal(read(gate),read('templates/gates/verify-evidence.mjs'));
  assert.equal(install(dir,'opencode','--undo').status,0);
  assert.ok(!existsSync(gate));
});
