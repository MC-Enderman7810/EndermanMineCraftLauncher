import { MY_PAGE } from './my-page.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'my.emcl.life') {
      return new Response(MY_PAGE, {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
          'referrer-policy': 'strict-origin-when-cross-origin'
        }
      });
    }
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

      // ---- Android: version manifest / version JSON / downloadable Java runtimes ----
      if (url.pathname === '/api/android/versions' && request.method === 'GET') {
        const sources = [
          'https://bmclapi2.bangbang93.com/mc/game/version_manifest_v2.json',
          'https://piston-meta.mojang.com/mc/game/version_manifest_v2.json'
        ];
        let manifest = null;
        for (const src of sources) {
          try {
            const r = await fetch(src, { cf: { cacheTtl: 300 } });
            if (r.ok) { manifest = await r.json(); break; }
          } catch { /* try next mirror */ }
        }
        if (!manifest || !Array.isArray(manifest.versions)) {
          return json({ ok: false, error: 'version manifest unavailable' }, cors, 502);
        }
        return json({
          ok: true,
          source: 'api.emcl.life',
          latest: manifest.latest || {},
          versions: manifest.versions.map((v) => ({ id: v.id, type: v.type, releaseTime: v.releaseTime, url: v.url || '' }))
        }, cors, 200, { 'Cache-Control': 'public, max-age=300' });
      }

      const androidVersion = url.pathname.match(/^\/api\/android\/version\/([^/]+)\/json$/);
      if (androidVersion && request.method === 'GET') {
        const id = decodeURIComponent(androidVersion[1]);
        if (!/^[0-9A-Za-z._-]{1,80}$/.test(id)) {
          return json({ ok: false, error: 'invalid version id' }, cors, 400);
        }
        const urls = [
          'https://bmclapi2.bangbang93.com/version/' + encodeURIComponent(id) + '/json',
          'https://piston-meta.mojang.com/v1/packages/' + encodeURIComponent(id) + '/version.json'
        ];
        for (const src of urls.slice(0, 1)) {
          try {
            const r = await fetch(src, { cf: { cacheTtl: 300 } });
            if (r.ok) {
              const text = await r.text();
              return new Response(text, {
                status: 200,
                headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300', ...corsHeaders(cors) }
              });
            }
          } catch { /* fall through */ }
        }
        // Fallback: resolve the version URL from the manifest, then fetch the Mojang JSON.
        try {
          const m = await fetch('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json', { cf: { cacheTtl: 300 } });
          if (m.ok) {
            const mf = await m.json();
            const entry = (mf.versions || []).find((v) => v.id === id);
            if (entry && entry.url) {
              const r = await fetch(entry.url);
              if (r.ok) {
                return new Response(await r.text(), {
                  status: 200,
                  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300', ...corsHeaders(cors) }
                });
              }
            }
          }
        } catch { /* ignore */ }
        return json({ ok: false, error: 'version json unavailable' }, cors, 502);
      }

      if (url.pathname === '/api/android/runtimes' && request.method === 'GET') {
        try {
          const r = await fetch('https://www.emcl.life/android-runtimes.json?t=' + Date.now(), { cf: { cacheTtl: 60 } });
          if (!r.ok) return json({ ok: false, error: 'runtime manifest unavailable' }, cors, 502);
          const data = await r.json();
          for (const rt of (data.runtimes || [])) {
            if (rt.universal) rt.universalUrl = 'https://api.emcl.life/api/android/runtime/' + encodeURIComponent(rt.universal);
            if (rt.bins) {
              rt.binUrls = {};
              for (const [arch, file] of Object.entries(rt.bins)) {
                rt.binUrls[arch] = 'https://api.emcl.life/api/android/runtime/' + encodeURIComponent(file);
              }
            }
          }
          data.source = 'api.emcl.life';
          return json(data, cors);
        } catch (e) {
          return json({ ok: false, error: 'runtime manifest unavailable' }, cors, 502);
        }
      }

      const androidRuntime = url.pathname.match(/^\/api\/android\/runtime\/([^/]+)$/);
      if (androidRuntime && request.method === 'GET') {
        const name = decodeURIComponent(androidRuntime[1]);
        if (!/^jre-(17|21)-(universal|bin-(arm|arm64|x86|x86_64))\.tar\.xz$/.test(name)) {
          return json({ ok: false, error: 'invalid runtime file' }, cors, 400);
        }
        return Response.redirect('https://www.emcl.life/downloads/android/runtime/' + encodeURIComponent(name), 302);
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

      // ---- HarmonyOS edition: download IP log + launch report -----------------

      if (url.pathname === '/api/harmony/device' && request.method === 'POST') {
        const key = request.headers.get('X-EMCL-Harmony-Key') || '';
        const expected = env.HARMONY_DEVICE_KEY || 'emcl-harmony-device-2026';
        if (!timingSafeEqual(key, expected)) return json({ ok: false, error: 'forbidden' }, cors, 401);
        const body = await readJson(request);
        const deviceId = clip(body.deviceId, 120);
        if (!deviceId) return json({ ok: false, error: 'missing deviceId' }, cors, 400);
        const meta = clientMeta(request);
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO harmony_devices (id,ip,model,brand,device_type,os,sdk,arch,app,package,version,app_id,fingerprint,'
          + 'net_type,net_carrier,local_ip,channel,country,city,asn,first_seen,last_seen,hits) '
          + 'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1) '
          + 'ON CONFLICT(id) DO UPDATE SET ip=excluded.ip,model=excluded.model,brand=excluded.brand,'
          + 'device_type=excluded.device_type,os=excluded.os,sdk=excluded.sdk,arch=excluded.arch,app=excluded.app,'
          + 'package=excluded.package,version=excluded.version,app_id=excluded.app_id,fingerprint=excluded.fingerprint,'
          + 'net_type=excluded.net_type,net_carrier=excluded.net_carrier,local_ip=excluded.local_ip,'
          + 'channel=excluded.channel,country=excluded.country,city=excluded.city,asn=excluded.asn,'
          + 'last_seen=excluded.last_seen,hits=hits+1'
        ).bind(
          deviceId, meta.ip,
          clip(body.model, 80), clip(body.brand, 40), clip(body.deviceType, 24),
          clip(body.os, 80), clip(body.sdk, 16), clip(body.arch, 40),
          clip(body.app, 80) || 'EMCL 鸿蒙版', clip(body.packageName, 120), clip(body.version, 40),
          clip(body.appId, 240), clip(body.fingerprint, 240),
          clip(body.netType, 40), clip(body.netCarrier, 60), clip(body.localIp, 80), clip(body.channel, 40),
          meta.country, meta.city, meta.asn, now, now
        ).run();
        return json({ ok: true }, cors);
      }

      if (url.pathname === '/api/harmony/devices' && request.method === 'GET') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        const rows = await env.DB.prepare(
          'SELECT id,ip,model,brand,device_type,os,sdk,arch,app,package,version,app_id,fingerprint,'
          + 'net_type,net_carrier,local_ip,channel,country,city,asn,first_seen,last_seen,hits '
          + 'FROM harmony_devices ORDER BY last_seen DESC LIMIT 500'
        ).all();
        return json({ ok: true, devices: rows.results || [] }, cors);
      }

      const harmonyDeviceMatch = url.pathname.match(/^\/api\/harmony\/devices\/([^/]+)$/);
      if (harmonyDeviceMatch && request.method === 'DELETE') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        await env.DB.prepare('DELETE FROM harmony_devices WHERE id = ?')
          .bind(decodeURIComponent(harmonyDeviceMatch[1])).run();
        return json({ ok: true }, cors);
      }

      if (url.pathname === '/api/harmony/downloads' && request.method === 'GET') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        const rows = await env.DB.prepare(
          'SELECT id,ip,file,variant,kind,ua,referer,country,city,asn,colo,created_at '
          + 'FROM harmony_downloads ORDER BY created_at DESC LIMIT 500'
        ).all();
        return json({ ok: true, downloads: rows.results || [] }, cors);
      }

      const harmonyDownloadDeleteMatch = url.pathname.match(/^\/api\/harmony\/downloads\/([^/]+)$/);
      if (harmonyDownloadDeleteMatch && request.method === 'DELETE') {
        if (!(await isAdmin(request, env))) return json({ ok: false, error: '未登录' }, cors, 401);
        await env.DB.prepare('DELETE FROM harmony_downloads WHERE id = ?')
          .bind(decodeURIComponent(harmonyDownloadDeleteMatch[1])).run();
        return json({ ok: true }, cors);
      }

      // Download links go through this route so the IP is recorded before the
      // browser is redirected to the static HAP/APP asset on www.emcl.life.
      // 鸿蒙版暂停下载：保留历史文件，但不再对外发放新的 HAP/APP。
      if (url.pathname.startsWith('/api/harmony/download/') && request.method === 'GET') {
        return json({ ok: false, error: 'EMCL 鸿蒙版下载已暂停，等待签名和安装验证完成' }, cors, 503);
      }

      const harmonyDownloadMatch = url.pathname.match(/^\/api\/harmony\/download\/([^/]+)$/);
      if (harmonyDownloadMatch && request.method === 'GET') {
        const name = decodeURIComponent(harmonyDownloadMatch[1]);
        if (!/^EMCL-Harmony(-PC)?-[0-9]+(\.[0-9]+)+-(unsigned\.hap|unsigned\.app)$/i.test(name)) {
          return json({ ok: false, error: 'invalid harmony file' }, cors, 400);
        }
        const meta = clientMeta(request);
        const kind = name.toLowerCase().endsWith('.app') ? 'app' : 'hap';
        const variant = /-PC-/i.test(name) ? 'pc' : 'phone';
        try {
          await env.DB.prepare(
            'INSERT INTO harmony_downloads (id,ip,file,variant,kind,ua,referer,country,city,asn,colo,created_at) '
            + 'VALUES (?,?,?,?,?,?,?,?,?,?,?,?)'
          ).bind(
            crypto.randomUUID(), meta.ip, clip(name, 160), variant, kind,
            meta.ua, clip(request.headers.get('Referer'), 300),
            meta.country, meta.city, meta.asn, meta.colo, Date.now()
          ).run();
        } catch (error) {
          // A logging failure must never block the download itself.
          console.warn('harmony download log failed:', error && error.message ? error.message : error);
        }
        return Response.redirect('https://www.emcl.life/downloads/harmony/' + encodeURIComponent(name), 302);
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

function json(data, origin, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders }
  });
}

async function readJson(request) {
  try { return await request.json(); } catch { return {}; }
}

function clip(value, max) {
  return String(value === null || value === undefined ? '' : value).trim().slice(0, max);
}

/** Request-side network metadata: the IP Cloudflare saw plus its geo hints. */
function clientMeta(request) {
  const cf = request.cf || {};
  return {
    ip: clip(request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown', 80),
    country: clip(cf.country || request.headers.get('CF-IPCountry') || '', 8),
    city: clip(cf.city, 80),
    asn: clip(cf.asn, 16),
    colo: clip(cf.colo, 8),
    ua: clip(request.headers.get('User-Agent'), 400)
  };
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
