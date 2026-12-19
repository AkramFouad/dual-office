// Project-local setup for one or more clients. Only files created here can be undone.
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync,
  renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { hosts, hookConfig } from '../adapters/hosts.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(path, 'utf8');
const digest = text => createHash('sha256').update(text).digest('hex');
const registry = '.dual-office/setup.json';
const options = {
  host:{type:'string'}, target:{type:'string'}, hooks:{type:'boolean'},
  'dry-run':{type:'boolean'}, 'skip-instructions':{type:'boolean'}, undo:{type:'boolean'}, help:{type:'boolean'},
};

function filesFor(host, {hooks, skipInstructions}, project) {
  if (!Object.hasOwn(hosts, host)) throw Error('Unknown client. Use --help.');
  const [entry, skills, config] = hosts[host];
  const files = new Map();
  const copy = (source, dest = source) => files.set(dest, read(join(root,source)));
  const instructions = read(join(root,'project/AGENTS.md'))
    .replaceAll('references/', '.dual-office/references/');
  const header = host === 'cursor' ? '---\ndescription: Dual-Office review discipline\nalwaysApply: true\n---\n'
    : host === 'antigravity' ? '---\ntrigger: always_on\n---\n' : '';
  if (!skipInstructions) files.set(entry,header + instructions);
  for (const file of readdirSync(join(root,'project/references'))) {
    if (file.endsWith('.md')) {
      files.set('.dual-office/references/'+file, read(join(root,'project/references',file))
        .replaceAll('references/', '.dual-office/references/').replaceAll('templates/', '.dual-office/templates/'));
    }
  }
  copy('project/references/packs/blender-3d.md','.dual-office/references/packs/blender-3d.md');
  const pack = '.dual-office/references/packs/blender-3d.md';
  files.set(pack,files.get(pack).replaceAll('references/', '.dual-office/references/').replaceAll('templates/', '.dual-office/templates/'));
  for (const name of readdirSync(join(root,'skills')).filter(n => /^dual-office-[a-z-]+$/.test(n))) {
    copy('skills/'+name+'/SKILL.md',skills+'/'+name+'/SKILL.md');
  }
  for (const folder of ['gates','audit']) {
    for (const name of readdirSync(join(root,'templates',folder)).filter(n => /\.(mjs|py|sh|ps1)$/.test(n))) {
      const source = 'templates/'+folder+'/'+name;
      copy(source,'.dual-office/'+source);
    }
  }
  if (hooks) {
    if (!config) throw Error('The generic profile does not register hooks.');
    const guard = '.dual-office/templates/hooks/guard-command.mjs';
    copy('templates/hooks/guard-command.mjs',guard);
    if (host === 'opencode') copy('adapters/opencode/dual-office.js',config);
    else files.set(config, JSON.stringify(hookConfig(host,join(project,guard)),null,2)+'\n');
  }
  return files;
}

function main() {
  const {values:flags}=parseArgs({options});
  if (flags.help) {
    console.log('node scripts/setup.mjs --target DIR --host CLIENT [--hooks] [--skip-instructions] [--undo] [--dry-run]');
    console.log(Object.keys(hosts).join(', '));
    return;
  }
  if (!flags.target?.trim() || !Object.hasOwn(hosts,flags.host) || (flags.undo && (flags.hooks || flags['skip-instructions'])))
    throw Error('Specify --target and --host. See --help.');
  const project = realpathSync.native(resolve(flags.target));
  if (!lstatSync(project).isDirectory() || dirname(project) === project || project === resolve(root))
    throw Error('Select an existing project folder distinct from the distribution.');
  function safe(name) {
    let path = project;
    for (const part of name.split('/')) {
      path = join(path,part);
      if (lstatSync(path,{throwIfNoEntry:false})?.isSymbolicLink()) throw Error('Linked path: '+name);
    }
    return path;
  }
  const index = safe(registry);
  const old = existsSync(index) ? JSON.parse(read(index)) : {clients:{},digests:{}};
  const clients = {...old.clients};
  if (flags.undo) {
    if (!Object.hasOwn(clients,flags.host)) throw Error('Profile is not installed.');
    delete clients[flags.host];
  } else {
    const previous = clients[flags.host];
    if (previous && !previous.skipInstructions && flags['skip-instructions'])
      throw Error('Profile already manages instructions. Undo it before changing this option.');
    clients[flags.host] = {
      hooks: Boolean(flags.hooks || previous?.hooks),
      skipInstructions: Boolean(flags['skip-instructions'] || previous?.skipInstructions),
    };
  }
  function collect(selected) {
    const all = new Map();
    for (const [host,profile] of Object.entries(selected)) {
      for (const [path,body] of filesFor(host,profile,project)) {
        if (all.has(path) && all.get(path)!==body) throw Error('Conflicting profiles: '+path);
        all.set(path,body);
      }
    }
    return all;
  }
  const previous = collect(old.clients);
  // An older distribution did not own newly introduced templates.
  for (const path of previous.keys()) {
    if (!Object.hasOwn(old.digests,path)) previous.delete(path);
  }
  const next = collect(clients);
  const changes = [];
  for (const name of new Set([...previous.keys(),...next.keys()])) {
    const path = safe(name);
    const before = existsSync(path) ? read(path) : undefined;
    if (previous.has(name)) {
      if (before === undefined || digest(before)!==old.digests[name]) throw Error('Managed file changed: '+name);
    } else if (before !== undefined) {
      throw Error('Existing file preserved: '+name+'. Stage in an empty directory and merge manually.');
    }
    if (before !== next.get(name)) changes.push({name,path,before,after:next.get(name)});
  }
  const digests = Object.fromEntries([...next].map(([name,body])=>[name,digest(body)]));
  const after = next.size ? JSON.stringify({clients,digests},null,2)+'\n' : undefined;
  const before = existsSync(index) ? read(index) : undefined;
  if (before !== after) changes.push({name:registry,path:index,before,after});
  for (const {name,before,after} of changes) console.log(after===undefined?'Remove':before===undefined?'Create':'Update',name);
  if (flags['dry-run'] || !changes.length) return;

  const done = [];
  const lock = safe('.dual-office/setup.lock');
  mkdirSync(dirname(lock),{recursive:true});
  writeFileSync(lock,'setup in progress',{flag:'wx'});
  try {
    for (const change of changes) {
      const {name,path,before,after}=change;
      safe(name);
      mkdirSync(dirname(path),{recursive:true});
      if (before===undefined) writeFileSync(path,after,{flag:'wx'});
      else {
        if (read(path)!==before) throw Error('Concurrent edit: '+name);
        if (after===undefined) unlinkSync(path);
        else {
          const tmp=path+'.'+randomUUID();
          writeFileSync(tmp,after,{flag:'wx'});
          renameSync(tmp,path);
        }
      }
      done.push(change);
    }
  } catch (error) {
    for (const {path,before,after} of done.reverse()) {
      if (after===undefined) writeFileSync(path,before,{flag:'wx'});
      else if (read(path)===after) {
        if (before===undefined) unlinkSync(path);
        else writeFileSync(path,before);
      }
    }
    throw error;
  } finally { unlinkSync(lock); }
}

try { main(); } catch (error) { console.error(error.message); process.exitCode=2; }
