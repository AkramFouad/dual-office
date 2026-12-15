// Stage on the target volume, then swap only named components. Never erase a prior install.
import {
  cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  renameSync, rmdirSync, writeFileSync,
} from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const refs = 'dual-office-references';
const plugin = 'config/plugins/dual-office-governance';
const scopes = {core: ['GEMINI.md', refs], plugin: [plugin], full: ['GEMINI.md', refs, plugin]};
const read = file => readFileSync(file, 'utf8');
const present = path => !!lstatSync(path, {throwIfNoEntry:false});
const dir = path => mkdirSync(path, {recursive:true});
const args = process.argv.slice(2);
let target = join(homedir(), '.gemini');
let mode = 'full';
let explicit = false;
while (args.length) {
  const flag = args.shift();
  if (flag === '--help' || flag === '-h') {
    console.log('install.sh [--target DIR] [--core-only | --plugin-only | --undo]');
    process.exit(0);
  }
  if (['--core-only','--plugin-only','--undo'].includes(flag)) {
    if (mode !== 'full') throw Error('Select only one install mode.');
    mode = flag.slice(2).split('-')[0];
  } else {
    const name = flag === '--target' ? args.shift() : flag;
    if (!name?.trim() || name.startsWith('-') || explicit) throw Error('Expected one target directory.');
    explicit = true;
    target = resolve(name);
  }
}
if (dirname(target) === target || target === resolve(root)) throw Error('Choose a dedicated settings directory.');
const history = join(target, '.dual-office-backups');
const lock = join(history, '.installing');
function noLink(path) {
  if (lstatSync(path, {throwIfNoEntry:false})?.isSymbolicLink()) throw Error('Refusing linked destination: ' + path);
}
for (const path of [target, history, join(target,'config'), join(target,'config/plugins')]) noLink(path);

function stage(next, name) {
  const output = join(next, name);
  dir(dirname(output));
  if (name === plugin) {
    const src = join(root,'plugins/dual-office-governance');
    const manifest = JSON.parse(read(join(src,'plugin.json')));
    if (manifest.name !== 'dual-office-governance' || manifest.version !== '3.0.0') throw Error('Unexpected plugin.');
    for (const file of ['README.md','rules/AGENTS.md','assets/logo.svg', ...['bootstrap','adopt-existing',
      'phase-gate','live-ux-audit','design-contract','model-orchestration'].map(s => 'skills/dual-office-' + s + '/SKILL.md')]) {
      if (!read(join(src,file)).trim()) throw Error('Empty plugin component: ' + file);
    }
    cpSync(src, output, {recursive:true});
    return;
  }
  const src = join(root, 'antigravity/global', name);
  const files = name === refs ? ['craft-standards.md','dual-office-guide.md','failure-catalog.md',
    'playbooks-analysis.md','playbooks-engineering.md','toolbox-and-github.md','packs/blender-3d.md'] : [''];
  for (const file of files) {
    const body = read(join(src,file))
      .replaceAll('~/.gemini/' + refs + '/', () => join(target, refs) + sep)
      .replaceAll('~/.gemini/GEMINI.md', () => join(target, 'GEMINI.md'));
    if (!body.trim() || body.includes('{{REF_DIR}}') || body.includes('~/.gemini/')) throw Error('Invalid source: ' + file);
    dir(dirname(join(output,file)));
    writeFileSync(join(output,file), body);
  }
}

function latest() {
  return readdirSync(history).filter(n => /^install-\d+-[a-zA-Z0-9]+$/.test(n))
    .sort((a,b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    .map(n => join(history,n)).find(d => existsSync(join(d,'receipt.json')) && !present(join(d,'undone')));
}

function apply() {
  const undo = mode === 'undo';
  const last = latest();
  if (undo && !last) throw Error('No Dual-Office v3 installation to undo.');
  const receipt = undo ? JSON.parse(read(join(last,'receipt.json'))) : {mode, previous:[]};
  if (!Object.hasOwn(scopes, receipt.mode) || !Array.isArray(receipt.previous)) throw Error('Invalid receipt.');
  const components = scopes[receipt.mode];
  const snapshot = mkdtempSync(join(history, (undo ? 'undo-' : 'install-') + Date.now() + '-'));
  const next = join(snapshot,'incoming');
  console.log('Recovery folder: ' + snapshot);
  for (const name of components) {
    const dest = join(target,name);
    noLink(dest);
    if (undo) {
      if (receipt.previous.includes(name)) {
        const src = join(last,'previous',name);
        noLink(src);
        dir(dirname(join(next,name)));
        cpSync(src, join(next,name), {recursive:true, verbatimSymlinks:true});
      }
    } else {
      stage(next,name);
      if (present(dest)) receipt.previous.push(name);
    }
  }
  const moved = [];
  try {
    for (const name of components) {
      const dest = join(target,name);
      const backup = join(snapshot,'previous',name);
      const source = join(next,name);
      dir(dirname(backup));
      dir(dirname(dest));
      if (present(dest)) renameSync(dest, backup);
      moved.push({dest, backup, source});
      if (present(source)) renameSync(source, dest);
    }
    if (undo) writeFileSync(join(last,'undone'),snapshot);
    else writeFileSync(join(snapshot,'receipt.json'), JSON.stringify(receipt));
  } catch (error) {
    for (const {dest,backup,source} of moved.reverse()) {
      if (present(dest)) renameSync(dest, source);
      if (present(backup)) renameSync(backup, dest);
    }
    throw error;
  }
  console.log(undo ? 'Restored previous state.' : 'Installed Dual-Office v3.0.0 (' + mode + ') in ' + target);
}

dir(history);
mkdirSync(lock);
try { apply(); } finally { rmdirSync(lock); }
