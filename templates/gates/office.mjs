// The owner keeps acceptance plans outside the checkout. No repository policy or model calls.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { lstatSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const verifier = fileURLToPath(new URL('./verify-evidence.mjs', import.meta.url));
const canonical = path => realpathSync.native(path);
export function planPath(cwd) {
  const key = createHash('sha256').update(canonical(cwd)).digest('hex');
  return join(canonical(homedir()), '.dual-office', 'plans', key + '.json');
}

export function localReview(cwd) {
  const hold = error => ({verdict:'HOLD', error, code:2});
  try {
    const root = canonical(cwd);
    const plan = planPath(root);
    const stat = lstatSync(plan, {throwIfNoEntry:false});
    if (!stat) return hold('No owner plan');
    const rel = relative(root, canonical(plan));
    if (!stat.isFile() || stat.size > 262144 || canonical(plan) !== plan ||
        !(isAbsolute(rel) || rel.startsWith('..' + sep))) return hold('Invalid owner plan');
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
      !/^(NODE_OPTIONS|NODE_PATH|GIT_.*)$/i.test(key)));
    const run = spawnSync(process.execPath,[verifier,plan,root],{
      cwd:homedir(),env,timeout:12000,maxBuffer:1024*1024,encoding:'utf8',windowsHide:true
    });
    if (run.error || ![0,1,2].includes(run.status)) return hold('Verifier unavailable');
    const result = JSON.parse(run.stdout);
    if (run.status === 0 && (result.verdict !== 'APPROVED' || result.source !== 'independent' ||
        !result.rows?.length || result.rows.some(r=>r.status !== 'PASS'))) return hold('Invalid result');
    return {...result,code:run.status};
  } catch { return hold('Local review unavailable'); }
}

// Never turn a reviewer finding into shell commands, model requests or permission grants.
export function finish(host, input) {
  const result = localReview(input.cwd);
  if (host === 'antigravity' || result.error === 'No owner plan') return {};
  const message = 'Dual-Office local review: ' + (result.code === 0
    ? 'APPROVED for the pinned criteria only. Working changes are outside this result.'
    : 'HOLD. Check the owner plan, pinned revision and measured results. Report gaps. No new permissions.');
  return {systemMessage:message};
}
