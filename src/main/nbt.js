'use strict';

const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const zlib = require('zlib');
const { promisify } = require('util');
const nbt = require('prismarine-nbt');

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);
const MAX_FILE_BYTES = 64 * 1024 * 1024;

function isGzip(buffer) {
  return buffer.length >= 2 && buffer[0] === 0x1f && buffer[1] === 0x8b;
}

function parseType(type) {
  // Accept the type returned by prismarine-nbt and only known endiannesses.
  if (type === 'little' || type === 'littleVarint' || type === 'big') return type;
  return 'big';
}

async function readFile(filePath) {
  const resolved = path.resolve(String(filePath || ''));
  const stat = await fsp.stat(resolved);
  if (!stat.isFile()) throw new Error('不是文件');
  if (stat.size > MAX_FILE_BYTES) throw new Error('文件超过 64 MB，NBT 编辑器暂不处理');
  const raw = await fsp.readFile(resolved);
  const compressed = isGzip(raw);
  const parsed = await nbt.parse(raw);
  return {
    ok: true,
    file: resolved,
    name: path.basename(resolved),
    size: stat.size,
    compressed,
    type: parseType(parsed.type),
    root: parsed.parsed,
    modifiedAt: stat.mtimeMs
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

async function saveFile(filePath, root, type, compressed) {
  const resolved = path.resolve(String(filePath || ''));
  if (!root || root.type !== 'compound' || !root.value || typeof root.value !== 'object') {
    throw new Error('NBT 根节点必须是 compound');
  }
  const format = parseType(type);
  let buffer = nbt.writeUncompressed(root, format);
  if (compressed) buffer = await gzip(buffer);

  const dir = path.dirname(resolved);
  const backup = path.join(dir, path.basename(resolved) + '.emcl.bak');
  const temp = path.join(dir, '.' + path.basename(resolved) + '.emcl-' + process.pid + '.tmp');
  const exists = await fsp.stat(resolved).then(() => true).catch(() => false);
  if (exists) {
    await fsp.copyFile(resolved, backup);
  }
  await fsp.writeFile(temp, buffer);
  await fsp.rename(temp, resolved);
  return {
    ok: true,
    file: resolved,
    backup: exists ? backup : '',
    size: buffer.length,
    compressed: !!compressed,
    type: format
  };
}

async function restoreBackup(filePath) {
  const resolved = path.resolve(String(filePath || ''));
  const backup = resolved + '.emcl.bak';
  await fsp.stat(backup);
  const temp = path.join(path.dirname(resolved), '.' + path.basename(resolved) + '.restore-' + process.pid + '.tmp');
  await fsp.copyFile(backup, temp);
  await fsp.rename(temp, resolved);
  return { ok: true, file: resolved, backup };
}

module.exports = { readFile, saveFile, restoreBackup, clone, MAX_FILE_BYTES };
