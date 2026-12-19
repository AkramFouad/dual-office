import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const gate = resolve('templates/gates/verify-evidence.mjs');
const line = {criterion:'documented limit',type:'line',path:'sample.txt',line:2,expected:'limit=10'};
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(),'office evidence-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const git = (...args)=>execFileSync('git',['-c','core.hooksPath=disabled-hooks',
    '-c','core.autocrlf=false','-c','commit.gpgsign=false','-c','user.name=Fixture',
    '-c','user.email=test@example.invalid',...args],{cwd:root,encoding:'utf8'}).trim();
  git('init','--quiet');
  writeFileSync(join(root,'sample.txt'),'title\nlimit=10\n');
  git('add','sample.txt');
  git('commit','-qm','fixture');
  const revision=git('rev-parse','HEAD');
  const run=async (criteria,code,options={})=>{
    const plan={revision,criteria,...options.plan};
    const filename=join(root,'owner.json');
    writeFileSync(filename,JSON.stringify(plan));
    const {error,stdout,stderr}=await new Promise(done=>execFile(process.execPath,
      [gate,filename,root,...(options.args??[])],{timeout:15000},
      (error,stdout,stderr)=>done({error,stdout,stderr})));
    assert.equal(error?.code??0,code,stderr+stdout);
    const result=JSON.parse(stdout);
    assert.equal(result.verdict,code?'HOLD':'APPROVED');
    return result;
  };
  return {root,run,revision,git};
}

test('independent observations bind exact lines and file digests to committed content',async t=>{
  const {root,run,revision}=fixture(t);
  const digest=createHash('sha256').update('title\nlimit=10\n').digest('hex');
  const file={criterion:'fixture bytes',type:'sha256',path:'sample.txt',expected:digest};
  const report=await run([line,file],0);
  assert.equal(report.revision,revision);
  assert.deepEqual(report.rows.map(row=>row.status),['PASS','PASS']);
  assert.equal(report.rows[0].line,2);
  assert.equal(report.rows[1].actual,digest);
  writeFileSync(join(root,'sample.txt'),'title\nfabricated\n');
  const mismatch=await run([{...line,expected:'fabricated'}],1);
  assert.equal(mismatch.rows[0].status,'FAIL');
  assert.ok(!JSON.stringify(mismatch).includes('limit=10'),'omit source text');
  await run([{...line,line:3}],2);
  await run([{...line,path:'invented.ts'}],2);
});
test('fabricated claims, extra inputs, bad plans and stale revisions cannot approve',async t=>{
  const {run,git}=fixture(t);
  for (const criteria of [[],[line,line],[{...line,actual:line.expected}],
    [{...line,type:'shell',command:'echo PASS'}],[{...line,path:'../sample.txt'}],
    [{...line,line:0}],[{...line,expected:null}],[{...line,criterion:' '}],
    [{criterion:'agent says so',expected:true,actual:true}]]) await run(criteria,2);
  await run([line],2,{plan:{verdict:'APPROVED'}});
  await run([line],2,{args:['forged-observations.json']});
  await run([line],2,{plan:{revision:'HEAD'}});
  git('commit','--allow-empty','-qm','next');
  await run([line],2);
});
test('live checks demand the right revision, role and HTTP status without following redirects',async t=>{
  const {run,revision,git}=fixture(t);
  let requests=0;
  const server=createServer((req,res)=>{
    requests++;
    if(req.url==='/change')git('commit','--allow-empty','-qm','changed');
    if(req.url!=='/missing')res.setHeader('X-Dual-Office-Revision',req.url==='/old'?'old':revision);
    if(req.url==='/redirect')res.writeHead(302,{Location:'/exports'});
    else res.writeHead(req.headers['x-fixture-role']==='viewer'?403:200);
    res.end();
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const opts={args:['--port',String(server.address().port)]};
  const check={criterion:'viewer export',type:'http-status',path:'/exports',role:'viewer',expected:403};
  await run([check],2);
  await run([line,check],0,opts);
  await run([{...check,role:'admin'}],1,opts);
  for(const path of ['/old','/missing','//remote','https://example.invalid'])await run([{...check,path}],2,opts);
  await run([{...check,path:'/redirect'}],1,opts);
  assert.equal(requests,5);
  await run([{...check,path:'/change'}],2,opts);
});
