'use strict';

/** 实例锁文件：导出内容清单并在之后校验文件是否缺失/变更/新增。 */
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { instanceDir, scanInstalled } = require('./minecraft');

const KINDS = [
  ['mods', '模组'],
  ['resourcepacks', '资源包'],
  ['shaderpacks', '光影']
];

async function hashDir(dir) {
  const out = [];
  let names = [];
  try { names = await fsp.readdir(dir); } catch { return out; }
  for (const name of names.sort()) {
    const full = path.join(dir, name);
    try {
      const st = await fsp.stat(full);
      if (!st.isFile()) continue;
      out.push({
        file: name,
        size: st.size,
        sha256: crypto.createHash('sha256').update(await fsp.readFile(full)).digest('hex')
      });
    } catch { /* ignore */ }
  }
  return out;
}

async function collect(config, versionId) {
  const vid = versionId || config.lastVersionId;
  if (!vid) throw new Error('请先选择一个版本');
  const inst = instanceDir(config, vid);
  const installed = await scanInstalled(config.gameDir);
  const ver = installed.find((v) => v.id === vid);
  const data = {
    format: 'emcl-instance-lock',
    version: 1,
    createdAt: new Date().toISOString(),
    versionId: vid,
    gameVersion: ver ? (ver.mcVersion || vid) : vid,
    loader: ver ? (ver.loader || 'vanilla') : 'vanilla'
  };
  for (const [kind] of KINDS) data[kind] = await hashDir(path.join(inst, kind));
  return { data, inst };
}

function lockPath(config, versionId) {
  const inst = instanceDir(config, versionId || config.lastVersionId);
  return path.join(inst, 'emcl-lock-' + String(versionId || config.lastVersionId || 'instance').replace(/[^A-Za-z0-9._-]/g, '_') + '.json');
}

async function exportLock(config, versionId) {
  const { data, inst } = await collect(config, versionId);
  const file = lockPath(config, data.versionId);
  await fsp.writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  return { ok: true, file, data };
}

async function verifyLock(config, versionId, lockFile) {
  const file = String(lockFile || '');
  if (!file || !fs.existsSync(file)) throw new Error('锁文件不存在');
  const lock = JSON.parse(await fsp.readFile(file, 'utf8'));
  if (!lock || lock.format !== 'emcl-instance-lock') throw new Error('不是 EMCL 实例锁文件');
  const vid = versionId || lock.versionId || config.lastVersionId;
  const inst = instanceDir(config, vid);
  const result = { ok: true, file, versionId: vid, changed: [], missing: [], extra: [], kinds: {} };
  for (const [kind, label] of KINDS) {
    const expected = new Map((lock[kind] || []).map((it) => [it.file, it.sha256]));
    const current = await hashDir(path.join(inst, kind));
    const actual = new Map(current.map((it) => [it.file, it.sha256]));
    const kindResult = { label, expected: expected.size, actual: actual.size, changed: [], missing: [], extra: [] };
    for (const [name, hash] of expected) {
      if (!actual.has(name)) {
        kindResult.missing.push(name);
        result.missing.push({ kind, label, file: name });
      } else if (actual.get(name) !== hash) {
        kindResult.changed.push(name);
        result.changed.push({ kind, label, file: name });
      }
    }
    for (const name of actual.keys()) {
      if (!expected.has(name)) {
        kindResult.extra.push(name);
        result.extra.push({ kind, label, file: name });
      }
    }
    result.kinds[kind] = kindResult;
  }
  result.summary = { changed: result.changed.length, missing: result.missing.length, extra: result.extra.length };
  return result;
}

async function trust(config, versionId) {
  const vid = versionId || config.lastVersionId;
  const file = lockPath(config, vid);
  let lock = null;
  if (fs.existsSync(file)) {
    try { lock = JSON.parse(await fsp.readFile(file, 'utf8')); } catch { lock = null; }
  }
  const { data } = await collect(config, vid);
  const items = [];
  for (const [kind, label] of KINDS) {
    const expected = new Map(((lock && lock[kind]) || []).map((it) => [it.file, it.sha256]));
    for (const item of (data[kind] || [])) {
      let status = 'unverified';
      if (expected.has(item.file)) status = expected.get(item.file) === item.sha256 ? 'verified' : 'changed';
      items.push({ kind, label, file: item.file, status, inLock: expected.has(item.file) });
    }
  }
  return { ok: true, hasLock: !!lock, items };
}

module.exports = { exportLock, verifyLock, collect, lockPath, KINDS, trust };
