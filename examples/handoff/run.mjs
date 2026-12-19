// Run in a trusted Git checkout of this release. No files are written to it.
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startDelivery } from '../demo/deliveries.mjs';

const root = fileURLToPath(new URL('../../',import.meta.url));
const revision = execFileSync('git',['rev-parse','--verify','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const criteria = [
  {criterion:'project heading', type:'line', path:'README.md', line:1, expected:'# Dual-Office'},
  {criterion:'admin export', type:'http-status', path:'/exports', role:'admin', expected:200},
  {criterion:'viewer export', type:'http-status', path:'/exports', role:'viewer', expected:403},
  {criterion:'anonymous export', type:'http-status', path:'/exports', expected:401},
];
const folder = mkdtempSync(join(tmpdir(),'office-demo-'));
try {
  const file = join(folder,'plan.json');
  writeFileSync(file,JSON.stringify({revision,criteria}));
  for (const variant of ['initial','corrected']) {
    const service = await startDelivery(variant,revision);
    try {
      const args = ['templates/gates/verify-evidence.mjs',file,root,'--port',new URL(service.url).port];
      const result = await new Promise(done=>execFile(process.execPath,args,{cwd:root,timeout:20000},
        (error,stdout)=>done({code:error?.code??0,report:stdout})));
      const report = JSON.parse(result.report);
      console.log(variant,report.verdict,report.rows?.map(r=>r.status).join(', '));
      const bad = variant==='initial';
      if (result.code!==(bad?1:0) || report.verdict!==(bad?'HOLD':'APPROVED') ||
          report.rows.map(r=>r.status).join()!==(bad?'PASS,PASS,FAIL,FAIL':'PASS,PASS,PASS,PASS'))
        throw Error('Unexpected verification result');
    } finally {
      await service.close();
    }
  }
} finally {
  rmSync(folder,{recursive:true,force:true});
}
