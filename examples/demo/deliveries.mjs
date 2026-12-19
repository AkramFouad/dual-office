// Toy services. The role header represents a test identity, never production auth.
import { createServer } from 'node:http';
import { once } from 'node:events';

export async function startDelivery(revision, commit) {
  const server = createServer((req, res) => {
    if (commit) res.setHeader('X-Dual-Office-Revision',commit);
    if (req.method !== 'GET' || req.url !== '/exports') return res.writeHead(404).end();
    const role = req.headers['x-fixture-role'];
    if (revision === 'corrected' && role !== 'admin') {
      return res.writeHead(role ? 403 : 401).end();
    }
    res.writeHead(200, {'Content-Type':'text/csv'}).end('item,count\npencils,2\n');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    url: 'http://127.0.0.1:' + server.address().port + '/exports',
    close: () => new Promise(done => server.close(done)),
  };
}
