export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = new Set([
      env.ALLOWED_ORIGIN || 'https://www.emcl.life',
      'https://emcl.life',
      'http://localhost:8788',
      'http://127.0.0.1:8788'
    ]);
    const cors = allowed.has(origin) ? origin : (env.ALLOWED_ORIGIN || 'https://www.emcl.life');

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(cors) });
    }

    try {
      if (url.pathname === '/com1' || url.pathname === '/com1/') {
        return Response.redirect('https://www.emcl.life/remote.html', 302);
      }


      if (url.pathname === '/api/update' && request.method === 'GET') {
        const upstream = await fetch('https://www.emcl.life/update.json?t=' + Date.now(), { cf: { cacheTtl: 30 } });
        if (!upstream.ok) return json({ ok: false, error: 'update manifest unavailable' }, cors, 502);
        const data = await upstream.json();
        const toApi = (value) => {
          try {
            const u = new URL(String(value || ''));
            const name = u.pathname.split('/').pop();
            if (!name) return '';
            return 'https://api.emcl.life/api/update/download/' + encodeURIComponent(name);
          } catch { return ''; }
        };
        if (data.downloadUrl) data.downloadUrl = toApi(data.downloadUrl);
        if (data.asarUrl) data.asarUrl = toApi(data.asarUrl);
        data.source = 'api.emcl.life';
        return json(data, cors);
      }

      const updateDownload = url.pathname.match(/^\/api\/update\/download\/([^/]+)$/);
      if (updateDownload && request.method === 'GET') {
        const name = decodeURIComponent(updateDownload[1]);
        if (!/^(EMCL-(Portable|Setup)-[0-9.]+\.exe|app-[0-9.]+\.asar)$/i.test(name)) {
          return json({ ok: false, error: 'invalid update file' }, cors, 400);
        }
        const path = name.toLowerCase().endsWith('.asar')
          ? 'https://www.emcl.life/downloads/updates/' + encodeURIComponent(name)
          : 'https://www.emcl.life/downloads/' + encodeURIComponent(name);
        return Response.redirect(path, 302);
      }

      if (url.pathname === '/api/android/update' && request.method === 'GET') {
        const upstream = await fetch('https://www.emcl.life/android-update.json?t=' + Date.now(), { cf: { cacheTtl: 30 } });
        if (!upstream.ok) return json({ ok: false, error: 'android update manifest unavailable' }, cors, 502);
        const data = await upstream.json();
        try {
          const name = new URL(String(data.downloadUrl || '')).pathname.split('/').pop();
          if (name) data.downloadUrl = 'https://api.emcl.life/api/android/download/' + encodeURIComponent(name);
        } catch { /* keep upstream URL only if it is official */ }
        data.source = 'api.emcl.life';
        return json(data, cors);
      }

      const androidDownload = url.pathname.match(/^\/api\/android\/download\/([^/]+)$/);
      if (androidDownload && request.method === 'GET') {
        const name = decodeURIComponent(androidDownload[1]);
        if (!/^EMCL-Android-[0-9A-Za-z.\-]+\.apk$/i.test(name)) {
          return json({ ok: false, error: 'invalid android update file' }, cors, 400);
        }
        return Response.redirect(
          'https://www.emcl.life/downloads/android/' + encodeURIComponent(name), 302
        );
      }

      if (url.pathname === '/api/health') {
        return json({ ok: true, service: 'emcl-api', time: Date.now() }, cors);
      }

      if (url.pathname === '/api/login' && request.method === 'POST') {
        return await login(request, env, cors);
      }

      if (url.pathname === '/api/session' && request.method === 'GET') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        return json({ ok: true, login: 'admin' }, cors);
      }

      if (url.pathname === '/api/announcements' && request.method === 'GET') {
        const rows = await env.DB.prepare(
          'SELECT id,title,body,date,tag,url,audience,targets,created_at FROM announcements ORDER BY date DESC, created_at DESC LIMIT 100'
        ).all();
        return json({ ok: true, announcements: rows.results || [] }, cors);
      }

      if (url.pathname === '/api/feedback' && request.method === 'POST') {
        return await createFeedback(request, env, cors);
      }

      if (url.pathname === '/api/feedback' && request.method === 'GET') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        const rows = await env.DB.prepare(
          'SELECT id,name,email,type,message,app,version,status,reply,replied_at,created_at FROM feedback ORDER BY created_at DESC LIMIT 200'
        ).all();
        return json({ ok: true, feedback: rows.results || [] }, cors);
      }

      const feedbackMatch = url.pathname.match(/^\/api\/feedback\/([^/]+)$/);
      if (feedbackMatch && request.method === 'PATCH') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        const body = await readJson(request);
        const status = ['new', 'read', 'closed'].includes(body.status) ? body.status : 'read';
        const reply = String(body.reply || '').trim().slice(0, 8000);
        if (reply || body.replied_at) {
          await env.DB.prepare(
            'UPDATE feedback SET status = ?, reply = ?, replied_at = ? WHERE id = ?'
          ).bind(status, reply, Number(body.replied_at) || Date.now(), feedbackMatch[1]).run();
        } else {
          await env.DB.prepare('UPDATE feedback SET status = ? WHERE id = ?').bind(status, feedbackMatch[1]).run();
        }
        return json({ ok: true }, cors);
      }

      if (url.pathname === '/api/dev/device' && request.method === 'POST') {
        const key = request.headers.get('X-EMCL-Dev-Key') || '';
        const expected = env.DEV_DEVICE_KEY || 'emcl-dev-device-2026';
        if (!timingSafeEqual(key, expected)) return json({ ok: false, error: 'forbidden' }, cors, 401);
        const body = await readJson(request);
        const deviceId = String(body.deviceId || '').trim().slice(0, 120);
        if (!deviceId) return json({ ok: false, error: 'missing deviceId' }, cors, 400);
        const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO dev_devices (id,ip,name,host,os,arch,app,version,first_seen,last_seen,hits) VALUES (?,?,?,?,?,?,?,?,?,?,1) ' +
          'ON CONFLICT(id) DO UPDATE SET ip=excluded.ip,name=excluded.name,host=excluded.host,os=excluded.os,' +
          'arch=excluded.arch,app=excluded.app,version=excluded.version,last_seen=excluded.last_seen,hits=hits+1'
        ).bind(
          deviceId,
          String(ip).slice(0, 80),
          String(body.name || '').slice(0, 80),
          String(body.host || '').slice(0, 120),
          String(body.os || '').slice(0, 80),
          String(body.arch || '').slice(0, 40),
          String(body.app || 'EMCL 开发者版').slice(0, 80),
          String(body.version || '').slice(0, 40),
          now,
          now
        ).run();
        return json({ ok: true }, cors);
      }

      const devDeviceMatch = url.pathname.match(/^\/api\/dev\/devices\/([^/]+)$/);
      if (devDeviceMatch && request.method === 'DELETE') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        await env.DB.prepare('DELETE FROM dev_devices WHERE id = ?').bind(decodeURIComponent(devDeviceMatch[1])).run();
        return json({ ok: true }, cors);
      }

      if (url.pathname === '/api/dev/devices' && request.method === 'GET') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        const rows = await env.DB.prepare(
          'SELECT id,ip,name,host,os,arch,app,version,first_seen,last_seen,hits FROM dev_devices ORDER BY last_seen DESC LIMIT 500'
        ).all();
        return json({ ok: true, devices: rows.results || [] }, cors);
      }


      const announcementMatch = url.pathname.match(/^\/api\/announcements\/([^/]+)$/);
      if (announcementMatch && request.method === 'DELETE') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(announcementMatch[1]).run();
        return json({ ok: true }, cors);
      }

      if (url.pathname === '/api/announcements' && request.method === 'POST') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        const body = await readJson(request);
        const title = String(body.title || '').trim().slice(0, 160);
        const text = String(body.body || '').trim().slice(0, 8000);
        if (!title || !text) return json({ ok: false, error: '标题和正文不能为空' }, cors, 400);
        const id = crypto.randomUUID();
        const date = String(body.date || new Date().toISOString().slice(0, 10)).slice(0, 20);
        const tag = String(body.tag || '公告').slice(0, 20);
        const link = String(body.url || '').slice(0, 500);
        const requestedAudience = Array.isArray(body.audience) ? body.audience : [String(body.audience || 'release')];
        const targets = (Array.isArray(body.targets) ? body.targets : String(body.targets || '').split(',')).map((x) => String(x).trim()).filter(Boolean).slice(0, 50).join(',');
        const audienceSet = new Set(requestedAudience.map((x) => String(x).toLowerCase()).filter((x) => ['release', 'dev', 'sianh'].includes(x)));
        const audience = audienceSet.has('release') && audienceSet.has('dev') && audienceSet.has('sianh')
          ? 'all'
          : (audienceSet.has('release') && audienceSet.has('dev') ? 'both' : (audienceSet.size ? Array.from(audienceSet).join(',') : 'release'));
        await env.DB.prepare(
          'INSERT INTO announcements (id,title,body,date,tag,url,audience,targets,created_at) VALUES (?,?,?,?,?,?,?,?,?)'
        ).bind(id, title, text, date, tag, link, audience, targets, Date.now()).run();
        return json({ ok: true, id }, cors);
      }

      if (feedbackMatch && request.method === 'DELETE') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        await env.DB.prepare('DELETE FROM feedback WHERE id = ?').bind(feedbackMatch[1]).run();
        return json({ ok: true }, cors);
      }

      return json({ ok: false, error: 'Not found' }, cors, 404);
    } catch (error) {
      return json({ ok: false, error: error.message || 'Internal error' }, cors, 500);
    }
  }
};

const BLOCKED_FEEDBACK_EMAILS = new Set(['7891@7891.com']);
const BLOCKED_FEEDBACK_NAMES = new Set(['lookoutyt']);

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(data, origin, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function readJson(request) {
  try { return await request.json(); } catch { return {}; }
}

async function login(request, env, cors) {
  const body = await readJson(request);
  const password = String(body.password || '');
  if (!password) return json({ ok: false, error: '请输入密码' }, cors, 400);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = 'login:' + ip;
  const current = await env.KV.get(key);
  const count = current ? Number(current) : 0;
  if (count >= 8) return json({ ok: false, error: '尝试次数过多，请 15 分钟后再试' }, cors, 429);

  const stored = env.COM1_PASSWORD_HASH || '';
  if (!(await verifyPassword(password, stored))) {
    await env.KV.put(key, String(count + 1), { expirationTtl: 900 });
    return json({ ok: false, error: '密码错误' }, cors, 401);
  }

  await env.KV.delete(key);
  const token = randomToken(32);
  await env.KV.put('session:' + token, JSON.stringify({ role: 'admin', at: Date.now() }), { expirationTtl: 1800 });
  return json({ ok: true, token, expiresIn: 1800 }, cors);
}

async function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('pbkdf2$')) return false;
  const [, alg, iterText, saltText, hashText] = stored.split('$');
  const iterations = Number(iterText) || 120000;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const hashName = alg.toLowerCase() === 'sha256' ? 'SHA-256' : alg.toUpperCase();
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexToBytes(saltText), iterations, hash: hashName },
    key,
    256
  );
  return timingSafeEqual(bytesToHex(new Uint8Array(bits)), hashText);
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function bytesToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function randomToken(bytes) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

async function isAdmin(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return false;
  const value = await env.KV.get('session:' + token);
  return !!value;
}

async function createFeedback(request, env, cors) {
  const body = await readJson(request);
  const email = String(body.email || '').trim().slice(0, 200);
  const message = String(body.message || '').trim().slice(0, 5000);
  const type = String(body.type || '其他').slice(0, 40);
  const name = String(body.name || '').slice(0, 80);
  const app = String(body.app || 'EMCL').slice(0, 40);
  const version = String(body.version || '').slice(0, 40);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: '请填写有效邮箱' }, cors, 400);
  if (!message) return json({ ok: false, error: '请填写反馈内容' }, cors, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    'INSERT INTO feedback (id,name,email,type,message,app,version,status,created_at) VALUES (?,?,?,?,?,?,?,?,?)'
  ).bind(id, name, email, type, message, app, version, 'new', Date.now()).run();
  return json({ ok: true, id }, cors);
}
