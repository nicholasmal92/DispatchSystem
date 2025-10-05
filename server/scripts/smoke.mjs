#!/usr/bin/env node
import http from 'node:http';

const host = process.env.SMOKE_HOST || 'localhost';
const port = process.env.SERVER_PORT || process.env.PORT || 4004;
const user = process.env.BASIC_AUTH_USER || 'staging';
const pass = process.env.BASIC_AUTH_PASS || 'changeMeLongRandom';

function request(path, opts = {}) {
  return new Promise((resolve, reject) => {
    const headers = opts.headers || {};
    if (user && pass && path !== '/api/health') {
      headers['Authorization'] = 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64');
    }
    const req = http.request({ hostname: host, port, path, method: opts.method || 'GET', headers }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve({ status: res.statusCode, body, headers: res.headers }));
    });
    req.on('error', reject);
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

(async () => {
  const results = [];
  try {
    results.push(await request('/api/health'));
    results.push(await request('/api/jobs'));
    // Summary
    const summary = results.map(r => `${r.status}`).join(',');
    const ok = results.every(r => r.status && r.status < 400);
    console.log('SMOKE SUMMARY:', ok ? 'PASS' : 'FAIL', summary);
    for (const r of results) {
      console.log('---');
      console.log(r.status, r.body.slice(0,200));
    }
    process.exit(ok ? 0 : 1);
  } catch (e) {
    console.error('Smoke test error:', e.message);
    process.exit(2);
  }
})();
