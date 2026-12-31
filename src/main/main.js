'use strict';

const { app, BrowserWindow, ipcMain, dialog, shell, screen, clipboard, session } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const fs = require('fs');
const fsp = fs.promises;
const crypto = require('crypto');
const saves = require('./saves');
const lockfile = require('./lockfile');
const contentLocks = require('./content-locks');

// Electron 22 (legacy Windows build) ships Node 16 without global fetch.
if (typeof globalThis.fetch === 'undefined') {
  try {
    const undici = require('undici');
    globalThis.fetch = undici.fetch;
    globalThis.Headers = undici.Headers;
    globalThis.Request = undici.Request;
    globalThis.Response = undici.Response;
  } catch (error) {
    console.warn('[EMCL] fetch polyfill unavailable:', error && error.message);
  }
}

function earlyConfig() {
  try {
    const file = path.join(app.getPath('userData'), 'config.json');
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch { return {}; }
}

const earlySettings = earlyConfig();
const SAFE_MODE = process.argv.includes('--safe-mode') || process.env.EMCL_SAFE_MODE === '1' || earlySettings.softwareRenderer === true;
if (SAFE_MODE) {
  app.disableHardwareAcceleration();
  app.commandLine.appendSwitch('disable-gpu');
  app.commandLine.appendSwitch('disable-gpu-compositing');
  app.commandLine.appendSwitch('use-angle', 'swiftshader');
  app.commandLine.appendSwitch('use-gl', 'angle');
  console.log('[EMCL] software renderer enabled');
}

const { channel, isDev } = require('./channel');
const { Store } = require('./store');
const {
  fetchManifest, scanInstalled, installVersion, repairVersion, verifyVersion, getWorlds, instanceDir
} = require('./minecraft');
const { installLoader } = require('./loader');
const loaderVersions = require('./loader-versions');
const optifine = require('./optifine');
const serverRecommend = require('./server-recommend');
const legacy = require('./legacy');
const { launchGame, buildLaunch } = require('./launch');
const auth = require('./auth');
const modrinth = require('./modrinth');
const content = require('./content');
const nbtEditor = require('./nbt');
const modpack = require('./modpack');
const { exists, ensureDir, formatBytes, fetchJson } = require('./util');
const java = require('./java');
const updater = require('./updater');
const createAnnouncer = require('./announcer');
const skin = require('./skin');
const recommend = require('./recommend');
const { ServerManager } = require('./servers');
const modcheck = require('./modcheck');
const mcsm = require('./mcsm');
const serverping = require('./serverping');

app.setName(isDev ? 'EMCL 开发者版本' : 'EMCL');
app.setPath('userData', path.join(app.getPath('appData'),
  isDev ? 'emcl-launcher-dev' : 'emcl-launcher'));
const APP_NAME = isDev ? 'EMCL 开发者版本 · Enderman MineCraft Launcher' : 'EMCL · Enderman MineCraft Launcher';
let store = null;
let mainWindow = null;
let serverManager = null;
let currentGame = null;
let manifestCache = null;
let manifestCacheAt = 0;
let updateTimer = null;
let autoUpdating = false;
const tasks = new Map();

function send(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function updateTask(id, title, percent, message, state = 'running') {
  const task = {
    id,
    title,
    percent: Math.max(0, Math.min(100, Math.round(Number(percent) || 0))),
    message: message || '',
    state,
    updatedAt: Date.now()
  };
  tasks.set(id, task);
  send('task:update', task);
  return task;
}

function taskError(id, title, error) {
  updateTask(id, title, 0, error && error.message ? error.message : String(error), 'error');
  return { ok: false, error: error && error.message ? error.message : String(error) };
}

function taskDone(id, title, message) {
  updateTask(id, title, 100, message || '完成', 'done');
}

function createWindow() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.max(960, Math.min(1200, area.width - 60));
  const height = Math.max(640, Math.min(790, area.height - 60));
  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: Math.min(1000, width),
    minHeight: Math.min(640, height),
    center: true,
    frame: false,
    show: false,
    backgroundColor: '#EEF2F7',
    title: APP_NAME,
    icon: path.join(__dirname, '../../assets/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, '../preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false
    }
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('maximize', () => send('window:maximized', true));
  mainWindow.on('unmaximize', () => send('window:maximized', false));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next;
      next += 1;
      if (index >= items.length) return;
      out[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return out;
}

async function applyProxy(value) {
  const proxy = String(value || '').trim();
  if (!proxy) {
    await session.defaultSession.setProxy({ mode: 'direct' });
    return;
  }
  if (!/^(https?|socks[45]?):\/\//i.test(proxy)) throw new Error('代理地址格式不正确');
  await session.defaultSession.setProxy({ proxyRules: proxy, proxyBypassRules: '<local>' });
}

async function refreshInstalled() {
  const installed = await scanInstalled(store.getConfig().gameDir);
  return installed;
}

async function getManifest(force = false) {
  if (!force && manifestCache && Date.now() - manifestCacheAt < 5 * 60 * 1000) return manifestCache;
  const source = store.getConfig().downloadSource;
  try {
    manifestCache = await fetchManifest(source);
  } catch (error) {
    if (source === 'bmclapi') {
      manifestCache = await fetchManifest('mojang');
    } else {
      throw error;
    }
  }
  manifestCacheAt = Date.now();
  return manifestCache;
}

function pickJavaInfo(info) {
  if (!info) return null;
  return {
    path: info.path,
    version: info.version,
    major: info.major,
    arch: info.arch,
    ok: info.ok,
    required: info.required,
    source: info.source,
    tooOld: info.tooOld || false
  };
}

async function installShaderLoader(store, finalVersionId, mcVersion, loader, taskId, title, shaderType, shaderVersion) {
  if (shaderType === 'optifine') throw new Error('OptiFine 暂不支持自动安装');
  // 用户选择优先；未指定时 Forge 用 Oculus，其余用 Iris
  const projectId = shaderType === 'oculus' || (!shaderType && loader === 'forge') ? 'oculus' : 'iris';
  const project = await modrinth.getProject(projectId);
  const config = store.getConfig();
  const instance = instanceDir(config, finalVersionId);
  updateTask(taskId, title, 92, '安装光影加载器 ' + (project.title || projectId));
  return modrinth.install('mod', project, {
    gameVersion: mcVersion,
    loader,
    instanceDir: instance,
    strict: true,
    versionId: shaderVersion || '',
    onProgress: (received, total) => {
      const pct = total ? 92 + Math.min(6, received / total * 6) : 94;
      updateTask(taskId, title, pct, '下载 ' + (project.title || projectId));
    }
  });
}

function registerIpc() {
  ipcMain.handle('app:relaunch', async () => {
    setImmediate(() => { app.relaunch({ args: process.argv.slice(1) }); app.exit(0); });
    return { ok: true };
  });

  ipcMain.handle('dev:safeRelaunch', async () => {
    setImmediate(() => {
      app.relaunch({ args: process.argv.slice(1).concat('--safe-mode') });
      app.exit(0);
    });
    return { ok: true };
  });

  ipcMain.handle('dev:diagnostics', async () => {
    const config = Object.assign({}, store.getConfig());
    for (const key of ['announcerToken', 'cfApiKey', 'cfProxyToken', 'proxyPassword']) delete config[key];
    const dataDir = app.getPath('userData');
    return {
      ok: true,
      version: app.getVersion(),
      channel,
      isDev,
      dataDir,
      configPath: path.join(dataDir, 'config.json'),
      logsDir: path.join(dataDir, 'logs'),
      gameDir: config.gameDir || '',
      config,
      featureDevTools: config.featureDevTools !== false,
      processes: { electron: process.versions.electron, node: process.versions.node, chrome: process.versions.chrome }
    };
  });

  ipcMain.handle('dev:networkCheck', async () => {
    const targets = [
      ['EMCL API', 'https://api.emcl.life/api/update'],
      ['Modrinth', 'https://api.modrinth.com/v2/search?query=sodium&limit=1'],
      ['Mojang', 'https://piston-meta.mojang.com/mc/game/version_manifest_v2.json'],
      ['BMCLAPI', 'https://bmclapi2.bangbang93.com/mc/game/version_manifest_v2.json']
    ];
    const results = [];
    for (const [name, url] of targets) {
      const started = Date.now();
      try {
        await fetchJson(url, { timeout: 12000, retries: 0 });
        results.push({ name, url, ok: true, ms: Date.now() - started });
      } catch (error) {
        results.push({ name, url, ok: false, ms: Date.now() - started, error: error.message });
      }
    }
    return { ok: true, results };
  });

  ipcMain.handle('dev:resetOnboarding', async () => {
    const config = await store.patchConfig({ firstRun: true, playerTypeAsked: false });
    return { ok: true, config };
  });

  ipcMain.handle('clipboard:write', async (event, text) => {
    clipboard.writeText(String(text || ''));
    return { ok: true };
  });

  ipcMain.handle('app:state', async () => {
    const installed = await refreshInstalled();
    const config = store.getConfig();
    const javaInfo = await java.resolveJava(store, config.lastVersionId || (installed[0] && installed[0].id) || '1.21.1');
    return {
      config,
      appVersion: app.getVersion(),
      accounts: store.getAccounts(),
      activeAccountId: config.lastAccountId,
      installed,
      java: pickJavaInfo(javaInfo),
      tasks: Array.from(tasks.values()).sort((a, b) => b.updatedAt - a.updatedAt)
    };
  });

  ipcMain.handle('config:patch', async (event, patch) => {
    const before = store.getConfig();
    const beforeDir = before.gameDir;
    const beforeSource = before.downloadSource;
    const config = await store.patchConfig(patch || {});
    if (config.gameDir !== beforeDir) {
      await ensureDir(config.gameDir);
      manifestCache = null;
    }
    if (config.downloadSource !== beforeSource) manifestCache = null;
    return { config };
  });

  ipcMain.handle('config:reset', async () => {
    const config = store.defaultConfig();
    store.config = config;
    await store.saveConfig();
    return { config };
  });

  ipcMain.handle('dialog:gameDir', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择 Minecraft 游戏文件夹（.minecraft）',
      properties: ['openDirectory']
    });
    if (result.canceled || !result.filePaths.length) return { canceled: true };
    let dir = result.filePaths[0];
    if (path.basename(dir).toLowerCase() !== '.minecraft' && await exists(path.join(dir, '.minecraft'))) {
      dir = path.join(dir, '.minecraft');
    }
    await store.patchConfig({ gameDir: dir });
    manifestCache = null;
    const installed = await refreshInstalled();
    return { canceled: false, gameDir: dir, installed };
  });

  ipcMain.handle('dialog:java', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: process.platform === 'win32' ? '选择 java.exe' : '选择 java 可执行文件',
      properties: ['openFile'],
      filters: [{ name: 'Java', extensions: process.platform === 'win32' ? ['exe'] : ['*'] }]
    });
    if (result.canceled || !result.filePaths.length) return { canceled: true };
    const info = await java.inspectJava(result.filePaths[0]);
    if (!info.ok) throw new Error('该文件不是可用的 Java');
    await store.patchConfig({ javaPath: result.filePaths[0] });
    return { canceled: false, java: pickJavaInfo(info) };
  });

  ipcMain.handle('dialog:modpack', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择整合包',
      properties: ['openFile'],
      filters: [
        { name: '整合包', extensions: ['mrpack', 'zip'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    });
    if (result.canceled || !result.filePaths.length) return { canceled: true };
    return { canceled: false, filePath: result.filePaths[0] };
  });

  ipcMain.handle('shell:openPath', async (event, target) => {
    if (!target || typeof target !== 'string') return '';
    return shell.openPath(target);
  });

  ipcMain.handle('shell:openExternal', async (event, url) => {
    if (!url || typeof url !== 'string') return { ok: false, error: '链接为空' };
    if (!/^(https?:|mailto:|ms-windows-store:)/i.test(url)) {
      return { ok: false, error: '不支持的链接类型' };
    }

    // Microsoft Store URI 在精简版 Windows / 无 Store 的系统上会报 0x483。
    // 优先打开网页商店；失败时复制链接，避免把系统关联错误抛给 UI。
    if (/^ms-windows-store:/i.test(url)) {
      try {
        await shell.openExternal('https://apps.microsoft.com/detail/9PHPTWV56WXB');
        return { ok: true };
      } catch (storeError) {
        clipboard.writeText('https://apps.microsoft.com/detail/9PHPTWV56WXB');
        return { ok: false, error: '系统没有 Microsoft Store，已复制商店网页地址：https://apps.microsoft.com/detail/9PHPTWV56WXB' };
      }
    }

    try {
      await shell.openExternal(url);
      return { ok: true };
    } catch (error) {
      const message = String((error && error.message) || error || '');
      if (/^mailto:/i.test(url)) {
        const address = url.replace(/^mailto:/i, '').split('?')[0];
        clipboard.writeText(address);
        return { ok: false, error: '系统没有邮件客户端，邮箱地址已复制：' + address };
      }
      clipboard.writeText(url);
      return {
        ok: false,
        error: '系统没有可打开此链接的应用' +
          (message ? '（' + message.replace(/^Error:\s*/, '') + '）' : '') +
          '，链接已复制'
      };
    }
  });

  ipcMain.handle('shell:showItem', async (event, target) => {
    if (target && typeof target === 'string') shell.showItemInFolder(target);
  });

  ipcMain.handle('appearance:chooseBackground', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择首页背景图片',
      filters: [{ name: '图片', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
      properties: ['openFile']
    });
    if (result.canceled || !result.filePaths || !result.filePaths.length) return { ok: false, canceled: true };
    try {
      const src = result.filePaths[0];
      const stat = await fsp.stat(src);
      if (stat.size > 12 * 1024 * 1024) throw new Error('图片不能超过 12 MB');
      const ext = path.extname(src).toLowerCase() || '.png';
      const target = path.join(store.root, 'background' + ext);
      await fsp.copyFile(src, target);
      return { ok: true, path: target, url: pathToFileURL(target).toString() };
    } catch (e) {
      return { ok: false, error: e.message || '设置背景失败' };
    }
  });

  ipcMain.handle('appearance:clearBackground', async () => {
    try {
      const cfg = store.getConfig();
      if (cfg.backgroundImage && fs.existsSync(cfg.backgroundImage)) {
        await fsp.unlink(cfg.backgroundImage).catch(() => {});
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || '清除背景失败' };
    }
  });

  ipcMain.handle('app:setProxy', async (event, proxyUrl) => {
    const value = String(proxyUrl || '').trim();
    if (value && !/^(https?|socks[45]?):\/\//i.test(value)) {
      return { ok: false, error: '代理地址需要以 http://、https:// 或 socks5:// 开头' };
    }
    try {
      await applyProxy(value);
      await store.patchConfig({ proxyUrl: value });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || '代理设置失败' };
    }
  });

  ipcMain.handle('nbt:pick', async () => {
    const gameDir = store.getConfig().gameDir;
    const defaultLevel = path.join(gameDir, 'level.dat');
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '打开 NBT 文件',
      defaultPath: fs.existsSync(defaultLevel) ? defaultLevel : gameDir,
      filters: [
        { name: 'NBT / 存档数据', extensions: ['dat', 'nbt', 'schem', 'schematic'] },
        { name: '所有文件', extensions: ['*'] }
      ],
      properties: ['openFile']
    });
    if (result.canceled || !result.filePaths || !result.filePaths.length) {
      return { ok: false, canceled: true };
    }
    try {
      return await nbtEditor.readFile(result.filePaths[0]);
    } catch (e) {
      return { ok: false, error: e.message || '读取 NBT 失败' };
    }
  });

  ipcMain.handle('nbt:read', async (event, filePath) => {
    try {
      return await nbtEditor.readFile(filePath);
    } catch (e) {
      return { ok: false, error: e.message || '读取 NBT 失败' };
    }
  });

  ipcMain.handle('nbt:save', async (event, filePath, root, type, compressed) => {
    try {
      return await nbtEditor.saveFile(filePath, root, type, compressed);
    } catch (e) {
      return { ok: false, error: e.message || '保存 NBT 失败' };
    }
  });

  ipcMain.handle('nbt:restore', async (event, filePath) => {
    try {
      return await nbtEditor.restoreBackup(filePath);
    } catch (e) {
      return { ok: false, error: e.message || '恢复备份失败' };
    }
  });

  ipcMain.handle('app:createShortcut', async () => {
    if (process.platform !== 'win32') return { ok: false, error: '仅 Windows 支持创建桌面快捷方式' };
    try {
      const link = path.join(app.getPath('desktop'), 'EMCL.lnk');
      shell.writeShortcutLink(link, 'create', {
        target: process.execPath,
        cwd: path.dirname(process.execPath),
        description: 'EMCL - Enderman MineCraft Launcher',
        icon: process.execPath,
        iconIndex: 0
      });
      return { ok: true, path: link };
    } catch (e) {
      return { ok: false, error: e.message || '创建快捷方式失败' };
    }
  });

  ipcMain.handle('nbt:presets', async () => {
    const gameDir = store.getConfig().gameDir;
    const files = [];
    const add = async (label, filePath, kind) => {
      const exists = await fsp.stat(filePath).then((s) => s.isFile()).catch(() => false);
      if (exists) files.push({ label, path: filePath, kind });
    };
    await add('level.dat（主世界）', path.join(gameDir, 'level.dat'), 'world');
    await add('level.dat_old（旧存档备份）', path.join(gameDir, 'level.dat_old'), 'backup');
    const playerDir = path.join(gameDir, 'playerdata');
    const playerFiles = await fsp.readdir(playerDir).catch(() => []);
    for (const name of playerFiles.filter((x) => x.toLowerCase().endsWith('.dat')).slice(0, 100)) {
      await add('playerdata/' + name, path.join(playerDir, name), 'player');
    }
    return { ok: true, gameDir, files };
  });

  ipcMain.handle('window:minimize', () => mainWindow && mainWindow.minimize());
  ipcMain.handle('window:maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
    return mainWindow.isMaximized();
  });
  ipcMain.handle('window:close', () => mainWindow && mainWindow.close());

  ipcMain.handle('versions:list', async (event, force) => {
    const manifest = await getManifest(!!force);
    return manifest;
  });

  ipcMain.handle('versions:installed', async () => {
    return refreshInstalled();
  });

  ipcMain.handle('versions:install', async (event, versionId, url) => {
    const id = 'install:' + versionId;
    try {
      await updateTask(id, '安装 ' + versionId, 0, '准备中');
      const config = store.getConfig();
      if (String(versionId).startsWith('2.0-')) {
        const legacyResult = await legacy.installLegacy(store, versionId,
          (p, msg) => updateTask(id, '安装 ' + versionId, p, msg));
        let verify = await verifyVersion(versionId, config.gameDir);
        if (!verify.ok) {
          updateTask(id, '安装 ' + versionId, 92, '补全缺失文件');
          await repairVersion(versionId, config.gameDir, config.downloadSource,
            (p, total, msg) => updateTask(id, '安装 ' + versionId, 92 + p * 0.08, msg)).catch(() => {});
          verify = await verifyVersion(versionId, config.gameDir);
        }
        taskDone(id, '安装 ' + versionId, verify.ok ? 'Minecraft 2.0 安装完成' : 'Minecraft 2.0 安装完成，仍有文件缺失');
        await store.patchConfig({ lastVersionId: versionId });
        return { ok: true, result: legacyResult, installed: await refreshInstalled(), missing: verify.missing };
      }
      const result = await installVersion(versionId, url, config.gameDir, config.downloadSource,
        (done, total, msg) => {
          updateTask(id, '安装 ' + versionId, total ? done / total * 100 : 0, msg);
        });
      let verify = await verifyVersion(versionId, config.gameDir);
      if (!verify.ok) {
        updateTask(id, '安装 ' + versionId, 90, '补全缺失的 ' + verify.missing.length + ' 个文件');
        await repairVersion(versionId, config.gameDir, config.downloadSource,
          (p, total, msg) => updateTask(id, '安装 ' + versionId, 90 + p * 0.1, msg));
        verify = await verifyVersion(versionId, config.gameDir);
      }
      taskDone(id, '安装 ' + versionId, verify.ok ? '安装完成' : '安装完成，但仍有文件缺失');
      await store.patchConfig({ lastVersionId: versionId });
      return { ok: true, result, installed: await refreshInstalled(), missing: verify.missing };
    } catch (e) {
      return taskError(id, '安装 ' + versionId, e);
    }
  });

  ipcMain.handle('versions:installWithLoader', async (event, versionId, url, loader, shader, shaderType, loaderVersion, shaderVersion) => {
    const rawLoader = String(loader || '').toLowerCase();
    const selected = (rawLoader === 'vanilla' || rawLoader === '原版' || rawLoader === 'none')
      ? '' : rawLoader;
    const withShader = shader === true;
    const taskId = 'install:' + versionId + (selected ? ':' + selected : '');
    try {
      await updateTask(taskId, '安装 ' + versionId, 0, selected ? '安装原版 + ' + selected : '安装原版');
      const config = store.getConfig();
      const result = await installVersion(versionId, url, config.gameDir, config.downloadSource,
        (done, total, msg) => {
          const pct = total ? done / total * (selected ? 68 : 100) : 0;
          updateTask(taskId, '安装 ' + versionId, pct, msg);
        });

      let finalVersionId = versionId;
      let loaderResult = null;
      let shaderResult = null;
      let shaderError = '';

      if (shaderType === 'optifine' && !selected) {
        const patches = await optifine.versions(versionId);
        const patch = shaderVersion || (patches[0] && patches[0].patch);
        if (!patch) throw new Error('没有找到适配 ' + versionId + ' 的 OptiFine 版本');
        updateTask(taskId, '安装 ' + versionId, 72, '安装 OptiFine ' + patch);
        const opti = await optifine.install(store, versionId, patch,
          (p, msg) => updateTask(taskId, '安装 ' + versionId, 72 + p * 0.26, msg));
        finalVersionId = opti.versionId || versionId;
        shaderResult = { optifine: true, versionId: finalVersionId, patch };
        taskDone(taskId, '安装 ' + versionId, 'OptiFine ' + patch + ' 安装完成');
        await store.patchConfig({ lastVersionId: finalVersionId });
        return {
          ok: true, result, shader: shaderResult, optifine: opti,
          versionId: finalVersionId, installed: await refreshInstalled()
        };
      }

      if (selected) {
        updateTask(taskId, '安装 ' + versionId, 70, '准备安装 ' + selected);
        const loaderEnd = withShader ? 90 : 100;
        loaderResult = await installLoader(store, selected, versionId, config.gameDir,
          (percent, msg) => {
            updateTask(taskId, '安装 ' + versionId,
              68 + Math.max(0, Math.min(100, percent)) * ((loaderEnd - 68) / 100),
              msg || ('安装 ' + selected));
          }, { loaderVersion: loaderVersion || undefined });
        if (loaderResult && loaderResult.versionId) finalVersionId = loaderResult.versionId;
      }

      if (withShader && selected) {
        try {
          if (shaderType === 'optifine') {
            if (selected !== 'forge') {
              throw new Error('OptiFine 只能与原版或 Forge 组合安装');
            }
            const patches = await optifine.versions(versionId);
            const patch = shaderVersion || (patches[0] && patches[0].patch);
            if (!patch) throw new Error('没有找到适配 ' + versionId + ' 的 OptiFine 版本');
            updateTask(taskId, '安装 ' + versionId, 88, '下载 OptiFine ' + patch);
            const opti = await optifine.installForgeMod(store, versionId, patch,
              instanceDir(config, finalVersionId),
              (p, msg) => updateTask(taskId, '安装 ' + versionId, 88 + p * 0.1, msg));
            shaderResult = { optifine: true, versionId: finalVersionId, patch, filename: opti.filename };
          } else {
            shaderResult = await installShaderLoader(store, finalVersionId, versionId, selected,
              taskId, '安装 ' + versionId, shaderType, shaderVersion);
          }
        } catch (e) {
          shaderError = e.message || '光影加载器安装失败';
          console.warn('[EMCL] shader loader failed:', shaderError);
        }
      } else if (withShader && !selected) {
        shaderError = '原版不能直接安装光影加载器，请先选择 Fabric / Quilt / Forge / NeoForge';
      }

      let verify = await verifyVersion(finalVersionId, config.gameDir);
      if (!verify.ok) {
        updateTask(taskId, '安装 ' + versionId, 96, '补全缺失的 ' + verify.missing.length + ' 个文件');
        await repairVersion(finalVersionId, config.gameDir, config.downloadSource,
          (p, total, msg) => updateTask(taskId, '安装 ' + versionId, 96 + p * 0.04, msg)).catch(() => {});
        verify = await verifyVersion(finalVersionId, config.gameDir);
      }
      const shaderNote = shaderResult ? ' + 光影加载器' : (shaderError ? '（光影加载器未安装）' : '');
      taskDone(taskId, '安装 ' + versionId,
        '安装完成' + (loaderResult ? '：' + (loaderResult.message || selected) : '') + shaderNote +
        (shaderError ? '；' + shaderError : ''));
      await store.patchConfig({ lastVersionId: finalVersionId });
      return {
        ok: true,
        result,
        loader: loaderResult,
        shader: shaderResult,
        shaderError,
        versionId: finalVersionId,
        installed: await refreshInstalled(),
        missing: verify.missing
      };
    } catch (e) {
      return taskError(taskId, '安装 ' + versionId, e);
    }
  });

  ipcMain.handle('versions:repair', async (event, versionId) => {
    const id = 'repair:' + versionId;
    try {
      await updateTask(id, '补全 ' + versionId, 0, '检查文件');
      const config = store.getConfig();
      await repairVersion(versionId, config.gameDir, config.downloadSource,
        (done, total, msg) => updateTask(id, '补全 ' + versionId, total ? done / total * 100 : 0, msg));
      taskDone(id, '补全 ' + versionId, '文件已补全');
      return { ok: true, installed: await refreshInstalled() };
    } catch (e) {
      return taskError(id, '补全 ' + versionId, e);
    }
  });

  ipcMain.handle('loader:install', async (event, type, mcVersion) => {
    const id = 'loader:' + type + ':' + mcVersion;
    try {
      await updateTask(id, '安装 ' + type, 0, '准备中');
      const config = store.getConfig();
      const result = await installLoader(store, type, mcVersion, config.gameDir,
        (percent, msg) => updateTask(id, '安装 ' + type, percent, msg));
      taskDone(id, '安装 ' + type, result.message);
      if (result.versionId) await store.patchConfig({ lastVersionId: result.versionId });
      return { ok: true, result, installed: await refreshInstalled() };
    } catch (e) {
      return taskError(id, '安装 ' + type, e);
    }
  });

  ipcMain.handle('launch:start', async (event, versionId, accountId, options) => {
    try {
      let account = isDev && accountId ? store.getAccountFull(accountId) : store.activeAccount();
      if (!account) throw new Error('请先添加账户');
      if (isDev && accountId) await store.selectAccount(account.id);
      if (account.kind === 1 && account.expiresAt && account.expiresAt < Date.now() + 60000) {
        send('launch:progress', { percent: 6, text: '刷新账户凭据' });
        account = await auth.refreshAccount(store, account);
        await store.updateAccount(account);
      }
      if (account.kind === 0) {
        try { await skin.ensureLocalSkin(store, account, versionId); }
        catch (error) { send('launch:log', { level: 'warn', text: '离线皮肤写入失败：' + (error.message || error) }); }
      }
      send('launch:progress', { percent: 12, text: '检查游戏账户' });
      try {
        send('launch:progress', { percent: 15, text: '自动检查版本文件' });
        await repairVersion(versionId, store.getConfig().gameDir, store.getConfig().downloadSource,
          (percent, total, msg) => {
            send('launch:progress', {
              percent: 15 + Math.max(0, Math.min(100, percent)) * 0.18,
              text: msg || '自动补全版本文件'
            });
          });
      } catch (e) {
        send('launch:log', { level: 'warn', text: '自动补全跳过：' + (e.message || e) });
      }
      try {
        const config = store.getConfig();
        const installed = await scanInstalled(config.gameDir);
        const ver = installed.find((v) => v.id === versionId);
        const loaderMap = { Fabric: 'fabric', Quilt: 'quilt', Forge: 'forge', NeoForge: 'neoforge' };
        const modsDir = path.join(instanceDir(config, versionId), 'mods');
        send('launch:progress', { percent: 18, text: '检查模组依赖（最多 6 秒）' });
        const checkTask = modcheck.checkAndInstall({
          modsDir,
          gameVersion: ver ? (ver.mcVersion || versionId) : versionId,
          loader: ver ? (loaderMap[ver.loader] || String(ver.loader || '').toLowerCase()) : '',
          log: (text) => send('launch:log', { level: 'info', text })
        }).catch((error) => {
          send('launch:log', { level: 'warn', text: '模组依赖检查失败：' + (error.message || error) });
        });
        await Promise.race([
          checkTask,
          new Promise((resolve) => setTimeout(() => {
            send('launch:log', { level: 'warn', text: '模组依赖检查超过 6 秒，已跳过并继续启动' });
            resolve();
          }, 6000))
        ]);
      } catch (e) {
        send('launch:log', { level: 'warn', text: '模组依赖检查跳过：' + (e.message || e) });
      }
      send('launch:progress', { percent: 38, text: '构建启动参数' });
      const cfg = store.getConfig();
      const optionsFile = path.join(cfg.gameDir, 'options.txt');
      const legacyOptionsFile = path.join(cfg.gameDir, 'options-2.0.txt');
      const modernBackup = path.join(cfg.gameDir, 'options.emcl-modern.bak');
      let restoreOptions = false;
      if (String(versionId).startsWith('2.0-')) {
        try {
          if (fs.existsSync(optionsFile)) {
            if (fs.existsSync(modernBackup)) fs.rmSync(modernBackup, { force: true });
            fs.renameSync(optionsFile, modernBackup);
            restoreOptions = true;
          }
          if (fs.existsSync(legacyOptionsFile)) fs.copyFileSync(legacyOptionsFile, optionsFile);
        } catch { restoreOptions = false; }
      }
      const restoreLegacyOptions = () => {
        if (!restoreOptions) return;
        try {
          if (fs.existsSync(optionsFile)) fs.copyFileSync(optionsFile, legacyOptionsFile);
          if (fs.existsSync(modernBackup)) fs.renameSync(modernBackup, optionsFile);
        } catch { /* ignore */ }
        restoreOptions = false;
      };
      let result;
      let exitedBeforeReady = false;
      try {
        send('launch:progress', { percent: 55, text: '启动游戏进程' });
        result = await launchGame(store, versionId, account,
          (level, text) => send('launch:log', { level, text }),
          (code, signal) => {
            exitedBeforeReady = true;
            currentGame = null;
            restoreLegacyOptions();
            send('launch:exit', { code, signal });
            if (code === 0) {
              refreshInstalled().then((installed) => send('versions:changed', installed)).catch(() => {});
            }
          }, options || {});
      } catch (e) {
        restoreLegacyOptions();
        throw e;
      }
      currentGame = exitedBeforeReady ? null : result;
      if (!exitedBeforeReady) send('launch:progress', { percent: 100, text: '游戏已启动' });
      await store.patchConfig({ lastVersionId: versionId });
      if (!exitedBeforeReady && store.getConfig().closeAfterLaunch) {
        setTimeout(() => mainWindow && mainWindow.minimize(), 800);
      }
      return {
        ok: true,
        exited: exitedBeforeReady,
        pid: result.pid,
        command: result.command,
        logFile: result.logFile
      };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('launch:kill', async () => {
    if (currentGame) {
      currentGame.stop();
      return { ok: true };
    }
    return { ok: false, error: '没有正在运行的游戏' };
  });

  ipcMain.handle('launch:command', async (event, versionId) => {
    try {
      const account = store.activeAccount();
      if (!account) throw new Error('请先添加账户');
      const built = await buildLaunch(store, versionId, account);
      return { ok: true, command: built.command, java: built.java.path, logFile: built.logFile };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('java:detect', async () => {
    const list = await java.findJavaCandidates();
    return list.map((j) => pickJavaInfo(j));
  });

  ipcMain.handle('java:download', async (event, major) => {
    const id = 'java:' + major;
    try {
      await updateTask(id, '安装 Java ' + major, 0, '准备中');
      const info = await java.ensureJava(store, Number(major), (p) => {
        updateTask(id, '安装 Java ' + major, p.percent || 0, p.message || '');
      });
      await store.patchConfig({ javaPath: info.path });
      taskDone(id, '安装 Java ' + major, 'Java ' + info.version + ' 已就绪');
      return { ok: true, java: pickJavaInfo(info) };
    } catch (e) {
      return taskError(id, '安装 Java ' + major, e);
    }
  });

  ipcMain.handle('java:set', async (event, javaPath) => {
    await store.patchConfig({ javaPath: javaPath || '' });
    const info = javaPath ? await java.inspectJava(javaPath) : null;
    if (info && !info.ok) throw new Error('该 Java 不可用');
    return { ok: true, java: pickJavaInfo(info) };
  });

  ipcMain.handle('account:offline', async (event, name) => {
    const account = auth.createOffline(name);
    await store.addAccount(account);
    return { ok: true, accounts: store.getAccounts(), activeAccountId: account.id };
  });

  ipcMain.handle('account:microsoft', async (event, clientId) => {
    try {
      const account = await auth.loginMicrosoft(store, mainWindow, clientId);
      await store.addAccount(account);
      return { ok: true, accounts: store.getAccounts(), activeAccountId: account.id };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('account:third', async (event, server, username, password) => {
    try {
      const account = await auth.loginThirdParty(server, username, password);
      await store.addAccount(account);
      return { ok: true, accounts: store.getAccounts(), activeAccountId: account.id };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('account:refresh', async (event, id) => {
    try {
      const account = store.getAccountFull(id);
      if (!account) throw new Error('账户不存在');
      const fresh = await auth.refreshAccount(store, account);
      await store.updateAccount(fresh);
      return { ok: true, accounts: store.getAccounts() };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('account:remove', async (event, id) => {
    const accounts = await store.removeAccount(id);
    return { ok: true, accounts, activeAccountId: store.getConfig().lastAccountId };
  });

  ipcMain.handle('account:select', async (event, id) => {
    await store.selectAccount(id);
    return { ok: true, activeAccountId: id };
  });

  ipcMain.handle('multiplayer:ping', async (event, host, port) => serverping.ping(host, Number(port) || 25565));
  ipcMain.handle('servers:list', async () => ({ ok: true, servers: await serverManager.list() }));
  ipcMain.handle('servers:pick', async () => serverManager.pickLocal());
  ipcMain.handle('servers:chooseDir', async () => serverManager.chooseDir());
  ipcMain.handle('servers:createLocal', async (event, data) => serverManager.createLocal(data));
  ipcMain.handle('servers:addLocal', async (event, dir, name, jar, memory, javaPath) =>
    serverManager.addLocal(dir, name, jar, memory, javaPath));
  ipcMain.handle('servers:addRemote', async (event, data) => serverManager.addRemote(data));
  ipcMain.handle('mcsm:status', async () => {
    const cfg = store.getConfig();
    return mcsm.status(cfg.mcsmMode === 'wsl' ? cfg.mcsmDistro : '');
  });
  ipcMain.handle('mcsm:start', async () => {
    const cfg = store.getConfig();
    try { return await mcsm.start(cfg.mcsmMode === 'wsl' ? cfg.mcsmDistro : ''); }
    catch (e) { return { ok: false, error: e.message }; }
  });
  ipcMain.handle('mcsm:stop', async () => {
    const cfg = store.getConfig();
    try { return await mcsm.stop(cfg.mcsmMode === 'wsl' ? cfg.mcsmDistro : ''); }
    catch (e) { return { ok: false, error: e.message }; }
  });
  ipcMain.handle('mcsm:open', async () => mcsm.openPanel());

  ipcMain.handle('servers:recommend', async (event, type) => {
    try { return await serverRecommend.recommend(type); }
    catch (e) { return { ok: false, error: e.message, list: [] }; }
  });
  ipcMain.handle('servers:recommendTypes', async () => ({ ok: true, types: serverRecommend.TYPES }));
  ipcMain.handle('servers:status', async (event, id) => serverManager.remoteStatus(id));
  ipcMain.handle('servers:logs', async (event, id, lines) => serverManager.remoteLogs(id, lines));
  ipcMain.handle('servers:updateRemote', async (event, id, data) => serverManager.updateRemote(id, data));
  ipcMain.handle('servers:testSsh', async (event, id) => serverManager.testSsh(id));
  ipcMain.handle('servers:detect', async (event, id) => serverManager.detectRunning(id));
  ipcMain.handle('servers:stopExisting', async (event, id) => serverManager.stopExisting(id));
  ipcMain.handle('servers:start', async (event, id) => serverManager.start(id));
  ipcMain.handle('servers:stop', async (event, id) => serverManager.stop(id));
  ipcMain.handle('servers:command', async (event, id, command) => {
    try { return await serverManager.command(id, command); }
    catch (e) { return { ok: false, error: e.message || '发送命令失败' }; }
  });
  ipcMain.handle('servers:saveConsole', async (event, id) => serverManager.saveConsole(id));
  ipcMain.handle('servers:backup', async (event, id) => serverManager.backup(id));
  ipcMain.handle('servers:backups', async (event, id) => serverManager.listBackups(id));
  ipcMain.handle('servers:restore', async (event, id, name) => serverManager.restore(id, name));
  ipcMain.handle('servers:properties', async (event, id) => serverManager.getProperties(id));
  ipcMain.handle('servers:saveProperties', async (event, id, text) => serverManager.saveProperties(id, text));
  ipcMain.handle('servers:players', async (event, id) => serverManager.getPlayers(id));
  ipcMain.handle('servers:ssh', async (event, id, command) => serverManager.sshCommand(id, command));
  ipcMain.handle('servers:playerAction', async (event, id, action, name) => serverManager.playerAction(id, action, name));
  ipcMain.handle('servers:analyze', async (event, id) => serverManager.analyze(id));
  ipcMain.handle('optifine:versions', async (event, mcVersion) => {
    try { return { ok: true, versions: await optifine.versions(mcVersion) }; }
    catch (e) { return { ok: false, error: e.message, versions: [] }; }
  });
  ipcMain.handle('optifine:install', async (event, mcVersion, url, patch) => {
    const taskId = 'optifine:' + mcVersion;
    try {
      await updateTask(taskId, '安装 OptiFine ' + mcVersion, 0, '准备安装');
      const config = store.getConfig();
      const installed = await scanInstalled(config.gameDir);
      if (!installed.some((v) => v.id === mcVersion)) {
        await installVersion(mcVersion, url, config.gameDir, config.downloadSource,
          (done, total, msg) => updateTask(taskId, '安装 OptiFine ' + mcVersion,
            total ? done / total * 40 : 10, msg));
      }
      const result = await optifine.install(store, mcVersion, patch,
        (p, msg) => updateTask(taskId, '安装 OptiFine ' + mcVersion, 45 + p * 0.55, msg));
      taskDone(taskId, '安装 OptiFine ' + mcVersion, result.versionId ? '已生成 ' + result.versionId : '安装完成');
      return { ok: true, result, installed: await refreshInstalled() };
    } catch (e) {
      return taskError(taskId, '安装 OptiFine ' + mcVersion, e);
    }
  });
  ipcMain.handle('shader:versions', async (event, type, mcVersion, loader) => {
    try {
      const project = type === 'oculus' ? 'oculus' : 'iris';
      const list = await modrinth.versions(project, mcVersion, type === 'oculus' ? 'forge' : loader);
      return {
        ok: true,
        versions: list.map((v) => ({
          id: v.id,
          name: v.name || v.version_number,
          version: v.version_number,
          gameVersions: v.game_versions || []
        })).slice(0, 40),
        recommended: list[0] ? list[0].id : ''
      };
    } catch (e) {
      return { ok: false, error: e.message, versions: [] };
    }
  });
  ipcMain.handle('loader:versions', async (event, type, mcVersion) => {
    try {
      return { ok: true, ...(await loaderVersions.list(type, mcVersion)) };
    } catch (e) {
      return { ok: false, error: e.message, versions: [] };
    }
  });
  ipcMain.handle('mods:check', async (event, versionId) => {
    try {
      const config = store.getConfig();
      const installed = await scanInstalled(config.gameDir);
      const ver = installed.find((v) => v.id === versionId);
      const loaderMap = { Fabric: 'fabric', Quilt: 'quilt', Forge: 'forge', NeoForge: 'neoforge' };
      const loader = ver ? (loaderMap[ver.loader] || String(ver.loader || '').toLowerCase()) : '';
      const modsDir = path.join(instanceDir(config, versionId), 'mods');
      return await modcheck.checkLoaderCompatibility(modsDir, loader);
    } catch (e) {
      return { ok: false, error: e.message, mismatched: [] };
    }
  });
  ipcMain.handle('mods:disable', async (event, versionId, names) => {
    try {
      const config = store.getConfig();
      const modsDir = path.join(instanceDir(config, versionId), 'mods');
      return { ok: true, disabled: await modcheck.disableMods(modsDir, names) };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('mcsm:detect', async () => mcsm.detect());
  ipcMain.handle('mcsm:install', async (event, mode, distro) => {
    const taskId = 'mcsm:' + Date.now();
    try {
      await updateTask(taskId, '安装 MCSManager', 0, '准备中');
      const result = mode === 'wsl'
        ? await mcsm.installWsl(distro, (p, msg) => updateTask(taskId, '安装 MCSManager', p, msg))
        : await mcsm.installWindows((p, msg) => updateTask(taskId, '安装 MCSManager', p, msg));
      await store.patchConfig({ mcsmMode: mode, mcsmDistro: distro || '' });
      taskDone(taskId, '安装 MCSManager', mode === 'wsl' ? 'WSL 安装完成' : 'Windows 安装完成');
      return { ok: true, result };
    } catch (e) {
      return taskError(taskId, '安装 MCSManager', e);
    }
  });

  ipcMain.handle('servers:setJava', async (event, id, javaPath) => serverManager.setJava(id, javaPath));
  ipcMain.handle('servers:remove', async (event, id) => serverManager.remove(id));

  ipcMain.handle('recommend:list', async (event, gameVersion, loader, kind) => {
    try {
      return await recommend.getRecommendations(gameVersion, loader, kind || 'mod');
    } catch (e) {
      return { ok: false, error: e.message, items: [] };
    }
  });

  ipcMain.handle('skin:setCape', async (event, capeId) => {
    try {
      const info = await skin.changeCape(store, capeId, false);
      return { ok: true, skin: info };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });
  ipcMain.handle('skin:disableCape', async () => {
    try {
      const info = await skin.changeCape(store, '', true);
      return { ok: true, skin: info };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });
  ipcMain.handle('skin:get', async (event, force) => {
    try {
      return await skin.getSkin(store, !!force);
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });
  ipcMain.handle('skin:upload', async (event, dataUrl, variant) => {
    try {
      const info = await skin.uploadSkin(store, dataUrl, variant);
      return { ok: true, skin: info };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('content:search', async (event, kind, query, gameVersion, loader, source) => {
    try {
      let hits = await modrinth.search(kind, query, gameVersion, loader);
      let fallback = false;
      if (!hits.length && (gameVersion || loader)) {
        hits = await modrinth.search(kind, query, '', '');
        fallback = true;
      }
      return { ok: true, hits, fallback };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('content:install', async (event, kind, project, options) => {
    const id = 'content:' + kind + ':' + project.project_id;
    try {
      await updateTask(id, '安装 ' + project.title, 0, '获取文件');
      const config = store.getConfig();
      const versionId = (options && options.versionId) || config.lastVersionId;
      const instance = instanceDir(config, versionId);
      const result = await modrinth.install(kind, project, {
        gameVersion: (options && options.gameVersion) || '',
        loader: (options && options.loader) || '',
        instanceDir: instance,
        world: options && options.world,
        onProgress: (received, total) => {
          updateTask(id, '安装 ' + project.title, total ? received / total * 100 : 0,
            '下载 ' + formatBytes(received));
        }
      });
      taskDone(id, '安装 ' + project.title, result.filename + ' 已安装');
      return { ok: true, result, files: await content.list(kind, config, versionId) };
    } catch (e) {
      return taskError(id, '安装 ' + project.title, e);
    }
  });

  ipcMain.handle('content:list', async (event, kind, versionId) => {
    try {
      return { ok: true, data: await content.list(kind, store.getConfig(), versionId) };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('content:locks', async (event, versionId) => {
    try {
      return await contentLocks.listLocks(store.getConfig(), versionId);
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  });

  ipcMain.handle('content:setLock', async (event, versionId, kind, file, locked) => {
    try {
      return await contentLocks.setLock(store.getConfig(), versionId, kind, file, !!locked);
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  });

  ipcMain.handle('content:trust', async (event, versionId) => {
    try {
      return await lockfile.trust(store.getConfig(), versionId);
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  });

  ipcMain.handle('content:checkUpdates', async (event, versionId) => {
    try {
      const config = store.getConfig();
      const vid = versionId || config.lastVersionId;
      if (!vid) return { ok: false, error: '请先选择一个版本' };
      const installed = await scanInstalled(config.gameDir);
      const ver = installed.find((v) => v.id === vid);
      const gameVersion = ver ? (ver.mcVersion || vid) : vid;
      const loader = ver ? String(ver.loader || '').toLowerCase() : '';
      const candidates = [];
      const locks = await contentLocks.readLocks(config, vid);
      const locked = [];
      let scanned = 0;
      let errors = 0;
      for (const kind of ['mod', 'shader', 'resourcepack']) {
        const data = await content.list(kind, config, vid);
        for (const file of (data.files || [])) {
          if (file.isDir || scanned >= 60) continue;
          if (contentLocks.isLocked(locks, kind, file.filename || file.name)) {
            locked.push({ kind, file: file.filename || file.name });
            continue;
          }
          scanned += 1;
          try {
            const buffer = await fsp.readFile(file.path);
            candidates.push({ kind, file, hash: crypto.createHash('sha512').update(buffer).digest('hex') });
          } catch { errors += 1; }
        }
      }
      let hashMap = {};
      try {
        hashMap = await modrinth.versionsFromHashes(candidates.map((item) => item.hash));
      } catch (error) {
        errors += 1;
      }
      const projectCache = new Map();
      const results = await mapLimit(candidates, 6, async (candidate) => {
        const current = hashMap[candidate.hash];
        if (!current || !current.project_id) return null;
        try {
          const projectId = current.project_id;
          let project = projectCache.get(projectId);
          if (!project) { project = await modrinth.getProject(projectId); projectCache.set(projectId, project); }
          let latestList = await modrinth.versions(projectId, gameVersion, candidate.kind === 'mod' ? loader : '');
          if (!latestList.length) latestList = await modrinth.versions(projectId, '', '');
          const latest = latestList[0];
          if (!latest || latest.id === current.id) return null;
          const latestFile = modrinth.pickFile(latest);
          return {
            kind: candidate.kind,
            file: { name: candidate.file.name, filename: candidate.file.filename, path: candidate.file.path, enabled: candidate.file.enabled },
            project: { project_id: project.project_id || project.id, slug: project.slug, title: project.title, icon_url: project.icon_url || '' },
            current: { id: current.id, version: current.version_number || current.name || '', date: current.date_published || '' },
            latest: { id: latest.id, version: latest.version_number || latest.name || '', date: latest.date_published || '', filename: latestFile ? latestFile.filename : '', gameVersions: latest.game_versions || [], loaders: latest.loaders || [] }
          };
        } catch (error) {
          if (!/404|not found/i.test(error.message || '')) errors += 1;
          return null;
        }
      });
      const items = results.filter(Boolean);
      return { ok: true, items, scanned, errors, locked };
    } catch (e) {
      return { ok: false, error: e.message || '检查内容更新失败' };
    }
  });

  ipcMain.handle('content:update', async (event, payload) => {
    const data = payload || {};
    const kind = data.kind;
    const vid = data.versionId || store.getConfig().lastVersionId;
    const instance = instanceDir(store.getConfig(), vid);
    const oldPath = data.filePath;
    const backup = oldPath + '.emcl-before-update';
    try {
      const locks = await contentLocks.readLocks(store.getConfig(), vid);
      if (contentLocks.isLocked(locks, kind, oldPath ? path.basename(oldPath) : '')) {
        throw new Error('该内容已锁定版本，请先解锁后再更新');
      }
      if (!oldPath || !await exists(oldPath)) throw new Error('原文件不存在');
      const project = await modrinth.getProject(data.projectId);
      await fsp.rename(oldPath, backup);
      let result;
      try {
        result = await modrinth.install(kind, project, {
          gameVersion: data.gameVersion || '',
          loader: data.loader || '',
          instanceDir: instance,
          versionId: data.targetVersionId
        });
      } catch (error) {
        await fsp.rename(backup, oldPath).catch(() => {});
        throw error;
      }
      await fsp.unlink(backup).catch(() => {});
      return { ok: true, result };
    } catch (e) {
      return { ok: false, error: e.message || '更新失败' };
    }
  });

  ipcMain.handle('content:import', async (event, kind, versionId, world) => {
    try {
      const config = store.getConfig();
      const vid = versionId || config.lastVersionId;
      if (!vid) return { ok: false, error: '请先选择一个版本' };
      if (!['mod', 'shader', 'resourcepack', 'datapack'].includes(kind)) {
        return { ok: false, error: '不支持的内容类型' };
      }
      if (kind === 'datapack' && !world) return { ok: false, error: '请先选择目标存档' };
      const filters = kind === 'mod'
        ? [{ name: 'Minecraft Mod', extensions: ['jar'] }]
        : [{ name: kind === 'datapack' ? 'Datapack' : kind === 'shader' ? 'Shader pack' : 'Resource pack', extensions: ['zip'] }];
      const picked = await dialog.showOpenDialog(mainWindow, {
        title: '选择要导入的' + (kind === 'mod' ? '模组' : kind === 'datapack' ? '数据包' : kind === 'shader' ? '光影' : '资源包'),
        properties: ['openFile', 'multiSelections'],
        filters
      });
      if (picked.canceled || !picked.filePaths.length) return { ok: true, canceled: true, files: [] };
      const imported = [];
      const skipped = [];
      for (const source of picked.filePaths) {
        const filename = path.basename(source);
        if (!filters[0].extensions.some((ext) => filename.toLowerCase().endsWith('.' + ext))) {
          skipped.push(filename);
          continue;
        }
        let target = await content.prepareTarget(kind, config, vid, filename, world);
        if (await exists(target)) {
          const ext = path.extname(target);
          const base = target.slice(0, -ext.length);
          let n = 2;
          while (await exists(target)) target = base + '-' + n++ + ext;
        }
        await fsp.copyFile(source, target);
        imported.push(path.basename(target));
      }
      return { ok: true, files: imported, skipped };
    } catch (e) {
      return { ok: false, error: e.message || '导入失败' };
    }
  });

  ipcMain.handle('content:importPaths', async (event, kind, versionId, world, paths) => {
    try {
      const config = store.getConfig();
      const vid = versionId || config.lastVersionId;
      if (!vid) return { ok: false, error: '请先选择一个版本' };
      if (!['mod', 'shader', 'resourcepack', 'datapack'].includes(kind)) {
        return { ok: false, error: '不支持的内容类型' };
      }
      if (kind === 'datapack' && !world) return { ok: false, error: '请先选择目标存档' };
      const ext = kind === 'mod' ? '.jar' : '.zip';
      const imported = [];
      const skipped = [];
      for (const source of (Array.isArray(paths) ? paths : []).slice(0, 200)) {
        const filename = path.basename(String(source || ''));
        if (!filename || !filename.toLowerCase().endsWith(ext) || !await exists(source)) {
          skipped.push(filename || '未知文件');
          continue;
        }
        let target = await content.prepareTarget(kind, config, vid, filename, world);
        if (await exists(target)) {
          const targetExt = path.extname(target);
          const base = target.slice(0, -targetExt.length);
          let n = 2;
          while (await exists(target)) target = base + '-' + n++ + targetExt;
        }
        await fsp.copyFile(source, target);
        imported.push(path.basename(target));
      }
      return { ok: true, files: imported, skipped };
    } catch (e) {
      return { ok: false, error: e.message || '导入失败' };
    }
  });

  ipcMain.handle('content:setAll', async (event, kind, versionId, enabled) => {
    try {
      const config = store.getConfig();
      const vid = versionId || config.lastVersionId;
      if (!vid) return { ok: false, error: '请先选择一个版本' };
      if (!['mod', 'shader', 'resourcepack', 'datapack'].includes(kind)) {
        return { ok: false, error: '不支持的内容类型' };
      }
      const data = await content.list(kind, config, vid);
      let changed = 0;
      for (const file of data.files || []) {
        if (!!file.enabled === !!enabled) continue;
        await content.toggle(kind, file.path, file.enabled);
        changed += 1;
      }
      return { ok: true, changed };
    } catch (e) {
      return { ok: false, error: e.message || '批量操作失败' };
    }
  });

  ipcMain.handle('saves:list', async (event, versionId) => {
    try {
      return await saves.list(store.getConfig(), versionId);
    } catch (error) {
      return { ok: false, error: error.message || String(error) };
    }
  });

  ipcMain.handle('saves:backup', async (event, versionId, world) => {
    try {
      return await saves.backupWorld(store.getConfig(), versionId, world);
    } catch (error) {
      return { ok: false, error: error.message || String(error) };
    }
  });

  ipcMain.handle('saves:restore', async (event, versionId, world, file) => {
    try {
      return await saves.restoreWorld(store.getConfig(), versionId, world, file);
    } catch (error) {
      return { ok: false, error: error.message || String(error) };
    }
  });

  ipcMain.handle('saves:remove', async (event, versionId, world, file) => {
    try {
      return await saves.removeBackup(store.getConfig(), versionId, world, file);
    } catch (error) {
      return { ok: false, error: error.message || String(error) };
    }
  });

  ipcMain.handle('instance:lockfile', async (event, versionId) => {
    try {
      return await lockfile.exportLock(store.getConfig(), versionId);
    } catch (error) {
      return { ok: false, error: error.message || String(error) };
    }
  });

  ipcMain.handle('instance:verifyLock', async (event, versionId, filePath) => {
    try {
      let file = filePath || '';
      if (!file) {
        const win = BrowserWindow.fromWebContents(event.sender);
        const picked = await dialog.showOpenDialog(win, {
          title: '选择实例锁文件',
          filters: [{ name: 'EMCL 实例锁文件', extensions: ['json'] }],
          properties: ['openFile']
        });
        if (picked.canceled || !picked.filePaths || !picked.filePaths[0]) return { ok: false, canceled: true };
        file = picked.filePaths[0];
      }
      return await lockfile.verifyLock(store.getConfig(), versionId, file);
    } catch (error) {
      return { ok: false, error: error.message || String(error) };
    }
  });

  ipcMain.handle('content:worlds', async (event, versionId) => {
    try {
      return { ok: true, worlds: await content.worlds(store.getConfig(), versionId) };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('content:toggle', async (event, kind, filePath, enabled) => {
    try {
      const next = await content.toggle(kind, filePath, enabled);
      return { ok: true, enabled: next };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('content:remove', async (event, kind, filePath) => {
    try {
      const ok = await content.remove(filePath, store.getConfig().gameDir);
      return { ok };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('modpack:import', async (event, filePath) => {
    const id = 'modpack:' + Date.now();
    try {
      await updateTask(id, '导入整合包', 0, '准备中');
      const result = await modpack.importArchive(filePath, store, (p, msg) => {
        updateTask(id, '导入整合包', p, msg);
      });
      taskDone(id, '导入整合包', result.message);
      if (result.versionId) await store.patchConfig({ lastVersionId: result.versionId });
      return { ok: true, result, installed: await refreshInstalled() };
    } catch (e) {
      return taskError(id, '导入整合包', e);
    }
  });

  ipcMain.handle('modpack:download', async (event, project, options) => {
    const id = 'modpack:' + project.project_id;
    try {
      await updateTask(id, '安装整合包 ' + project.title, 0, '获取下载地址');
      const file = await modrinth.latestModpackFile(project, (options && options.gameVersion) || '');
      const result = await modpack.importFromUrl(file.file.url, file.file.filename, store, (p, msg) => {
        updateTask(id, '安装整合包 ' + project.title, p, msg);
      });
      taskDone(id, '安装整合包 ' + project.title, result.message);
      if (result.versionId) await store.patchConfig({ lastVersionId: result.versionId });
      return { ok: true, result, installed: await refreshInstalled() };
    } catch (e) {
      return taskError(id, '安装整合包 ' + project.title, e);
    }
  });

  ipcMain.handle('folder:import', async (event) => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '导入 PCL2 / 官方启动器游戏文件夹',
      properties: ['openDirectory']
    });
    if (result.canceled || !result.filePaths.length) return { canceled: true };
    let dir = result.filePaths[0];
    if (path.basename(dir).toLowerCase() !== '.minecraft' && await exists(path.join(dir, '.minecraft'))) {
      dir = path.join(dir, '.minecraft');
    }
    await ensureDir(dir);
    await store.patchConfig({ gameDir: dir });
    manifestCache = null;
    return { canceled: false, gameDir: dir, installed: await refreshInstalled() };
  });

  ipcMain.handle('tasks:list', async () => Array.from(tasks.values()).sort((a, b) => b.updatedAt - a.updatedAt));
  ipcMain.handle('tasks:clear', async () => {
    for (const [id, task] of tasks.entries()) {
      if (task.state !== 'running') tasks.delete(id);
    }
    return Array.from(tasks.values());
  });

  ipcMain.handle('logs:latest', async (event, versionId) => store.readLatestLog(versionId));
  ipcMain.handle('logs:path', async (event, versionId) => store.latestLogFile(versionId));
  ipcMain.handle('logs:detach', async (event, title, text) => {
    const escapeHtml = (value) => String(value || '').replace(/&/g, '&amp;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const logWindow = new BrowserWindow({
      width: 920, height: 680, minWidth: 560, minHeight: 360,
      title: 'EMCL 日志', parent: mainWindow || undefined,
      backgroundColor: '#101923',
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    logWindow.setMenuBarVisibility(false);
    const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>EMCL 日志</title>' +
      '<style>body{margin:0;background:#101923;color:#dcecff;font:12px/1.7 Consolas,monospace}' +
      'header{position:sticky;top:0;padding:10px 14px;background:#182b3e;color:#b7d7f2}' +
      'pre{padding:14px;white-space:pre-wrap;word-break:break-all;user-select:text}</style></head><body>' +
      '<header>' + escapeHtml(title).slice(0, 300) + '</header><pre>' +
      escapeHtml(text).slice(0, 2000000) + '</pre></body></html>';
    await logWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    return { ok: true };
  });
  ipcMain.handle('logs:clear', async () => store.clearLogs());

  ipcMain.handle('announcements:local:list', async () => {
    return { ok: true, items: await store.loadLocalAnnouncements() };
  });

  ipcMain.handle('announcements:local:save', async (event, input) => {
    try {
      const title = String(input && input.title || '').trim();
      const body = String(input && input.body || '').trim();
      if (!title) throw new Error('公告标题不能为空');
      if (!body) throw new Error('公告正文不能为空');
      const list = await store.loadLocalAnnouncements();
      const id = String(input && input.id || '').trim() ||
        'local-' + Date.now() + '-' + Math.random().toString(16).slice(2, 7);
      const item = {
        id,
        title: title.slice(0, 80),
        body: body.slice(0, 4000),
        date: String(input && input.date || '').trim() || new Date().toISOString().slice(0, 10),
        tag: String(input && input.tag || '公告').trim().slice(0, 20) || '公告',
        pinned: !!(input && input.pinned),
        local: true
      };
      const index = list.findIndex((x) => String(x.id) === id);
      if (index >= 0) list[index] = item;
      else list.unshift(item);
      await store.saveLocalAnnouncements(list);
      return { ok: true, items: list };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('announcements:remote:status', async () => {
    try { return { ok: true, ...(await announcer.status()) }; }
    catch (e) { return { ok: false, configured: false, error: e.message }; }
  });

  ipcMain.handle('announcements:remote:setToken', async (event, password) => {
    try { return { ok: true, ...(await announcer.setToken(password)) }; }
    catch (e) { return { ok: false, error: e.message }; }
  });

  ipcMain.handle('announcements:remote:clearToken', async () => {
    try { return await announcer.clearToken(); }
    catch (e) { return { ok: false, error: e.message }; }
  });

  ipcMain.handle('announcements:remote:list', async () => {
    try { return await announcer.list(); }
    catch (e) { return { ok: false, error: e.message, items: [] }; }
  });

  ipcMain.handle('announcements:remote:publish', async (event, input) => {
    try { return await announcer.publish(input || {}); }
    catch (e) { return { ok: false, error: e.message }; }
  });

  ipcMain.handle('announcements:remote:delete', async (event, id) => {
    try { return await announcer.remove(id); }
    catch (e) { return { ok: false, error: e.message }; }
  });

  ipcMain.handle('announcements:local:delete', async (event, id) => {
    const list = (await store.loadLocalAnnouncements()).filter((x) => String(x.id) !== String(id));
    await store.saveLocalAnnouncements(list);
    return { ok: true, items: list };
  });

  ipcMain.handle('updates:check', async (event, force) => {
    return updater.checkUpdates(!!force);
  });

  ipcMain.handle('updates:announcements', async (event, force) => {
    return updater.getAnnouncements(!!force);
  });

  ipcMain.handle('updates:open', async (event, url) => {
    try {
      await updater.openUpdate(url);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('updates:download', async (event, update) => {
    try {
      const result = await updater.downloadUpdate(update || {}, (progress) => send('update:progress', progress));
      send('update:ready', result);
      return result;
    } catch (e) {
      send('update:error', { error: e.message });
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('updates:downloadAsar', async (event, update) => {
    try {
      const result = await updater.downloadAsarUpdate(update || {}, (progress) => send('update:progress', progress));
      send('update:ready', result);
      return result;
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('updates:installAsar', async (event, download) => {
    try {
      return await updater.installAsarUpdate(download || {});
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('updates:install', async (event, download) => {
    try {
      return await updater.installUpdate(download || {});
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });
}

async function autoCheck() {
  try {
    const [update, announcements] = await Promise.all([
      updater.checkUpdates(false),
      updater.getAnnouncements(false)
    ]);
    if (update && update.ok) send('update:status', update);
    if (announcements && announcements.ok) send('announcements:changed', announcements);
    if (update && update.ok && update.hasUpdate && !update.store && process.platform === 'win32' &&
      !currentGame && !autoUpdating && process.env.EMCL_NO_AUTO_UPDATE !== '1' &&
      store && store.getConfig().autoUpdate !== false) {
      autoUpdating = true;
      try {
        let installed = false;
        if (update.asarUrl) {
          try {
            send('update:progress', { percent: 0, text: '正在应用增量更新 ' + update.latest });
            const patch = await updater.downloadAsarUpdate(update, (progress) => send('update:progress', progress));
            send('update:ready', patch);
            await updater.installAsarUpdate(patch);
            installed = true;
          } catch (error) {
            send('update:progress', { percent: 0, text: '增量更新不可用，改用完整安装包' });
          }
        }
        if (!installed) {
          send('update:progress', { percent: 0, text: '正在下载更新 ' + update.latest });
          const downloaded = await updater.downloadUpdate(update, (progress) => send('update:progress', progress));
          send('update:ready', downloaded);
          await updater.installUpdate(downloaded);
        }
      } catch (error) {
        send('update:error', { error: error.message || '自动更新失败' });
      } finally {
        autoUpdating = false;
      }
    }
  } catch (error) {
    console.warn('[EMCL] auto update check failed:', error && error.message ? error.message : error);
  }
}

app.on('render-process-gone', () => {
  if (!SAFE_MODE) {
    try {
      app.relaunch({ args: process.argv.slice(1).concat('--safe-mode') });
      app.exit(0);
    } catch { /* ignore */ }
  }
});

app.on('gpu-process-crashed', () => {
  if (!SAFE_MODE) {
    try {
      app.relaunch({ args: process.argv.slice(1).concat('--safe-mode') });
      app.exit(0);
    } catch { /* ignore */ }
  }
});

app.whenReady().then(async () => {
  app.setAppUserModelId(isDev ? 'com.emcl.launcher.dev' : 'com.emcl.launcher');
  store = new Store();
  await store.init();
  await applyProxy(store.getConfig().proxyUrl).catch(() => {});
  serverManager = new ServerManager(send);
  registerIpc();
  createWindow();
  setTimeout(autoCheck, 2500);
  updateTimer = setInterval(autoCheck, 6 * 60 * 60 * 1000);
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}).catch(async (error) => {
  const detail = String(error && error.stack ? error.stack : error);
  const result = await dialog.showMessageBox({
    type: 'error',
    title: 'EMCL 启动失败',
    message: 'EMCL 启动失败',
    detail,
    buttons: ['复制错误信息', '退出'],
    defaultId: 0,
    cancelId: 1
  });
  if (result.response === 0) clipboard.writeText('EMCL 启动失败\n\n' + detail);
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (updateTimer) {
    clearInterval(updateTimer);
    updateTimer = null;
  }
  if (currentGame) {
    try { currentGame.stop(); } catch { /* ignore */ }
  }
});

process.on('uncaughtException', (error) => {
  console.error('[EMCL] uncaught', error);
  if (mainWindow && !mainWindow.isDestroyed()) {
    send('launch:log', { level: 'err', text: '启动器内部错误：' + (error && error.stack ? error.stack : error) });
  }
});
