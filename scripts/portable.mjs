// Generate an optional Agent Plugins 1.1.0 prompt adapter in a fresh directory.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

if (process.argv.length !== 3 || !process.argv[2].trim()) throw Error('Usage: node scripts/portable.mjs NEW_DIRECTORY');
const out = resolve(process.argv[2]);
mkdirSync(out);
mkdirSync(join(out,'scripts'));
const put = (file, obj) => writeFileSync(join(out,file), JSON.stringify(obj,null,2)+'\n',{flag:'wx'});
const schema = 'https://agent-plugins.org/schemas/1.1.0/';
put('plugin.json',{
  $schema:schema+'plugin.schema.json',name:'dual-office-router',version:'4.0.0',
  description:'Select the scope, local checks and review skills for each task.'
});
const hook = action => ({command:'node',args:['${PLUGIN_ROOT}/scripts/adaptive.mjs',action,'antigravity']});
put('hooks.json',{$schema:schema+'hooks.schema.json',hooks:{UserPromptSubmit:[hook('prompt')],PostToolUse:[hook('changed')],Stop:[hook('finish')]}});
for (const name of ['adaptive','route','brief','office','verify-evidence','review']) {
  copyFileSync(new URL('../templates/gates/'+name+'.mjs',import.meta.url),join(out,'scripts',name+'.mjs'));
}
