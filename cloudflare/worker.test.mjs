// Run with: node --test cloudflare/worker.test.mjs
// No network or Cloudflare account required: D1/KV are in-memory stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

function request(path, init) {
  return new Request('https://api.emcl.life' + path, init);
}

function stubEnv({ sessions = new Map() } = {}) {
  return {
    sessions,
    env: {
      DB: {
        prepare(sql) {
          return {
            async all() { return { results: [{ id: 'row-1', ip: '1.1.1.1' }] }; },
            bind(...params) {
              return {
                async run() { return { success: true }; },
                async all() { return { results: [{ id: 'row-1', ip: '1.1.1.1' }] }; },
              };
            },
          };
        },
      },
      KV: {
        async get(key) { return sessions.get(key) ?? null; },
        async put(key, value) { sessions.set(key, value); },
        async delete(key) { sessions.delete(key); },
      },
    },
  };
}

test('harmony download logs ip and redirects to the static asset', async () => {
  const { env } = stubEnv();
  const res = await worker.fetch(request('/api/harmony/download/EMCL-Harmony-1.0.1-unsigned.hap', {
    headers: {
      'CF-Connecting-IP': '203.0.113.9',
      'User-Agent': 'Mozilla/5.0',
      Referer: 'https://www.emcl.life/harmony.html',
    },
  }), env);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('Location'), 'https://www.emcl.life/downloads/harmony/EMCL-Harmony-1.0.1-unsigned.hap');
});

test('harmony download rejects names outside the published file pattern', async () => {
  const { env } = stubEnv();
  assert.equal((await worker.fetch(request('/api/harmony/download/evil.exe'), env)).status, 400);
});

test('harmony launch report requires the shared key', async () => {
  const { env } = stubEnv();
  const res = await worker.fetch(request('/api/harmony/device', {
    method: 'POST',
    body: JSON.stringify({ deviceId: 'hs-test' }),
  }), env);
  assert.equal(res.status, 401);
});

test('harmony launch report upserts device and network environment', async () => {
  const { env } = stubEnv();
  const res = await worker.fetch(request('/api/harmony/device', {
    method: 'POST',
    headers: { 'X-EMCL-Harmony-Key': 'emcl-harmony-device-2026', 'CF-Connecting-IP': '198.51.100.7' },
    body: JSON.stringify({
      deviceId: 'hs-test',
      model: 'Pura 90',
      brand: 'HUAWEI',
      deviceType: 'phone',
      os: 'HarmonyOS 6.1.1',
      sdk: '24',
      arch: 'arm64-v8a',
      version: '1.0.1',
      packageName: 'com.emcl.launcher',
      appId: 'com.emcl.launcher_xxx',
      fingerprint: 'AA:BB',
      netType: 'wifi',
      localIp: '192.168.1.5',
    }),
  }), env);
  assert.equal(res.status, 200);
});

test('harmony admin lists reject anonymous callers', async () => {
  const { env } = stubEnv();
  for (const path of ['/api/harmony/downloads', '/api/harmony/devices']) {
    assert.equal((await worker.fetch(request(path), env)).status, 401, path);
  }
});

test('harmony admin lists answer with a session token', async () => {
  const sessions = new Map([['session:tok', JSON.stringify({ role: 'admin' })]]);
  const { env } = stubEnv({ sessions });
  for (const path of ['/api/harmony/downloads', '/api/harmony/devices']) {
    const res = await worker.fetch(request(path, { headers: { Authorization: 'Bearer tok' } }), env);
    assert.equal(res.status, 200, path);
    assert.equal((await res.json()).ok, true);
  }
});

test('health route still answers', async () => {
  const { env } = stubEnv();
  const res = await worker.fetch(request('/api/health'), env);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).service, 'emcl-api');
});
