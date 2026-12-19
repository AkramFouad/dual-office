// Compare data from different clients offline. Never run submitted code.
import { readFileSync } from 'node:fs';
import { review } from './review.mjs';

const load = path => JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''));
const named = value => typeof value === 'string' && value.trim() === value && value.length > 0;

async function compare(plan, observations) {
  const { revision, criteria } = plan;
  if (!named(revision) || !Array.isArray(criteria) || !criteria.length ||
      !Array.isArray(observations)) throw Error('Invalid plan or observations');
  const results = new Map();
  for (const row of observations) {
    if (!named(row.criterion) || results.has(row.criterion)) throw Error('Ambiguous observation');
    results.set(row.criterion, row);
  }
  const required = new Set(criteria.map(c => c.criterion));
  if ([...results.keys()].some(key => !required.has(key))) throw Error('Unexpected criterion');
  const report = await review(criteria.map(({criterion, expected}) => {
    if (!named(criterion)) throw Error('Invalid criterion');
    const row = results.get(criterion);
    return {criterion, expected, observe: () => row?.revision === revision ? row.actual : undefined};
  }));
  // A claim can match the plan without any underlying test being run.
  const incomplete = report.rows.some(row => row.status === 'NOT VERIFIED');
  const match = report.verdict === 'APPROVED';
  process.exitCode = incomplete || match ? 2 : 1;
  const rows = report.rows.map(row => ({
    ...row, status: row.status === 'PASS' ? 'MATCH' : row.status,
  }));
  return {revision, source:'submitted', verdict:'HOLD',
    comparison:incomplete ? 'INCOMPLETE' : match ? 'MATCH' : 'MISMATCH',
    next:'Run independent checks against the pinned revision.',rows};
}

try {
  if (process.argv.length !== 4) throw Error('Expected two files');
  console.log(JSON.stringify(await compare(load(process.argv[2]),load(process.argv[3])),null,2));
} catch {
  process.exitCode = 2;
  console.log(JSON.stringify({verdict:'HOLD',error:'Check plan and observations for invalid JSON, missing files, duplicate or unexpected criteria.'}));
}
