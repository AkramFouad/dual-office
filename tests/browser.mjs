import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('RTL smoke audit distinguishes healthy, broken and unreachable pages', {timeout:90000}, async t => {
  const dir = mkdtempSync(join(tmpdir(),'dual-office-browser-'));
  t.after(() => rmSync(dir, {recursive:true,force:true}));
  const server = createServer((req,res) => {
    if (req.url === '/missing') return res.writeHead(404).end();
    if (req.url === '/favicon.ico') return res.writeHead(204).end();
    const fault = req.url === '/broken'
      ? '<img src="/missing"><script>console.error("bad"); throw Error("bad")</script><style>main{width:600px}</style>' : '';
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end('<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width"><main>تقرير</main>' + fault + '</html>');
  });
  server.listen(0, '127.0.0.1');
  await once(server,'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  async function audit(name, expected) {
    const out = join(dir,name);
    const child = spawn(process.execPath,['templates/audit/ux-smoke.mjs','--url',base+'/'+name,'--out',out]);
    let log = '';
    for (const stream of [child.stdout,child.stderr]) stream.on('data', data => log += data);
    const [code] = await once(child,'close');
    assert.equal(code,expected,log);
    if (expected === 2) return;
    const screenshots = readdirSync(out).filter(file => file.endsWith('.png'));
    assert.equal(screenshots.length,3);
    for (const file of screenshots) assert.ok(statSync(join(out,file)).size > 100);
    if (expected === 0) assert.equal(log.match(/pass/g)?.length,3,log);
    else {
      assert.equal(log.match(/FAIL/g)?.length,3,log);
      assert.match(log,/mobile .*?\| [1-9]\d* \| 1 \| 1 \| [1-9]\d* \|/,log);
    }
  }
  await audit('healthy',0);
  await audit('broken',1);
  await new Promise(done => server.close(done));
  await audit('offline',2);
});
