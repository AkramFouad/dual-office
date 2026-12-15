import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

test('no evidence or a failed observation holds delivery', async () => {
  assert.ok(existsSync('templates/gates/review.mjs'), 'review engine missing');
  const { review } = await import('../templates/gates/review.mjs');
  assert.equal((await review([])).verdict, 'HOLD');
  const report = await review([
    {criterion:'role', expected:403, observe: () => 403},
    {criterion:'unreachable', expected:200, observe: () => { throw new Error('offline'); }},
    {criterion:'undefined', expected:true, observe: () => undefined},
    {criterion:'not executed', expected:true},
    {criterion:'negative', expected:403, observe: async () => 200},
  ]);
  assert.equal(report.verdict, 'HOLD');
  assert.deepEqual(report.rows.map(r=>r.status), ['PASS','NOT VERIFIED','NOT VERIFIED','NOT VERIFIED','FAIL']);
});
test('demo compares two deliveries, preserves the fixture and reports exact HTTP results', () => {
  const before = () => readdirSync('examples/demo').map(name => readFileSync('examples/demo/' + name, 'utf8'));
  assert.ok(existsSync('examples/demo/run.mjs'), 'demo missing');
  const snapshot = before();
  const result = spawnSync(process.execPath, ['examples/demo/run.mjs','--json'], {encoding:'utf8',timeout:15000});
  assert.equal(result.status, 0, result.stderr);
  const reports = JSON.parse(result.stdout);
  assert.deepEqual(reports.map(r => r.verdict), ['HOLD','APPROVED']);
  assert.deepEqual(reports.map(r => r.rows.map(c => c.actual)), [[200,200,200],[200,403,401]]);
  assert.deepEqual(before(), snapshot);
});
