// A check returns one observable value. The reviewer owns the expected value.
const scalar = x => typeof x === 'boolean' || Number.isFinite(x) ||
  (typeof x === 'string' && x.trim().length > 0);

export async function review(checks) {
  const rows = [];
  const names = new Set();
  for (const {criterion, expected, observe} of checks) {
    const row = {criterion, expected, status: 'NOT VERIFIED'};
    rows.push(row);
    if (typeof criterion !== 'string' || !criterion.trim() || names.has(criterion) ||
        !scalar(expected) || typeof observe !== 'function') continue;
    names.add(criterion);
    try {
      const actual = await observe();
      if (!scalar(actual)) continue;
      row.actual = actual;
      row.status = actual === expected ? 'PASS' : 'FAIL';
    } catch (error) {
      // Avoid copying sensitive URLs, tokens or response bodies into reports.
      row.error = error?.name || 'ObservationError';
    }
  }
  const approved = rows.length > 0 && rows.every(row => row.status === 'PASS');
  return {verdict: approved ? 'APPROVED' : 'HOLD', rows};
}
