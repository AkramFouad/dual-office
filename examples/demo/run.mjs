import { startDelivery } from './deliveries.mjs';
import { review } from '../../templates/gates/review.mjs';

const reports = [];
for (const revision of ['initial', 'corrected']) {
  const delivery = await startDelivery(revision);
  try {
    // The reviewer observes only the HTTP contract. The same checks run both times.
    const checks = [['admin',200], ['viewer',403], ['anonymous',401]].map(([role, expected]) => ({
      criterion: 'GET /exports as ' + role,
      expected,
      async observe() {
        const headers = role === 'anonymous' ? {} : {'x-fixture-role':role};
        const response = await fetch(delivery.url, {headers, redirect:'manual', signal:AbortSignal.timeout(3000)});
        await response.body?.cancel();
        return response.status;
      },
    }));
    reports.push({revision, ...await review(checks)});
  } finally {
    await delivery.close();
  }
}
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(reports, null, 2));
} else {
  for (const {revision, rows, verdict} of reports) {
    console.log('\n## ' + revision + ' delivery');
    console.log('| Observation | Expected | HTTP | Status |\n|---|---:|---:|---|');
    for (const row of rows) console.log('| ' + [row.criterion, row.expected, row.actual ?? '—', row.status].join(' | ') + ' |');
    console.log('\nReview: ' + verdict);
  }
}
// The demo succeeds only if it catches both faults and then verifies the fix.
if (reports[0].rows.map(row => row.status).join() !== 'PASS,FAIL,FAIL' ||
    reports[0].verdict !== 'HOLD' || reports[1].verdict !== 'APPROVED') process.exitCode = 1;
