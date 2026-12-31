// Checks that every data route needs a valid login token. No database needed.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';

const PORT = 5099;
const SECRET = 'test-only-secret';
const base = `http://127.0.0.1:${PORT}/api`;
const cwd = fileURLToPath(new URL('..', import.meta.url));
let server;

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    cwd,
    env: { ...process.env, PORT, JWT_SECRET: SECRET, DB_HOST: '127.0.0.1', DB_PASSWORD: 'unused' },
  });
  await new Promise((resolve, reject) => {
    server.stdout.on('data', (d) => String(d).includes('running') && resolve());
    server.on('exit', () => reject(new Error('server did not start')));
  });
});

after(() => server.kill());

const routes = [
  ['GET', '/assets'], ['GET', '/assets/1'], ['POST', '/assets'], ['PUT', '/assets/1'],
  ['GET', '/users'], ['GET', '/users/1'], ['POST', '/users'], ['PUT', '/users/1'],
  ['GET', '/masters/departments'], ['POST', '/masters/asset-types'], ['DELETE', '/masters/asset-types/1'],
  ['GET', '/dashboard/stats'], ['GET', '/vendors'],
  ['POST', '/assignments/assign'], ['POST', '/assignments/return'], ['GET', '/assignments/history'],
  ['GET', '/withdrawals/reports'], ['POST', '/withdrawals/reports'],
];

for (const [method, path] of routes) {
  test(`${method} ${path} rejects a request with no token`, async () => {
    assert.equal((await fetch(base + path, { method })).status, 401);
  });
}

test('a token signed with another secret is rejected', async () => {
  const token = jwt.sign({ id: 1 }, 'wrong-secret');
  const res = await fetch(`${base}/assets`, { headers: { Authorization: `Bearer ${token}` } });
  assert.equal(res.status, 403);
});

test('a valid token gets past the login check', async () => {
  const token = jwt.sign({ id: 1 }, SECRET);
  const res = await fetch(`${base}/assets`, { headers: { Authorization: `Bearer ${token}` } });
  assert.ok(![401, 403].includes(res.status));
});

test('login stays reachable without a token', async () => {
  const res = await fetch(`${base}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  });
  assert.equal(res.status, 400);
});

for (const [method, path] of routes.filter(([m]) => m !== 'GET')) {
  test(`${method} ${path} is refused for a regular user`, async () => {
    const token = jwt.sign({ id: 2, role: 'regular' }, SECRET);
    const res = await fetch(base + path, { method, headers: { Authorization: `Bearer ${token}` } });
    assert.equal(res.status, 403);
  });
}

test('an administrator gets past the role check', async () => {
  const token = jwt.sign({ id: 1, role: 'admin' }, SECRET);
  const res = await fetch(`${base}/masters/asset-types`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}',
  });
  assert.equal(res.status, 400); // "Name is required"
});
