// Run from a trusted distribution. The owner supplies a plan, never observations.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { get } from 'node:http';
import { review } from './review.mjs';

const named = s => typeof s === 'string' && s.trim() === s && s.length > 0;
const exact = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  keys.length === Object.keys(obj).length && keys.every(k => Object.hasOwn(obj,k));
const base = ['criterion','type','path','expected'];
function valid(check, port) {
  if (!check || !named(check.criterion) || !named(check.path)) return false;
  const {type,path,expected,line,role} = check;
  if (type === 'http-status') {
    return port && exact(check,role === undefined ? base : [...base,'role']) &&
      /^\/(?!\/)[A-Za-z0-9_./-]*$/.test(path) && !path.split('/').includes('..') &&
      (role === undefined || (named(role) && /^[a-z0-9_-]{1,64}$/i.test(role))) &&
      Number.isInteger(expected) && expected >= 200 && expected <= 599;
  }
  if (/[:\\\x00-\x1f]/.test(path) || path.split('/').some(s=>!s || s==='.' || s==='..')) return false;
  if (type === 'line') return exact(check,[...base,'line']) &&
    Number.isSafeInteger(line) && line > 0 && typeof expected === 'string' &&
    expected.trim().length > 0 && !/[\r\n]/.test(expected);
  return type === 'sha256' && exact(check,base) && named(expected) && /^[a-f0-9]{64}$/.test(expected);
}

function status(check, port, revision) {
  return new Promise((resolve,reject)=>{
    const headers = check.role ? {'x-fixture-role':check.role} : {};
    const req = get({hostname:'127.0.0.1',port,path:check.path,headers,agent:false},res=>{
      const bound = res.headers['x-dual-office-revision'] === revision;
      res.destroy();
      if (bound) resolve(res.statusCode);
      else reject(new Error('Unbound response'));
    });
    const timer = setTimeout(()=>req.destroy(new Error('Timed out')),3000);
    req.once('close',()=>clearTimeout(timer));
    req.once('error',reject);
  });
}

async function verify(args) {
  const [file,dir,flag,value] = args;
  if (args.length !== 2 && !(args.length===4 && flag==='--port' &&
      /^[1-9]\d{0,4}$/.test(value) && Number(value)<=65535)) throw Error('Usage');
  const port = Number(value);
  const plan = JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  const {revision,criteria} = plan;
  if (!exact(plan,['revision','criteria']) || !named(revision) ||
      !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision) ||
      !Array.isArray(criteria) || !criteria.length || criteria.length > 100 ||
      !criteria.every(check=>valid(check,port)) ||
      new Set(criteria.map(c=>c.criterion)).size !== criteria.length) throw Error('Invalid plan');

  const cwd = realpathSync(dir);
  const env = Object.fromEntries(Object.entries(process.env).filter(([key])=>!/^GIT_/i.test(key)));
  env.GIT_NO_LAZY_FETCH = '1';
  const git = (...a)=>execFileSync('git',['--no-replace-objects','--literal-pathspecs',...a],
    {cwd,env,stdio:['ignore','pipe','pipe'],timeout:5000,maxBuffer:8*1024*1024});
  function pinned() {
    if (git('rev-parse','--show-prefix').toString().trim() ||
        git('rev-parse','--verify','HEAD^{commit}').toString().trim()!==revision)
      throw Error('Revision mismatch');
  }
  pinned();
  const checks = criteria.map(check=>({
    criterion:check.criterion,
    expected:check.type==='line' ? true : check.expected,
    observe() {
      if (check.type==='http-status') return status(check,port,revision);
      // Read the committed blob directly. Reject symlinks, directories and submodules.
      const entry = git('ls-tree','-z',revision,'--',check.path).toString('utf8');
      const match = /^100(?:644|755) blob ([0-9a-f]+)\t([^\0]+)\0$/.exec(entry);
      if (!match || match[2]!==check.path) return;
      const data = git('cat-file','blob',match[1]);
      if (check.type==='sha256') return createHash('sha256').update(data).digest('hex');
      const text = new TextDecoder('utf-8',{fatal:true}).decode(data);
      if (text.includes('\0')) return;
      const actual = text.replace(/\r?\n$/, "").split(/\r?\n/)[check.line-1];
      if (actual !== undefined) return actual === check.expected;
    },
  }));
  const result = await review(checks);
  pinned();
  const rows = result.rows.map((row,i)=>{
    const {type,path,line,role} = criteria[i];
    return {...row,type,path,line,role};
  });
  process.exitCode = rows.some(r=>r.status==='NOT VERIFIED') ? 2 : result.verdict==='HOLD' ? 1 : 0;
  return {revision,source:'independent',...result,rows};
}

try {
  console.log(JSON.stringify(await verify(process.argv.slice(2)),null,2));
} catch (error) {
  process.exitCode = 2;
  const reason = ['Invalid plan','Revision mismatch','Usage'].includes(error.message)
    ? error.message : 'Cannot verify plan or checkout';
  console.log(JSON.stringify({verdict:'HOLD',error:reason}));
}
