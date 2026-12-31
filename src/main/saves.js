'use strict';

/** 存档快照：把 saves/<world> 打成 zip，回滚前自动再留一份当前快照。 */
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const AdmZip = require('adm-zip');
const { instanceDir } = require('./minecraft');

function worldKey(name) {
  return Buffer.from(String(name), 'utf8').toString('base64url');
}

function pathsFor(config, versionId) {
  const instance = instanceDir(config, versionId);
  return {
    instance,
    saves: path.join(instance, 'saves'),
    backups: path.join(instance, 'emcl-backups', 'saves')
  };
}

function safeWorldName(world) {
  const name = String(world || '').trim();
  if (!name || name === '.' || name === '..' || /[\\/]/.test(name)) {
    throw new Error('无效的存档名称');
  }
  return name;
}

function safeBackupFile(file) {
  const name = String(file || '').trim();
  if (!/^[A-Za-z0-9._-]+\.zip$/.test(name) || name === '.' || name === '..') {
    throw new Error('无效的备份文件');
  }
  return name;
}

async function listWorlds(savesDir) {
  const out = [];
  let names = [];
  try { names = await fsp.readdir(savesDir); } catch { return out; }
  for (const name of names) {
    if (name.startsWith('.')) continue;
    const dir = path.join(savesDir, name);
    try {
      const st = await fsp.stat(dir);
      if (!st.isDirectory()) continue;
      if (!fs.existsSync(path.join(dir, 'level.dat'))) continue;
      out.push({ name, modified: st.mtimeMs });
    } catch { /* ignore */ }
  }
  out.sort((a, b) => b.modified - a.modified);
  return out;
}

async function listBackups(backupsDir, world) {
  const dir = path.join(backupsDir, worldKey(world));
  let names = [];
  try { names = await fsp.readdir(dir); } catch { return []; }
  const out = [];
  for (const name of names) {
    if (!name.endsWith('.zip')) continue;
    try {
      const st = await fsp.stat(path.join(dir, name));
      out.push({ file: name, size: st.size, created: st.mtimeMs, label: name.replace(/\.zip$/, '') });
    } catch { /* ignore */ }
  }
  out.sort((a, b) => b.created - a.created);
  return out;
}

async function list(config, versionId) {
  const { saves, backups } = pathsFor(config, versionId);
  const worlds = await listWorlds(saves);
  const result = [];
  for (const w of worlds) {
    result.push({ name: w.name, modified: w.modified, backups: await listBackups(backups, w.name) });
  }
  return { ok: true, worlds: result };
}

async function backupWorld(config, versionId, world, label) {
  const name = safeWorldName(world);
  const { saves, backups } = pathsFor(config, versionId);
  const src = path.join(saves, name);
  if (!fs.existsSync(path.join(src, 'level.dat'))) throw new Error('存档不存在或缺少 level.dat');
  const dir = path.join(backups, worldKey(name));
  await fsp.mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = (label ? String(label).replace(/[^A-Za-z0-9._-]/g, '_') + '-' : '') + stamp + '.zip';
  const target = path.join(dir, file);
  const zip = new AdmZip();
  zip.addLocalFolder(src, name);
  zip.writeZip(target);
  const st = await fsp.stat(target);
  return { ok: true, file, size: st.size };
}

async function restoreWorld(config, versionId, world, file) {
  const name = safeWorldName(world);
  const backupFile = safeBackupFile(file);
  const { saves, backups } = pathsFor(config, versionId);
  const zipPath = path.join(backups, worldKey(name), backupFile);
  if (!fs.existsSync(zipPath)) throw new Error('备份不存在');
  const target = path.join(saves, name);
  if (fs.existsSync(path.join(target, 'level.dat'))) {
    await backupWorld(config, versionId, name, 'before-restore');
  }
  const tmp = path.join(saves, '.emcl-restore-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8));
  await fsp.mkdir(tmp, { recursive: true });
  try {
    const zip = new AdmZip(zipPath);
    zip.extractAllTo(tmp, true);
    let extracted = path.join(tmp, name);
    if (!fs.existsSync(path.join(extracted, 'level.dat'))) {
      const entries = await fsp.readdir(tmp, { withFileTypes: true });
      const dirs = entries.filter((e) => e.isDirectory());
      if (dirs.length === 1) extracted = path.join(tmp, dirs[0].name);
    }
    if (!fs.existsSync(path.join(extracted, 'level.dat'))) throw new Error('备份内容不完整，未找到 level.dat');
    if (fs.existsSync(target)) await fsp.rm(target, { recursive: true, force: true });
    await fsp.rename(extracted, target);
  } finally {
    await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
  return { ok: true };
}

async function removeBackup(config, versionId, world, file) {
  const name = safeWorldName(world);
  const backupFile = safeBackupFile(file);
  const { backups } = pathsFor(config, versionId);
  await fsp.rm(path.join(backups, worldKey(name), backupFile), { force: true });
  return { ok: true };
}

module.exports = { list, backupWorld, restoreWorld, removeBackup, worldKey, pathsFor };
