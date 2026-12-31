'use strict';

/** 按实例记录已锁定版本的模组/资源包/光影文件名，锁定时跳过自动更新。 */
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const { instanceDir } = require('./minecraft');

const KINDS = ['mod', 'shader', 'resourcepack'];
const EMPTY = () => ({ mod: [], shader: [], resourcepack: [] });

function normalizeKind(kind) {
  return KINDS.includes(kind) ? kind : 'mod';
}

function fileFor(config, versionId) {
  const vid = versionId || config.lastVersionId;
  return path.join(instanceDir(config, vid), 'emcl-locks.json');
}

async function readLocks(config, versionId) {
  const out = EMPTY();
  try {
    const raw = JSON.parse(await fsp.readFile(fileFor(config, versionId), 'utf8'));
    for (const kind of KINDS) {
      if (Array.isArray(raw[kind])) out[kind] = raw[kind].filter((x) => typeof x === 'string');
    }
  } catch { /* 没有锁文件或损坏时视为空 */ }
  return out;
}

async function writeLocks(config, versionId, locks) {
  await fsp.writeFile(fileFor(config, versionId), JSON.stringify(locks, null, 2) + '\n', 'utf8');
}

function isLocked(locks, kind, fileName) {
  const list = (locks && locks[normalizeKind(kind)]) || [];
  return list.includes(path.basename(String(fileName || '')));
}

async function listLocks(config, versionId) {
  const locks = await readLocks(config, versionId);
  const items = [];
  for (const kind of KINDS) {
    for (const file of locks[kind]) items.push({ kind, file });
  }
  return { ok: true, locks, items };
}

async function setLock(config, versionId, kind, fileName, locked) {
  const k = normalizeKind(kind);
  const name = path.basename(String(fileName || ''));
  if (!name) throw new Error('无效的文件名');
  const locks = await readLocks(config, versionId);
  const set = new Set(locks[k]);
  if (locked) set.add(name); else set.delete(name);
  locks[k] = Array.from(set).sort();
  await writeLocks(config, versionId, locks);
  return listLocks(config, versionId);
}

module.exports = { readLocks, listLocks, setLock, isLocked, normalizeKind, KINDS };
