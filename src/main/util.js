'use strict';

const EMCL_VERSION = require('../../package.json').version;
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const AdmZip = require('adm-zip');

const USER_AGENT = 'EMCL/' + EMCL_VERSION + ' (Windows; Minecraft Java Edition launcher)';

function ensureDir(dir) {
  return fsp.mkdir(dir, { recursive: true });
}

async function exists(p) {
  try {
    await fsp.access(p);
    return true;
  } catch {
    return false;
  }
}

async function readJson(file, fallback = null) {
  try {
    const text = (await fsp.readFile(file, 'utf8')).replace(/^\uFEFF/, '');
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

async function writeJson(file, value) {
  await ensureDir(path.dirname(file));
  const tmp = file + '.tmp-' + process.pid;
  await fsp.writeFile(tmp, JSON.stringify(value, null, 2), 'utf8');
  try {
    await fsp.rename(tmp, file);
  } catch (error) {
    // MSIX/Store containers can report EXDEV even when both paths share a
    // virtualized AppData directory. Fall back to copy + unlink.
    if (error && (error.code === 'EXDEV' || error.code === 'EPERM' || error.code === 'EACCES')) {
      await fsp.copyFile(tmp, file);
      await fsp.unlink(tmp).catch(() => {});
    } else {
      throw error;
    }
  }
}

async function readText(file, fallback = '') {
  try {
    return await fsp.readFile(file, 'utf8');
  } catch {
    return fallback;
  }
}

function safeJoin(root, relative) {
  const cleaned = String(relative || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!cleaned) throw new Error('空路径');
  if (/^[a-zA-Z]:/.test(cleaned)) throw new Error('拒绝绝对路径：' + relative);
  const base = path.resolve(root);
  const dest = path.resolve(base, cleaned);
  if (dest !== base && !dest.startsWith(base + path.sep)) {
    throw new Error('拒绝越界路径：' + relative);
  }
  return dest;
}

function isInside(root, target) {
  const base = path.resolve(root).toLowerCase();
  const t = path.resolve(target).toLowerCase();
  return t === base || t.startsWith(base + path.sep);
}

function safeName(name, fallback = 'download.bin') {
  let n = String(name || '').replace(/\\/g, '/');
  n = n.substring(n.lastIndexOf('/') + 1);
  n = n.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/\.+$/, '');
  if (!n) n = fallback;
  return n.slice(0, 180);
}

function sha1Buffer(buf) {
  return crypto.createHash('sha1').update(buf).digest('hex');
}

async function sha1File(file) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha1');
    const input = fs.createReadStream(file);
    input.on('error', reject);
    input.on('data', (chunk) => hash.update(chunk));
    input.on('end', () => resolve(hash.digest('hex')));
  });
}

async function md5(text) {
  return crypto.createHash('md5').update(text, 'utf8').digest();
}

function formatBytes(n) {
  n = Number(n) || 0;
  if (n >= 1024 * 1024 * 1024) return (n / 1073741824).toFixed(2) + ' GB';
  if (n >= 1024 * 1024) return (n / 1048576).toFixed(1) + ' MB';
  if (n >= 1024) return (n / 1024).toFixed(0) + ' KB';
  return n + ' B';
}

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function parseArgsLine(line) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|([^\s]+)/g;
  let m;
  while ((m = re.exec(String(line || ''))) !== null) {
    out.push(m[1] !== undefined ? m[1] : (m[2] !== undefined ? m[2] : m[3]));
  }
  return out;
}

function substitute(template, vars) {
  return String(template).replace(/\$\{([^}]+)\}/g, (all, key) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : all;
  });
}

async function downloadFile(url, dest, options = {}) {
  const {
    onProgress = () => {},
    expectedSha1 = '',
    timeout = 300000,
    idleTimeout = 45000,
    headers = {},
    retries = 3,
    onRetry = () => {}
  } = options;
  await ensureDir(path.dirname(dest));
  const tmp = dest + '.part';
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    // A large jar may legitimately take longer than the old total timeout.
    // Abort only when no bytes arrive, then retry from the partial file.
    const idleLimit = Math.min(timeout, idleTimeout);
    let timer;
    const resetIdleTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(), idleLimit);
    };
    resetIdleTimer();
    let start = 0;
    try {
      try { start = (await fsp.stat(tmp)).size; } catch { start = 0; }
      const reqHeaders = Object.assign({ 'User-Agent': USER_AGENT, 'Accept': '*/*', 'Accept-Encoding': 'identity' }, headers);
      if (start > 0) reqHeaders.Range = 'bytes=' + start + '-';
      const res = await fetch(url, {
        headers: reqHeaders,
        redirect: 'follow',
        signal: controller.signal
      });
      if (res.status === 416) {
        await fsp.unlink(tmp).catch(() => {});
        throw new Error('断点位置无效，重新下载');
      }
      if (!res.ok) {
        let detail = '';
        try { detail = (await res.text()).slice(0, 200); } catch { /* ignore */ }
        throw new Error('HTTP ' + res.status + ' ' + res.statusText + (detail ? '：' + detail : ''));
      }
      if (start > 0 && res.status !== 206) start = 0;
      const remaining = Number(res.headers.get('content-length') || 0);
      const total = start > 0 ? start + remaining : remaining;
      let received = start;
      let lastTick = 0;
      const out = fs.createWriteStream(tmp, { flags: start > 0 ? 'a' : 'w' });
      const body = Readable.fromWeb ? Readable.fromWeb(res.body) : Readable.from(res.body);
      body.on('data', (chunk) => {
        resetIdleTimer();
        received += chunk.length;
        const now = Date.now();
        if (now - lastTick > 120) {
          lastTick = now;
          onProgress(received, total);
        }
      });
      await pipeline(body, out);
      await fsp.rename(tmp, dest);
      onProgress(received, total || received);
      if (expectedSha1) {
        const actual = await sha1File(dest);
        if (actual.toLowerCase() !== expectedSha1.toLowerCase()) {
          await fsp.unlink(dest).catch(() => {});
          await fsp.unlink(tmp).catch(() => {});
          throw new Error('SHA-1 校验失败');
        }
      }
      return received;
    } catch (e) {
      lastError = e;
      if (attempt < retries) {
        onRetry(attempt + 1, retries, e);
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('下载失败');
}

function networkError(url, error, attempt) {
  const cause = error && error.cause ? (error.cause.code || error.cause.message || '') : '';
  const detail = [error && error.message, cause].filter(Boolean).join(' / ');
  return new Error('网络请求失败（' + (attempt + 1) + ' 次，' + url + '）：' + (detail || '连接被中断'));
}

async function fetchJson(url, options = {}) {
  const retries = options.retries == null ? 2 : options.retries;
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout || 30000);
    try {
      const res = await fetch(url, {
        headers: Object.assign({
          'User-Agent': USER_AGENT,
          'Accept': 'application/json'
        }, options.headers || {}),
        redirect: 'follow',
        signal: controller.signal
      });
      const text = await res.text();
      if (!res.ok) {
        const error = new Error('HTTP ' + res.status + '：' + text.slice(0, 180));
        error.status = res.status;
        throw error;
      }
      try {
        return JSON.parse(text);
      } catch {
        throw new Error('服务器返回的不是 JSON');
      }
    } catch (e) {
      lastError = e;
      // 4xx 是请求本身的问题，重试没有意义。
      if (e.status >= 400 && e.status < 500) throw e;
      if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw networkError(url, lastError, retries);
}

async function fetchText(url, options = {}) {
  const retries = options.retries == null ? 2 : options.retries;
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout || 30000);
    try {
      const res = await fetch(url, {
        headers: Object.assign({ 'User-Agent': USER_AGENT }, options.headers || {}),
        redirect: 'follow',
        signal: controller.signal
      });
      const text = await res.text();
      if (!res.ok) {
        const error = new Error('HTTP ' + res.status + '：' + text.slice(0, 180));
        error.status = res.status;
        throw error;
      }
      return text;
    } catch (e) {
      lastError = e;
      if (e.status >= 400 && e.status < 500) throw e;
      if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw networkError(url, lastError, retries);
}

async function extractZipSafe(zipFile, dest, options = {}) {
  const zip = new AdmZip(zipFile);
  const entries = zip.getEntries();
  let count = 0;
  for (const entry of entries) {
    if (entry.isDirectory) continue;
    if (options.skipMeta && /^META-INF\//i.test(entry.entryName)) continue;
    let target;
    try {
      target = safeJoin(dest, entry.entryName);
    } catch {
      continue;
    }
    await ensureDir(path.dirname(target));
    await fsp.writeFile(target, entry.getData());
    count++;
  }
  return count;
}

async function copyTree(src, dest, options = {}) {
  const { onProgress = () => {}, filter = null } = options;
  let copied = 0;
  const walk = async (from, to) => {
    const st = await fsp.lstat(from);
    if (st.isSymbolicLink()) return;
    if (st.isDirectory()) {
      await ensureDir(to);
      const names = await fsp.readdir(from);
      for (const name of names) {
        if (filter && !filter(path.join(from, name), name)) continue;
        await walk(path.join(from, name), path.join(to, name));
      }
    } else if (st.isFile()) {
      await ensureDir(path.dirname(to));
      await fsp.copyFile(from, to);
      copied++;
      onProgress(copied);
    }
  };
  await walk(src, dest);
  return copied;
}

async function removeTree(target) {
  await fsp.rm(target, { recursive: true, force: true }).catch(() => {});
}

function versionAtLeast(a, b) {
  const pa = String(a).split('.').map((x) => parseInt(x, 10) || 0);
  const pb = String(b).split('.').map((x) => parseInt(x, 10) || 0);
  const n = Math.max(pa.length, pb.length);
  for (let i = 0; i < n; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return true;
}

module.exports = {
  USER_AGENT,
  ensureDir,
  exists,
  readJson,
  writeJson,
  readText,
  safeJoin,
  isInside,
  safeName,
  sha1Buffer,
  sha1File,
  md5,
  formatBytes,
  formatDate,
  parseArgsLine,
  substitute,
  downloadFile,
  fetchJson,
  fetchText,
  extractZipSafe,
  copyTree,
  removeTree,
  versionAtLeast
};
