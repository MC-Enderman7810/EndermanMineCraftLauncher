'use strict';

const api = window.emcl;
const OFFICIAL_URL = 'https://www.emcl.life';
const SUPPORT_EMAIL = 'EMCLsupport2026@163.com';
// 开发者账户功能已具备，但暂时不对外开放。
const SHOW_DEVELOPER_ACCOUNT = false;
const BUILTIN_DEVELOPERS = ['末影哥', 'szy'];

const state = {
  config: null,
  accounts: [],
  activeAccountId: '',
  devUpdate: null,
  devUpdateBusy: false,
  devDiagnostics: null,
  devNetwork: null,
  devBusy: false,
  installed: [],
  java: null,
  tasks: [],
  page: 'home',
  settingsSection: 'game',
  accountInspectId: '',
  accountAdding: false,
  renderedPage: '',
  manifest: null,
  manifestLoading: false,
  versionTab: 'installed',
  pickerQuery: '',
  versionFilter: 'release',
  versionQuery: '',
  resourceKind: 'mod',
  resourceSource: 'modrinth',
  downloadTab: 'versions',
  resourceQuery: '',
  resourceHits: [],
  resourceSearching: false,
  resourceError: '',
  resourceFallback: false,
  resourceVersionId: '',
  resourceWorld: '',
  categoryRecommendKey: '',
  categoryRecommendKind: '',
  categoryRecommendHits: [],
  categoryRecommendLoading: false,
  categoryRecommendError: '',
  contentUpdates: [],
  contentUpdatesLoading: false,
  contentUpdatesError: '',
  contentUpdatesKey: '',
  contentUpdatesLocked: [],
  contentTrust: null,
  modsData: null,
  modsLoading: false,
  modsError: '',
  modsQuery: '',
  modsVersionId: '',
  servers: [],
  serverId: '',
  serverLogs: [],
  pendingLocal: null,
  recommendHits: [],
  recommendLoading: false,
  recommendError: '',
  recommendKey: '',
  recommendLimit: 30,
  worlds: [],
  contentData: null,
  contentLoading: false,
  contentError: '',
  installing: '',
  gameRunning: false,
  launching: false,
  launchWaiting: false,
  launchWaitTimer: null,
  launchProgress: 0,
  launchProgressText: '',
  launchingVersionId: '',
  logLines: [],
  latestLog: '',
  launchLogFile: '',
  msBusy: false,
  firstRun: true,
  javaList: [],
  modpackResult: null,
  skinData: null,
  skinLoading: false,
  skinRequestId: 0,
  skinRequestAccountId: '',
  skinError: '',
  skinVariant: 'steve',
  skinLayers: { hat: true, jacket: true, sleeves: true, pants: true },
  appVersion: '',
  update: null,
  updateChecking: false,
  refreshingAll: false,
  announcements: [],
  remoteAnnouncements: [],
  localAnnouncements: [],
  announcer: { configured: false, login: '', repo: '', error: '' },
  announcementError: '',
  noticeUrl: '',
  notifiedUpdate: '',
  notifiedAnnouncements: '',
  noticeOpenId: '',
  noticeOpenedAt: 0,
  noticeRetry: null,
  noticeSchedule: null,
  nbtFile: '',
  nbtName: '',
  nbtRoot: null,
  nbtType: 'big',
  nbtCompressed: false,
  nbtSize: 0,
  nbtDirty: false,
  nbtLoading: false,
  nbtSaving: false,
  nbtError: '',
  nbtSearch: '',
  nbtBackup: '',
  nbtPresets: [],
  nbtPresetsLoading: false,
  nbtPresetsLoaded: false
};

const PAGE_META = {
  home: { title: '首页', subtitle: '概览、快捷操作与公告' },
  versions: { title: '版本管理', subtitle: '下载、安装加载器、导入游戏' },
  versionPicker: { title: '选择版本', subtitle: '选择本次启动的游戏实例' },
  resources: { title: '下载', subtitle: '游戏版本 · 模组 · 光影 · 资源包 · 数据包' },
  mods: { title: '模组管理', subtitle: '启用、禁用、删除和导入本地模组' },
  holiday: { title: '节日', subtitle: '按本机日期显示的节日问候' },
  modpacks: { title: '整合包', subtitle: '导入 PCL2 / Modrinth / CurseForge 整合包' },
  accounts: { title: '账户', subtitle: '离线 · 微软 · 第三方验证' },
  skins: { title: '皮肤库', subtitle: '正面预览 · 推荐皮肤 · 披风' },
  servers: { title: '服务器', subtitle: '本地 Java 服务端与远程 RCON 管理' },
  settings: { title: '设置', subtitle: '目录、Java、内存与主题' },
  nbt: { title: 'NBT 编辑器', subtitle: '浏览、编辑和备份存档 NBT 数据' },
  logs: { title: '日志', subtitle: '启动输出与错误现场' }
};

const NAVS = [
  { id: 'home', label: '主页', icon: 'home' },
  { id: 'resources', label: '下载', icon: 'download' },
  { id: 'mods', label: '模组管理', icon: 'box' },
  { id: 'modpacks', label: '整合包', icon: 'box' },
  { id: 'servers', label: '服务器', icon: 'server' },
  { id: 'accounts', label: '账户', icon: 'user' },
  { id: 'skins', label: '皮肤', icon: 'skin' },
  { id: 'nbt', label: 'NBT', icon: 'layers' },
  { id: 'settings', label: '设置', icon: 'settings' },
  { id: 'logs', label: '日志', icon: 'terminal' }
];

const ICONS = {
  home: '<path d="M3 10.7 12 3l9 7.7"/><path d="M5 9.7V21h14V9.7"/><path d="M9.5 21v-6h5v6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  download: '<path d="M12 3v11"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><path d="M4 17.5V21h16v-3.5"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  skin: '<path d="M8 4.5 12 7l4-2.5 5 3-2 5-3-1v8H8v-8l-3 1-2-5 5-3Z"/>',
  settings: '<path d="M4 7h16"/><circle cx="9" cy="7" r="2.2"/><path d="M4 17h16"/><circle cx="15" cy="17" r="2.2"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2.2"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3.5 3L7 15"/><path d="M13 15h4"/>',
  play: '<path d="M8 5v14l11-7Z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  folder: '<path d="M3 6h6l2 2h10v11H3Z"/>',
  refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.5 9a7 7 0 0 1 11-2l2.5 2.5"/><path d="M17.5 15a7 7 0 0 1-11 2L4 14.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  power: '<path d="M12 3v9"/><path d="M6.5 6.5a8 8 0 1 0 11 0"/>',
  microsoft: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  coffee: '<path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16"/><path d="M4 21h12"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  external: '<path d="M14 4h6v6"/><path d="m20 4-9 9"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>'
};

function icon(name, size = 18) {
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size +
    '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    (ICONS[name] || ICONS.info) + '</svg>';
}

// Vendored Tabler SVG assets keep the new shell usable without a network connection.
function uiIcon(name) {
  const files = { home: 'home', download: 'download', box: 'cube', server: 'server',
    skin: 'shirt', settings: 'settings', terminal: 'terminal-2', user: 'user',
    bell: 'bell', layers: 'stack-2', folder: 'folder' };
  return '<span class="ui-icon" aria-hidden="true" style="--icon-url:url(assets/icons/' +
    (files[name] || files.bell) + '.svg)"></span>';
}

function localFileUrl(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (/^(file|data|https?):/i.test(text)) return text;
  return 'file:///' + encodeURI(text.replace(/\\/g, '/'));
}

function esc(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function $(id) {
  return document.getElementById(id);
}

function toast(message, type = '') {
  if (type === 'error') {
    showErrorModal('操作失败', String(message || '未知错误'));
    return;
  }
  const root = $('toastRoot');
  const node = document.createElement('div');
  node.className = 'toast ' + type;
  node.setAttribute('role', 'status');
  node.textContent = message;
  root.appendChild(node);
  while (root.children.length > 3) root.firstElementChild.remove();
  setTimeout(() => node.remove(), 3600);
}

function bytes(n) {
  n = Number(n) || 0;
  if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' GB';
  if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
  if (n >= 1024) return (n / 1024).toFixed(0) + ' KB';
  return n + ' B';
}

function downloads(n) {
  n = Number(n) || 0;
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

function avatar(name, size = '') {
  const n = String(name || '?');
  const palette = ['#2F7FD1', '#1F9D62', '#D9891B', '#8A5CD1', '#D4517E', '#2E9E8F'];
  let sum = 0;
  for (let i = 0; i < n.length; i++) sum += n.charCodeAt(i);
  const color = palette[sum % palette.length];
  return '<div class="avatar ' + (size === 'lg' ? 'lg' : '') + '" style="background:' + color + '">' +
    esc(n.charAt(0).toUpperCase()) + '</div>';
}

function tag(text, tone = 'blue') {
  return '<span class="tag tag-' + tone + '">' + esc(text) + '</span>';
}

function versionLabel(id) {
  const names = (state.config && state.config.versionNames) || {};
  return names[id] || id;
}

async function setVersionName(id, name) {
  if (!id || !name) return;
  const names = Object.assign({}, (state.config && state.config.versionNames) || {}, { [id]: name });
  const res = await api.patchConfig({ versionNames: names });
  state.config = res.config || Object.assign({}, state.config, { versionNames: names });
}

function askVersionName(title, value, onOk) {
  state.versionNameCallback = onOk;
  openModal({
    title,
    desc: '这个名字只用于显示，不会修改版本目录或启动参数。',
    body: '<div class="field"><label>显示名称</label><input class="input" id="versionNameInput" value="' +
      esc(value || '') + '" placeholder="例如：自然需求 V4.0" /></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '确定并继续', kind: 'primary', action: 'save-version-name' }]
  });
}

async function confirmVersionName() {
  const input = $('versionNameInput');
  const name = input ? input.value.trim() : '';
  const callback = state.versionNameCallback;
  state.versionNameCallback = null;
  closeModal();
  if (callback) await callback(name);
}

function currentVersionId() {
  if (!state.config) return '';
  const last = state.config.lastVersionId;
  if (last && state.installed.some((v) => v.id === last)) return last;
  if (state.installed.length) return state.installed[0].id;
  return last || '';
}

function currentVersion() {
  const id = currentVersionId();
  return state.installed.find((v) => v.id === id) || null;
}

function currentAccount() {
  return state.accounts.find((a) => a.id === state.activeAccountId) || state.accounts[0] || null;
}

function accountKind(kind) {
  return kind === 1 ? '微软账户' : (kind === 2 ? '第三方账户' : '离线账户');
}

function activeVersionOptions(selected) {
  if (!state.installed.length) return '<option value="">尚未安装版本</option>';
  return state.installed.map((v) =>
    '<option value="' + esc(v.id) + '"' + (v.id === selected ? ' selected' : '') + '>' +
    esc(versionLabel(v.id)) + ' · ' + esc(v.loader) +
    (v.releaseTime ? ' · ' + esc(timeText(v.releaseTime)) : '') + '</option>').join('');
}

function loaderTag(loader) {
  if (!loader || loader === '原版') return tag('原版', 'gray');
  if (loader === 'Fabric') return tag('Fabric', 'green');
  if (loader === 'Quilt') return tag('Quilt', 'green');
  if (loader === 'Forge') return tag('Forge', 'orange');
  if (loader === 'NeoForge') return tag('NeoForge', 'orange');
  return tag(loader, 'blue');
}

function gameVersionOf(versionId) {
  const v = state.installed.find((x) => x.id === versionId);
  if (!v) return '';
  return v.mcVersion || v.id;
}

const APRIL_FOOLS_VERSIONS = new Set([
  '15w14a', '1.rv-pre1', '3d shareware v1.34', '20w14infinite',
  '22w13oneblockatatime', '23w13a_or_b', '24w14potato', '25w14craftmine'
]);

const LEGACY_20 = [
  { id: '2.0-blue', type: 'release', releaseTime: '2013-04-01T00:00:00+00:00', url: 'legacy:2.0-blue', legacy: true },
  { id: '2.0-red', type: 'release', releaseTime: '2013-04-01T00:00:00+00:00', url: 'legacy:2.0-red', legacy: true },
  { id: '2.0-purple', type: 'release', releaseTime: '2013-04-01T00:00:00+00:00', url: 'legacy:2.0-purple', legacy: true }
];

function isAprilFoolsVersion(id) {
  const value = String(id || '');
  if (value.startsWith('2.0-')) return true;
  if (APRIL_FOOLS_VERSIONS.has(value.toLowerCase())) return true;
  // PCL2 也把战斗测试快照归在特殊版本里；这里单独归入愚人节/特殊版本。
  return /combat-\d+/i.test(value);
}

function isAncientVersion(v) {
  return v && (v.type === 'old_alpha' || v.type === 'old_beta');
}

function versionTypeLabel(v) {
  if (isAncientVersion(v)) return '远古版';
  if (isAprilFoolsVersion(v.id)) return '愚人节';
  return { release: '正式版', snapshot: '快照' }[v.type] || v.type || '其他';
}

function loaderOf(versionId) {
  const v = state.installed.find((x) => x.id === versionId);
  if (!v) return '';
  return { Fabric: 'fabric', Quilt: 'quilt', Forge: 'forge', NeoForge: 'neoforge' }[v.loader] || '';
}

function timeText(ms) {
  if (!ms) return '';
  const raw = String(ms);
  const d = new Date(/^\d+$/.test(raw) ? Number(raw) : raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

/* ---------------- Render ---------------- */

function isDeveloper() {
  return !!(state.config && state.config.developerEdition === true);
}

function displayVersion() {
  const base = state.appVersion || '1.26.25.08';
  return isDeveloper() ? base + 'kfz' : base;
}

function render() {
  if (!state.config) return;
  applyAccent(state.config.accent);
  if ((state.page === 'nbt' && !featureOn('nbt')) || (state.page === 'servers' && !featureOn('servers'))) {
    state.page = 'home';
  }
  document.body.dataset.page = state.page;
  const activeHoliday = currentHoliday();
  document.body.dataset.holiday = activeHoliday ? activeHoliday.id : '';
  const oldScroll = $('content').scrollTop;
  renderNav();
  renderTopbar();
  const dev = isDeveloper();
  $('editionLabel').hidden = !dev;
  document.querySelector('.titlebar-brand').title = 'EMCL · v' + displayVersion();
  document.title = dev
    ? 'EMCL 开发者版本 · Enderman MineCraft Launcher'
    : 'EMCL · Enderman MineCraft Launcher';
  const meta = PAGE_META[state.page] || PAGE_META.home;
  $('pageTitle').textContent = meta.title;
  const html = ({
    home: pageHome,
    versions: pageVersions,
    versionPicker: pageVersionPicker,
    resources: pageResources,
    mods: pageMods,
    holiday: pageHoliday,
    modpacks: pageModpacks,
    accounts: pageAccounts,
    skins: pageSkins,
    servers: pageServers,
    settings: pageSettings,
    nbt: pageNbt,
    logs: pageLogs
  }[state.page] || pageHome)();
  $('content').innerHTML = html;
  if (state.renderedPage === state.page) $('content').scrollTop = oldScroll;
  else $('content').scrollTop = 0;
  state.renderedPage = state.page;
  renderTasks();
  renderLaunchProgress();
  $('accountMini').innerHTML = uiIcon('user') + '<span class="nav-label">账户</span>';
  $('accountMini').classList.toggle('active', state.page === 'accounts');
  if (state.page === 'accounts') $('accountMini').setAttribute('aria-current', 'page');
  else $('accountMini').removeAttribute('aria-current');
  if (state.page === 'skins') requestAnimationFrame(drawSkinCanvas);
  if (window.EMCL_I18N) window.EMCL_I18N.apply();
}

function featureOn(id) {
  if (!state.config) return true;
  if (id === 'nbt') return state.config.featureNbt !== false;
  if (id === 'servers') return state.config.featureServers !== false;
  return true;
}

function renderNav() {
  const activePage = state.page === 'versionPicker' ? 'home' : state.page;
  const item = (n) => '<button class="nav-item ' + (activePage === n.id ? 'active' : '') +
    '" data-nav="' + n.id + '" title="' + n.label + '" aria-label="' + n.label + '"' +
    (activePage === n.id ? ' aria-current="page"' : '') + '>' +
    uiIcon(n.icon) + '<span class="nav-label">' + n.label + '</span></button>';
  $('nav').innerHTML = NAVS.filter((n) => !['accounts', 'settings', 'logs'].includes(n.id) && featureOn(n.id)).map(item).join('');
  $('utilityNav').innerHTML = NAVS.filter((n) => ['settings', 'logs'].includes(n.id)).map(item).join('');
}

function renderTopbar() {
  const unread = unseenAnnouncements().length;
  const hasUpdate = !!(state.update && state.update.hasUpdate);
  $('workspaceHelp').innerHTML = uiIcon('bell') + (unread || hasUpdate ? '<span class="notice-indicator"></span>' : '');
}

function renderLaunchProgress() {
  const box = $('launchProgress');
  if (!box) return;
  if (!state.launching && !state.launchWaiting) { box.style.display = 'none'; return; }
  box.style.display = 'block';
  const pct = Math.max(0, Math.min(100, Number(state.launchProgress) || 0));
  const text = $('launchProgressText');
  const pctNode = $('launchProgressPct');
  const fill = $('launchProgressFill');
  const phase = $('launchProgressPhase');
  const instance = $('launchProgressInstance');
  const track = $('launchProgressTrack');
  if (phase) phase.textContent = pct >= 90 ? '正在进入游戏' : pct >= 55 ? '正在启动游戏' : pct >= 15 ? '正在检查文件' : '准备启动';
  if (text) text.textContent = state.launchProgressText || '正在启动…';
  if (pctNode) pctNode.textContent = Math.round(pct) + '%';
  if (fill) fill.style.width = pct + '%';
  if (instance) instance.textContent = state.launchingVersionId || '';
  if (track) track.setAttribute('aria-valuenow', String(Math.round(pct)));
}

function renderTasks() {
  const dock = $('taskDock');
  const now = Date.now();
  const list = state.tasks
    .filter((t) => t.state === 'running' || t.state === 'error' || now - t.updatedAt < 120000)
    .slice(0, 4);
  if (!list.length) {
    dock.innerHTML = '';
    return;
  }
  dock.innerHTML = list.map((t) => {
    const cls = t.state === 'done' ? 'done' : (t.state === 'error' ? 'error' : '');
    return '<div class="task ' + cls + '">' +
      '<div class="task-head"><span class="task-title">' + esc(t.title) + '</span>' +
      '<span class="task-percent">' + (t.state === 'error' ? '失败' : (t.state === 'done' ? '完成' : t.percent + '%')) + '</span></div>' +
      '<div class="task-msg">' + esc(t.message) + '</div>' +
      '<div class="progress"><i style="width:' + (t.state === 'error' ? 100 : t.percent) + '%"></i></div>' +
      '</div>';
  }).join('');
}

function applyColorMode(mode) {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = (mode === 'dark' || (mode === 'system' && prefersDark)) ? 'dark' : 'light';
}

function applyAccent(color) {
  if (!/^#[0-9a-fA-F]{6}$/.test(color || '')) color = '#2F7FD1';
  const root = document.documentElement;
  root.style.setProperty('--accent', color);
  root.style.setProperty('--accent-dark', shade(color, -0.18));
  root.style.setProperty('--accent-2', shade(color, 0.22));
  root.style.setProperty('--accent-soft', mixWhite(color, 0.87));
  root.style.setProperty('--accent-softer', mixWhite(color, 0.95));
}

function shade(hex, amount) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amount)));
  return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function mixWhite(hex, ratio) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const f = (v) => Math.round(v + (255 - v) * ratio);
  return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function emptyState(text, iconName = 'box') {
  return '<div class="empty"><div class="empty-icon">' + icon(iconName, 23) + '</div>' +
    esc(text).replace(/\n/g, '<br>') + '</div>';
}

/* ---------------- Update / announcements ---------------- */

function allAnnouncements() {
  const out = [];
  const seen = new Set();
  const combined = (state.localAnnouncements || []).concat(state.announcements || []);
  for (const item of combined) {
    const id = String(item.id);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(item);
  }
  return out.sort((a, b) => {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
}

function visibleAnnouncements() {
  return allAnnouncements();
}

function unseenAnnouncements() {
  const seen = (state.config && Array.isArray(state.config.seenAnnouncements))
    ? state.config.seenAnnouncements : [];
  const set = new Set(seen.map(String));
  return visibleAnnouncements().filter((a) => !set.has(String(a.id)));
}

function unseenPopupAnnouncements() {
  // 开发者版和发布版一样：所有未读公告都进入 MODAL。
  return unseenAnnouncements();
}

function consumeDeveloperManualNotices() {
  if (!isDeveloper()) return;
  const ids = unseenAnnouncements()
    .filter((a) => a.kind !== 'update')
    .map((a) => a.id);
  if (ids.length) markAnnouncementsSeen(ids).catch(() => {});
}

async function markAnnouncementsSeen(ids) {
  if (!state.config) return;
  const list = Array.isArray(ids) && ids.length
    ? ids
    : allAnnouncements().map((a) => a.id);
  if (!list.length) return;
  const seen = new Set((state.config.seenAnnouncements || []).map(String));
  for (const id of list) seen.add(String(id));
  const next = Array.from(seen).slice(-200);
  state.config.seenAnnouncements = next;
  try {
    const res = await api.patchConfig({ seenAnnouncements: next });
    if (res && res.config) state.config = res.config;
  } catch { /* ignore */ }
  render();
}

function homeUpdateCard() {
  const u = state.update;
  if (!u || !u.hasUpdate) return '';
  const notes = (u.notes || []).slice(0, 2).join(' · ');
  return '<div class="card update-card">' +
    '<div class="update-mark">' + icon('download', 21) + '</div>' +
    '<div><div class="update-title">发现新版本 EMCL ' + esc(u.latest) + '</div>' +
      '<div class="update-sub">当前 ' + esc(u.current) + (u.releaseDate ? ' · ' + esc(u.releaseDate) : '') +
      (notes ? ' · ' + esc(notes) : '') + '</div></div>' +
    '<div class="update-actions">' +
      '<button class="btn btn-ghost btn-sm" data-action="show-update">更新内容</button>' +
      '<button class="btn btn-primary btn-sm" data-action="download-update">立即更新</button>' +
    '</div>' + '</div>';
}

function homeAnnouncements() {
  const announcements = visibleAnnouncements();
  if (!announcements.length) return '';
  const unread = unseenAnnouncements();
  return '<div class="card" style="margin-top:12px">' +
    '<div class="card-head"><h3 class="card-title">' + icon('info', 17) + '公告</h3>' +
      '<div class="row">' + (unread.length ? '<span class="tag tag-blue">' + unread.length + ' 条未读</span>' : '') +
      (unread.length ? '<button class="btn btn-ghost btn-sm" data-action="mark-notices-read">全部已读</button>' : '') +
      '</div></div>' +
    '<div class="announce-list" data-i18n-skip>' + announcements.map((a) => {
      const isUnread = unread.some((x) => String(x.id) === String(a.id));
      return '<div class="announce-item" data-action="open-announcement" data-id="' + esc(a.id) + '">' +
        '<span class="announce-dot ' + (isUnread ? 'unread' : '') + '"></span>' +
        '<div style="min-width:0"><div class="announce-head">' +
          (a.pinned ? tag('置顶', 'blue') : tag(a.tag || '公告', 'gray')) +
          '<span class="announce-title">' + esc(a.title) + '</span>' +
          '<span class="announce-date">' + esc(a.date) + '</span></div>' +
          '<div class="announce-body">' + esc(a.body.length > 150 ? a.body.slice(0, 150) + '…' : a.body) + '</div>' +
        '</div></div>';
    }).join('') + '</div></div>';
}

/* ---------------- Home ---------------- */

function statCard(value, label, extra) {
  return '<div class="stat"><div class="stat-value">' + esc(value) + '</div>' +
    '<div class="stat-label">' + esc(label) + '</div>' +
    (extra ? '<div class="stat-extra">' + esc(extra) + '</div>' : '') + '</div>';
}

function quick(title, desc, iconName, page, tab) {
  return '<div class="quick" data-action="goto" data-page="' + page + '"' +
    (tab ? ' data-tab="' + esc(tab) + '"' : '') + '>' +
    '<div class="quick-icon">' + icon(iconName, 20) + '</div>' +
    '<div><div class="quick-title">' + esc(title) + '</div><div class="quick-desc">' + esc(desc) + '</div></div>' +
    '<div class="quick-arrow">' + icon('chevron', 17) + '</div></div>';
}

function homeOverview() {
  const account = currentAccount();
  const java = state.java || {};
  const javaText = java.ok ? 'Java ' + java.major : '缺失';
  const javaExtra = java.ok && !java.tooOld ? '已就绪' : '需要更新';
  return '<div class="stat-grid">' +
    statCard(String(state.installed.length), '已安装版本', state.installed.length ? '可切换' : '去下载') +
    statCard(javaText, 'Java 运行时', javaExtra) +
    statCard(String(state.config.maxMemory || 4096) + 'M', '内存上限', '可在设置调整') +
    statCard(String(state.accounts.length), '账户', account ? accountKind(account.kind) : '未登录') +
    '</div>' +
    '<div class="quick-grid">' +
      quick('游戏版本', '下载游戏、安装加载器、导入文件夹', 'layers', 'resources', 'versions') +
      quick('资源下载', '模组 · 光影 · 资源包 · 数据包', 'download', 'resources', 'resources') +
      quick('整合包', '导入 PCL2 / Modrinth 整合包', 'box', 'modpacks') +
    '</div>' +
    '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">' + icon('server', 18) + '服务器推荐</h3>' +
      '<div class="spacer"></div><button class="btn btn-ghost btn-sm" data-action="server-recommend" data-type="survival">查看全部前 30</button></div>' +
      '<div class="server-hint-group" style="margin-top:8px">' +
      [['survival', '生存'], ['skyblock', '空岛'], ['factions', '阵营'], ['pvp', 'PvP'], ['creative', '创造'], ['towny', '城市模拟'], ['modded', '模组'], ['pixelmon', '宝可梦'], ['roleplay', '角色扮演']]
        .map(([id, name]) => '<button class="server-hint" data-action="server-recommend" data-type="' + esc(id) + '">' + esc(name) + '</button>').join('') +
      '</div><div class="card-subtitle" style="margin-top:8px">来自 minecraftservers.org，按类型展示前 30 名，可复制 IP。</div></div>';
}

const HOLIDAY_IMAGES = {
  newyear: 'assets/holidays/newyear.jpg',
  newyearseve: 'assets/holidays/newyear.jpg',
  spring: 'assets/holidays/spring.jpg',
  springeve: 'assets/holidays/spring.jpg',
  lantern: 'assets/holidays/lantern.jpg',
  'xiaonian-n': 'assets/holidays/spring.jpg',
  'xiaonian-s': 'assets/holidays/spring.jpg',
  midautumn: 'assets/holidays/midautumn.jpg',
  christmas: 'assets/holidays/christmas.jpg',
  national: 'assets/holidays/national.jpg',
  memorial: 'assets/holidays/memorial.jpg',
  hk: 'assets/holidays/national.jpg',
  mo: 'assets/holidays/national.jpg',
  victory: 'assets/holidays/national.jpg'
};
const HOLIDAY_PRESETS = [
  { id: 'auto', label: '自动跟随节日', image: 'assets/home-panorama.png' },
  { id: 'default', label: '默认全景', image: 'assets/home-panorama.png' },
  { id: 'newyear', label: '新年 / 跨年', image: 'assets/holidays/newyear.jpg' },
  { id: 'spring', label: '春节 / 除夕 / 小年', image: 'assets/holidays/spring.jpg' },
  { id: 'lantern', label: '元宵 / 灯笼', image: 'assets/holidays/lantern.jpg' },
  { id: 'midautumn', label: '中秋', image: 'assets/holidays/midautumn.jpg' },
  { id: 'christmas', label: '圣诞', image: 'assets/holidays/christmas.jpg' },
  { id: 'national', label: '国庆 / 回归 / 抗战', image: 'assets/holidays/national.jpg' },
  { id: 'memorial', label: '国家公祭日', image: 'assets/holidays/memorial.jpg' }
];

function holidayBackground(key) {
  return HOLIDAY_IMAGES[key] || '';
}

function pageSzyHome() {
  const version = currentVersion();
  const account = currentAccount();
  const javaReady = !!(state.java && state.java.ok && !state.java.tooOld);
  const status = javaReady ? 'Java ' + state.java.major + ' 就绪'
    : (state.java && state.java.ok ? '需要 Java ' + state.java.required : '请配置 Java');
  const memory = Math.round((Number(state.config.maxMemory) || 4096) / 1024 * 10) / 10;
  const unread = unseenAnnouncements().length;
  const hasUpdate = !!(state.update && state.update.hasUpdate);
  const busy = state.launching || state.launchWaiting;
  const launchAction = state.gameRunning ? 'stop' : (!version ? 'goto-versions' : (!account ? 'goto-accounts' : 'launch'));
  const launchLabel = state.gameRunning ? '停止游戏' : (busy ? '正在启动…'
    : (!version ? '安装游戏' : (!account ? '登录账户' : '启动游戏')));
  const customBg = state.config.backgroundImage ? localFileUrl(state.config.backgroundImage) : '';
  const holiday = currentHoliday();
  const preset = state.config.homeBackgroundPreset || 'auto';
  let presetBg = '';
  if (!customBg && preset !== 'default') {
    const key = preset === 'auto' ? (holiday ? holiday.id : '') : preset;
    presetBg = holidayBackground(key);
  }
  const holidayCaption = holiday
    ? '<div class="home-eyebrow">' + esc(holiday.dateLabel) + ' · ' + esc(holiday.name) + '</div><h2>' + esc(holiday.greeting) + '</h2><p class="home-holiday-note">' + esc(holiday.note) + '</p>'
    : '<div class="home-eyebrow">MINECRAFT / JAVA EDITION</div><h2>世界，等你出发。</h2>';
  return '<div class="home-screen' + (holiday ? ' holiday-home holiday-home-' + esc(holiday.id) : '') + '">' +
    '<div class="home-scene' + (holiday ? ' holiday-scene holiday-scene-' + esc(holiday.id) : '') + '"' + ((customBg || presetBg) ? ' style="background-image:linear-gradient(180deg,rgba(8,24,40,.18),rgba(8,24,40,.58)),url(&quot;' + esc(customBg || presetBg) + '&quot;) !important;background-size:cover !important;background-position:center !important"' : '') + '>' +
      '<div class="home-utilities">' +
        '<button class="scene-notices" data-action="launcher-center" title="通知与帮助" aria-label="通知与帮助">' +
          uiIcon('bell') + (unread || hasUpdate ? '<span class="notice-indicator"></span>' : '') + '</button>' +
        '<button class="scene-account" data-action="goto-accounts" title="账户">' + uiIcon('user') +
          '<span' + (account ? ' data-i18n-skip' : '') + '>' + esc(account ? account.name : '未登录') + '</span></button>' +
      '</div>' +
      '<div class="home-caption">' + holidayCaption + '</div>' +
    '</div>' +
    '<div class="launch-bar">' +
      '<div class="launch-version"><span class="launch-version-label">当前版本</span>' +
        '<button class="launch-select" data-action="open-version-picker"' + (busy || state.gameRunning ? ' disabled' : '') +
          ' aria-label="选择游戏版本"><span class="launch-select-name" data-i18n-skip>' +
          esc(version ? versionLabel(version.id) : '选择游戏版本') + '</span>' +
          '<span class="launch-select-arrow" aria-hidden="true">›</span></button></div>' +
      '<div class="launch-tools">' +
        '<button class="launch-tool" data-action="goto-versions" title="管理版本" aria-label="管理版本">' + uiIcon('layers') + '</button>' +
        '<button class="launch-tool" data-action="open-version-dir" data-path="' + esc(version ? version.dir : state.config.gameDir) +
          '" title="打开游戏目录" aria-label="打开游戏目录">' + uiIcon('folder') + '</button></div>' +
      '<button class="launch-status ' + (javaReady ? 'ready' : 'needs-attention') + '" data-action="goto" data-page="settings"' +
        ' title="Java、内存与版本隔离设置" aria-label="Java、内存与版本隔离设置">' +
        '<span class="status-dot" aria-hidden="true"></span><span>' + esc(status) +
        '<span class="launch-memory"> · ' + memory + ' GB</span></span></button>' +
      '<button class="launch-button" data-action="' + launchAction + '"' + (busy && !state.gameRunning ? ' disabled' : '') + '>' +
        (state.gameRunning ? icon('stop') : '') + '<span>' + launchLabel + '</span></button>' +
    '</div></div>';
}

function pageVersionPicker() {
  const query = state.pickerQuery.trim().toLocaleLowerCase();
  const versions = state.installed;
  const matches = (v) => !query || (versionLabel(v.id) + ' ' + v.id + ' ' + (v.loader || '原版')).toLocaleLowerCase().includes(query);
  const currentId = currentVersionId();
  return '<div class="version-picker-page">' +
    '<div class="version-picker-header"><button class="btn btn-ghost" data-action="picker-back">返回启动页</button>' +
      '<div><h2>选择游戏版本</h2><p>选中一个已安装的实例，回到启动页即可启动。</p></div></div>' +
    '<input class="input version-picker-search" id="pickerSearch" type="search" placeholder="搜索版本或加载器" value="' + esc(state.pickerQuery) + '" aria-label="搜索已安装版本" />' +
    (versions.length ? '<div class="version-picker-list">' + versions.map((v) => {
      const active = v.id === currentId;
      return '<button class="version-picker-row' + (active ? ' active' : '') + '" data-action="pick-version" data-id="' + esc(v.id) +
        '" aria-pressed="' + active + '"' + (matches(v) ? '' : ' hidden') + '>' +
        '<span class="version-picker-mark">' + uiIcon('layers') + '</span><span class="version-picker-detail">' +
        '<strong data-i18n-skip>' + esc(versionLabel(v.id)) + '</strong><small data-i18n-skip>' +
        esc(v.id) + ' · ' + esc(v.loader || '原版') + '</small></span>' +
        (active ? '<span class="version-picker-current">当前使用</span>' : '') +
        '<span class="version-picker-chevron" aria-hidden="true">›</span></button>';
    }).join('') + '</div><p class="version-picker-no-match"' + (versions.some(matches) ? ' hidden' : '') + '>没有匹配的版本。</p>' : '<div class="version-picker-empty">' +
      '还没有安装游戏版本。' +
      '<button class="btn btn-primary" data-action="goto-versions">前往下载版本</button></div>') + '</div>';
}

function currentHoliday() {
  try { return window.EMCL_HOLIDAYS ? window.EMCL_HOLIDAYS.current() : null; }
  catch { return null; }
}

function holidayBanner() {
  const h = currentHoliday();
  if (!h) return '';
  return '<button class="holiday-banner holiday-banner-' + esc(h.id) + '" data-action="open-holiday">' +
    '<span class="holiday-banner-icon">' + esc(h.icon) + '</span>' +
    '<span class="holiday-banner-main"><b>' + esc(h.greeting) + '</b><small>' + esc(h.dateLabel) + ' · ' + esc(h.name) + '</small></span>' +
    '<span class="holiday-banner-note">' + esc(h.note) + '</span><span class="holiday-banner-arrow">›</span></button>';
}

function pageHoliday() {
  const h = currentHoliday();
  if (!h) {
    return '<div class="empty"><div class="empty-icon">' + icon('bell') + '</div><h2>今天没有节日</h2><p>EMCL 会根据本机日期自动显示节日问候。</p><button class="btn btn-primary" data-action="goto" data-page="home">返回首页</button></div>';
  }
  const memorial = h.id === 'memorial';
  if (h.id === 'newyear') {
    const year = h.dateLabel.slice(0, 4);
    return '<section class="holiday-page holiday-page-newyear">' +
      '<div class="holiday-page-hero"><span class="holiday-page-icon">新</span><div>' +
      '<div class="holiday-eyebrow">HAPPY NEW YEAR · ' + esc(year) + '</div>' +
      '<h1>新年快乐</h1><p class="holiday-sub">愿新的一年，所有期待都有回应，所有出发都有回程。</p></div></div>' +
      '<div class="holiday-page-card"><p>今天是 ' + esc(year) + ' 年 1 月 1 日，元旦。</p>' +
      '<p>这是根据你电脑本地日期自动识别的节日页面。不同时区的用户会在自己的 1 月 1 日看到它。</p>' +
      '<p>新的一年，继续造你想造的世界。</p></div>' +
      '<div class="holiday-actions"><button class="btn btn-primary" data-action="goto" data-page="home">返回首页</button>' +
      '<button class="btn btn-ghost" data-action="goto" data-page="mods">管理模组</button>' +
      '<button class="btn btn-ghost" data-action="goto" data-page="resources">下载资源</button></div></section>';
  }
  const extra = {
    zhongkao: '<p>各地中考时间不同，请以当地教育考试院公布为准。</p>',
    gaokao: '<p>高考日期以当地教育考试院公布为准。</p>',
    hk: '<p>1997 年 7 月 1 日，香港回归祖国。</p>',
    mo: '<p>1999 年 12 月 20 日，澳门回归祖国。</p>',
    victory: '<p>1945 年 9 月 3 日，中国人民抗日战争胜利。</p>',
    springeve: '<p>除夕按农历计算，是辞旧迎新、阖家团圆的日子。</p>',
    'xiaonian-n': '<p>北方小年通常在农历腊月二十三。</p>',
    'xiaonian-s': '<p>南方小年通常在农历腊月二十四。</p>'
  }[h.id] || '';
  const body = memorial
    ? '<p>1937 年 12 月 13 日，南京沦陷，三十万同胞惨遭杀戮。昭昭前事，惕惕后人。</p><p>铭记历史，缅怀遇难同胞，珍爱和平。</p>'
    : '<p>' + esc(h.note) + '</p>' + extra + '<p>这是根据你电脑本地日期自动识别的节日，不同时区的用户会按自己的日期看到对应内容。</p>';
  return '<section class="holiday-page ' + (memorial ? 'is-memorial' : '') + '">' +
    '<div class="holiday-page-hero"><span class="holiday-page-icon">' + esc(h.icon) + '</span><div>' +
    '<div class="holiday-eyebrow">' + esc(h.dateLabel) + ' · ' + esc(h.name) + '</div>' +
    '<h1>' + esc(h.greeting) + '</h1><p class="holiday-sub">' + esc(h.note) + '</p></div></div>' +
    '<div class="holiday-page-card">' + body + '</div>' +
    '<div class="holiday-actions"><button class="btn btn-primary" data-action="goto" data-page="home">返回首页</button>' +
    '<button class="btn btn-ghost" data-action="goto" data-page="mods">管理模组</button></div>' +
    '</section>';
}

function pageHome() {
  return holidayBanner() + pageSzyHome() +
    '<div class="home-overview">' +
      '<div class="dashboard-head"><div><h1>概览</h1><p>启动、版本、账户与最近公告</p></div>' +
      '<button class="btn btn-ghost" data-action="goto" data-page="versions">管理版本</button></div>' +
      homeOverview() + homeUpdateCard() + homeAnnouncements(3) +
    '</div>';
}

function showLauncherCenter() {
  openModal({
    title: '通知与帮助',
    body: '<div class="launcher-center-tools">' +
      '<button class="btn btn-ghost" data-action="open-url" data-url="' + OFFICIAL_URL + '">官网</button>' +
      '<button class="btn btn-ghost" data-action="open-feedback">反馈</button>' +
      '<button class="btn btn-ghost" data-action="refresh-all"' + (state.refreshingAll ? ' disabled' : '') + '>刷新公告和更新</button>' +
      '</div>' + homeUpdateCard() + homeAnnouncements() +
      (!visibleAnnouncements().length && !(state.update && state.update.hasUpdate)
        ? '<div class="empty">暂无新通知</div>' : '') +
      (state.announcementError ? '<p class="center-error">' + esc(state.announcementError) + '</p>' : ''),
    actions: [],
    className: 'launcher-center'
  });
}

function notice(title, body) {
  return '<div class="notice"><div class="notice-dot"></div><div><div class="notice-title">' + esc(title) + '</div>' +
    '<div class="notice-body">' + esc(body) + '</div></div></div>';
}

function rowMenu(label, body) {
  return '<details class="action-menu"><summary>' + esc(label) + '</summary><div class="action-menu-items">' + body + '</div></details>';
}

function sectionHeading(title, meta, actions = '') {
  return '<div class="section-heading"><div><h2>' + esc(title) + '</h2>' +
    (meta ? '<span class="section-meta">' + esc(meta) + '</span>' : '') + '</div><div class="section-actions">' + actions + '</div></div>';
}

function quietEmpty(title, detail = '') {
  return '<div class="workspace-empty"><p>' + esc(title) + '</p>' + (detail ? '<span>' + esc(detail) + '</span>' : '') + '</div>';
}

function downloadNavigation() {
  const selected = state.downloadTab === 'resources' ? state.resourceKind : 'versions';
  return '<nav class="page-tabs" aria-label="下载分类">' + [['versions', '游戏版本'], ['mod', '模组'], ['shader', '光影'],
    ['resourcepack', '资源包'], ['datapack', '数据包'], ['modpack', '整合包']].map(([id, label]) =>
      '<button class="page-tab ' + (selected === id ? 'active' : '') + '" data-action="download-section" data-value="' + id +
      '" aria-pressed="' + (selected === id) + '">' + label + '</button>').join('') + '</nav>';
}

/* ---------------- Versions ---------------- */

function pageVersions() {
  return '<div class="section-toolbar"><div class="tabs">' +
    '<button class="tab ' + (state.versionTab === 'installed' ? 'active' : '') + '" data-action="vtab" data-value="installed">已安装</button>' +
    '<button class="tab ' + (state.versionTab === 'online' ? 'active' : '') + '" data-action="vtab" data-value="online">下载版本</button></div>' +
    '<div class="spacer"></div><button class="btn btn-soft" data-action="open-templates" title="按用途预置内存、GC、版本隔离与玩家类型">模板</button>' +
    '<button class="btn btn-ghost" data-action="refresh-manifest" title="刷新版本清单">刷新</button>' +
    rowMenu('导入与修复', '<button data-action="import-folder">导入游戏文件夹</button>' +
      '<button data-action="import-modpack">导入整合包</button><button data-action="auto-repair-all">补全版本文件</button>') + '</div>' +
    (state.versionTab === 'installed' ? versionsInstalled() : versionsOnline());
}


function versionsInstalled() {
  if (!state.installed.length) return quietEmpty('还没有安装版本', '下载一个版本，或导入已有的游戏目录。') +
    '<div class="empty-actions"><button class="btn btn-primary" data-action="vtab" data-value="online">下载版本</button>' +
    '<button class="btn btn-ghost" data-action="import-folder">导入目录</button></div>';
  return '<table class="data-table version-table"><thead><tr><th>版本</th><th>加载器</th><th>状态</th><th class="align-right">操作</th></tr></thead><tbody>' +
    state.installed.map((v) => {
      const active = v.id === currentVersionId();
      const detail = [v.id !== versionLabel(v.id) ? v.id : '', v.releaseTime ? timeText(v.releaseTime) : ''].filter(Boolean).join(' · ');
      const extra = '<button data-action="rename-version" data-id="' + esc(v.id) + '">重命名</button>' +
        (!v.hasClientJar ? '<button data-action="repair-version" data-id="' + esc(v.id) + '">补全文件</button>' : '') +
        (v.loader === '原版' ? '<button data-action="loader-modal" data-id="' + esc(v.id) + '">安装加载器</button>' : '') +
        '<button data-action="open-version-dir" data-path="' + esc(v.dir) + '">打开目录</button>';
      return '<tr class="' + (active ? 'is-current' : '') + '"><td><strong data-i18n-skip>' + esc(versionLabel(v.id)) +
        '</strong>' + (detail ? '<span class="cell-detail" title="' + esc(v.dir) + '">' + esc(detail) + '</span>' : '') + '</td><td>' + esc(v.loader || '原版') + '</td>' +
        '<td><span class="status-text ' + (!v.hasClientJar ? 'warning' : '') + '">' + (!v.hasClientJar ? '文件不完整' : active ? '当前版本' : '可用') + '</span></td>' +
        '<td><div class="table-actions">' + (active ? '' : '<button class="btn btn-ghost btn-sm" data-action="select-version" data-id="' + esc(v.id) + '">选用</button>') +
        '<button class="btn btn-ghost btn-sm" data-action="launch-version" data-id="' + esc(v.id) + '">启动</button>' + rowMenu('更多', extra) + '</div></td></tr>';
    }).join('') + '</tbody></table>';
}


function versionsOnline() {
  let list = LEGACY_20.concat(state.manifest && state.manifest.versions || []);
  if (state.versionFilter === 'ancient') list = list.filter(isAncientVersion);
  else if (state.versionFilter === 'aprilfools') list = list.filter((v) => isAprilFoolsVersion(v.id));
  else if (state.versionFilter === 'release') list = list.filter((v) => !v.legacy && v.type === 'release');
  else if (state.versionFilter !== 'all') list = list.filter((v) => v.type === state.versionFilter);
  if (state.versionQuery) list = list.filter((v) => v.id.toLowerCase().includes(state.versionQuery.toLowerCase()));
  const shown = list.slice(0, 120);
  return '<div class="filter-bar"><div class="search-box">' + icon('search') +
    '<input id="versionSearch" aria-label="筛选版本" placeholder="筛选版本" value="' + esc(state.versionQuery) + '"></div>' +
    '<select class="select compact-select" data-change="version-filter" aria-label="版本类型">' +
      [['release','正式版'],['snapshot','快照'],['aprilfools','愚人节'],['ancient','远古版'],['all','全部']].map(([id,label]) =>
        '<option value="' + id + '"' + (state.versionFilter === id ? ' selected' : '') + '>' + label + '</option>').join('') + '</select></div>' +
    (shown.length ? '<table class="data-table"><thead><tr><th>版本</th><th>类型</th><th>发布日期</th><th></th></tr></thead><tbody>' +
      shown.map((v) => '<tr><td><strong>' + esc(v.id) + '</strong></td><td>' + esc(versionTypeLabel(v)) + '</td><td>' + esc(timeText(v.releaseTime)) + '</td>' +
        '<td class="align-right"><button class="btn btn-ghost btn-sm" data-action="' + (v.legacy ? 'install-version' : 'install-options') +
        '" data-id="' + esc(v.id) + '" data-url="' + esc(v.url) + '"' + (state.installing === v.id ? ' disabled' : '') + '>' +
        (state.installing === v.id ? '安装中…' : '安装') + '</button></td></tr>').join('') + '</tbody></table>' +
      '<div class="list-footer">' + list.length + ' 个版本' + (list.length > shown.length ? ' · 显示前 ' + shown.length + ' 个' : '') + '</div>'
      : quietEmpty(state.manifestLoading ? '正在加载版本清单…' : '未找到版本', state.manifestLoading ? '' : '调整筛选条件，或刷新版本清单。'));
}


/* ---------------- Resources ---------------- */

const RESOURCE_TABS = [
  { id: 'mod', label: '模组' },
  { id: 'shader', label: '光影' },
  { id: 'resourcepack', label: '资源包' },
  { id: 'datapack', label: '数据包' },
  { id: 'modpack', label: '整合包' }
];

function pageResources() {
  const navigation = downloadNavigation();
  if (state.downloadTab !== 'resources') return navigation + pageVersions();
  const vid = state.resourceVersionId || currentVersionId();
  if (!state.resourceVersionId) state.resourceVersionId = vid;
  const gv = gameVersionOf(vid), ld = loaderOf(vid);
  if (state.resourceKind === 'recommend') return navigation + pageRecommend(vid, gv, ld);
  const kind = (RESOURCE_TABS.find((t) => t.id === state.resourceKind) || RESOURCE_TABS[1]).label;
  const source = '<select class="select compact-select" data-change="resource-source" aria-label="资源来源">' +
    '<option value="modrinth"' + (state.resourceSource === 'modrinth' ? ' selected' : '') + '>Modrinth</option>' +
    (isDeveloper() ? '<option value="curseforge"' + (state.resourceSource === 'curseforge' ? ' selected' : '') + '>CurseForge</option>' : '') + '</select>';
  return navigation + '<div class="resource-controls"><div class="filter-bar"><div class="search-box">' + icon('search') +
    '<input id="resourceSearch" aria-label="搜索' + kind + '" placeholder="搜索' + kind + '" value="' + esc(state.resourceQuery) + '"></div>' + source +
    '<button class="btn btn-primary" data-action="search-resources"' + (state.resourceSearching ? ' disabled' : '') + '>' +
    (state.resourceSearching ? '搜索中…' : '搜索') + '</button></div>' +
    '<div class="resource-target"><label for="resourceVersion">安装到</label><select id="resourceVersion" class="select" data-change="resource-version">' +
      activeVersionOptions(vid) + '</select>' +
      (state.resourceKind === 'datapack' ? '<select class="select" data-change="resource-world" aria-label="目标存档">' +
        (state.worlds.length ? state.worlds.map((w) => '<option value="' + esc(w.name) + '"' + (w.name === state.resourceWorld ? ' selected' : '') + '>' + esc(w.name) + '</option>').join('')
          : '<option value="">没有存档</option>') + '</select>' : '') +
      '<div class="spacer"></div><button class="btn btn-ghost btn-sm" data-action="import-local-content">导入本地</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="check-content-updates"' + (state.contentUpdatesLoading ? ' disabled' : '') + '>' + (state.contentUpdatesLoading ? '检查中…' : '检查更新') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="refresh-content">刷新本地</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="export-lock" title="导出当前实例的模组/资源包/光影 SHA-256 清单">导出锁文件</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="verify-lock" title="用锁文件校验当前实例是否一致">校验锁文件</button>' +
      (isDeveloper() ? rowMenu('更多', '<button data-action="cf-key-manager">CurseForge 密钥管理</button>') : '') + '</div></div>' +
    categoryRecommendBlock(state.resourceKind, vid, gv, ld) +
    '<div class="resource-source-links">其他来源：' +
      '<a href="https://www.curseforge.com/minecraft/search?search=' + encodeURIComponent(state.resourceQuery || '') + '" data-action="open-url" data-url="https://www.curseforge.com/minecraft/search?search=' + encodeURIComponent(state.resourceQuery || '') + '">CurseForge</a>' +
      ' · <a href="https://www.planetminecraft.com/projects/?keywords=' + encodeURIComponent(state.resourceQuery || '') + '" data-action="open-url" data-url="https://www.planetminecraft.com/projects/?keywords=' + encodeURIComponent(state.resourceQuery || '') + '">Planet Minecraft</a>' +
      ' · <a href="https://www.mcmod.cn/" data-action="open-url" data-url="https://www.mcmod.cn/">MC百科</a></div>' +
    contentUpdatesBlock() +
    (state.resourceError ? '<p class="inline-error" role="alert">' + esc(state.resourceError) + '</p>' : '') +
    (state.resourceFallback ? '<p class="inline-note">没有完全匹配的结果，安装前请确认版本兼容性。</p>' : '') +
    (state.resourceHits.length ? '<section class="resource-results">' + sectionHeading('搜索结果', state.resourceHits.length + ' 项') +
      '<div class="resource-grid">' + state.resourceHits.map(resourceCard).join('') + '</div></section>' : '') + resourceInstalled(kind);
}


function contentUpdatesBlock() {
  if (!state.contentUpdatesLoading && !state.contentUpdates.length && !state.contentUpdatesError && !state.contentUpdatesKey) return '';
  let html = '<section class="content-updates"><div class="content-updates-head"><div><div class="card-title">内容更新</div>' +
    '<div class="card-subtitle">按文件哈希匹配 Modrinth 项目，更新前会保留旧文件备份。</div></div></div>';
  if (state.contentUpdatesLoading) {
    html += '<div class="inline-note">正在检查本地模组、资源包和光影…</div>';
  } else if (state.contentUpdatesError) {
    html += '<div class="inline-error" role="alert">' + esc(state.contentUpdatesError) + '</div>';
  } else if (!state.contentUpdates.length) {
    html += '<div class="inline-note">已检查，没有发现可更新的 Modrinth 内容。</div>';
  } else {
    html += '<div class="content-update-list">' + state.contentUpdates.map((item) =>
      '<article class="content-update-row"><div class="content-update-main"><b>' + esc(item.file.name) + '</b>' +
      '<small>' + esc(item.project.title) + ' · ' + esc(item.kind === 'mod' ? '模组' : item.kind === 'shader' ? '光影' : '资源包') + '</small>' +
      '<span>' + esc(item.current.version) + ' → ' + esc(item.latest.version) + '</span></div>' +
      '<button class="btn btn-ghost btn-sm" data-action="toggle-content-lock" data-kind="' + esc(item.kind) +
      '" data-file="' + esc(item.file.filename || item.file.name) + '" data-locked="1" title="锁定当前版本，检查更新时跳过">锁定</button>' +
      '<button class="btn btn-soft btn-sm" data-action="update-content" data-kind="' + esc(item.kind) + '"' +
      ' data-project="' + esc(item.project.project_id) + '" data-target="' + esc(item.latest.id) + '"' +
      ' data-file="' + esc(item.file.path) + '" data-version="' + esc(state.resourceVersionId || currentVersionId()) + '">更新</button></article>').join('') + '</div>';
  }
  const locked = state.contentUpdatesLocked || [];
  if (locked.length) {
    html += '<div class="content-locked"><div class="card-subtitle">已锁定版本（检查更新时跳过）</div>' +
      locked.map((it) => '<div class="content-locked-row"><span>' + esc(it.kind === 'mod' ? '模组' : it.kind === 'shader' ? '光影' : '资源包') +
        '：' + esc(it.file) + '</span><button class="btn btn-ghost btn-sm" data-action="toggle-content-lock" data-kind="' +
        esc(it.kind) + '" data-file="' + esc(it.file) + '" data-locked="0">解锁</button></div>').join('') + '</div>';
  }
  return html + '</section>';
}

function categoryRecommendBlock(kind, vid, gv, ld) {
  if (!vid) return '';
  if (kind === 'mod' && !ld) {
    return '<div class="card resource-recommend-empty"><div class="card-subtitle">推荐模组需要先安装 Fabric / Quilt / Forge / NeoForge 加载器。</div>' +
      '<button class="btn btn-primary btn-sm" data-action="goto-versions" style="margin-top:10px">去安装加载器</button></div>';
  }
  const key = kind + ':' + gv + ':' + (kind === 'mod' ? ld : '');
  if (state.categoryRecommendKey !== key && !state.categoryRecommendLoading) {
    setTimeout(() => loadCategoryRecommendations(false), 0);
  }
  const label = { mod: '模组', shader: '光影', resourcepack: '资源包', modpack: '整合包' }[kind] || '资源';
  let html = '<section class="resource-recommend"><div class="recommend-head"><div><div class="card-title">推荐' + label + '</div>' +
    '<div class="card-subtitle">按 Minecraft ' + esc(gv) + (kind === 'mod' && ld ? ' · ' + esc(ld) : '') + ' 匹配，按下载量排序。</div></div>' +
    '<button class="btn btn-ghost btn-sm" data-action="refresh-category-recommend">' + icon('refresh', 14) + '刷新推荐</button></div>';
  if (state.categoryRecommendLoading && !state.categoryRecommendHits.length) {
    html += '<div class="card">' + emptyState('正在匹配推荐' + label + '…', 'box') + '</div>';
  } else if (state.categoryRecommendError) {
    html += '<div class="inline-error" role="alert">' + esc(state.categoryRecommendError) + '</div>';
  } else if (!state.categoryRecommendHits.length) {
    html += '<div class="inline-note">当前版本暂无推荐' + label + '，可以直接搜索。</div>';
  } else {
    html += '<div class="recommend-grid">' + state.categoryRecommendHits.slice(0, 24).map((item) => {
      const busy = state.installing === item.projectId;
      return '<article class="recommend-card"><div class="recommend-icon">' +
        (item.icon ? '<img src="' + esc(item.icon) + '" alt="" loading="lazy" />' : icon('box', 24)) +
        '</div><div class="recommend-content"><div class="recommend-title-row"><div class="recommend-title">' + esc(item.title) + '</div>' +
        '<span class="tag tag-blue">' + esc(item.category || label) + '</span></div>' +
        '<div class="recommend-desc">' + esc(item.description) + '</div>' +
        '<div class="recommend-meta">' + formatDownloads(item.downloads) + '</div></div>' +
        '<button class="btn btn-primary btn-sm" data-action="install-category-recommend" data-project="' + esc(item.projectId) + '" data-kind="' + esc(kind) + '"' + (busy ? ' disabled' : '') + '>' +
        (busy ? '安装中…' : '安装') + '</button></article>';
    }).join('') + '</div>';
  }
  return html + '</section>';
}

async function loadCategoryRecommendations(force = false) {
  const kind = state.resourceKind;
  const vid = state.resourceVersionId || currentVersionId();
  const gv = gameVersionOf(vid);
  const ld = loaderOf(vid);
  if (!vid || !gv) return;
  if (kind === 'mod' && !ld) return;
  const key = kind + ':' + gv + ':' + (kind === 'mod' ? ld : '');
  if (!force && state.categoryRecommendKey === key && (state.categoryRecommendLoading || state.categoryRecommendHits.length)) return;
  state.categoryRecommendKey = key;
  state.categoryRecommendKind = kind;
  state.categoryRecommendHits = [];
  state.categoryRecommendLoading = true;
  state.categoryRecommendError = '';
  render();
  try {
    const res = await api.recommendMods(gv, ld, kind);
    if (!res.ok) throw new Error(res.error || '读取推荐失败');
    state.categoryRecommendHits = res.items || [];
  } catch (e) {
    state.categoryRecommendError = e.message || '读取推荐失败';
  } finally {
    state.categoryRecommendLoading = false;
    if (state.page === 'resources' && state.resourceKind === kind) render();
  }
}

async function installCategoryRecommendation(projectId, kind) {
  if (!projectId) return;
  await installResource(projectId, { project_id: projectId, title: projectId }, kind);
}

async function checkContentUpdates() {
  if (state.contentUpdatesLoading) return;
  const vid = state.resourceVersionId || currentVersionId();
  if (!vid) { toast('请先选择一个版本', 'error'); return; }
  state.contentUpdatesLoading = true;
  state.contentUpdatesError = '';
  state.contentUpdates = [];
  state.contentUpdatesKey = '';
  render();
  try {
    const res = await api.checkContentUpdates(vid);
    if (!res.ok) throw new Error(res.error || '检查更新失败');
    state.contentUpdates = res.items || [];
    state.contentUpdatesLocked = res.locked || [];
    state.contentUpdatesKey = vid;
    if (res.errors) toast('有 ' + res.errors + ' 个文件检查失败，其余已完成', 'info');
  } catch (e) {
    state.contentUpdatesError = e.message || '检查更新失败';
  } finally {
    state.contentUpdatesLoading = false;
    if (state.page === 'resources') render();
  }
}

function droppedKindFor(fileName) {
  const lower = String(fileName || '').toLowerCase();
  if (lower.endsWith('.mrpack')) return 'modpack';
  if (lower.endsWith('.jar')) return 'mod';
  if (lower.endsWith('.zip')) {
    if (state.page === 'modpacks') return 'modpack';
    if (state.page === 'resources' && ['shader', 'resourcepack', 'datapack'].includes(state.resourceKind)) return state.resourceKind;
    return 'resourcepack';
  }
  return '';
}

async function importDroppedModpack(filePath) {
  askVersionName('给导入的整合包起名', '', async (name) => {
    toast('正在导入整合包，进度见右下角', '');
    const res = await api.importModpack(filePath);
    if (!res.ok) {
      toast(res.error || '导入失败', 'error');
      return;
    }
    state.installed = res.installed;
    if (res.result.versionId) {
      state.config.lastVersionId = res.result.versionId;
      if (name) await setVersionName(res.result.versionId, name);
    }
    state.modpackResult = res.result.message;
    state.page = 'modpacks';
    toast(res.result.message, 'success');
    render();
  });
}

async function handleDroppedFiles(files) {
  const groups = new Map();
  const modpacks = [];
  for (const file of files) {
    const path = api.getPathForFile(file);
    if (!path) continue;
    const kind = droppedKindFor(file.name || path);
    if (!kind) continue;
    if (kind === 'modpack') modpacks.push(path);
    else {
      if (!groups.has(kind)) groups.set(kind, []);
      groups.get(kind).push(path);
    }
  }
  if (!groups.size && !modpacks.length) {
    toast('只支持 .jar 模组、.zip 资源包/光影/数据包和 .mrpack 整合包', 'error');
    return;
  }
  const vid = state.resourceVersionId || currentVersionId();
  for (const [kind, paths] of groups) {
    if (!vid) { toast('请先选择一个版本', 'error'); continue; }
    if (kind === 'datapack' && !state.resourceWorld) { toast('导入数据包前请先选择存档', 'error'); continue; }
    const result = await api.importContentPaths(kind, vid, kind === 'datapack' ? state.resourceWorld : '', paths);
    if (!result.ok) { toast(result.error || '导入失败', 'error'); continue; }
    toast('已拖入 ' + result.files.length + ' 个' + (kind === 'mod' ? '模组' : kind === 'shader' ? '光影' : kind === 'datapack' ? '数据包' : '资源包'), 'success');
  }
  if (modpacks.length) await importDroppedModpack(modpacks[0]);
  if (state.page === 'resources') { await loadContent(); render(); }
}

async function importLocalContent() {
  const kind = state.resourceKind;
  if (!['mod', 'shader', 'resourcepack', 'datapack'].includes(kind)) {
    toast('当前页面不支持导入本地文件', 'error');
    return;
  }
  const vid = state.resourceVersionId || currentVersionId();
  if (!vid) { toast('请先选择一个版本', 'error'); return; }
  if (kind === 'datapack' && !state.resourceWorld) {
    toast('请先选择目标存档', 'error');
    return;
  }
  try {
    const result = await api.importContent(kind, vid, kind === 'datapack' ? state.resourceWorld : '');
    if (!result.ok) throw new Error(result.error || '导入失败');
    if (result.canceled) return;
    if (result.skipped && result.skipped.length) {
      toast('已导入 ' + result.files.length + ' 个，跳过 ' + result.skipped.length + ' 个格式不支持的文件', 'info');
    } else {
      toast('已导入 ' + result.files.length + ' 个文件', 'success');
    }
    await loadContent();
    render();
  } catch (e) {
    toast(e.message || '导入失败', 'error');
  }
}

async function runContentUpdate(dataset) {
  if (!dataset.file) return;
  if (!confirm('更新这个内容？旧文件会先备份，再下载新版本。')) return;
  const vid = dataset.version || state.resourceVersionId || currentVersionId();
  state.contentUpdatesLoading = true;
  state.contentUpdatesError = '';
  render();
  try {
    const res = await api.updateContent({
      kind: dataset.kind,
      projectId: dataset.project,
      targetVersionId: dataset.target,
      filePath: dataset.file,
      versionId: vid,
      gameVersion: gameVersionOf(vid),
      loader: loaderOf(vid)
    });
    if (!res.ok) throw new Error(res.error || '更新失败');
    state.contentUpdates = state.contentUpdates.filter((item) => item.file.path !== dataset.file);
    toast('内容已更新', 'success');
    await loadContent();
  } catch (e) {
    state.contentUpdatesError = e.message || '更新失败';
    toast(state.contentUpdatesError, 'error');
  } finally {
    state.contentUpdatesLoading = false;
    render();
  }
}

function resourceCard(hit) {
  const busy = state.installing === hit.project_id;
  return '<article class="resource-card"><div class="resource-icon">' +
    (hit.icon_url ? '<img src="' + esc(hit.icon_url) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : uiIcon('box')) +
    '</div><div class="resource-content"><div class="resource-title">' + esc(hit.title) + '</div>' +
    '<div class="resource-desc" data-i18n-skip>' + esc(hit.description) + '</div><div class="resource-author">' + esc(hit.author || '') +
    ' · ' + downloads(hit.downloads) + ' 次下载</div></div>' +
    '<button class="btn btn-ghost btn-sm" data-action="install-resource" data-project="' + esc(hit.project_id) + '"' + (busy ? ' disabled' : '') + '>' +
    (busy ? '处理中…' : '安装') + '</button></article>';
}


function recommendToolbar(vid, gv, ld) {
  return '<div class="resource-target"><label for="recommendVersion">适用版本</label><select id="recommendVersion" class="select" data-change="resource-version">' +
    activeVersionOptions(vid) + '</select><span class="section-meta">' + esc(gv + (ld ? ' · ' + ld : '')) + '</span></div>';
}


function pageRecommend(vid, gv, ld) {
  let html = recommendToolbar(vid, gv, ld);
  if (!vid) {
    return html + '<div class="card">' + emptyState('还没有选择游戏版本。\n先安装一个版本，推荐会根据版本和加载器自动匹配。', 'box') + '</div>';
  }
  if (!ld) {
    return html + '<div class="card"><div class="card-head"><h3 class="card-title">先安装模组加载器</h3></div>' +
      '<div class="card-subtitle">推荐模组需要 Fabric / Quilt / Forge / NeoForge。' +
      '当前版本是原版，安装加载器后这里会自动匹配推荐。</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn btn-primary" data-action="goto-versions">去安装加载器</button></div></div>';
  }
  const key = gv + ':' + ld;
  if (state.recommendKey !== key && !state.recommendLoading) {
    setTimeout(() => loadRecommendations(false), 0);
  }
  if (state.recommendLoading && !state.recommendHits.length) {
    html += '<div class="card">' + emptyState('正在根据 ' + gv + ' · ' + ld + ' 匹配推荐模组…', 'box') + '</div>';
  } else if (state.recommendError) {
    html += '<div class="card"><div class="empty" style="color:var(--red)">' + esc(state.recommendError) + '</div>' +
      '<div class="row" style="justify-content:center"><button class="btn btn-soft" data-action="refresh-recommend">重试</button></div></div>';
  } else if (!state.recommendHits.length) {
    html += '<div class="card">' + emptyState('当前版本没有可用的推荐。', 'box') + '</div>';
  } else {
    const shown = state.recommendHits.slice(0, state.recommendLimit || 30);
    html += '<div class="recommend-head"><div><div class="card-title">推荐模组</div>' +
      '<div class="card-subtitle">按 ' + esc(gv) + ' · ' + esc(ld) + ' 筛选。</div></div>' +
      '<button class="btn btn-ghost btn-sm" data-action="refresh-recommend">' + icon('refresh', 14) + '刷新推荐</button></div>' +
      '<div class="recommend-grid">' + shown.map((item) => {
        const busy = state.installing === item.projectId;
        const disabled = !item.available || busy;
        return '<article class="recommend-card">' +
          '<div class="recommend-icon">' + (item.icon ? '<img src="' + esc(item.icon) + '" alt="" loading="lazy" />' : icon('box', 24)) + '</div>' +
          '<div class="recommend-content"><div class="recommend-title-row"><div class="recommend-title">' + esc(item.title) + '</div>' +
          '<span class="tag tag-blue">' + esc(item.category) + '</span></div>' +
          '<div class="recommend-desc">' + esc(item.description) + '</div>' +
          '<div class="recommend-meta">' + (item.available ? '适配当前版本' : '当前加载器不兼容') +
          ' · ' + formatDownloads(item.downloads) + '</div></div>' +
          '<button class="btn ' + (disabled ? 'btn-ghost' : 'btn-primary') + ' btn-sm" data-action="install-recommend" data-slug="' +
          esc(item.slug) + '"' + (disabled ? ' disabled' : '') + '>' +
          (busy ? '安装中…' : (item.available ? '安装' : '不可用')) + '</button></article>';
      }).join('') + '</div>' +
      (shown.length < state.recommendHits.length
        ? '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn btn-soft" data-action="more-recommend">显示更多（' +
          shown.length + ' / ' + state.recommendHits.length + '）</button></div>'
        : '');
  }
  return html;
}

function formatDownloads(n) {
  const v = Number(n) || 0;
  if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M 下载';
  if (v >= 1000) return (v / 1000).toFixed(0) + 'K 下载';
  return v + ' 下载';
}

async function loadRecommendations(force = false) {
  const vid = state.resourceVersionId || currentVersionId();
  const gv = gameVersionOf(vid);
  const ld = loaderOf(vid);
  if (!gv || !ld) return;
  const key = gv + ':' + ld;
  if (!force && state.recommendKey === key && (state.recommendLoading || state.recommendHits.length)) return;
  state.recommendKey = key;
  state.recommendLimit = 30;
  state.recommendLoading = true;
  state.recommendError = '';
  if (state.page === 'resources' && state.resourceKind === 'recommend') render();
  try {
    const res = await api.recommendMods(gv, ld);
    if (!res.ok) throw new Error(res.error || '读取推荐失败');
    state.recommendHits = res.items || [];
  } catch (e) {
    state.recommendError = e.message || '读取推荐失败';
  } finally {
    state.recommendLoading = false;
    if (state.page === 'resources' && state.resourceKind === 'recommend') render();
  }
}

async function installRecommendation(slug) {
  const item = state.recommendHits.find((x) => x.slug === slug);
  if (!item || !item.projectId || !item.available) return;
  await installResource(item.projectId, { project_id: item.projectId, title: item.title, slug: item.slug }, 'mod');
}

function contentTrustBadge(kind, name) {
  const trust = state.contentTrust;
  if (!trust) return '';
  const trustKind = kind === 'mod' ? 'mods' : kind === 'shader' ? 'shaderpacks' : kind === 'resourcepack' ? 'resourcepacks' : kind;
  const item = trust.map && trust.map[trustKind + ':' + name];
  if (!item) return '';
  if (item.status === 'verified') return '<span class="trust-badge ok" title="与实例锁文件 SHA-256 一致">锁文件一致</span>';
  if (item.status === 'changed') return '<span class="trust-badge warn" title="文件内容与实例锁文件不一致">与锁文件不一致</span>';
  return '<span class="trust-badge muted" title="尚未记录在实例锁文件中；可导出锁文件固定当前版本">未在锁文件</span>';
}

function resourceInstalled(kindLabel) {
  if (state.contentLoading) return '<p class="inline-note">正在读取本地文件…</p>';
  if (state.contentError) return '<p class="inline-error" role="alert">' + esc(state.contentError) + '</p>';
  if (state.resourceKind === 'modpack') return '<section class="local-content">' + sectionHeading('已安装', '') + modpackVersionList() + '</section>';
  const files = ((state.contentData && state.contentData.files) || []).filter((f) =>
    state.resourceKind !== 'datapack' || !state.resourceWorld || f.world === state.resourceWorld);
  return '<section class="local-content">' + sectionHeading('本地' + kindLabel, files.length + ' 项') +
    (files.length ? '<table class="data-table"><thead><tr><th>名称</th><th>大小</th><th>状态</th><th class="align-right">操作</th></tr></thead><tbody>' +
      files.map((f) => '<tr><td><strong>' + esc(f.name) + '</strong><span class="cell-detail">' + esc(f.filename) +
        (f.world ? ' · ' + esc(f.world) : '') + '</span></td><td>' + bytes(f.size) + '</td><td>' + (f.isDir ? '目录' : f.enabled ? '已启用' : '已禁用') +
        (!f.isDir ? ' ' + contentTrustBadge(state.resourceKind, f.filename || f.name) : '') + '</td>' +
        '<td><div class="table-actions">' + (!f.isDir ? '<button class="btn btn-ghost btn-sm" data-action="toggle-content" data-kind="' + state.resourceKind +
        '" data-path="' + esc(f.path) + '" data-enabled="' + (f.enabled ? '0' : '1') + '">' + (f.enabled ? '禁用' : '启用') + '</button>' : '') +
        '<button class="btn btn-ghost btn-sm danger-text" data-action="remove-content" data-kind="' + state.resourceKind + '" data-path="' + esc(f.path) +
        '" data-name="' + esc(f.name) + '">删除</button></div></td></tr>').join('') + '</tbody></table>'
      : quietEmpty('暂无本地' + kindLabel, '搜索并安装后会显示在这里。')) + '</section>';
}

function modpackVersionList() {
  const versions = state.installed.filter((v) => v.loader && v.loader !== '原版');
  if (!versions.length) return quietEmpty('还没有整合包', '导入 zip / mrpack 文件，或在线下载。');
  return '<table class="data-table"><thead><tr><th>名称</th><th>Minecraft</th><th>加载器</th><th></th></tr></thead><tbody>' +
    versions.map((v) => '<tr><td><strong data-i18n-skip>' + esc(versionLabel(v.id)) + '</strong><span class="cell-detail" title="' + esc(v.dir) + '">' + esc(v.dir) +
      '</span></td><td>' + esc(v.mcVersion || v.id) + '</td><td>' + esc(v.loader) + '</td><td><div class="table-actions">' +
      '<button class="btn btn-ghost btn-sm" data-action="launch-version" data-id="' + esc(v.id) + '">启动</button>' +
      rowMenu('更多', '<button data-action="rename-version" data-id="' + esc(v.id) + '">重命名</button>' +
        '<button data-action="open-version-dir" data-path="' + esc(v.dir) + '">打开目录</button>') + '</div></td></tr>').join('') + '</tbody></table>';
}


/* ---------------- Modpacks ---------------- */

function pageModpacks() {
  return '<div class="section-toolbar"><span class="section-meta">整合包与加载器版本</span><div class="spacer"></div>' +
    '<button class="btn btn-ghost" data-action="goto-resources-modpack">在线下载</button>' +
    '<button class="btn btn-primary" data-action="import-modpack">导入整合包</button></div>' +
    (state.modpackResult ? '<p class="inline-note success-text">' + esc(state.modpackResult) + '</p>' : '') + modpackVersionList() +
    '<details class="text-disclosure"><summary>支持哪些文件格式？</summary><dl class="format-list">' +
      '<dt>Modrinth</dt><dd>.mrpack</dd><dt>PCL2 / 官方启动器</dt><dd>包含 .minecraft 的 zip 文件</dd>' +
      '<dt>CurseForge</dt><dd>包含 manifest.json 与 overrides 的压缩包；部分文件需要 API Key。</dd></dl></details>';
}


/* ---------------- Servers ---------------- */

function pageServers() {
  const selected = state.servers.find((item) => item.id === state.serverId) || state.servers[0];
  const addMenu = rowMenu('添加服务器', '<button data-action="add-local-server">添加本地服务端</button>' +
    '<button data-action="create-server-wizard">生成服务器</button><button data-action="add-remote-server">连接远程 RCON</button>');
  const advanced = isDeveloper() ? rowMenu('工具', '<button data-action="open-tunnel">内网穿透</button>' +
    '<button data-action="install-mcsm">安装 MCSManager</button><button data-action="open-mcsm">MCSManager 面板</button>') : '';
  const list = '<aside class="work-list"><div class="work-list-heading">服务器 <span>' + state.servers.length + '</span></div>' +
    (state.servers.length ? state.servers.map((item) => '<button class="work-list-item ' + (selected && selected.id === item.id ? 'active' : '') +
      '" data-action="select-server" data-id="' + esc(item.id) + '"' + (selected && selected.id === item.id ? ' aria-current="true"' : '') + '>' +
      uiIcon('server') + '<span><strong data-i18n-skip>' + esc(item.name) + '</strong><small>' + (item.type === 'local' ? '本地' : '远程') +
      ' · ' + (item.running ? '运行中' : '已停止') + '</small></span></button>').join('') : '<p class="list-placeholder">尚未添加</p>') + '</aside>';
  let detail = quietEmpty('选择一个服务器', '添加本地服务端，或连接远程 RCON。');
  if (selected) {
    const idAttr = ' data-id="' + esc(selected.id) + '"';
    let management = '<button data-action="server-players"' + idAttr + '>玩家与权限</button>';
    if (selected.type === 'local') management += '<button data-action="server-properties"' + idAttr + '>服务器属性</button>' +
      '<button data-action="server-backups"' + idAttr + '>备份与恢复</button><button data-action="server-java"' + idAttr + '>Java 设置</button>' +
      '<button data-action="server-analyze"' + idAttr + '>崩溃分析</button>';
    if (selected.type === 'remote') management += '<button data-action="edit-remote"' + idAttr + '>连接设置</button>' +
      (selected.sshUser ? '<button data-action="server-ssh"' + idAttr + '>SSH 命令</button>' : '');
    management += '<button class="danger-text" data-action="remove-server"' + idAttr + '>删除服务器</button>';
    detail = '<div class="server-detail-head"><div><h2 data-i18n-skip>' + esc(selected.name) + '</h2><span class="section-meta">' +
      esc(selected.type === 'local' ? selected.dir : selected.host + ':' + selected.port) + '</span></div><div class="section-actions">' +
      rowMenu('管理', management) + '<button class="btn ' + (selected.running ? 'btn-ghost danger-text' : 'btn-primary') + '" data-action="' +
      (selected.running ? 'stop-server' : 'start-server') + '"' + idAttr + '>' + (selected.running ? '停止' : '启动') + '</button></div></div>' +
      '<div class="console-toolbar"><span id="serverStatusLine">' + (selected.running ? '运行中' : '已停止') + '</span><div class="spacer"></div>' +
      '<button class="btn btn-ghost btn-sm" data-action="download-console"' + idAttr + '>导出日志</button></div>' +
      '<pre class="server-console" id="serverConsole">' + esc(state.serverLogs.join('\n') || '等待服务器输出…') + '</pre>' +
      '<div class="server-command"><input class="input" id="serverCommand" aria-label="服务器命令" placeholder="输入命令" />' +
      '<button class="btn btn-primary" data-action="send-server-command">发送</button></div>' +
      '<details class="text-disclosure command-disclosure"><summary>常用命令</summary><div class="command-shortcuts">' +
      [['玩家列表','list'],['帮助','help'],['保存世界','save-all'],['停止服务器','stop'],['给 OP','op '],['取消 OP','deop '],
        ['白名单','whitelist list'],['踢出玩家','kick '],['封禁玩家','ban '],['TPS','tps'],['当前难度','difficulty'],['世界种子','seed'],
        ['插件列表','plugins'],['模组列表','mods'],['公告','say ']].map(([label,command]) => '<button class="btn btn-ghost btn-sm" data-action="fill-server-command" data-command="' +
          esc(command) + '">' + label + '</button>').join('') + '</div></details>' +
      (selected.type === 'remote' ? '<details class="text-disclosure"><summary>远程日志</summary><button class="btn btn-ghost btn-sm" data-action="refresh-remote-log">刷新日志</button>' +
        '<pre class="server-console" id="remoteLogBox">' + esc(state.remoteLogText || '尚未读取远程日志') + '</pre></details>' : '');
  }
  return '<div class="section-toolbar"><span class="section-meta">本地服务端与远程连接</span><div class="spacer"></div>' +
    '<button class="btn btn-ghost" data-action="light-multiplayer">轻量联机</button>' + advanced + addMenu +
    '</div><div class="split-workspace server-workspace">' + list + '<section class="work-detail">' + detail + '</section></div>';
}


async function refreshServerStatus() {
  if (state.page !== 'servers' || !state.serverId || state.serverPollBusy) return;
  const id = state.serverId;
  state.serverPollBusy = true;
  try {
    const st = await api.serverStatus(id);
    if (state.serverId !== id) return;
    const line = $('serverStatusLine');
    if (line) {
      const server = state.servers.find((item) => item.id === id);
      line.textContent = st.running
        ? '运行中' + (st.latency !== undefined ? ' · ' + st.latency + 'ms' : '')
        : (server && server.type === 'local' ? '已停止' : '未连接') + (st.error ? ' · ' + st.error : '');
      line.style.color = st.running ? '#238A55' : st.error ? '#B06A2B' : '#6b7787';
    }
    if (st.mode === 'remote') {
      const logs = await api.serverLogs(id, 100);
      if (state.serverId === id) {
        state.remoteLogText = logs.ok ? logs.text : (logs.error || '读取远程日志失败');
        const box = $('remoteLogBox');
        if (box) box.textContent = state.remoteLogText || '（空）';
      }
    }
  } catch (e) {
    const line = $('serverStatusLine');
    if (line) { line.textContent = '○ 状态检测失败'; line.style.color = '#B06A2B'; }
  } finally {
    state.serverPollBusy = false;
  }
}

async function openRemoteEdit(id) {
  const s = state.servers.find((x) => x.id === id);
  if (!s) return;
  openModal({
    title: '编辑远程服务器 / SSH',
    desc: '密码留空表示不修改。SSH 使用公钥登录。',
    body: '<div class="grid-2"><div class="field"><label>名称</label><input class="input" id="editSrvName" value="' + esc(s.name) + '" /></div>' +
      '<div class="field"><label>RCON 地址</label><input class="input" id="editSrvHost" value="' + esc(s.host) + '" /></div></div>' +
      '<div class="grid-2"><div class="field"><label>RCON 端口</label><input class="input" id="editSrvPort" value="' + esc(s.port) + '" /></div>' +
      '<div class="field"><label>RCON 密码（留空不改）</label><input class="input" id="editSrvPassword" type="password" /></div></div>' +
      '<div class="grid-2"><div class="field"><label>SSH 用户</label><input class="input" id="editSrvSshUser" value="' + esc(s.sshUser || '') + '" /></div>' +
      '<div class="field"><label>SSH 端口</label><input class="input" id="editSrvSshPort" value="' + esc(s.sshPort || 22) + '" /></div></div>' +
      '<div class="field"><label>SSH 私钥路径</label><input class="input" id="editSrvSshKey" value="' + esc(s.sshKey || '') + '" /></div>' +
      '<div class="field"><label>远程日志路径</label><input class="input" id="editSrvLogPath" value="' + esc(s.sshLogPath || 'logs/latest.log') + '" /></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '测试 SSH', kind: 'ghost', action: 'test-remote-ssh', id },
      { label: '保存', kind: 'primary', action: 'save-remote-edit', id }]
  });
}

async function saveRemoteEdit(id) {
  const data = {
    name: $('editSrvName') ? $('editSrvName').value.trim() : '',
    host: $('editSrvHost') ? $('editSrvHost').value.trim() : '',
    port: $('editSrvPort') ? Number($('editSrvPort').value) : 0,
    password: $('editSrvPassword') ? $('editSrvPassword').value : '',
    sshUser: $('editSrvSshUser') ? $('editSrvSshUser').value.trim() : '',
    sshPort: $('editSrvSshPort') ? Number($('editSrvSshPort').value) : 22,
    sshKey: $('editSrvSshKey') ? $('editSrvSshKey').value.trim() : '',
    sshLogPath: $('editSrvLogPath') ? $('editSrvLogPath').value.trim() : 'logs/latest.log'
  };
  const res = await api.serverUpdateRemote(id, data);
  if (!res.ok) { toast(res.error || '保存失败', 'error'); return; }
  state.servers = res.servers;
  closeModal();
  toast('SSH 配置已保存', 'success');
  render();
  refreshServerStatus();
}

async function testRemoteSsh(id) {
  try {
    const res = await api.serverTestSsh(id);
    toast(res.ok ? 'SSH 连接成功' : 'SSH 返回异常', res.ok ? 'success' : 'error');
  } catch (e) {
    toast(e.message || 'SSH 连接失败', 'error');
  }
}

async function loadServers() {
  try {
    const res = await api.serverList();
    state.servers = res.servers || [];
    if (!state.serverId && state.servers[0]) state.serverId = state.servers[0].id;
    const selected = state.servers.find((s) => s.id === state.serverId);
    state.serverLogs = selected && selected.logs ? selected.logs.map((l) => l.line) : state.serverLogs;
  } catch { /* ignore */ }
  if (state.page === 'servers') render();
}

async function addLocalServer() {
  const picked = await api.serverPick();
  if (!picked) return;
  state.pendingLocal = picked;
  openModal({
    title: '添加本地服务端',
    desc: '目录：' + picked.dir,
    body: '<div class="field"><label>服务器名称</label><input class="input" id="localSrvName" value="' +
      esc(picked.dir.split(/[\\/]/).filter(Boolean).pop() || 'Minecraft Server') + '" /></div>' +
      '<div class="field"><label>服务端 jar</label><input class="input" id="localSrvJar" value="' + esc(picked.jar || 'server.jar') + '" /></div>' +
      '<div class="grid-2"><div class="field"><label>最大内存 (MB)</label><input class="input" id="localSrvMemory" type="number" value="4096" /></div>' +
      '<div class="field"><label>Java 路径</label><input class="input" id="localSrvJava" value="' +
      esc((state.java && state.java.path) || '') + '" placeholder="留空使用 PATH 中的 java" /></div></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '添加', kind: 'primary', action: 'save-local-server' }]
  });
}

async function saveLocalServer() {
  const p = state.pendingLocal;
  if (!p) return;
  const res = await api.serverAddLocal(p.dir,
    $('localSrvName') ? $('localSrvName').value.trim() : '',
    $('localSrvJar') ? $('localSrvJar').value.trim() : p.jar,
    $('localSrvMemory') ? Number($('localSrvMemory').value) : 4096,
    $('localSrvJava') ? $('localSrvJava').value.trim() : '');
  if (!res.ok) { toast(res.error || '添加失败', 'error'); return; }
  state.servers = res.servers;
  state.serverId = res.profile.id;
  state.serverLogs = [];
  state.pendingLocal = null;
  closeModal();
  toast('服务器已添加', 'success');
  render();
}

async function openServerRecommend(type = 'survival') {
  state.recommendType = type;
  const typesRes = await api.serverRecommendTypes();
  const data = await api.serverRecommend(type);
  const types = typesRes.types || [];
  if (!data.ok) { toast(data.error || '获取服务器推荐失败', 'error'); return; }
  const tabs = types.map((t) =>
    '<button class="server-hint' + (t.id === type ? ' active' : '') + '" data-action="recommend-type" data-type="' +
    esc(t.id) + '">' + esc(t.name) + '</button>').join('');
  const rows = (data.list || []).map((s, i) =>
    '<div class="content-row"><span class="content-rank">#' + (i + 1) + '</span>' +
    '<span class="content-name">' + esc(s.name) + '</span>' +
    '<span class="content-meta">' + esc(s.address) + ' · ' + esc(s.players || '') + '</span>' +
    '<button class="btn btn-ghost btn-sm" data-action="copy-server-address" data-address="' +
    esc(s.address) + '">复制 IP</button></div>').join('');
  openModal({
    title: '服务器推荐 · ' + (data.name || ''),
    desc: '来自 minecraftservers.org 的分类排行，最多显示前 30 名。',
    body: '<div class="server-hint-group" style="margin-bottom:10px">' + tabs + '</div>' +
      '<div class="card" style="max-height:460px;overflow:auto">' +
      (rows || '<div class="card-subtitle">暂时没有数据</div>') + '</div>',
    actions: [{ label: '关闭', kind: 'ghost', action: 'close-modal' }]
  });
}

async function copyServerAddress(address) {
  try { await navigator.clipboard.writeText(address); toast('已复制：' + address, 'success'); }
  catch { toast('复制失败', 'error'); }
}

async function openTunnelPanel() {
  const st = await api.tunnelStatus();
  if (!st.ok) { toast(st.error || '无法读取内网穿透状态', 'error'); return; }
  const body = '<div class="card"><div class="content-row"><b>playit.gg</b>' +
    (st.running ? '<span class="tag tag-green">运行中</span>' : '<span class="tag">未运行</span>') + '</div>' +
    (st.address ? '<div class="content-row">公网地址：<b>' + esc(st.address) + '</b></div>' : '') +
    (st.error ? '<div class="content-row" style="color:var(--red)">' + esc(st.error) + '</div>' : '') +
    '</div>' +
    '<div class="field"><label>playit Agent 密钥</label>' +
    '<input class="input" id="tunnelSecret" type="password" placeholder="留空使用已保存的密钥" /></div>' +
    '<div class="card-subtitle">首次使用：先在 playit.gg 创建 Agent，添加 Minecraft Java 隧道，' +
    '目标填 <code>127.0.0.1:25565</code>，再把 Agent 密钥粘贴到这里。</div>' +
    '<pre class="server-console" style="min-height:130px;max-height:220px;margin-top:10px">' +
    esc(st.log || '还没有 playit 日志') + '</pre>';
  const actions = [{ label: '关闭', kind: 'ghost', action: 'close-modal' },
    { label: '打开 playit 控制台', kind: 'ghost', action: 'tunnel-dashboard' }];
  if (st.running) actions.push({ label: '停止隧道', kind: 'ghost', action: 'tunnel-stop' });
  else actions.push({ label: '启动内网穿透', kind: 'primary', action: 'tunnel-start' });
  actions.push({ label: '刷新', kind: 'ghost', action: 'open-tunnel' });
  openModal({
    title: '内网穿透 · playit.gg',
    desc: '把本地服务器通过 playit 中转到公网，不需要公网 IP。',
    body,
    actions
  });
}

async function startTunnel() {
  const input = $('tunnelSecret');
  const secret = input ? input.value.trim() : '';
  toast('正在启动 playit，首次会下载客户端');
  const res = await api.tunnelStart(secret);
  if (!res.ok) { toast(res.error || '内网穿透启动失败', 'error'); return; }
  setTimeout(openTunnelPanel, 1200);
}

async function stopTunnel() {
  const res = await api.tunnelStop();
  if (!res.ok) { toast(res.error || '停止失败', 'error'); return; }
  toast('playit 已停止');
  setTimeout(openTunnelPanel, 500);
}

async function openMcsmPanel() {
  const st = await api.mcsmStatus();
  if (!st.ok) { toast(st.error || '无法读取 MCSManager 状态', 'error'); return; }
  const statusText = st.running ? '运行中' : '未运行';
  const details = [
    '模式：' + (st.mode === 'wsl' ? 'WSL / ' + st.distro : 'Windows'),
    '状态：' + statusText,
    '端口 23333：' + (st.port ? '已监听' : '未监听')
  ];
  if (st.mode === 'wsl') {
    details.push('mcsm-web：' + (st.web || '未知'));
    details.push('mcsm-daemon：' + (st.daemon || '未知'));
  }
  const actions = [{ label: '关闭', kind: 'ghost', action: 'close-modal' }];
  if (st.mode === 'windows' && !st.installed && !st.running) {
    actions.push({ label: '安装 MCSManager', kind: 'primary', action: 'install-mcsm' });
  } else if (st.running) {
    actions.push({ label: '打开面板', kind: 'primary', action: 'mcsm-open' });
    actions.push({ label: '停止', kind: 'ghost', action: 'mcsm-stop' });
  } else {
    actions.push({ label: '启动', kind: 'primary', action: 'mcsm-start' });
  }
  state.mcsmRunning = !!st.running;
  openModal({
    title: 'MCSManager',
    desc: 'MCSManager 面板管理',
    body: '<div class="card">' + details.map((d) => '<div class="content-row">' + esc(d) + '</div>').join('') + '</div>',
    actions
  });
}

async function mcsmAction(action) {
  const res = await api[action]();
  if (!res.ok) { toast(res.error || '操作失败', 'error'); return; }
  toast('操作完成', 'success');
  await openMcsmPanel();
}

async function installMcsm() {
  const detected = await api.mcsmDetect();
  if (!detected.ok) { toast(detected.error || '无法检测 WSL', 'error'); return; }
  if (!detected.wsl) {
    openModal({
      title: '安装 MCSManager',
      desc: '未检测到 WSL，将安装 Windows 版 MCSManager（解压即用）。',
      body: '<div class="card-subtitle">下载约 96 MB，安装到 EMCL 开发者数据目录，不会修改注册表。</div>',
      actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
        { label: '安装 Windows 版', kind: 'primary', action: 'mcsm-install', mode: 'windows' }]
    });
    return;
  }
  const choices = detected.distros.map((d) =>
    '<button class="account-pick" data-action="mcsm-install" data-mode="wsl" data-distro="' + esc(d) + '">' +
    '<span class="account-pick-main"><b>WSL：' + esc(d) + '</b><small>在 WSL 内安装 Linux 版并注册 systemd 服务</small></span></button>').join('');
  openModal({
    title: '检测到 WSL',
    desc: '选择把 MCSManager 安装到 Windows，还是指定的 WSL Linux 发行版。',
    body: '<div class="account-pick-list"><button class="account-pick" data-action="mcsm-install" data-mode="windows">' +
      '<span class="account-pick-main"><b>Windows 下安装</b><small>下载解压版，Windows 本机运行</small></span></button>' +
      choices + '</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' }]
  });
}

async function runMcsmInstall(mode, distro) {
  closeModal();
  toast('开始安装 MCSManager，进度见右下角任务');
  const res = await api.mcsmInstall(mode, distro || '');
  if (!res.ok) { toast(res.error || 'MCSManager 安装失败', 'error'); return; }
  toast('MCSManager 安装完成', 'success');
}

async function openServerWizard() {
  const versions = [...new Set([
    ...(state.installed || []).map((v) => v.id),
    ...((state.manifest && state.manifest.versions) || []).map((v) => v.id)
  ])].slice(0, 300);
  const current = (state.manifest && state.manifest.latest && state.manifest.latest.release) || '1.21.4';
  state.serverWizardDir = '';
  openModal({
    title: '生成本地服务器',
    desc: '选择版本和加载器，自动下载服务端 jar，并生成 eula.txt 与 server.properties。',
    body:
      '<div class="grid-2"><div class="field"><label>Minecraft 版本</label><input class="input" id="swVersion" list="swVersions" value="' +
      esc(current) + '" placeholder="例如 1.21.4" /><datalist id="swVersions">' +
      versions.map((v) => '<option value="' + esc(v) + '"></option>').join('') + '</datalist></div>' +
      '<div class="field"><label>服务端类型</label><select class="input" id="swLoader">' +
      '<option value="paper">Paper（插件服）</option><option value="fabric">Fabric（模组服）</option>' +
      '<option value="vanilla">Vanilla（原版）</option><option value="forge">Forge（自动安装）</option>' +
      '<option value="neoforge">NeoForge（自动安装）</option></select></div></div>' +
      '<div class="field"><label>服务器目录</label><div class="row"><input class="input" id="swDir" readonly placeholder="点击右侧选择空目录" />' +
      '<button class="btn btn-ghost btn-sm" data-action="choose-server-wizard-dir">选择</button></div></div>' +
      '<div class="grid-2"><div class="field"><label>服务器名称</label><input class="input" id="swName" value="EMCL Server" /></div>' +
      '<div class="field"><label>最大内存 (MB)</label><input class="input" id="swMemory" type="number" value="4096" /></div></div>' +
      '<div class="grid-2"><div class="field"><label>MOTD</label><input class="input" id="swMotd" value="EMCL Studio Server" /></div>' +
      '<div class="field"><label>端口</label><input class="input" id="swPort" type="number" value="25565" /></div></div>' +
      '<div class="grid-2"><div class="field"><label>游戏模式</label><select class="input" id="swGamemode"><option value="survival">生存</option><option value="creative">创造</option><option value="adventure">冒险</option><option value="spectator">旁观</option></select></div>' +
      '<div class="field"><label>难度</label><select class="input" id="swDifficulty"><option value="easy">简单</option><option value="normal" selected>普通</option><option value="hard">困难</option><option value="peaceful">和平</option></select></div></div>' +
      '<div class="grid-2"><div class="field"><label>最大玩家数</label><input class="input" id="swMaxPlayers" type="number" value="20" /></div>' +
      '<div class="field"><label>视距</label><input class="input" id="swViewDistance" type="number" value="10" /></div></div>' +
      '<div class="field"><label>Java 路径</label><input class="input" id="swJava" value="' + esc((state.java && state.java.path) || '') + '" /></div>' +
      '<label class="row" style="gap:7px;font-size:10px;color:var(--muted)"><input type="checkbox" id="swOnline" checked /> 正版验证 (online-mode)</label>' +
      '<label class="row" style="gap:7px;font-size:10px;color:var(--muted);margin-top:6px"><input type="checkbox" id="swEula" /> 我已阅读并接受 Minecraft EULA（生成 eula=true）</label>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '生成服务器', kind: 'primary', action: 'create-server-from-wizard' }]
  });
}

async function chooseServerWizardDir() {
  const dir = await api.serverChooseDir();
  if (!dir) return;
  state.serverWizardDir = dir;
  const input = $('swDir');
  if (input) input.value = dir;
}

async function createServerFromWizard() {
  const data = {
    dir: state.serverWizardDir,
    version: $('swVersion') ? $('swVersion').value.trim() : '',
    loader: $('swLoader') ? $('swLoader').value : 'paper',
    name: $('swName') ? $('swName').value.trim() : '',
    memory: $('swMemory') ? Number($('swMemory').value) : 4096,
    javaPath: $('swJava') ? $('swJava').value.trim() : '',
    eula: $('swEula') ? $('swEula').checked : false,
    settings: {
      motd: $('swMotd') ? $('swMotd').value.trim() : '',
      port: $('swPort') ? Number($('swPort').value) : 25565,
      gamemode: $('swGamemode') ? $('swGamemode').value : 'survival',
      difficulty: $('swDifficulty') ? $('swDifficulty').value : 'normal',
      maxPlayers: $('swMaxPlayers') ? Number($('swMaxPlayers').value) : 20,
      viewDistance: $('swViewDistance') ? Number($('swViewDistance').value) : 10,
      onlineMode: $('swOnline') ? $('swOnline').checked : true
    }
  };
  if (!data.dir) { toast('请选择服务器目录', 'error'); return; }
  if (!data.eula) {
    showNoticeDialog({
      title: '需要接受 Minecraft EULA',
      message: '生成服务器前需要确认接受 Minecraft 最终用户许可协议。当前服务器设置不会被清除。',
      actions: [
        { label: '打开 EULA 页面', kind: 'ghost', onClick: () => api.openUpdate('https://www.minecraft.net/en-us/eula') },
        { label: '返回填写', kind: 'primary' }
      ]
    });
    return;
  }
  try {
    const res = await api.serverCreateLocal(data);
    if (!res.ok) { toast(res.error || '生成失败', 'error'); return; }
    state.servers = res.servers;
    state.serverId = res.profile.id;
    state.serverLogs = [];
    closeModal();
    toast('服务器已生成：' + res.profile.name, 'success');
    render();
  } catch (e) {
    toast(e.message || '生成失败', 'error');
  }
}

function openRemoteServerModal() {
  openModal({
    title: '添加远程 RCON 服务器',
    desc: '密码只保存在本机，使用 Windows DPAPI 加密。',
    body: '<div class="field"><label>名称</label><input class="input" id="srvName" placeholder="我的服务器" /></div>' +
      '<div class="grid-2"><div class="field"><label>地址</label><input class="input" id="srvHost" placeholder="127.0.0.1" /></div>' +
      '<div class="field"><label>RCON 端口</label><input class="input" id="srvPort" value="25575" /></div></div>' +
      '<div class="field"><label>RCON 密码</label><input class="input" id="srvPassword" type="password" /></div>' +
      '<div class="grid-2"><div class="field"><label>SSH 用户（可选）</label><input class="input" id="srvSshUser" placeholder="root" /></div>' +
      '<div class="field"><label>SSH 端口</label><input class="input" id="srvSshPort" value="22" /></div></div>' +
      '<div class="field"><label>SSH 私钥路径（可选）</label><input class="input" id="srvSshKey" placeholder="C:\\Users\\...\\.ssh\\id_ed25519" /></div>' +
      '<div class="field"><label>远程日志路径</label><input class="input" id="srvSshLogPath" value="logs/latest.log" /></div>' +
      '<div class="card-subtitle">SSH 使用 BatchMode，需要事先配置好公钥登录，不支持在应用里输入 SSH 密码。</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '添加', kind: 'primary', action: 'save-remote-server' }]
  });
}

async function saveRemoteServer() {
  const data = {
    name: $('srvName') ? $('srvName').value.trim() : '',
    host: $('srvHost') ? $('srvHost').value.trim() : '',
    port: $('srvPort') ? Number($('srvPort').value) : 25575,
    password: $('srvPassword') ? $('srvPassword').value : '',
    sshUser: $('srvSshUser') ? $('srvSshUser').value.trim() : '',
    sshPort: $('srvSshPort') ? Number($('srvSshPort').value) : 22,
    sshKey: $('srvSshKey') ? $('srvSshKey').value.trim() : '',
    sshLogPath: $('srvSshLogPath') ? $('srvSshLogPath').value.trim() : 'logs/latest.log'
  };
  const res = await api.serverAddRemote(data);
  if (!res.ok) { toast(res.error || '添加失败', 'error'); return; }
  state.servers = res.servers;
  state.serverId = res.profile.id;
  state.serverLogs = [];
  closeModal();
  toast('远程服务器已添加', 'success');
  render();
}

async function serverAction(action, id) {
  const res = await api[action](id);
  if (!res.ok) {
    if (res.code === 'SERVER_RUNNING') {
      state.serverRestartId = id;
      openModal({
        title: '服务器已在运行',
        desc: '检测到同目录 Java 进程、session.lock 或端口占用。',
        body: '<div class="card-subtitle">' + (res.reasons || []).map((r) => '• ' + esc(r)).join('<br>') + '</div>',
        actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
          { label: '停止后重新启动', kind: 'primary', action: 'server-stop-restart' }]
      });
      return;
    }
    toast(res.error || '操作失败', 'error');
    return;
  }
  await loadServers();
}

async function sendServerCommand() {
  const input = $('serverCommand');
  if (!input || !state.serverId || !input.value.trim()) return;
  const command = input.value.trim();
  input.value = '';
  try {
    const res = await api.serverCommand(state.serverId, command);
    if (!res.reply) state.serverLogs.push('> ' + command);
    state.serverLogs = state.serverLogs.slice(-300);
    render();
  } catch (e) { toast(e.message || '发送失败', 'error'); }
}

async function openServerProperties(id) {
  const res = await api.serverProperties(id);
  openModal({
    title: 'server.properties',
    desc: '保存后需要重启服务器才会全部生效。',
    body: '<textarea class="input" id="serverProps" rows="16" style="font:11px/1.7 Consolas,monospace">' + esc(res.text || '') + '</textarea>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '保存', kind: 'primary', action: 'save-server-properties' }]
  });
  state.serverId = id;
}

async function saveServerProperties() {
  const text = $('serverProps') ? $('serverProps').value : '';
  const res = await api.serverSaveProperties(state.serverId, text);
  if (!res.ok) { toast(res.error || '保存失败', 'error'); return; }
  closeModal();
  toast('server.properties 已保存', 'success');
}

async function openServerPlayers(id) {
  state.serverId = id;
  const res = await api.serverPlayers(id);
  const list = (name) => (name.length ? name.map((n) => '<span class="tag tag-gray">' + esc(n) + '</span>').join(' ') : '<span class="muted">无</span>');
  openModal({
    title: '玩家管理',
    desc: res.remote ? '远程服务器返回：' + res.text : '白名单和 OP 来自服务端文件；添加/删除会发送服务器命令。',
    body: (res.remote ? '' : '<div class="field"><label>白名单</label><div class="row">' + list(res.whitelist || []) + '</div></div>' +
      '<div class="field"><label>OP</label><div class="row">' + list(res.ops || []) + '</div></div>') +
      '<div class="field"><label>玩家名</label><input class="input" id="serverPlayerName" placeholder="输入玩家名" /></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '加白名单', kind: 'ghost', action: 'server-player-whitelist-add' },
      { label: '加 OP', kind: 'ghost', action: 'server-player-op' },
      { label: '移除白名单', kind: 'ghost', action: 'server-player-whitelist-remove' }]
  });
}

async function serverPlayerAction(action) {
  const name = $('serverPlayerName') ? $('serverPlayerName').value.trim() : '';
  if (!name) { toast('请输入玩家名', 'error'); return; }
  const res = await api.serverPlayerAction(state.serverId, action, name);
  if (!res.ok) { toast(res.error || '操作失败', 'error'); return; }
  toast('命令已发送', 'success');
  closeModal();
}

async function openServerBackups(id) {
  state.serverId = id;
  const res = await api.serverBackups(id);
  openModal({
    title: '服务器备份',
    desc: '备份保存在服务端目录的 backups 文件夹。恢复前请先停止服务器。',
    body: '<div class="row" style="margin-bottom:10px"><button class="btn btn-primary btn-sm" data-action="backup-server" data-id="' +
      esc(id) + '">立即备份</button></div>' +
      (res.items.length ? res.items.map((b) => '<div class="content-row"><div><div class="content-name">' + esc(b.name) + '</div>' +
        '<div class="content-meta">' + bytes(b.size) + ' · ' + timeText(b.at) + '</div></div><div class="spacer"></div>' +
        '<button class="btn btn-soft btn-sm" data-action="restore-backup" data-id="' + esc(id) + '" data-name="' + esc(b.name) + '">恢复</button></div>').join('')
        : emptyState('还没有备份', 'box')),
    actions: [{ label: '关闭', kind: 'ghost', action: 'close-modal' }]
  });
}

async function restoreServerBackup(id, name) {
  if (!confirm('恢复备份会覆盖当前世界文件，确定继续？')) return;
  const res = await api.serverRestore(id, name);
  if (!res.ok) { toast(res.error || '恢复失败', 'error'); return; }
  toast('备份已恢复', 'success');
  closeModal();
}

function openServerSsh(id) {
  state.serverId = id;
  openModal({
    title: 'SSH 命令',
    desc: '使用已配置的公钥登录执行一条命令，不保存密码。',
    body: '<div class="field"><label>命令</label><input class="input" id="sshCommandInput" placeholder="例如：systemctl status minecraft" /></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '执行', kind: 'primary', action: 'run-server-ssh' }]
  });
}

async function runServerSsh() {
  const command = $('sshCommandInput') ? $('sshCommandInput').value.trim() : '';
  if (!command) { toast('请输入命令', 'error'); return; }
  const res = await api.serverSsh(state.serverId, command);
  if (!res.ok) { toast(res.error || 'SSH 执行失败', 'error'); return; }
  openModal({
    title: 'SSH 输出',
    desc: command,
    body: '<pre class="server-console" style="min-height:200px">' + esc(res.text || '') + '</pre>',
    actions: [{ label: '关闭', kind: 'ghost', action: 'close-modal' }]
  });
}

async function openServerJava(id) {
  state.serverId = id;
  const server = state.servers.find((s) => s.id === id);
  let list = [];
  try { list = await api.detectJava(); } catch { /* ignore */ }
  const choices = (list || []).map((j) => '<button class="account-pick" data-action="pick-server-java" data-path="' +
    esc(j.path) + '"><span class="account-pick-main"><b>Java ' + esc(String(j.major || '?')) + '</b><small>' +
    esc(j.version || '') + ' · ' + esc(j.path) + '</small></span></button>').join('');
  openModal({
    title: '服务器 Java',
    desc: 'Forge / NeoForge 的 run.bat 会用这里选择的 Java 启动。当前：' + ((server && server.javaPath) || '未设置'),
    body: '<div class="field"><label>Java 路径</label><input class="input" id="serverJavaPath" value="' +
      esc((server && server.javaPath) || '') + '" /></div>' +
      '<div class="row" style="margin:8px 0"><button class="btn btn-ghost btn-sm" data-action="download-server-java" data-major="21">下载 Java 21</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="download-server-java" data-major="25">下载 Java 25</button></div>' +
      '<div class="card-subtitle">Minecraft 26.x / 新版 Forge 需要 Java 25；1.20.5–1.21.x 通常需要 Java 21。</div>' +
      (choices ? '<div class="account-pick-list" style="margin-top:10px">' + choices + '</div>' : ''),
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '保存', kind: 'primary', action: 'save-server-java' }]
  });
}

async function saveServerJava() {
  const pathValue = $('serverJavaPath') ? $('serverJavaPath').value.trim() : '';
  const res = await api.serverSetJava(state.serverId, pathValue);
  if (!res.ok) { toast(res.error || '保存失败', 'error'); return; }
  state.servers = res.servers;
  closeModal();
  toast('服务器 Java 已保存', 'success');
  render();
}

async function downloadServerJava(major) {
  const res = await api.downloadJava(Number(major));
  if (!res.ok) { toast(res.error || 'Java 下载失败', 'error'); return; }
  const input = $('serverJavaPath');
  if (input && res.java && res.java.path) input.value = res.java.path;
  toast('Java ' + major + ' 已下载，点击保存生效', 'success');
}

async function openServerAnalyze(id) {
  const res = await api.serverAnalyze(id);
  openModal({
    title: '崩溃日志分析',
    desc: res.file ? '来源：' + res.file : '未找到日志',
    body: '<pre class="server-console" style="min-height:280px;max-height:440px">' + esc(res.text || '没有日志') + '</pre>',
    actions: [{ label: '关闭', kind: 'ghost', action: 'close-modal' }]
  });
}

/* ---------------- Accounts ---------------- */

function pageAccounts() {
  const account = state.accounts.find((a) => a.id === state.accountInspectId) || currentAccount();
  const adding = state.accountAdding || !account;
  const list = '<aside class="work-list"><div class="work-list-heading">已添加 <span>' + state.accounts.length + '</span></div>' +
    state.accounts.map((a) => '<button class="work-list-item ' + (!adding && account && a.id === account.id ? 'active' : '') +
      '" data-action="inspect-account" data-id="' + esc(a.id) + '">' + avatar(a.name) + '<span><strong data-i18n-skip>' + esc(a.name) +
      '</strong><small>' + esc(accountKind(a.kind)) + (a.id === state.activeAccountId ? ' · 当前' : '') + '</small></span></button>').join('') +
    '<button class="btn btn-ghost add-account-button" data-action="add-account-view">添加账户</button></aside>';
  let detail;
  if (adding) {
    detail = '<h2 class="detail-title">添加账户</h2><div class="page-tabs account-methods">' +
      [['microsoft','微软账户'],['third','第三方'],['offline','离线账户']].map(([id,label]) => '<button class="page-tab ' +
        (accountMode === id ? 'active' : '') + '" data-action="account-mode" data-value="' + id + '">' + label + '</button>').join('') + '</div>' + accountForm();
  } else {
    detail = '<div class="account-profile">' + avatar(account.name, 'lg') + '<div><h2 data-i18n-skip>' + esc(account.name) + '</h2>' +
      '<span class="section-meta">' + esc(accountKind(account.kind)) + '</span></div></div>' +
      '<dl class="property-list"><dt>玩家名</dt><dd data-i18n-skip>' + esc(account.name) + '</dd><dt>登录方式</dt><dd>' + esc(accountKind(account.kind)) + '</dd>' +
      (account.uuid ? '<dt>UUID</dt><dd class="mono">' + esc(account.uuid) + '</dd>' : '') +
      (account.server ? '<dt>验证服务器</dt><dd>' + esc(account.server) + '</dd>' : '') +
      '<dt>启动账户</dt><dd>' + (account.id === state.activeAccountId ? '当前使用' : '未选用') + '</dd></dl>' +
      '<div class="profile-actions">' + (account.id !== state.activeAccountId ? '<button class="btn btn-primary" data-action="select-account" data-id="' + esc(account.id) + '">设为启动账户</button>' : '') +
      (account.kind !== 0 ? '<button class="btn btn-ghost" data-action="refresh-account" data-id="' + esc(account.id) + '">刷新登录状态</button>' : '') +
      '<button class="btn btn-ghost danger-text" data-action="remove-account" data-id="' + esc(account.id) + '">移除账户</button></div>';
  }
  return '<div class="split-workspace account-workspace">' + list + '<section class="work-detail account-detail">' + detail + developerAccountCard() + '</section></div>';
}


let accountMode = 'microsoft';
let accountError = '';
let onboardingPlayerType = '';

function developerAccountCard() {
  if (!SHOW_DEVELOPER_ACCOUNT) return '';
  const dev = state.config.developerAccount || {};
  const accounts = Array.from(new Set(BUILTIN_DEVELOPERS.concat(dev && dev.name ? [dev.name] : [])));
  return '<div class="card" style="margin-top:12px"><div class="card-head">' +
    '<h3 class="card-title">开发者账户</h3>' + (dev.enabled ? tag('已启用', 'green') : tag('未启用', 'gray')) + '</div>' +
    '<div class="card-subtitle">仅开发者版可用，用于区分内部测试身份。当前功能暂时隐藏。开发者：' + esc(accounts.join('、')) + '</div>' +
    '<div class="field"><label>开发者名称</label><input class="input" id="developerAccountName" value="' +
      esc(dev.name || '') + '" placeholder="例如：EMCL Dev" /></div>' +
    '<div class="row"><button class="btn btn-primary btn-sm" data-action="developer-account-save">保存开发者账户</button>' +
    (dev.enabled ? '<button class="btn btn-ghost btn-sm" data-action="developer-account-remove">移除</button>' : '') +
    '</div></div>';
}

async function saveDeveloperAccount() {
  const input = $('developerAccountName');
  const name = input ? input.value.trim() : '';
  if (!name) { toast('请输入开发者名称', 'error'); return; }
  const res = await api.patchConfig({ developerAccount: { name, enabled: true, createdAt: Date.now() } });
  state.config = res.config || Object.assign({}, state.config, { developerAccount: { name, enabled: true } });
  toast('开发者账户已保存', 'success');
  render();
}

async function removeDeveloperAccount() {
  const res = await api.patchConfig({ developerAccount: null });
  state.config = res.config || Object.assign({}, state.config, { developerAccount: null });
  toast('开发者账户已移除', 'success');
  render();
}

function accountForm() {
  const error = accountError ? '<p class="inline-error" role="alert">' + esc(accountError) + '</p>' : '';
  if (accountMode === 'offline') return '<div class="account-form"><p class="form-intro">用于单机游戏或支持离线登录的服务器。</p>' +
    '<div class="field"><label for="offlineName">玩家名</label><input class="input" id="offlineName" placeholder="1–16 个字符" maxlength="16" autocomplete="off"></div>' +
    '<button class="btn btn-primary" data-action="login-offline">添加账户</button>' + error + '</div>';
  if (accountMode === 'third') return '<div class="account-form"><p class="form-intro">使用皮肤站或第三方验证账户。</p>' +
    '<div class="field"><label for="thirdServer">验证服务器</label><input class="input" id="thirdServer" value="https://littleskin.cn/api/yggdrasil"></div>' +
    '<div class="field"><label for="thirdUser">邮箱 / 用户名</label><input class="input" id="thirdUser" autocomplete="username"></div>' +
    '<div class="field"><label for="thirdPass">密码</label><input class="input" id="thirdPass" type="password" autocomplete="current-password"></div>' +
    '<button class="btn btn-primary" data-action="login-third">登录</button>' + error + '</div>';
  return '<div class="account-form"><p class="form-intro">登录拥有 Minecraft: Java Edition 的微软账户。</p>' +
    '<button class="btn btn-primary" data-action="login-ms"' + (state.msBusy ? ' disabled' : '') + '>' + icon('microsoft', 16) +
      (state.msBusy ? '等待网页登录…' : '使用微软账户登录') + '</button>' +
    '<p class="form-footnote">将在微软官方窗口完成登录。</p>' + error + '</div>';
}


/* ---------------- Settings ---------------- */

function announcerCard() {
  return '';
  // 开发者版不提供全网公告发布，公告由正式版后台统一发布。
  if (isDeveloper()) return '';
  if (!state.config || state.config.localAdmin !== true) return '';
  const account = state.announcer || {}, ready = account.configured === true && !account.error;
  const items = (state.remoteAnnouncements || []).slice(0,5);
  return '<section class="settings-section"><div class="option-row no-rule"><div><div class="option-title">全网公告</div>' +
    '<div class="option-hint">' + (ready ? '已连接 ' + esc(account.login || account.repo || '') : '尚未配置发布账户') + '</div></div>' +
    '<div class="option-control"><button class="btn btn-ghost" data-action="configure-announcer-token">' + (ready ? '更换 Token' : '配置 Token') + '</button>' +
    '<button class="btn btn-primary" data-action="compose-remote-announcement"' + (ready ? '' : ' disabled') + '>发布公告</button></div></div>' +
    (account.error ? '<p class="inline-error">' + esc(account.error) + '</p>' : '') +
    (ready ? '<button class="btn btn-ghost btn-sm" data-action="refresh-remote-announcements">刷新公告</button>' : '') +
    (items.length ? '<div class="published-notices">' + items.map((item) => '<div class="content-row"><div><strong>' + esc(item.title) + '</strong><span class="cell-detail">' +
      esc(item.date) + '</span></div><div class="spacer"></div><button class="btn btn-ghost btn-sm danger-text" data-action="delete-remote-announcement" data-id="' +
      esc(item.id) + '">删除</button></div>').join('') + '</div>' : '') + '</section>';
}


function devUpdateCard() {
  if (!isDeveloper()) return '';
  const u = state.devUpdate;
  let status = '尚未检查 update 分支';
  let tone = 'muted';
  if (state.devUpdateBusy) { status = '正在处理…'; tone = 'blue'; }
  else if (u && u.ok && u.hasUpdate) { status = '发现开发者更新 ' + u.latest; tone = 'blue'; }
  else if (u && u.ok) { status = '已是最新'; }
  else if (u && u.error) { status = '检查失败：' + u.error; tone = 'red'; }
  return '<div class="card"><div class="card-head"><h3 class="card-title">开发者更新</h3>' +
    '<span class="small">' + tag(status, tone) + '</span></div>' +
    '<div class="card-subtitle">每小时检查 public 仓库的 <b>update</b> 分支；只接受官方地址的 app.asar 更新包。</div>' +
    '<div class="kv"><span class="k">当前版本</span><span class="v">' + esc(displayVersion()) + '</span></div>' +
    '<div class="kv"><span class="k">最近检查</span><span class="v">' + (u && u.checkedAt ? new Date(u.checkedAt).toLocaleString('zh-CN') : '—') + '</span></div>' +
    (u && u.hasUpdate ? '<div class="update-card" style="margin-top:10px;padding:10px;border:1px solid #BBD9F2;border-radius:10px">' +
      '<div class="update-mark">' + icon('download', 20) + '</div><div><div class="update-title">EMCL 开发者版 ' + esc(u.latest) + '</div>' +
      '<div class="update-sub">' + esc((u.notes || []).slice(0, 3).join(' · ') || '有新的开发者更新可用') + '</div></div>' +
      '<div class="update-actions"><button class="btn btn-primary btn-sm" data-action="dev-install-update">立即更新</button></div></div>' : '') +
    '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
      '<button class="btn btn-soft" data-action="dev-check-update"' + (state.devUpdateBusy ? ' disabled' : '') + '>' + icon('refresh', 14) + (state.devUpdateBusy ? '检查中…' : '检查更新') + '</button>' +
      '<button class="btn btn-ghost" data-action="dev-submit-update">提交更新</button>' +
    '</div>' +
    (u && u.error ? '<div class="card-subtitle" style="color:var(--red);margin-top:8px">' + esc(u.error) + '</div>' : '') +
    '</div>';
}

function openDevSubmitUpdateModal() {
  const current = displayVersion();
  openModal({
    title: '提交开发者更新',
    desc: '会调用本地 dev-submit-update.ps1：从开发者源码构建 app.asar，写入 update 分支并生成更新包。',
    body: '<div class="field"><label>版本号</label><input class="input" id="devUpdateVersion" value="' + esc(current) + '" placeholder="例如 1.26.25.27" /></div>' +
      '<div class="field"><label>更新说明（每行一条）</label><textarea class="input" id="devUpdateNotes" rows="5" placeholder="修复…&#10;新增…"></textarea></div>' +
      '<div class="card-subtitle">提交前请确认源码已保存、工作区干净；构建和推送可能需要几分钟。</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '构建并提交', kind: 'primary', action: 'dev-submit-update-confirm' }]
  });
}

function developerDiagnosticsCard() {
  if (!isDeveloper()) return '';
  const d = state.devDiagnostics;
  const net = state.devNetwork;
  return '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">开发者诊断</h3>' +
    '<span class="small">' + tag(d ? '已加载' : '未加载', d ? 'green' : 'gray') + '</span></div>' +
    '<div class="card-subtitle">查看运行环境、配置路径和网络端点。诊断信息不会上传。</div>' +
    (d ? '<div class="kv"><span class="k">版本</span><span class="v">' + esc(d.version) + ' · ' + esc(d.channel) + '</span></div>' +
      '<div class="kv"><span class="k">数据目录</span><span class="v" style="word-break:break-all">' + esc(d.dataDir) + '</span></div>' +
      '<div class="kv"><span class="k">游戏目录</span><span class="v" style="word-break:break-all">' + esc(d.gameDir || '未设置') + '</span></div>' +
      '<div class="kv"><span class="k">Electron / Node</span><span class="v">' + esc(d.processes.electron) + ' / ' + esc(d.processes.node) + '</span></div>' : '') +
    '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
      '<button class="btn btn-soft btn-sm" data-action="dev-load-diagnostics"' + (state.devBusy ? ' disabled' : '') + '>刷新诊断</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="dev-copy-diagnostics">复制诊断</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="dev-open-data">打开数据目录</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="dev-check-network"' + (state.devBusy ? ' disabled' : '') + '>网络自检</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="dev-safe-relaunch">安全模式重启</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="dev-reset-onboarding">重置首次引导</button>' +
    '</div>' +
    (net ? '<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:9px">' +
      net.results.map((r) => '<div class="kv"><span class="k">' + esc(r.name) + '</span><span class="v">' +
        (r.ok ? tag('正常 ' + r.ms + 'ms', 'green') : tag('失败 ' + r.ms + 'ms', 'red')) +
        (!r.ok ? '<span class="small" style="display:block;word-break:break-all">' + esc(r.error || '') + '</span>' : '') +
      '</span></div>').join('') + '</div>' : '') +
    '</div>';
}

function diagnosticsText() {
  const d = state.devDiagnostics;
  if (!d) return 'EMCL 开发者诊断尚未加载';
  return [
    'EMCL 开发者诊断',
    '版本: ' + d.version + ' (' + d.channel + ')',
    '数据目录: ' + d.dataDir,
    '配置: ' + d.configPath,
    '日志: ' + d.logsDir,
    '游戏目录: ' + (d.gameDir || '未设置'),
    'Electron: ' + d.processes.electron,
    'Node: ' + d.processes.node,
    'Chrome: ' + d.processes.chrome,
    '功能: ' + JSON.stringify(d.config && {
      featureNbt: d.config.featureNbt,
      featureServers: d.config.featureServers,
      featureDevTools: d.config.featureDevTools,
      playerType: d.config.playerType,
      firstRun: d.config.firstRun
    })
  ].join('\n');
}

async function loadDeveloperDiagnostics() {
  if (!isDeveloper()) return;
  state.devBusy = true;
  render();
  try {
    const result = await api.devDiagnostics();
    state.devDiagnostics = result && result.ok ? result : null;
  } catch (e) {
    toast(e.message || '读取诊断信息失败', 'error');
  } finally {
    state.devBusy = false;
    render();
  }
}

async function runDeveloperNetworkCheck() {
  if (!isDeveloper()) return;
  state.devBusy = true;
  render();
  try {
    const result = await api.devNetworkCheck();
    state.devNetwork = result && result.ok ? result : null;
    const failed = result && result.results ? result.results.filter((r) => !r.ok).length : 0;
    toast(failed ? failed + ' 个端点失败' : '网络端点正常', failed ? 'error' : 'success');
  } catch (e) {
    toast(e.message || '网络自检失败', 'error');
  } finally {
    state.devBusy = false;
    render();
  }
}

async function checkDevUpdate(force) {
  if (!isDeveloper()) return;
  state.devUpdateBusy = true;
  render();
  try {
    const result = await api.devUpdateCheck(!!force);
    state.devUpdate = result;
    if (result && result.ok && result.hasUpdate) toast('发现开发者更新 ' + result.latest, 'success');
    else if (result && result.ok) toast('开发者版已是最新', 'success');
    else if (result && result.error) toast(result.error, 'error');
  } catch (e) { toast(e.message || '检查开发者更新失败', 'error'); }
  finally { state.devUpdateBusy = false; render(); }
}

async function submitDevUpdate() {
  const version = $('devUpdateVersion') ? $('devUpdateVersion').value.trim() : '';
  const notes = $('devUpdateNotes') ? $('devUpdateNotes').value.trim() : '';
  if (!version) { toast('请填写版本号', 'error'); return; }
  closeModal();
  state.devUpdateBusy = true;
  render();
  toast('正在构建并提交开发者更新，请稍候', 'success');
  try {
    const result = await api.devUpdatePublish({ version, notes });
    if (!result || !result.ok) throw new Error(result && result.error || '提交失败');
    toast('开发者更新已提交', 'success');
    await checkDevUpdate(true);
  } catch (e) { toast(e.message || '提交失败', 'error'); }
  finally { state.devUpdateBusy = false; render(); }
}

function updateSettingsCard() {
  const update = state.update;
  const status = state.updateChecking ? '正在检查…' : update && update.hasUpdate ? '发现新版本 ' + update.latest : update && update.ok ? '已是最新版本' : '尚未检查';
  return '<section class="settings-section">' + settingOption('软件更新', status,
    '<button class="btn btn-ghost" data-action="check-update"' + (state.updateChecking ? ' disabled' : '') + '>检查更新</button>' +
    (update && update.hasUpdate ? '<button class="btn btn-primary" data-action="show-update">查看更新</button>' : '')) +
    (update && update.error ? '<p class="inline-error">' + esc(update.error) + '</p>' : '') + '</section>';
}


const SKIN_LIBRARY = [
  { file: 'skinmc/techy', name: 'Techy', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/038c1f51-18be-43bc-86b3-b06a9983325c' },
  { file: 'skinmc/lou', name: 'Lou', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/895ac586-0d6f-4dc8-a67b-c56627cc3b00' },
  { file: 'skinmc/chill', name: 'Chill', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/23be4e02-dffc-4a76-b916-74d865c13217' },
  { file: 'skinmc/villager', name: 'Villager', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/8e05a800-3a75-4f5f-bd16-3912f7feccd4' },
  { file: 'skinmc/enderman', name: 'Enderman', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/c24ce180-0997-4756-a40d-52f3d4df7b00' },
  { file: 'skinmc/butler', name: 'Butler', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/e91f8350-2b9e-42c4-b41f-8b0b64a4edca' },
  { file: 'skinmc/soul', name: 'Soul', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/34f0f09b-a990-43f0-925d-31a2259244ad' },
  { file: 'skinmc/jarvin', name: 'Jarvin', tag: 'SkinMC 社区', url: 'https://skinmc.net/skins/creations/8cc2e2a5-596b-47bb-a7dd-70f7ca64895a' }
];

async function loadMods(force = false) {
  const vid = state.modsVersionId || currentVersionId();
  if (!vid) { state.modsData = { dir: '', files: [] }; state.modsError = '请先选择一个版本'; render(); return; }
  if (state.modsLoading && !force) return;
  state.modsVersionId = vid;
  state.modsLoading = true;
  state.modsError = '';
  render();
  try {
    const res = await api.listContent('mod', vid);
    if (!res.ok) throw new Error(res.error || '读取模组失败');
    state.modsData = { dir: res.data && res.data.dir || '', files: (res.data && res.data.files) || [] };
  } catch (e) {
    state.modsData = null;
    state.modsError = e.message || '读取模组失败';
  } finally {
    state.modsLoading = false;
    if (state.page === 'mods') render();
  }
}

function pageMods() {
  const vid = state.modsVersionId || currentVersionId();
  const data = state.modsData;
  const files = ((data && data.files) || []).filter((f) => {
    const q = state.modsQuery.trim().toLowerCase();
    return !q || String(f.name || '').toLowerCase().includes(q) || String(f.filename || '').toLowerCase().includes(q);
  });
  const enabled = files.filter((f) => f.enabled).length;
  const totalSize = files.reduce((sum, f) => sum + (f.size || 0), 0);
  const rows = files.length ? '<table class="data-table mod-table"><thead><tr><th>模组</th><th>大小</th><th>状态</th><th class="align-right">操作</th></tr></thead><tbody>' +
    files.map((f) => '<tr><td><div class="mod-name"><b>' + esc(f.name) + '</b><small>' + esc(f.filename) + '</small></div></td>' +
      '<td>' + esc(bytes(f.size || 0)) + '</td><td>' + (f.enabled ? tag('已启用', 'green') : tag('已禁用', 'gray')) + '</td>' +
      '<td><div class="table-actions"><button class="btn btn-ghost btn-sm" data-action="mods-toggle" data-path="' + esc(f.path) + '" data-enabled="' + (f.enabled ? '0' : '1') + '">' + (f.enabled ? '禁用' : '启用') + '</button>' +
      '<button class="btn btn-ghost btn-sm danger-text" data-action="mods-remove" data-path="' + esc(f.path) + '" data-name="' + esc(f.name) + '">删除</button></div></td></tr>').join('') + '</tbody></table>'
    : quietEmpty('没有找到模组', state.modsQuery ? '换个关键词试试。' : '可以拖入 .jar 文件，或点“导入本地”。');
  return '<div class="mods-page"><div class="section-toolbar"><div><div class="section-heading"><h2>模组管理</h2><span class="section-meta">' + files.length + ' 个</span></div>' +
    '<p class="section-meta">管理当前实例的 mods 目录；禁用只会把文件改为 .disabled。</p></div><div class="spacer"></div>' +
    '<button class="btn btn-ghost btn-sm" data-action="mods-enable-all"' + (state.modsLoading ? ' disabled' : '') + '>一键启用</button>' +
    '<button class="btn btn-ghost btn-sm" data-action="mods-disable-all"' + (state.modsLoading ? ' disabled' : '') + '>一键禁用</button>' +
    '<button class="btn btn-primary btn-sm" data-action="mods-import">导入本地</button>' +
    '<button class="btn btn-ghost btn-sm" data-action="mods-open-dir">打开目录</button>' +
    '<button class="btn btn-ghost btn-sm" data-action="mods-refresh"' + (state.modsLoading ? ' disabled' : '') + '>刷新</button></div>' +
    '<div class="resource-target" style="margin:12px 0"><label for="modsVersion">实例</label><select id="modsVersion" class="select" data-change="mods-version">' + activeVersionOptions(vid) + '</select>' +
    '<div class="search-box" style="max-width:320px;flex:1">' + icon('search') + '<input id="modsSearch" aria-label="搜索模组" placeholder="搜索模组" value="' + esc(state.modsQuery) + '"></div></div>' +
    '<div class="mods-stats"><div><b>' + files.length + '</b><span>当前显示</span></div><div><b>' + enabled + '</b><span>已启用</span></div><div><b>' + (files.length - enabled) + '</b><span>已禁用</span></div><div><b>' + bytes(totalSize) + '</b><span>总大小</span></div></div>' +
    (state.modsError ? '<p class="inline-error" role="alert">' + esc(state.modsError) + '</p>' : '') +
    (state.modsLoading && !data ? '<p class="inline-note">正在读取 mods 目录…</p>' : rows) + '</div>';
}

function pageSkins() {
  const account = currentAccount();
  const data = state.skinData && state.skinData.accountId === (account ? account.id : '') ? state.skinData : null;
  const online = account && account.kind !== 0;
  const canUpload = account && (account.kind === 1 || account.kind === 0);
  const status = state.skinLoading ? '正在同步账户皮肤…' : state.skinError ? '' : !account ? '登录账户后显示当前皮肤。' :
    account.kind === 0 ? (data && data.source === 'offline-local'
      ? '离线本地皮肤已启用；仅安装了 CustomSkinLoader 的客户端可见。'
      : '离线账户可上传本地皮肤；仅本机可见。') : data ?
      (data.isDefault ? '当前账户未设置自定义皮肤，显示默认 Steve。' : '已同步当前账户皮肤。') : '等待同步账户皮肤。';
  const capes = data && Array.isArray(data.capes) ? data.capes : [];
  return '<div class="skin-workspace"><section class="skin-inspector">' +
    '<div class="skin-inspector-heading"><h2>当前皮肤</h2>' + (online ? '<button class="btn btn-ghost btn-sm" data-action="skin-refresh"' +
      (state.skinLoading ? ' disabled' : '') + '>刷新</button>' : '') + '</div>' +
    (data || !online ? '<canvas id="skinCurrentCanvas" class="skin-front-canvas" width="160" height="330" aria-label="当前皮肤正面预览"></canvas>' :
      '<div class="skin-preview-placeholder">' + uiIcon('skin') + '<span>' + (state.skinLoading ? '正在获取皮肤' : '皮肤暂不可用') + '</span></div>') +
    '<div class="skin-owner" data-i18n-skip>' + esc(data ? data.name : account ? account.name : 'Steve') + '</div>' +
    '<p class="skin-sync-status" role="status">' + esc(status) + '</p>' +
    (online && data && data.fetchedAt ? '<p class="skin-sync-time">更新于 ' + esc(new Date(data.fetchedAt).toLocaleTimeString()) + ' · 每分钟自动同步</p>' : '') +
    '<div class="field skin-model-field"><label for="skinModel">上传皮肤模型</label><select id="skinModel" class="select" data-skin-variant' + (canUpload ? '' : ' disabled') + '>' +
      '<option value="steve"' + (state.skinVariant !== 'slim' ? ' selected' : '') + '>Steve / Classic</option>' +
      '<option value="slim"' + (state.skinVariant === 'slim' ? ' selected' : '') + '>Alex / Slim</option></select></div>' +
    (canUpload ? '<button class="btn btn-ghost skin-upload-button" data-action="skin-upload">上传皮肤</button>' : '') +
    '<details class="text-disclosure"><summary>显示图层</summary><div class="skin-layer-controls">' +
      [['hat','帽子'],['jacket','外套'],['sleeves','袖子'],['pants','裤腿']].map(([key,label]) => '<label class="skin-layer"><input type="checkbox" data-skin-layer="' + key + '"' +
        (state.skinLayers[key] !== false ? ' checked' : '') + '><span>' + label + '</span></label>').join('') + '</div></details>' +
    (state.skinError ? '<p class="inline-error">' + esc(state.skinError) + '</p>' : '') + '</section>' +
    '<section class="skin-library">' + sectionHeading('可用皮肤', SKIN_LIBRARY.length + ' 款') +
      '<div class="skin-grid">' + SKIN_LIBRARY.map((item) => '<article class="skin-card">' +
        '<img src="assets/skins/' + item.file + '-preview.png" alt="' + esc(item.name) + '" loading="lazy">' +
        '<div class="skin-card-bottom"><a class="skin-card-name" href="' + item.url + '" data-action="open-url" data-url="' + item.url +
          '" data-i18n-skip>' + esc(item.name) + '</a>' + (canUpload ? '<button class="btn btn-ghost btn-sm" data-action="skin-apply" data-file="' + item.file + '">使用</button>' : '') + '</div></article>').join('') + '</div>' +
      '<details class="text-disclosure skin-capes"><summary>披风 <span class="section-meta">' + capes.length + '</span></summary>' +
        (capes.length ? '<div class="cape-list">' + capes.map((cape) => '<div class="cape-row">' +
          (cape.url ? '<img src="' + esc(cape.url) + '" alt="">' : '') + '<span>' + esc(cape.alias || '披风') + '</span><div class="spacer"></div>' +
          (cape.active ? '<span class="section-meta">使用中</span>' : canUpload ? '<button class="btn btn-ghost btn-sm" data-action="skin-cape" data-id="' + esc(cape.id) + '">使用</button>' : '') +
          '</div>').join('') + '</div>' : '<p class="inline-note">当前账户没有可用披风。</p>') +
        (canUpload ? '<button class="btn btn-ghost btn-sm" data-action="skin-cape-off">隐藏披风</button>' : '') + '</details>' +
      '<p class="attribution">皮肤来自 SkinMC 社区，版权归原作者。使用前请查看作者许可。</p></section>' +
    '<input type="file" id="skinFileInput" accept="image/png" hidden></div>';
}


async function loadSkinPage(force = false) {
  const accountId = currentAccount() ? currentAccount().id : '';
  if (state.skinLoading && state.skinRequestAccountId === accountId && !force) return;
  const requestId = ++state.skinRequestId;
  state.skinRequestAccountId = accountId;
  state.skinLoading = true;
  state.skinError = '';
  if (!state.skinData || state.skinData.accountId !== accountId) state.skinData = null;
  render();
  try {
    const data = await api.getSkin(force);
    if (requestId !== state.skinRequestId || (currentAccount() ? currentAccount().id : '') !== accountId) return;
    if (!data || !data.ok) throw new Error(data && data.error || '读取皮肤失败');
    state.skinData = data;
    if (data && data.model) state.skinVariant = data.model === 'slim' ? 'slim' : 'steve';
  } catch (e) {
    if (requestId !== state.skinRequestId || (currentAccount() ? currentAccount().id : '') !== accountId) return;
    state.skinData = null;
    state.skinError = e.message || '读取皮肤失败';
  } finally {
    if (requestId === state.skinRequestId) {
      state.skinLoading = false;
      if (state.page === 'skins') render();
    }
  }
}

function drawSkinCanvas() {
  const canvas = $('skinCurrentCanvas');
  const accountId = currentAccount() ? currentAccount().id : '';
  const data = state.skinData && state.skinData.accountId === accountId ? state.skinData : null;
  const src = data && data.dataUrl || '../../assets/default-skin.png';
  if (!canvas || !src) return;
  const img = new Image();
  img.onload = () => {
    if (!canvas.isConnected || (currentAccount() ? currentAccount().id : '') !== accountId) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = 10;
    const legacy = img.naturalHeight === 32;
    const armWidth = !legacy && data && data.model === 'slim' ? 3 : 4;
    const armX = 40 - armWidth * scale;
    const part = (sx, sy, sw, sh, dx, dy, mirrored = false) => {
      ctx.save();
      if (mirrored) { ctx.translate(dx + sw * scale, dy); ctx.scale(-1, 1); }
      ctx.drawImage(img, sx, sy, sw, sh, mirrored ? 0 : dx, mirrored ? 0 : dy, sw * scale, sh * scale);
      ctx.restore();
    };
    part(8, 8, 8, 8, 40, 10);
    part(20, 20, 8, 12, 40, 90);
    part(44, 20, armWidth, 12, armX, 90);
    part(legacy ? 44 : 36, legacy ? 20 : 52, armWidth, 12, 120, 90, legacy);
    part(4, 20, 4, 12, 40, 210);
    part(legacy ? 4 : 20, legacy ? 20 : 52, 4, 12, 80, 210, legacy);
    const layers = state.skinLayers || {};
    if (layers.hat !== false) part(40, 8, 8, 8, 40, 10);
    if (!legacy && layers.jacket !== false) part(20, 36, 8, 12, 40, 90);
    if (!legacy && layers.sleeves !== false) {
      part(44, 36, armWidth, 12, armX, 90);
      part(52, 52, armWidth, 12, 120, 90);
    }
    if (!legacy && layers.pants !== false) {
      part(4, 36, 4, 12, 40, 210);
      part(4, 52, 4, 12, 80, 210);
    }
  };
  img.onerror = () => {
    if (!canvas.isConnected || !data || state.skinData !== data || data.isDefault) return;
    state.skinData = null;
    state.skinError = '皮肤图片无法解码，请刷新重试';
    if (state.page === 'skins') render();
  };
  img.src = src;
}

async function applyRecommendedSkin(file) {
  if (!file) return;
  try {
    toast('正在准备皮肤…');
    const res = await fetch('assets/skins/' + file + '.png');
    if (!res.ok) throw new Error('皮肤资源不存在');
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
    const out = await api.uploadSkin(dataUrl, state.skinVariant === 'slim' ? 'slim' : 'steve');
    if (!out.ok) throw new Error(out.error || '应用皮肤失败');
    state.skinData = out.skin;
    toast('皮肤已应用', 'success');
    render();
    setTimeout(drawSkinCanvas, 30);
  } catch (e) {
    toast(e.message || '应用皮肤失败', 'error');
  }
}

async function uploadLocalSkin(file) {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { toast('皮肤文件不能超过 2 MB', 'error'); return; }
  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('读取皮肤文件失败'));
      reader.readAsDataURL(file);
    });
    const out = await api.uploadSkin(dataUrl, state.skinVariant === 'slim' ? 'slim' : 'steve');
    if (!out.ok) throw new Error(out.error || '上传皮肤失败');
    state.skinData = out.skin;
    toast('本地皮肤已应用', 'success');
    render();
    setTimeout(drawSkinCanvas, 30);
  } catch (e) {
    toast(e.message || '上传皮肤失败', 'error');
  }
}

async function setCape(capeId) {
  try {
    const out = await api.setCape(capeId);
    if (!out.ok) throw new Error(out.error || '切换披风失败');
    state.skinData = out.skin;
    toast('披风已切换', 'success');
    render();
  } catch (e) { toast(e.message || '切换披风失败', 'error'); }
}

async function disableCape() {
  try {
    const out = await api.disableCape();
    if (!out.ok) throw new Error(out.error || '隐藏披风失败');
    state.skinData = out.skin;
    toast('已隐藏披风', 'success');
    render();
  } catch (e) { toast(e.message || '隐藏披风失败', 'error'); }
}

function settingOption(title, hint, controls) {
  return '<div class="option-row"><div class="option-info"><div class="option-title">' + esc(title) + '</div>' +
    (hint ? '<div class="option-hint">' + esc(hint) + '</div>' : '') + '</div><div class="option-control">' + controls + '</div></div>';
}

function pageSettings() {
  const c = state.config, java = state.java;
  const jvmGame = gameVersionOf(currentVersionId());
  const jvmPreset = window.EMCLJVM ? window.EMCLJVM.recommend(jvmGame) : null;
  const groups = [['game','游戏'],['runtime','Java 与内存'],['downloads','下载'],['appearance','外观'],['render','渲染'],['features','功能'],
    ...(isDeveloper() && c.featureDevTools !== false ? [['developer','开发者']] : []), ['about','关于']];
  const section = groups.some(([id]) => id === state.settingsSection) ? state.settingsSection : 'game';
  const toggle = (key, label) => '<label class="switch"><input type="checkbox" data-change="' + key + '" aria-label="' + label + '"' +
    (c[key] ? ' checked' : '') + '><span></span></label>';
  let content = '';
  if (section === 'game') content = '<h2 class="detail-title">游戏</h2>' +
    '<section class="settings-section"><div class="option-title">游戏目录</div><code class="path-value">' + esc(c.gameDir) + '</code>' +
    '<div class="inline-actions"><button class="btn btn-ghost" data-action="choose-dir">更改目录</button><button class="btn btn-ghost" data-action="open-dir">打开目录</button>' +
    '<button class="btn btn-ghost" data-action="import-folder">导入已有游戏</button></div></section>' +
    settingOption('版本隔离', '为每个版本使用独立的模组、存档和配置。', toggle('isolation','版本隔离')) +
    settingOption('启动后最小化', '游戏启动后收起启动器窗口。', toggle('closeAfterLaunch','启动后最小化')) +
    settingOption('启动日志', '查看游戏输出与错误信息。', '<button class="btn btn-ghost" data-action="goto-logs">查看日志</button>') +
    settingOption('存档快照', '为当前实例的存档创建快照并支持回滚；回滚前会自动备份当前存档。', '<button class="btn btn-soft" data-action="saves-open">管理存档快照</button>');
  if (section === 'runtime') {
    const javaState = java && java.ok ? 'Java ' + java.major + (java.tooOld ? ' · 需要 ' + java.required : ' · 已就绪') : '未检测到 Java';
    content = '<h2 class="detail-title">Java 与内存</h2><section class="settings-section"><div class="option-row no-rule"><div><div class="option-title">Java 运行时</div>' +
      '<div class="option-hint">' + esc(javaState) + '</div></div><div class="option-control">' +
      rowMenu('下载 Java', [25,21,17,8].map((major) => '<button data-action="download-java" data-major="' + major + '">Java ' + major + '</button>').join('')) + '</div></div>' +
      '<code class="path-value">' + esc(java && java.path || '自动选择可用的 Java') + '</code><div class="inline-actions">' +
      '<button class="btn btn-ghost" data-action="choose-java">手动选择</button><button class="btn btn-ghost" data-action="detect-java">重新检测</button></div></section>' +
      settingOption('最大内存', '游戏可使用的内存上限。', '<div class="memory-row"><input type="range" min="1024" max="16384" step="256" value="' + c.maxMemory +
        '" data-range="maxMemory" aria-label="最大内存"><output class="memory-value" id="maxMemoryLabel">' + c.maxMemory + ' MB</output></div>') +
      settingOption('最小内存', '游戏启动时分配的内存。', '<div class="memory-row"><input type="range" min="256" max="8192" step="256" value="' + c.minMemory +
        '" data-range="minMemory" aria-label="最小内存"><output class="memory-value" id="minMemoryLabel">' + c.minMemory + ' MB</output></div>') +
      '<details class="text-disclosure advanced-jvm"><summary>高级 JVM 设置</summary><div class="field"><label for="jvmArgs">额外 JVM 参数</label>' +
      '<input class="input" id="jvmArgs" value="' + esc(c.jvmArgs || '') + '" data-change="jvmArgs"></div>' +
      '<div class="field"><label for="gcSelect">垃圾回收器</label><select id="gcSelect" class="select" data-change="gc">' +
      ['G1GC','ZGC','SerialGC','ParallelGC',''].map((value) => '<option value="' + value + '"' + (c.gc === value ? ' selected' : '') + '>' +
        (value || '跟随 JVM 默认') + '</option>').join('') + '</select></div></details>' +
      (jvmPreset ? '<section class="settings-section jvm-preset"><div class="option-title">推荐 JVM 预设</div>' +
        '<div class="option-hint">' + esc(jvmPreset.reason) + '</div><div class="inline-actions">' +
        '<button class="btn btn-soft" data-action="apply-jvm-preset">应用推荐</button>' +
        '<span class="small">只修改内存、GC 与额外 JVM 参数，不更改 Java 路径</span></div></section>' : '');
  }
  if (section === 'downloads') content = '<h2 class="detail-title">下载</h2>' +
    settingOption('下载源', '版本清单与游戏文件的下载来源。', '<select class="select" data-change="downloadSource" aria-label="下载源">' +
      '<option value="bmclapi"' + (c.downloadSource === 'bmclapi' ? ' selected' : '') + '>BMCLAPI 镜像</option>' +
      '<option value="mojang"' + (c.downloadSource === 'mojang' ? ' selected' : '') + '>Mojang 官方</option></select>') +
    settingOption('网络代理', '可选。支持 http://、https://、socks5://；留空为直连。', '<div class="inline-actions"><input class="input" id="proxyInput" value="' + esc(c.proxyUrl || '') + '" placeholder="socks5://127.0.0.1:1080" style="min-width:220px"><button class="btn btn-soft" data-action="save-proxy">保存</button></div>') +
    (isDeveloper() ? settingOption('CurseForge', '管理资源下载所使用的密钥。', '<button class="btn btn-ghost" data-action="cf-key-manager">密钥管理</button>') : '');
  if (section === 'appearance') content = '<h2 class="detail-title">外观</h2>' +
    settingOption('外观模式', '深色模式会同步切换窗口、卡片和输入框。', '<select class="select" data-change="colorMode" aria-label="外观模式">' +
      [['light','浅色'],['dark','深色'],['system','跟随系统']].map(([id,label]) => '<option value="' + id + '"' + ((c.colorMode || 'light') === id ? ' selected' : '') + '>' + label + '</option>').join('') + '</select>') +
    settingOption('界面语言', '更改后重新加载界面。', '<select class="select" data-change="language" aria-label="界面语言" data-i18n-skip>' +
      [['zh-CN','简体中文'],['zh-TW','繁體中文'],['en-US','English'],['ja-JP','日本語'],['ko-KR','한국어'],['fr-FR','Français'],['ru-RU','Русский']].map(([id,label]) =>
        '<option value="' + id + '"' + ((c.language || 'zh-CN') === id ? ' selected' : '') + '>' + label + '</option>').join('') + '</select>') +
    settingOption('强调色', '', '<div class="swatches">' + ['#2F7FD1','#1F9D62','#8A5CD1','#D9891B','#D4517E'].map((color) =>
      '<button class="swatch ' + (c.accent.toLowerCase() === color.toLowerCase() ? 'active' : '') + '" style="background:' + color + '" data-action="set-theme" data-color="' + color +
      '" title="' + color + '" aria-label="' + color + '"></button>').join('') + '</div>') +
    settingOption('首页背景', '选择一张本地图片作为首页背景；不会上传到网络。', '<div class="inline-actions">' +
      '<button class="btn btn-soft" data-action="choose-background">选择图片</button>' +
      (c.backgroundImage ? '<button class="btn btn-ghost" data-action="clear-background">恢复默认</button>' : '') + '</div>') +
    settingOption('节日主页图片', '按本机日期自动切换节日图片，也可以固定选择一张。', '<div class="holiday-preset-grid">' +
      HOLIDAY_PRESETS.map((p) => {
        const selected = (c.homeBackgroundPreset || 'auto') === p.id && !c.backgroundImage;
        return '<button class="holiday-preset ' + (selected ? 'selected' : '') + '" data-action="set-home-background" data-preset="' + p.id + '">' +
          '<img src="' + p.image + '" alt=""><span>' + esc(p.label) + '</span></button>';
      }).join('') + '</div>');
  if (section === 'render') content = '<h2 class="detail-title">渲染辅助</h2>' +
    settingOption('当前图形', (state.glInfo && state.glInfo.renderer) || '未检测到 OpenGL', '<span class="small">' + esc((state.glInfo && state.glInfo.version) || '') + '</span>') +
    settingOption('OpenGL 兼容包', '适用于缺少 OpenGL 驱动的 Windows 设备，通过 DirectX 提供 OpenGL。', '<button class="btn btn-soft" data-action="render-helper-store">安装</button>') +
    settingOption('显卡驱动', '打开显卡驱动下载页面。', '<button class="btn btn-ghost" data-action="render-helper-driver">打开</button>') +
    settingOption('游戏 OpenGL 日志', '读取最近一次启动日志，查找 GL 上下文和驱动错误。', '<button class="btn btn-ghost" data-action="render-helper-log">分析</button>') +
    settingOption('Mesa3D 软件渲染', '实验性；需要系统已安装 Mesa3D。显卡不支持 OpenGL 时可尝试。', '<label class="switch"><input type="checkbox" data-change="mesaRenderer"' + (c.mesaRenderer ? ' checked' : '') + '><span></span></label>') +
    settingOption('Mesa3D 下载', '打开 Mesa3D Windows 构建发布页。', '<button class="btn btn-ghost" data-action="render-helper-mesa">打开</button>');

  if (section === 'features') content = '<h2 class="detail-title">功能管理</h2>' +
    settingOption('玩家类型', '用于推荐功能，不会限制你实际能玩的内容。', '<select class="select" data-change="playerType" aria-label="玩家类型">' +
      '<option value="">未设置</option>' +
      Object.entries(PLAYER_TYPES).map(([id, p]) => '<option value="' + id + '"' + (c.playerType === id ? ' selected' : '') + '>' + p.label + '</option>').join('') + '</select>') +
    settingOption('重新查看推荐', '按当前玩家类型重新勾选推荐功能。', '<button class="btn btn-soft" data-action="apply-player-recommend">查看推荐</button>') +
    settingOption('NBT 编辑器', '在侧栏显示 NBT 编辑器，用于查看和修改 level.dat / playerdata。关闭后入口隐藏，数据不会删除。', toggle('featureNbt', 'NBT 编辑器')) +
    settingOption('服务器工具', '显示本地服务器、RCON 和内网穿透入口。关闭后入口隐藏，已创建的服务器配置保留。', toggle('featureServers', '服务器工具')) +
    (isDeveloper() ? settingOption('开发者工具', '显示开发者设置和公告管理入口。', toggle('featureDevTools', '开发者工具')) : '') +
    settingOption('自动安装 Java 17', '首次启动需要 Java 时，自动下载并安装 Java 17。也可以随时在“Java 与内存”中手动安装其他版本。', toggle('autoInstallJava', '自动安装 Java 17')) +
    '<p class="form-footnote">功能开关默认开启。关闭只隐藏入口，不会卸载或删除游戏数据。</p>';
  if (section === 'developer') content = '<h2 class="detail-title">开发者</h2>' +
    developerDiagnosticsCard() + devUpdateCard() + announcerCard();
  if (section === 'about') content = '<h2 class="detail-title">EMCL</h2><p class="about-name">Enderman MineCraft Launcher</p>' +
    '<p class="section-meta">' + (isDeveloper() ? '开发者版本 · ' : '') + esc(displayVersion()) + '</p>' + updateSettingsCard() +
    '<div class="inline-actions"><button class="btn btn-ghost" data-action="open-url" data-url="' + OFFICIAL_URL + '">官网</button>' +
    '<button class="btn btn-ghost" data-action="open-repo">GitHub</button><button class="btn btn-ghost" data-action="open-feedback">反馈</button></div>' +
    '<details class="text-disclosure"><summary>版权与数据源</summary><p class="form-footnote">本应用与 Mojang Studios、Microsoft 无隶属关系。Minecraft 是 Mojang Studios 的商标。</p>' +
    '<p class="form-footnote">数据源：Mojang、BMCLAPI、Modrinth。图标：Tabler Icons（MIT）。</p></details>';
  return '<div class="settings-workspace"><nav class="settings-navigation" aria-label="设置分类">' +
    groups.map(([id,label]) => '<button class="settings-link ' + (section === id ? 'active' : '') + '" data-action="settings-section" data-value="' + id +
      '" aria-pressed="' + (section === id) + '">' + label + '</button>').join('') + '</nav><section class="settings-detail">' + content + '</section></div>';
}


/* ---------------- Logs ---------------- */

function nbtTypeLabel(tag) {
  if (!tag) return '未知';
  if (tag.type === 'compound') return 'Compound';
  if (tag.type === 'list') return 'List<' + ((tag.value && tag.value.type) || '?') + '>';
  const labels = {
    byte: 'Byte', short: 'Short', int: 'Int', long: 'Long', float: 'Float',
    double: 'Double', string: 'String', byteArray: 'ByteArray',
    intArray: 'IntArray', longArray: 'LongArray'
  };
  return labels[tag.type] || tag.type;
}

function nbtIsContainer(tag) {
  return !!tag && (tag.type === 'compound' || tag.type === 'list');
}

function nbtChildCount(tag) {
  if (!tag) return 0;
  if (tag.type === 'compound') return Object.keys(tag.value || {}).length;
  if (tag.type === 'list') return (tag.value && Array.isArray(tag.value.value)) ? tag.value.value.length : 0;
  return 0;
}

function nbtPathData(path) {
  return encodeURIComponent(JSON.stringify(path || []));
}

function nbtPathFromData(value) {
  try { return JSON.parse(decodeURIComponent(value || '[]')); } catch { return []; }
}

function nbtGetByPath(root, path) {
  let current = { type: 'compound', value: root.value };
  for (const key of path) {
    if (!current) return null;
    if (current.type === 'compound') current = current.value[key];
    else if (current.type === 'list') current = current.value.value[Number(key)];
    else return null;
  }
  return current || null;
}

function nbtLeafText(tag) {
  if (!tag) return '';
  if (tag.type === 'long') return Array.isArray(tag.value) ? tag.value.join(',') : String(tag.value);
  if (tag.type === 'longArray' && Array.isArray(tag.value)) {
    return tag.value.map((v) => Array.isArray(v) ? v.join(':') : String(v)).join(', ');
  }
  if (Array.isArray(tag.value)) return tag.value.map((v) => Array.isArray(v) ? v.join(',') : String(v)).join(', ');
  if (typeof tag.value === 'boolean') return tag.value ? '1' : '0';
  return String(tag.value == null ? '' : tag.value);
}

function nbtParseLeafValue(type, raw) {
  const text = String(raw == null ? '' : raw).trim();
  if (type === 'string') return text;
  if (type === 'byte' || type === 'short' || type === 'int') {
    const n = Number(text);
    if (!Number.isInteger(n)) throw new Error('请输入整数');
    return n;
  }
  if (type === 'long') {
    const parts = text.split(',').map((x) => Number(x.trim()));
    if (parts.length !== 2 || parts.some((x) => !Number.isInteger(x))) throw new Error('Long 需要 high,low 两个整数');
    return parts;
  }
  if (type === 'float' || type === 'double') {
    const n = Number(text);
    if (!Number.isFinite(n)) throw new Error('请输入数字');
    return n;
  }
  if (type === 'byteArray' || type === 'intArray' || type === 'longArray') {
    if (!text) return [];
    if (type === 'longArray') {
      return text.split(/[;,\s]+/).filter(Boolean).map((pair) => {
        const p = pair.split(':').map(Number);
        if (p.length !== 2 || p.some((x) => !Number.isInteger(x))) throw new Error('LongArray 每项写成 high:low');
        return p;
      });
    }
    const values = text.split(/[,\s]+/).filter(Boolean).map(Number);
    if (values.some((x) => !Number.isInteger(x))) throw new Error('数组只能包含整数');
    return values;
  }
  return text;
}

function nbtRenderNode(name, tag, path, depth, query) {
  if (!tag) return '';
  const q = String(query || '').trim().toLowerCase();
  const selfText = (String(name) + ' ' + nbtLeafText(tag) + ' ' + nbtTypeLabel(tag)).toLowerCase();
  const container = nbtIsContainer(tag);
  const childHtml = container ? nbtRenderChildren(tag, path, depth, query) : '';
  if (q && !selfText.includes(q) && !childHtml) return '';
  const encodedPath = nbtPathData(path);
  const indent = Math.min(depth, 10) * 16;
  if (!container) {
    const type = tag.type;
    const inputType = ['byte', 'short', 'int', 'float', 'double'].includes(type) ? 'number' : 'text';
    return '<div class="nbt-row" style="--nbt-indent:' + indent + 'px">' +
      '<span class="nbt-key">' + esc(name) + '</span>' +
      '<span class="nbt-type">' + esc(nbtTypeLabel(tag)) + '</span>' +
      '<input class="nbt-value-input" type="' + inputType + '" data-nbt-edit="' + encodedPath + '" data-nbt-type="' + esc(type) + '" value="' + esc(nbtLeafText(tag)) + '" spellcheck="false">' +
      (path.length ? '<button class="nbt-icon-btn" data-action="nbt-delete" data-path="' + encodedPath + '" title="删除">×</button>' : '') +
      '</div>';
  }
  const open = depth < 2 || !!q;
  const count = nbtChildCount(tag);
  return '<details class="nbt-node" ' + (open ? 'open' : '') + ' style="--nbt-indent:' + indent + 'px">' +
    '<summary class="nbt-summary">' +
    '<span class="nbt-key">' + esc(name) + '</span>' +
    '<span class="nbt-type">' + esc(nbtTypeLabel(tag)) + '</span>' +
    '<span class="nbt-count">' + count + ' 项</span>' +
    '<span class="nbt-node-actions">' +
    (path.length ? '<button class="nbt-icon-btn" data-action="nbt-rename" data-path="' + encodedPath + '" title="重命名">✎</button>' +
      '<button class="nbt-icon-btn" data-action="nbt-delete" data-path="' + encodedPath + '" title="删除">×</button>' : '') +
    '<button class="nbt-icon-btn" data-action="nbt-add" data-path="' + encodedPath + '" title="新增标签">+</button>' +
    '</span></summary>' + childHtml + '</details>';
}

function nbtRenderChildren(tag, path, depth, query) {
  if (tag.type === 'compound') {
    return Object.keys(tag.value || {}).map((key) => nbtRenderNode(key, tag.value[key], path.concat(key), depth + 1, query)).join('');
  }
  const list = tag.value && tag.value.value;
  if (!Array.isArray(list)) return '';
  const limit = 500;
  return list.slice(0, limit).map((child, index) => nbtRenderNode('[' + index + ']', child, path.concat(String(index)), depth + 1, query)).join('') +
    (list.length > limit ? '<div class="nbt-limit">列表超过 ' + limit + ' 项，仅显示前 ' + limit + ' 项；可先导出或使用 NBTExplorer 处理。</div>' : '');
}

function pageNbt() {
  if (!state.nbtPresetsLoaded && !state.nbtPresetsLoading) {
    state.nbtPresetsLoading = true;
    setTimeout(async () => {
      const res = await api.nbtPresets().catch(() => null);
      state.nbtPresets = res && res.ok ? res.files || [] : [];
      state.nbtPresetsLoading = false;
      state.nbtPresetsLoaded = true;
      if (state.page === 'nbt') render();
    }, 0);
  }
  const quick = state.nbtPresets.length
    ? state.nbtPresets.map((file) => '<button class="nbt-preset" data-action="nbt-open-path" data-path="' + esc(file.path) + '">' +
      '<span class="nbt-preset-icon">' + icon(file.kind === 'player' ? 'user' : 'layers', 17) + '</span>' +
      '<span><b>' + esc(file.label) + '</b><small>' + esc(file.path) + '</small></span></button>').join('')
    : '<div class="inline-note">' + (state.nbtPresetsLoading ? '正在读取当前存档…' : '当前游戏目录没有找到 level.dat 或 playerdata。') + '</div>';

  let editor = '';
  if (state.nbtFile) {
    const tree = state.nbtRoot ? nbtRenderNode('Root', state.nbtRoot, [], 0, state.nbtSearch) : '';
    editor = '<section class="card nbt-editor">' +
      '<div class="nbt-toolbar">' +
      '<div><div class="nbt-file-name">' + esc(state.nbtName || state.nbtFile) + '</div>' +
      '<div class="nbt-file-meta">' + (state.nbtCompressed ? 'GZip 压缩' : '未压缩') + ' · ' + esc(state.nbtType) + ' endian · ' + bytes(state.nbtSize) +
      (state.nbtDirty ? ' · <b class="nbt-dirty">有未保存修改</b>' : '') + '</div></div>' +
      '<div class="nbt-toolbar-actions">' +
      '<button class="btn btn-primary btn-sm" data-action="nbt-save"' + (state.nbtSaving ? ' disabled' : '') + '>' + (state.nbtSaving ? '保存中…' : '保存') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="nbt-restore">恢复备份</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="nbt-close">关闭</button>' +
      '</div></div>' +
      (state.nbtBackup ? '<div class="inline-note">上次保存备份：' + esc(state.nbtBackup) + '</div>' : '') +
      (state.nbtError ? '<p class="inline-error" role="alert">' + esc(state.nbtError) + '</p>' : '') +
      '<div class="nbt-search-box">' + icon('search', 15) + '<input id="nbtSearch" placeholder="搜索键名或值" value="' + esc(state.nbtSearch) + '" data-input="nbt-search"></div>' +
      '<div class="nbt-tree">' + (tree || '<div class="inline-note">没有匹配的 NBT 节点。</div>') + '</div>' +
      '<div class="nbt-tip">修改值后点“保存”。保存前会自动把原文件备份为 <code>.emcl.bak</code>；长数组可用 NBTExplorer 处理。</div>' +
      '</section>';
  } else {
    editor = '<section class="card nbt-empty"><div class="nbt-empty-icon">' + icon('layers', 30) + '</div>' +
      '<h2>打开一个 NBT 文件开始</h2>' +
      '<p>支持 <code>level.dat</code>、<code>playerdata/*.dat</code>、<code>.nbt</code>、<code>.schem</code>。<br>写入前会自动备份原文件，不会直接覆盖而没有退路。</p>' +
      '<div class="actions"><button class="btn btn-primary" data-action="nbt-open">选择 NBT 文件</button>' +
      '<a class="btn ghost" href="https://github.com/jaquadro/NBTExplorer/releases/download/v2.8.0-win/NBTExplorer-2.8.0.zip" data-action="open-url" data-url="https://github.com/jaquadro/NBTExplorer/releases/download/v2.8.0-win/NBTExplorer-2.8.0.zip">下载 NBTExplorer</a></div>' +
      '</section>';
  }

  return '<div class="nbt-page">' +
    '<section class="nbt-hero card"><div class="nbt-hero-copy">' +
    '<div class="badge">EMCL TOOLS · NBT</div>' +
    '<h1>NBT 编辑器</h1>' +
    '<p>直接浏览和修改存档数据。常用入口放在最前面，编辑区、备份和外部工具各自独立，不和普通设置混在一起。</p>' +
    '<div class="actions"><button class="btn btn-primary" data-action="nbt-open">打开 NBT 文件</button>' +
    (() => {
      const level = state.nbtPresets.find((f) => f.kind === 'world');
      return '<button class="btn ghost" data-action="' + (level ? 'nbt-open-path' : 'nbt-open') + '"' +
        (level ? ' data-path="' + esc(level.path) + '"' : '') + '>打开 level.dat</button>';
    })() +
    '<a class="btn ghost" href="https://github.com/jaquadro/NBTExplorer/releases/download/v2.8.0-win/NBTExplorer-2.8.0.zip" data-action="open-url" data-url="https://github.com/jaquadro/NBTExplorer/releases/download/v2.8.0-win/NBTExplorer-2.8.0.zip">下载 NBTExplorer</a></div>' +
    '</div><div class="nbt-hero-mark">' + icon('layers', 54) + '</div></section>' +
    '<div class="nbt-quick-grid">' +
    '<section class="card"><div class="nbt-section-head"><h2>快捷打开</h2><span class="nbt-muted">当前游戏目录</span></div>' +
    '<div class="nbt-presets">' + quick + '</div></section>' +
    '<section class="card"><div class="nbt-section-head"><h2>外部工具</h2><span class="nbt-muted">可选</span></div>' +
    '<p class="nbt-muted">需要 region/区块级编辑时，使用 NBTExplorer。EMCL 内置编辑器只处理单个 NBT 文件，避免误改 .mca 区块。</p>' +
    '<a class="btn ghost" href="https://github.com/jaquadro/NBTExplorer/releases/download/v2.8.0-win/NBTExplorer-2.8.0.zip" data-action="open-url" data-url="https://github.com/jaquadro/NBTExplorer/releases/download/v2.8.0-win/NBTExplorer-2.8.0.zip">打开 NBTExplorer 下载页</a></section>' +
    '</div>' + editor + '</div>';
}

async function openNbtFile(filePath) {
  state.nbtLoading = true;
  state.nbtError = '';
  render();
  const res = filePath ? await api.nbtRead(filePath) : await api.nbtPick();
  state.nbtLoading = false;
  if (!res || !res.ok) {
    if (res && res.canceled) { render(); return; }
    state.nbtError = (res && res.error) || '读取 NBT 失败';
    render();
    return;
  }
  state.nbtFile = res.file;
  state.nbtName = res.name;
  state.nbtRoot = res.root;
  state.nbtType = res.type || 'big';
  state.nbtCompressed = !!res.compressed;
  state.nbtSize = res.size || 0;
  state.nbtDirty = false;
  state.nbtBackup = '';
  state.nbtSearch = '';
  render();
}

async function saveNbtFile() {
  if (!state.nbtFile || !state.nbtRoot) return;
  state.nbtSaving = true;
  state.nbtError = '';
  render();
  const res = await api.nbtSave(state.nbtFile, state.nbtRoot, state.nbtType, state.nbtCompressed);
  state.nbtSaving = false;
  if (!res || !res.ok) {
    state.nbtError = (res && res.error) || '保存失败';
    render();
    toast(state.nbtError, 'error');
    return;
  }
  state.nbtDirty = false;
  state.nbtBackup = res.backup || '';
  state.nbtSize = res.size || state.nbtSize;
  toast('NBT 已保存' + (res.backup ? '，原文件已备份' : ''), 'success');
  render();
}

async function restoreNbtBackup() {
  if (!state.nbtFile) return;
  if (!confirm('用 .emcl.bak 覆盖当前 NBT 文件？当前未保存修改会丢失。')) return;
  const res = await api.nbtRestore(state.nbtFile);
  if (!res || !res.ok) { toast((res && res.error) || '恢复失败', 'error'); return; }
  toast('已恢复备份，正在重新读取', 'success');
  await openNbtFile(state.nbtFile);
}

function nbtParentOf(path) {
  if (!state.nbtRoot || !path.length) return null;
  return nbtGetByPath(state.nbtRoot, path.slice(0, -1));
}

async function deleteNbtPath(path) {
  const parent = nbtParentOf(path);
  const key = path[path.length - 1];
  if (!parent) return;
  if (!confirm('删除这个 NBT 标签？保存前仍可关闭文件放弃修改。')) return;
  if (parent.type === 'compound') delete parent.value[key];
  else if (parent.type === 'list') parent.value.value.splice(Number(key), 1);
  else return;
  state.nbtDirty = true;
  render();
}

async function renameNbtPath(path) {
  const parent = nbtParentOf(path);
  const key = path[path.length - 1];
  if (!parent || parent.type !== 'compound') { toast('只有 Compound 下的键可以重命名', 'error'); return; }
  const next = prompt('新的键名', key);
  if (next == null) return;
  const name = String(next).trim();
  if (!name) return;
  if (name !== key && Object.prototype.hasOwnProperty.call(parent.value, name)) {
    toast('同名键已存在', 'error');
    return;
  }
  const tag = parent.value[key];
  delete parent.value[key];
  parent.value[name] = tag;
  state.nbtDirty = true;
  render();
}

async function addNbtTag(path) {
  const parent = nbtGetByPath(state.nbtRoot, path);
  if (!parent) return;
  if (parent.type === 'list') {
    parent.value.value.push({ type: 'string', value: '' });
    state.nbtDirty = true;
    render();
    return;
  }
  if (parent.type !== 'compound') { toast('只能在 Compound 或 List 下新增', 'error'); return; }
  const key = prompt('新增标签名', 'NewTag');
  if (key == null) return;
  const name = String(key).trim();
  if (!name) return;
  if (Object.prototype.hasOwnProperty.call(parent.value, name)) { toast('同名键已存在', 'error'); return; }
  parent.value[name] = { type: 'string', value: '' };
  state.nbtDirty = true;
  render();
}

function pageLogs() {
  const lines = state.logLines.length ? state.logLines : state.latestLog ? state.latestLog.split(/\r?\n/).map((text) => ({level:'out',text})) : [];
  const diagnosis = window.EMCLDiagnose ? window.EMCLDiagnose.diagnoseLines(lines) : null;
  const diagnosisHtml = diagnosis
    ? '<div class="diagnosis-banner" role="status"><div class="diagnosis-mark">!</div><div class="diagnosis-copy"><b>' + esc(diagnosis.title) + '</b><span>' + esc(diagnosis.hint) + '</span></div></div>'
    : '';
  return '<div class="log-workspace">' + diagnosisHtml + '<div class="section-toolbar log-toolbar"><span class="log-file" title="' + esc(state.launchLogFile || '') + '">' +
    esc(state.launchLogFile || '当前启动日志') + '</span><div class="spacer"></div>' +
    '<button class="btn btn-ghost" data-action="copy-log">复制</button><button class="btn btn-ghost" data-action="refresh-log">刷新</button>' +
    rowMenu('更多', '<button data-action="open-logs">打开日志目录</button><button data-action="open-feedback">提交错误</button>' +
      '<button class="danger-text" data-action="clear-log">清空日志</button>') + '</div>' +
    '<div class="log-viewer"><div class="log-box" id="logBox" role="log" aria-label="启动日志" tabindex="0">' + lines.map((line) =>
      '<span class="log-line ' + (line.level === 'err' || line.level === 'error' ? 'err' : 'out') + '">' + esc(line.text) + '</span>').join('') + '</div>' +
      (!lines.length ? '<div class="log-empty">暂无日志<span>启动游戏后，输出会显示在这里。</span></div>' : '') + '</div></div>';
}


/* ---------------- Actions ---------------- */

async function handleAction(action, el) {
  const dataset = el.dataset || {};
  switch (action) {
    case 'apply-jvm-preset': {
      const preset = window.EMCLJVM ? window.EMCLJVM.recommend(gameVersionOf(currentVersionId())) : null;
      if (!preset) { toast('无法识别当前 Minecraft 版本，未应用预设', 'error'); break; }
      try {
        const res = await api.patchConfig({ maxMemory: preset.maxMemory, minMemory: preset.minMemory, gc: preset.gc, jvmArgs: preset.jvmArgs });
        state.config = Object.assign({}, state.config, {
          maxMemory: preset.maxMemory, minMemory: preset.minMemory, gc: preset.gc, jvmArgs: preset.jvmArgs
        }, (res && res.config) || {});
        toast('已应用推荐：Java ' + preset.javaMajor + ' / ' + preset.maxMemory + ' MB / ' + preset.gc, 'success');
        render();
      } catch (e) {
        toast('应用预设失败：' + (e.message || '未知错误'), 'error');
      }
      break;
    }
    case 'settings-section':
      state.settingsSection = dataset.value;
      render();
      $('content').scrollTop = 0;
      break;
    case 'add-account-view':
      state.accountAdding = true;
      accountError = '';
      render();
      break;
    case 'inspect-account':
      state.accountInspectId = dataset.id;
      state.accountAdding = false;
      render();
      break;
    case 'download-section':
      state.downloadTab = dataset.value === 'versions' ? 'versions' : 'resources';
      if (dataset.value === 'versions') {
        render();
        if (!state.manifest && !state.manifestLoading) await loadManifest(false);
      } else {
        state.resourceKind = dataset.value;
        state.resourceHits = [];
        state.resourceError = '';
        state.resourceFallback = false;
        state.contentData = null;
        state.categoryRecommendKey = '';
        render();
        if (dataset.value === 'recommend') await loadRecommendations(false);
        else {
          await loadContent();
          await loadCategoryRecommendations(true);
        }
      }
      render();
      break;
    case 'goto':
      if (dataset.tab) state.downloadTab = dataset.tab;
      setPage(dataset.page);
      break;
    case 'download-tab':
      state.downloadTab = dataset.value;
      if (dataset.value === 'resources') {
        if (state.resourceKind === 'recommend') loadRecommendations(false).then(render).catch(() => {});
        else {
          loadContent().then(render).catch(() => {});
          loadCategoryRecommendations(false).then(render).catch(() => {});
        }
      } else if (!state.manifest && !state.manifestLoading) {
        loadManifest(false).catch(() => {});
      }
      render();
      break;
    case 'launcher-center': showLauncherCenter(); break;
    case 'open-version-picker':
      state.pickerQuery = '';
      setPage('versionPicker');
      $('pickerSearch')?.focus();
      break;
    case 'picker-back': setPage('home'); document.querySelector('[data-action="open-version-picker"]')?.focus(); break;
    case 'pick-version':
      await selectVersion(dataset.id);
      setPage('home');
      document.querySelector('[data-action="open-version-picker"]')?.focus();
      break;
    case 'goto-accounts': setPage('accounts'); break;
    case 'goto-logs': setPage('logs'); break;
    case 'goto-versions': setPage('versions'); break;
    case 'goto-modpacks': setPage('modpacks'); break;
    case 'goto-resources-modpack': state.resourceKind = 'modpack'; state.downloadTab = 'resources'; setPage('resources'); break;
    case 'copy-error': await copyErrorInfo(); break;
    case 'email-error': await emailErrorInfo(); break;
    case 'open-url': {
      const res = await api.openExternal(dataset.url);
      if (res && res.ok === false) toast(res.error || '无法打开链接', 'error');
      break;
    }
    case 'choose-player-type':
      onboardingPlayerType = dataset.type || 'vanilla';
      showRecommendedFeatures(onboardingPlayerType);
      break;
    case 'apply-player-recommend':
      if (!state.config.playerType) showPlayerTypeSetup();
      else { onboardingPlayerType = state.config.playerType; showRecommendedFeatures(onboardingPlayerType); }
      break;
    case 'player-type-finish': await finishPlayerTypeSetup(); break;
    case 'first-run-finish': await finishFirstRunSetup(); break;
    case 'choose-background': {
      const res = await api.chooseBackground();
      if (!res || !res.ok) { toast((res && res.error) || '选择背景失败', 'error'); break; }
      const saved = await api.patchConfig({ backgroundImage: res.path });
      state.config = saved.config;
      render();
      toast('首页背景已更新', 'success');
      break;
    }
    case 'clear-background': {
      await api.clearBackground();
      const saved = await api.patchConfig({ backgroundImage: '' });
      state.config = saved.config;
      render();
      toast('已恢复默认背景', 'success');
      break;
    }
    case 'set-home-background': {
      const saved = await api.patchConfig({ homeBackgroundPreset: dataset.preset || 'auto', backgroundImage: '' });
      state.config = saved.config;
      render();
      toast(dataset.preset === 'auto' ? '节日图片将自动跟随日期' : '首页图片已更新', 'success');
      break;
    }
    case 'save-proxy': {
      const input = document.getElementById('proxyInput');
      const res = await api.setProxy(input ? input.value.trim() : '');
      if (!res || !res.ok) { toast((res && res.error) || '代理设置失败', 'error'); break; }
      state.config.proxyUrl = input ? input.value.trim() : '';
      toast('代理设置已保存', 'success');
      break;
    }
    case 'nbt-open': await openNbtFile(); break;
    case 'nbt-open-path': await openNbtFile(dataset.path); break;
    case 'nbt-save': await saveNbtFile(); break;
    case 'nbt-restore': await restoreNbtBackup(); break;
    case 'nbt-close':
      state.nbtFile = ''; state.nbtName = ''; state.nbtRoot = null; state.nbtDirty = false;
      state.nbtBackup = ''; state.nbtError = ''; state.nbtSearch = '';
      render();
      break;
    case 'nbt-delete': await deleteNbtPath(nbtPathFromData(dataset.path)); break;
    case 'nbt-rename': await renameNbtPath(nbtPathFromData(dataset.path)); break;
    case 'nbt-add': await addNbtTag(nbtPathFromData(dataset.path)); break;
    case 'skin-refresh': await loadSkinPage(true); break;
    case 'skin-apply': await applyRecommendedSkin(dataset.file); break;
    case 'skin-cape': await setCape(dataset.id); break;
    case 'skin-cape-off': await disableCape(); break;
    case 'skin-upload': $('skinFileInput') && $('skinFileInput').click(); break;
    case 'save-version-name': await confirmVersionName(); break;
    case 'enable-software-render': {
      await api.patchConfig({ softwareRenderer: true });
      state.config.softwareRenderer = true;
      try { await api.relaunch(); } catch { toast('已开启软件渲染，请手动重启启动器'); }
      break;
    }
    case 'open-gl-continue': {
      const pending = state.pendingOpenGLLaunch;
      state.pendingOpenGLLaunch = null;
      closeModal();
      if (pending) await doLaunch(pending.versionId, pending.accountId, { ...(pending.options || {}), skipOpenGL: true });
      break;
    }
    case 'render-helper-store': {
      const res = await api.openExternal('https://apps.microsoft.com/detail/9NQPSL29BFFF');
      if (res && res.ok === false) toast(res.error || '无法打开 Microsoft Store', 'error');
      break;
    }
    case 'render-helper-driver': await api.openExternal('https://www.google.com/search?q=' + encodeURIComponent('update graphics driver OpenGL')); break;
    case 'render-helper-mesa': await api.openExternal('https://github.com/pal1000/mesa-dist-win/releases'); break;
    case 'render-helper-log': await analyzeRenderLog(); break;
    case 'launch': await doLaunch(); break;
    case 'launch-with-account':
      closeModal();
      await doLaunch(dataset.version, dataset.id);
      break;
    case 'stop': await doStop(); break;
    case 'vtab':
      state.versionTab = dataset.value;
      if (dataset.value === 'online' && !state.manifest && !state.manifestLoading) await loadManifest(false);
      render();
      break;
    case 'version-filter': state.versionFilter = dataset.value; render(); break;
    case 'refresh-manifest': await loadManifest(true); break;
    case 'install-options': openInstallOptions(dataset.id, dataset.url); break;
    case 'install-version': await installVersion(dataset.id, dataset.url); break;
    case 'choose-loader': {
      if (dataset.loader === 'optifine') { await openOptifinePicker(dataset.id, dataset.url); break; }
      const shaderSelect = $('installShaderType');
      const shaderType = shaderSelect ? shaderSelect.value : '';
      const shaderVersion = $('installShaderVersion') ? $('installShaderVersion').value : '';
      if (shaderType === 'optifine' && dataset.loader !== 'vanilla' && dataset.loader !== 'forge') {
        toast('OptiFine 只能与原版或 Forge 一起安装', 'error');
        break;
      }
      await openLoaderVersionPicker(dataset.id, dataset.url, dataset.loader, !!shaderType, shaderType, shaderVersion);
      break;
    }
    case 'confirm-optifine-install': {
      const select = $('optifineVersionSelect');
      const patch = select ? select.value : '';
      await installOptifineVersion(dataset.id, dataset.url, patch);
      break;
    }
    case 'confirm-loader-install': {
      const select = $('loaderVersionSelect');
      const loaderVersion = select ? select.value : '';
      await installVersionWithLoader(dataset.id, dataset.url, dataset.loader,
        dataset.shader === '1', dataset.shaderType || '', loaderVersion, dataset.shaderVersion || '');
      break;
    }
    case 'install-version-loader': {
      const shaderSelect = $('installShaderType');
      const shaderType = shaderSelect ? shaderSelect.value : '';
      const loaderVersion = $('installLoaderVersion') ? $('installLoaderVersion').value.trim() : '';
      const shaderVersion = $('installShaderVersion') ? $('installShaderVersion').value : '';
      await installVersionWithLoader(dataset.id, dataset.url, dataset.loader, !!shaderType, shaderType, loaderVersion, shaderVersion);
      break;
    }
    case 'repair-version': await repairVersion(dataset.id); break;
    case 'auto-repair-all': await autoRepairAll(); break;
    case 'launch-version': await doLaunch(dataset.id); break;
    case 'select-version': await selectVersion(dataset.id); break;
    case 'rename-version':
      askVersionName('给版本起名', versionLabel(dataset.id), async (name) => {
        if (name) await setVersionName(dataset.id, name);
        render();
      });
      break;
    case 'loader-modal': openLoaderModal(dataset.id); break;
    case 'install-loader': await installLoader(dataset.type, dataset.mc); break;
    case 'open-version-dir': await api.openPath(dataset.path); break;
    case 'import-folder': await importFolder(); break;
    case 'import-modpack': await importModpack(); break;
    case 'resource-source':
      await selectResourceSource(dataset.source);
      break;
    case 'save-curseforge-key':
      await saveCurseForgeKey();
      break;
    case 'cf-key-manager':
      openCurseForgeKeyManager();
      break;
    case 'cf-export-key':
      await exportCurseForgeKey();
      break;
    case 'cf-import-key':
      await importCurseForgeKey();
      break;
    case 'cf-read-clipboard':
      await readCurseForgeClipboard();
      break;
    case 'cf-save-proxy':
      await saveCurseForgeProxy();
      break;
    case 'rkind':
      state.resourceKind = dataset.kind;
      state.resourceHits = [];
      state.resourceError = '';
      state.resourceFallback = false;
      state.resourceSearching = false;
      state.contentData = null;
      if (state.resourceKind === 'recommend') await loadRecommendations(true);
      else await loadContent();
      render();
      break;
    case 'search-resources': await doSearch(); break;
    case 'install-resource': await installResource(dataset.project); break;
    case 'install-recommend': await installRecommendation(dataset.slug); break;
    case 'install-category-recommend': await installCategoryRecommendation(dataset.project, dataset.kind); break;
    case 'refresh-category-recommend': await loadCategoryRecommendations(true); break;
    case 'more-recommend': state.recommendLimit += 30; render(); break;
    case 'refresh-recommend': await loadRecommendations(true); render(); break;
    case 'toggle-content': await toggleContent(dataset.kind, dataset.path, dataset.enabled === '1'); break;
    case 'remove-content': await removeContent(dataset.kind, dataset.path, dataset.name); break;
    case 'refresh-content': await loadContent(); render(); break;
    case 'import-local-content': await importLocalContent(); break;
    case 'mods-refresh': await loadMods(true); break;
    case 'mods-open-dir':
      if (state.modsData && state.modsData.dir) await api.openPath(state.modsData.dir);
      break;
    case 'mods-import': {
      const vid = state.modsVersionId || currentVersionId();
      if (!vid) { toast('请先选择一个版本', 'error'); break; }
      const result = await api.importContent('mod', vid, '');
      if (!result.ok) { toast(result.error || '导入失败', 'error'); break; }
      if (!result.canceled) {
        toast('已导入 ' + result.files.length + ' 个模组', 'success');
        await loadMods(true);
      }
      break;
    }
    case 'mods-enable-all':
    case 'mods-disable-all': {
      const enableAll = dataset.action === 'mods-enable-all';
      if (!confirm((enableAll ? '启用' : '禁用') + '当前实例的全部模组？')) break;
      const vid = state.modsVersionId || currentVersionId();
      if (!vid) { toast('请先选择一个版本', 'error'); break; }
      const res = await api.setAllContent('mod', vid, enableAll);
      if (!res.ok) toast(res.error || '操作失败', 'error');
      else {
        toast((enableAll ? '已启用 ' : '已禁用 ') + res.changed + ' 个模组', 'success');
        await loadMods(true);
      }
      break;
    }
    case 'mods-toggle': {
      const res = await api.toggleContent('mod', dataset.path, dataset.enabled === '1');
      if (!res.ok) toast(res.error || '操作失败', 'error');
      else await loadMods(true);
      break;
    }
    case 'mods-remove': {
      if (!confirm('删除模组“' + dataset.name + '”？')) break;
      const res = await api.removeContent('mod', dataset.path);
      if (!res.ok) toast(res.error || '删除失败', 'error');
      else await loadMods(true);
      break;
    }
    case 'check-content-updates': await checkContentUpdates(); break;
    case 'toggle-content-lock': {
      const vid = state.resourceVersionId || currentVersionId();
      const wantLock = dataset.locked === '1';
      const r = await api.setContentLock(vid, dataset.kind, dataset.file, wantLock);
      if (!r || !r.ok) { toast('操作失败：' + ((r && r.error) || '未知错误'), 'error'); break; }
      toast(wantLock ? '已锁定当前版本，检查更新时会跳过' : '已解除版本锁定', 'success');
      await checkContentUpdates();
      break;
    }
    case 'update-content': await runContentUpdate(dataset); break;
    case 'account-mode': accountMode = dataset.value || 'microsoft'; state.accountAdding = true; accountError = ''; render(); break;
    case 'login-offline': await loginOffline(); break;
    case 'login-ms': await loginMicrosoft(); break;
    case 'login-third': await loginThird(); break;
    case 'select-account': await selectAccount(dataset.id); break;
    case 'remove-account': await removeAccount(dataset.id); break;
    case 'developer-account-save': await saveDeveloperAccount(); break;
    case 'developer-account-remove': await removeDeveloperAccount(); break;
    case 'refresh-account': await refreshAccount(dataset.id); break;
    case 'open-feedback': openFeedbackModal(); break;
    case 'open-holiday': setPage('holiday'); break;
    case 'add-local-server': await addLocalServer(); break;
    case 'save-local-server': await saveLocalServer(); break;
    case 'create-server-wizard': await openServerWizard(); break;
    case 'choose-server-wizard-dir': await chooseServerWizardDir(); break;
    case 'create-server-from-wizard': await createServerFromWizard(); break;
    case 'add-remote-server': openRemoteServerModal(); break;
    case 'save-remote-server': await saveRemoteServer(); break;
    case 'select-server':
      state.serverId = dataset.id;
      state.serverLogs = [];
      await loadServers();
      await refreshServerStatus();
      break;
    case 'start-server': await serverAction('serverStart', dataset.id); break;
    case 'server-stop-restart': {
      const id = state.serverRestartId;
      state.serverRestartId = null;
      closeModal();
      if (!id) break;
      const stop = await api.serverStopExisting(id);
      if (!stop.ok) { toast(stop.error || '停止旧服务端失败', 'error'); break; }
      await serverAction('serverStart', id);
      break;
    }
    case 'stop-server': await serverAction('serverStop', dataset.id); break;
    case 'backup-server': {
      const r = await api.serverBackup(dataset.id);
      toast(r.ok ? '备份完成：' + r.path : (r.error || '备份失败'), r.ok ? 'success' : 'error');
      break;
    }
    case 'remove-server':
      if (!confirm('删除这个服务器配置？不会删除服务端文件。')) break;
      await api.serverRemove(dataset.id);
      state.serverId = '';
      await loadServers();
      break;
    case 'send-server-command': await sendServerCommand(); break;
    case 'launch-anyway': {
      const pending = state.pendingLaunch;
      state.pendingLaunch = null;
      state.pendingMismatch = [];
      state.skipModCheckOnce = true;
      closeModal();
      if (pending) await doLaunch(pending.id, pending.accountId);
      break;
    }
    case 'disable-mismatched-mods': {
      const pending = state.pendingLaunch;
      const names = state.pendingMismatch || [];
      if (!pending || !names.length) { closeModal(); break; }
      const res = await api.disableMods(pending.id, names);
      state.pendingLaunch = null;
      state.pendingMismatch = [];
      closeModal();
      if (!res.ok) { toast(res.error || '禁用失败', 'error'); break; }
      toast('已禁用 ' + res.disabled.length + ' 个不匹配模组', 'success');
      await doLaunch(pending.id, pending.accountId);
      break;
    }
    case 'fill-server-command': {
      const input = $('serverCommand');
      if (input) { input.value = dataset.command || ''; input.focus(); }
      break;
    }
    case 'download-console': {
      const r = await api.serverSaveConsole(dataset.id);
      if (r && r.ok) toast('控制台信息已保存：' + r.path, 'success');
      else if (r && !r.canceled) toast(r.error || '保存失败', 'error');
      break;
    }
    case 'server-properties': await openServerProperties(dataset.id); break;
    case 'save-server-properties': await saveServerProperties(); break;
    case 'server-players': await openServerPlayers(dataset.id); break;
    case 'server-player-whitelist-add': await serverPlayerAction('whitelistAdd'); break;
    case 'server-player-whitelist-remove': await serverPlayerAction('whitelistRemove'); break;
    case 'server-player-op': await serverPlayerAction('op'); break;
    case 'server-backups': await openServerBackups(dataset.id); break;
    case 'restore-backup': await restoreServerBackup(dataset.id, dataset.name); break;
    case 'server-analyze': await openServerAnalyze(dataset.id); break;
    case 'server-recommend': await openServerRecommend(dataset.type || 'survival'); break;
    case 'recommend-type': await openServerRecommend(dataset.type); break;
    case 'copy-server-address': await copyServerAddress(dataset.address); break;
    case 'install-mcsm': await installMcsm(); break;
    case 'open-tunnel': await openTunnelPanel(); break;
    case 'tunnel-start': await startTunnel(); break;
    case 'tunnel-stop': await stopTunnel(); break;
    case 'tunnel-dashboard': await api.tunnelDashboard(); break;
    case 'open-mcsm': await openMcsmPanel(); break;
    case 'mcsm-start': await mcsmAction('mcsmStart'); break;
    case 'mcsm-stop': await mcsmAction('mcsmStop'); break;
    case 'mcsm-open': await api.mcsmOpen(); break;
    case 'mcsm-install': await runMcsmInstall(dataset.mode, dataset.distro); break;
    case 'server-java': await openServerJava(dataset.id); break;
    case 'pick-server-java': {
      const input = $('serverJavaPath');
      if (input) input.value = dataset.path || '';
      break;
    }
    case 'save-server-java': await saveServerJava(); break;
    case 'download-server-java': await downloadServerJava(dataset.major); break;
    case 'server-ssh': openServerSsh(dataset.id); break;
    case 'edit-remote': await openRemoteEdit(dataset.id); break;
    case 'save-remote-edit': await saveRemoteEdit(dataset.id); break;
    case 'test-remote-ssh': await testRemoteSsh(dataset.id); break;
    case 'refresh-remote-log': await refreshServerStatus(); break;
    case 'run-server-ssh': await runServerSsh(); break;
    case 'copy-feedback': await copyFeedbackReport(); break;
    case 'submit-feedback': await submitFeedback(); break;
    case 'choose-dir': await chooseGameDir(); break;
    case 'open-dir': await api.openPath(state.config.gameDir); break;
    case 'choose-java': await chooseJava(); break;
    case 'detect-java': await detectJava(); break;
    case 'download-java': await downloadJava(Number(dataset.major)); break;
    case 'set-theme': await setTheme(dataset.color); break;
    case 'open-logs': await openLogs(); break;
    case 'copy-log': await copyLog(); break;
    case 'clear-log':
      if (!confirm('清空所有启动日志？此操作不会删除游戏文件。')) break;
      try {
        const res = await api.clearLogs();
        if (!res.ok) { toast(res.error || '清空日志失败', 'error'); break; }
        state.logLines = [];
        state.latestLog = '';
        state.launchLogFile = '';
        render();
        toast('日志已清空' + (res.failed ? '（' + res.failed + ' 个文件正被占用）' : ''), res.failed ? 'error' : 'success');
      } catch (e) { toast(e.message || '清空日志失败', 'error'); }
      break;
    case 'refresh-log': await loadLatestLog(); render(); break;
    case 'check-update': await checkForUpdates(true); break;
    case 'dev-check-update': await checkDevUpdate(true); break;
    case 'dev-install-update': state.devUpdateBusy = true; render(); try { const r = await api.devUpdateInstall(state.devUpdate); if (!r.ok) throw new Error(r.error || '更新失败'); } catch (e) { toast(e.message, 'error'); state.devUpdateBusy = false; render(); } break;
    case 'dev-submit-update': openDevSubmitUpdateModal(); break;
    case 'dev-submit-update-confirm': await submitDevUpdate(); break;
    case 'dev-load-diagnostics': await loadDeveloperDiagnostics(); break;
    case 'dev-check-network': await runDeveloperNetworkCheck(); break;
    case 'dev-copy-diagnostics':
      try { await api.copyText(diagnosticsText()); toast('诊断信息已复制', 'success'); }
      catch (e) { toast(e.message || '复制失败', 'error'); }
      break;
    case 'dev-open-data':
      if (state.devDiagnostics && state.devDiagnostics.dataDir) await api.openPath(state.devDiagnostics.dataDir);
      else { await loadDeveloperDiagnostics(); if (state.devDiagnostics) await api.openPath(state.devDiagnostics.dataDir); }
      break;
    case 'dev-safe-relaunch':
      if (!confirm('以安全模式重新启动 EMCL？')) break;
      await api.devSafeRelaunch();
      break;
    case 'dev-reset-onboarding':
      if (!confirm('重置首次启动引导和玩家类型选择？')) break;
      try { await api.devResetOnboarding(); toast('首次引导已重置，重启后生效', 'success'); }
      catch (e) { toast(e.message || '重置失败', 'error'); }
      break;
    case 'refresh-all':
      await refreshAll();
      if (document.querySelector('.launcher-center') && !state.noticeOpenId) showLauncherCenter();
      break;
    case 'show-update': showUpdateModal(); break;
    case 'download-update': await downloadUpdateFromApp(); break;
    case 'open-update': await openUpdate(); break;
    case 'open-repo': await openOfficialRepo(); break;
    case 'mark-notices-read':
      await markAnnouncementsSeen();
      if (document.querySelector('.launcher-center')) showLauncherCenter();
      break;
    case 'open-announcement': await openAnnouncement(dataset.id); break;
    case 'notice-dismiss':
      if (Date.now() - state.noticeOpenedAt < 1200) break;
      await dismissNotice();
      break;
    case 'notice-view-all':
      if (Date.now() - state.noticeOpenedAt < 1200) break;
      await viewAllNotices();
      break;
    case 'open-notice-url': await openNoticeUrl(); break;
    case 'compose-local-announcement': openLocalAnnouncementComposer(); break;
    case 'save-local-announcement': await saveLocalAnnouncement(); break;
    case 'delete-local-announcement': await deleteLocalAnnouncement(dataset.id); break;
    case 'configure-announcer-token': openAnnouncerTokenModal(); break;
    case 'save-announcer-token': await saveAnnouncerToken(); break;
    case 'clear-announcer-token': await clearAnnouncerToken(); break;
    case 'compose-remote-announcement': openRemoteAnnouncementComposer(); break;
    case 'publish-remote-announcement': await publishRemoteAnnouncement(); break;
    case 'delete-remote-announcement': await deleteRemoteAnnouncement(dataset.id); break;
    case 'refresh-remote-announcements': await refreshRemoteAnnouncements(); break;
    case 'export-lock': {
      const versionId = currentVersionId();
      if (!versionId) { toast('请先选择版本', 'error'); break; }
      const r = await api.exportLock(versionId);
      if (r && r.ok) toast('锁文件已导出：' + r.file, 'success');
      else toast('导出失败：' + ((r && r.error) || '未知错误'), 'error');
      break;
    }
    case 'verify-lock': {
      const versionId = currentVersionId();
      if (!versionId) { toast('请先选择版本', 'error'); break; }
      const r = await api.verifyLock(versionId);
      if (!r || r.canceled) break;
      if (!r.ok) { toast('校验失败：' + ((r && r.error) || '未知错误'), 'error'); break; }
      const s = r.summary || { changed: 0, missing: 0, extra: 0 };
      if (!s.changed && !s.missing && !s.extra) {
        toast('锁文件与当前实例一致', 'success');
        break;
      }
      const group = (title, items, cls) => !items.length ? '' : '<div class="preflight-row ' + cls + '"><b>' + title + '（' + items.length + '）</b><span>' +
        items.map((it) => esc(it.label + '：' + it.file)).join('<br>') + '</span></div>';
      openModal({
        title: '锁文件校验结果',
        desc: '与锁文件相比，当前实例存在以下差异；请确认是预期的模组/资源包变更。',
        body: '<div class="card preflight-list">' +
          group('文件内容变化', r.changed || [], 'warn') +
          group('缺失文件', r.missing || [], 'err') +
          group('额外文件', r.extra || [], 'warn') + '</div>',
        actions: [{ label: '关闭', action: 'close-modal' }]
      });
      break;
    }
    case 'open-templates': openInstanceTemplates(); break;
    case 'apply-template': {
      const tpl = INSTANCE_TEMPLATES.find((t) => t.id === dataset.template);
      if (!tpl) { toast('未知模板', 'error'); break; }
      try {
        const patch = { playerType: tpl.playerType, maxMemory: tpl.maxMemory, minMemory: tpl.minMemory, gc: tpl.gc, isolation: tpl.isolation };
        const res = await api.patchConfig(patch);
        state.config = Object.assign({}, state.config, patch, (res && res.config) || {});
        closeModal();
        toast('已套用模板：' + tpl.title, 'success');
        if (tpl.page === 'resources') {
          state.downloadTab = tpl.tab || 'versions';
          if (tpl.resourceKind) state.resourceKind = tpl.resourceKind;
        }
        setPage(tpl.page || 'resources');
      } catch (e) {
        toast('套用模板失败：' + (e.message || '未知错误'), 'error');
      }
      break;
    }
    case 'light-multiplayer': openLightMultiplayerModal(); break;
    case 'saves-open': await openSavesModal(); break;
    case 'save-backup': {
      const r = await api.saveBackup(currentVersionId(), dataset.world);
      if (r && r.ok) toast('已创建快照', 'success'); else toast('备份失败：' + ((r && r.error) || '未知错误'), 'error');
      await openSavesModal();
      break;
    }
    case 'save-restore': {
      const r = await api.saveRestore(currentVersionId(), dataset.world, dataset.file);
      if (r && r.ok) toast('已回滚存档，原存档已自动备份', 'success'); else toast('回滚失败：' + ((r && r.error) || '未知错误'), 'error');
      await openSavesModal();
      break;
    }
    case 'save-remove': {
      const r = await api.saveRemove(currentVersionId(), dataset.world, dataset.file);
      if (r && r.ok) toast('已删除快照'); else toast('删除失败：' + ((r && r.error) || '未知错误'), 'error');
      await openSavesModal();
      break;
    }
    case 'preflight-continue': {
      const pending = state.pendingLaunch;
      state.pendingPreflight = [];
      closeModal();
      if (pending) {
        state.skipPreflightOnce = true;
        await doLaunch(pending.id, pending.accountId);
      }
      break;
    }
    case 'close-modal': closeModal(); break;
    case 'pick-java': await pickJava(dataset.path); break;
    default: break;
  }
}

function setPage(page) {
  if (page === 'versions') {
    page = 'resources';
    state.downloadTab = 'versions';
  }
  if (!PAGE_META[page]) return;
  if (!state.noticeOpenId) closeModal();
  state.page = page;
  if (page === 'resources') {
    if (state.downloadTab === 'resources') {
      if (state.resourceKind === 'recommend') loadRecommendations(false).then(render).catch(() => {});
      else loadContent().then(render).catch(() => {});
    } else if (!state.manifest && !state.manifestLoading) {
      loadManifest(false).catch(() => {});
    }
  }
  if (page === 'mods') { state.modsVersionId = currentVersionId(); loadMods(true).catch(() => {}); }
  if (page === 'servers') loadServers();
  if (page === 'skins') loadSkinPage();
  if (page === 'logs') loadLatestLog().then(render).catch(() => {});
  render();
}

async function refreshAll() {
  if (state.refreshingAll) return;
  state.refreshingAll = true;
  render();
  try {
    const [update, announcements] = await Promise.all([
      api.checkUpdates(true),
      api.listAnnouncements(true)
    ]);
    state.update = update;
    state.announcements = (announcements && announcements.items) || [];
    state.announcementError = announcements && announcements.ok === false
      ? (announcements.error || '公告刷新失败') : '';
    if (unseenPopupAnnouncements().length) scheduleAnnouncementPopup();
    if (update && update.hasUpdate) {
      toast('发现新版本 ' + update.latest, 'success');
      showUpdateModal();
    } else if (update && update.ok === false) {
      toast(update.error || '更新检查失败', 'error');
    } else {
      toast('公告和更新已刷新', 'success');
    }
  } catch (e) {
    toast(e.message || '刷新失败', 'error');
  } finally {
    state.refreshingAll = false;
    render();
  }
}

async function checkForUpdates(force = true, notify = true) {
  if (state.updateChecking) return;
  state.updateChecking = true;
  if (state.page === 'settings') render();
  try {
    const result = await api.checkUpdates(force);
    state.update = result;
    if (result.hasUpdate) {
      const fresh = state.notifiedUpdate !== result.latest;
      state.notifiedUpdate = result.latest;
      if (fresh && notify) toast('发现新版本 ' + result.latest, 'success');
      if (notify) showUpdateModal();
    } else if (result.ok && notify) {
      toast('当前已是最新版本 ' + (result.current || state.appVersion), 'success');
    } else if (!result.ok && notify) {
      toast(result.error || '检查更新失败', 'error');
    }
  } catch (e) {
    toast(e.message || '检查更新失败', 'error');
  } finally {
    state.updateChecking = false;
    render();
  }
}

async function loadLocalAnnouncements() {
  try {
    const res = await api.listLocalAnnouncements();
    state.localAnnouncements = res.ok ? (res.items || []) : [];
  } catch {
    state.localAnnouncements = [];
  }
  render();
}

async function saveLocalAnnouncement() {
  const title = $('localAnnTitle') ? $('localAnnTitle').value.trim() : '';
  const body = $('localAnnBody') ? $('localAnnBody').value.trim() : '';
  const tag = $('localAnnTag') ? $('localAnnTag').value.trim() : '公告';
  const pinned = $('localAnnPinned') ? $('localAnnPinned').checked : false;
  if (!title || !body) {
    toast('标题和正文不能为空', 'error');
    return;
  }
  const res = await api.saveLocalAnnouncement({ title, body, tag, pinned });
  if (!res.ok) {
    toast(res.error || '发布失败', 'error');
    return;
  }
  state.localAnnouncements = res.items || [];
  closeModal();
  toast('公告已发布到本机', 'success');
  render();
}

async function deleteLocalAnnouncement(id) {
  if (!confirm('删除这条本机公告？')) return;
  const res = await api.deleteLocalAnnouncement(id);
  if (!res.ok) {
    toast(res.error || '删除失败', 'error');
    return;
  }
  state.localAnnouncements = res.items || [];
  toast('公告已删除');
  render();
}

function openLocalAnnouncementComposer() {
  openModal({
    title: '发布本机公告',
    desc: '只写入这台电脑的 EMCL，不同步到 GitHub，也不会进入发布版。',
    body: '<div class="field"><label>标题</label><input class="input" id="localAnnTitle" maxlength="80" placeholder="例如：服务器维护通知" /></div>' +
      '<div class="field"><label>正文</label><textarea class="input" id="localAnnBody" rows="5" placeholder="公告内容，支持换行"></textarea></div>' +
      '<div class="grid-2"><div class="field"><label>标签</label><input class="input" id="localAnnTag" value="公告" maxlength="20" /></div>' +
      '<div class="field"><label>置顶</label><label class="check-line"><input type="checkbox" id="localAnnPinned" /> 置顶显示</label></div></div>',
    actions: [
      { label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '发布', kind: 'primary', action: 'save-local-announcement' }
    ]
  });
}

async function loadAnnouncerStatus() {
  if (!state.config || state.config.localAdmin !== true) return;
  try {
    const s = await api.announcerStatus();
    state.announcer = s || { configured: false, login: '', repo: '', error: '' };
    if (state.announcer.configured === true) await loadRemoteAnnouncements();
  } catch (e) {
    state.announcer = { configured: false, login: '', repo: '', error: e.message };
  }
  if (state.page === 'settings') render();
}

async function loadRemoteAnnouncements() {
  try {
    const res = await api.announcerList();
    state.remoteAnnouncements = (res && res.items) || [];
  } catch {
    state.remoteAnnouncements = [];
  }
  if (state.page === 'settings') render();
}

function openAnnouncerTokenModal() {
  const a = state.announcer || {};
  openModal({
    title: '配置全网公告 Token',
    desc: '需要一个 GitHub Fine-grained Token，权限只勾选该仓库的 Contents: Read and write。Token 会使用 Windows DPAPI 加密后保存在本机。',
    body: '<div class="field"><label>GitHub Token</label>' +
      '<input class="input" id="announcerTokenInput" type="password" placeholder="github_pat_..." />' +
      '<div class="card-subtitle">仓库：MC-Enderman7810/EndermanMineCraftLauncher。不要把 Token 发给别人。</div></div>' +
      (a.error ? '<div class="card-subtitle" style="color:var(--red)">' + esc(a.error) + '</div>' : ''),
    actions: [
      ...(a.configured ? [{ label: '清除 Token', kind: 'ghost', action: 'clear-announcer-token' }] : []),
      { label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '保存并验证', kind: 'primary', action: 'save-announcer-token' }
    ]
  });
}

async function saveAnnouncerToken() {
  const input = $('announcerTokenInput');
  const token = input ? input.value.trim() : '';
  if (!token) {
    toast('请输入 GitHub Token', 'error');
    return;
  }
  const res = await api.announcerSetToken(token);
  if (!res.ok) {
    toast(res.error || 'Token 验证失败', 'error');
    return;
  }
  closeModal();
  await loadAnnouncerStatus();
  toast('公告 Token 已保存', 'success');
}

async function clearAnnouncerToken() {
  if (!confirm('清除本机保存的公告 Token？')) return;
  await api.announcerClearToken();
  closeModal();
  await loadAnnouncerStatus();
  toast('Token 已清除');
}

function openRemoteAnnouncementComposer() {
  if (!state.announcer || state.announcer.configured !== true) {
    toast('请先配置 Token', 'error');
    return;
  }
  openModal({
    title: '向所有 EMCL 发布公告',
    desc: '发布后会立即写入云端公告文件。所有已安装 EMCL 会在下次检查（启动时 / 每 6 小时）收到。',
    body: '<div class="field"><label>标题</label><input class="input" id="remoteAnnTitle" maxlength="80" placeholder="例如：服务器维护通知" /></div>' +
      '<div class="field"><label>正文</label><textarea class="input" id="remoteAnnBody" rows="5" placeholder="公告内容，支持换行"></textarea></div>' +
      '<div class="grid-2"><div class="field"><label>标签</label><input class="input" id="remoteAnnTag" value="公告" maxlength="20" /></div>' +
      '<div class="field"><label>置顶</label><label class="check-line"><input type="checkbox" id="remoteAnnPinned" /> 置顶显示</label></div></div>',
    actions: [
      { label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '发布到所有 EMCL', kind: 'primary', action: 'publish-remote-announcement' }
    ]
  });
}

async function publishRemoteAnnouncement() {
  const title = $('remoteAnnTitle') ? $('remoteAnnTitle').value.trim() : '';
  const body = $('remoteAnnBody') ? $('remoteAnnBody').value.trim() : '';
  const tagValue = $('remoteAnnTag') ? $('remoteAnnTag').value.trim() : '公告';
  const pinned = $('remoteAnnPinned') ? $('remoteAnnPinned').checked : false;
  if (!title || !body) {
    toast('标题和正文不能为空', 'error');
    return;
  }
  const res = await api.announcerPublish({ title, body, tag: tagValue, pinned });
  if (!res.ok) {
    toast(res.error || '发布失败', 'error');
    return;
  }
  closeModal();
  state.remoteAnnouncements = res.items || state.remoteAnnouncements;
  toast('公告已发布，所有 EMCL 下次检查时会收到', 'success');
  await loadAnnouncerStatus();
}

async function deleteRemoteAnnouncement(id) {
  if (!confirm('确定从所有 EMCL 删除这条公告？')) return;
  const res = await api.announcerRemove(id);
  if (!res.ok) {
    toast(res.error || '删除失败', 'error');
    return;
  }
  state.remoteAnnouncements = res.items || [];
  toast('公告已删除');
  if (state.page === 'settings') render();
}

async function refreshRemoteAnnouncements() {
  await loadRemoteAnnouncements();
  toast('公告已刷新');
}

async function loadAnnouncements(force = false) {
  try {
    const result = await api.listAnnouncements(force);
    state.announcements = result.items || [];
    state.announcementError = result.ok ? '' : (result.error || '');
    if (unseenPopupAnnouncements().length) scheduleAnnouncementPopup();
    render();
  } catch (e) {
    state.announcementError = e.message || '读取公告失败';
  }
}

function showUpdateModal() {
  const u = state.update;
  if (!u || !u.hasUpdate) {
    toast('当前没有可用更新');
    return;
  }
  const notes = (u.notes || []).map((n) => '<li>' + esc(n) + '</li>').join('');
  const mandatory = u.mandatory === true;
  openModal({
    title: (mandatory ? '必须更新 · EMCL ' : 'EMCL ') + u.latest + ' 可用',
    desc: (mandatory ? '这是开发者版强制更新。' : '') + '当前版本 ' + (u.current || state.appVersion) +
      (u.releaseDate ? ' · 发布于 ' + u.releaseDate : ''),
    body: '<div class="card" style="background:#FBFDFF;box-shadow:none;padding:12px">' +
      (notes ? '<ul style="margin:0;padding-left:18px;font-size:11px;line-height:1.9;color:var(--text-2)">' +
        notes + '</ul>' : '<div class="card-subtitle">该版本包含问题修复与体验改进。</div>') +
      (mandatory ? '<div class="card-subtitle" style="margin-top:8px;color:var(--orange)">更新完成后需要重新输入开发者密码。</div>' : '') +
      '</div>',
    actions: mandatory
      ? [{ label: '立即更新', kind: 'primary', action: 'download-update' }]
      : [{ label: '稍后', kind: 'ghost', action: 'close-modal' },
        { label: '立即更新', kind: 'primary', action: 'download-update' }]
  });
}

async function downloadUpdateFromApp() {
  const u = state.update;
  if (!u || !u.hasUpdate) { toast('当前没有可用更新'); return; }
  if (state.updateInstalling) return;
  state.updateInstalling = true;
  try {
    toast('正在下载更新包…');
    const download = u.asarUrl ? await api.downloadAsarUpdate(u) : await api.downloadUpdate(u);
    toast('更新包已下载，正在安装…');
    if (download && download.mode === 'asar') await api.installAsarUpdate(download);
    else await api.installUpdate(download);
  } catch (e) {
    state.updateInstalling = false;
    toast(e.message || '更新失败', 'error');
  }
}

async function openUpdate() {
  const u = state.update;
  if (!u || !u.downloadUrl) {
    toast('没有可用的下载地址', 'error');
    return;
  }
  const res = await api.openUpdate(u.downloadUrl);
  if (!res.ok) {
    toast(res.error || '打开下载页失败', 'error');
    return;
  }
  closeModal();
}

async function openOfficialRepo() {
  const res = await api.openUpdate('https://github.com/MC-Enderman7810/EndermanMineCraftLauncher');
  if (!res.ok) toast(res.error || '打开仓库失败', 'error');
}

function clearNoticeRetry() {
  if (state.noticeRetry) {
    clearTimeout(state.noticeRetry);
    state.noticeRetry = null;
  }
  if (state.noticeSchedule) {
    clearTimeout(state.noticeSchedule);
    state.noticeSchedule = null;
  }
}

function scheduleAnnouncementPopup(delay = 900) {
  if (state.noticeOpenId) return;
  if (state.noticeSchedule) clearTimeout(state.noticeSchedule);
  state.noticeSchedule = setTimeout(() => {
    state.noticeSchedule = null;
    maybeShowAnnouncementPopup(unseenPopupAnnouncements());
  }, delay);
}

function maybeShowAnnouncementPopup(items) {
  if (!items || !items.length) return;
  if (state.noticeOpenId) return;
  const root = $('modalRoot');
  if (root && root.classList.contains('open')) {
    if (!state.noticeRetry) {
      state.noticeRetry = setTimeout(() => {
        state.noticeRetry = null;
        maybeShowAnnouncementPopup(unseenPopupAnnouncements());
      }, 1200);
    }
    return;
  }
  const item = items[0];
  state.noticeOpenId = String(item.id);
  state.noticeOpenedAt = Date.now();
  state.notifiedAnnouncements = items.map((a) => String(a.id)).join(',');
  // 每个公告只自动显示一次；显示即记为已读
  markAnnouncementsSeen([item.id]).catch(() => {});
  openModal({
    title: item.title,
    desc: '',
    className: 'notice-modal',
    body: '<div class="notice-top">' +
      '<div class="notice-icon">' + icon('info', 22) + '</div>' +
      '<div><div class="notice-label">EMCL 新公告</div>' +
      '<div class="notice-title">' + esc(item.title) + '</div>' +
      '<div class="notice-meta">' + esc(item.date || '') +
      (item.tag ? ' · ' + esc(item.tag) : '') + '</div></div></div>' +
      '<div class="notice-body">' + esc(item.body || '') + '</div>',
    actions: [
      { label: '查看全部公告', kind: 'ghost', action: 'notice-view-all' },
      { label: '知道了', kind: 'primary', action: 'notice-dismiss' }
    ]
  });
}

async function dismissNotice() {
  const id = state.noticeOpenId;
  state.noticeOpenId = '';
  clearNoticeRetry();
  if (id) await markAnnouncementsSeen([id]);
  closeModal();
}

async function viewAllNotices() {
  await dismissNotice();
  showLauncherCenter();
}

async function openAnnouncement(id) {
  const item = allAnnouncements().find((a) => String(a.id) === String(id));
  if (!item) return;
  await markAnnouncementsSeen([id]);
  state.noticeUrl = item.url || '';
  openModal({
    title: item.title,
    desc: item.date + (item.tag ? ' · ' + item.tag : ''),
    body: '<div class="card-subtitle" style="white-space:pre-wrap;line-height:1.9;font-size:12px">' +
      esc(item.body) + '</div>',
    actions: [
      ...(item.url ? [{ label: '打开链接', kind: 'ghost', action: 'open-notice-url' }] : []),
      { label: '知道了', kind: 'primary', action: 'close-modal' }
    ]
  });
}

async function openNoticeUrl() {
  if (!state.noticeUrl) return;
  const res = await api.openUpdate(state.noticeUrl);
  if (!res.ok) toast(res.error || '打开链接失败', 'error');
  else closeModal();
}

async function loadManifest(force) {
  if (state.manifestLoading) return;
  state.manifestLoading = true;
  try {
    const manifest = await api.listVersions(force);
    state.manifest = manifest;
    if (force) toast('版本清单已更新：' + manifest.versions.length + ' 个版本', 'success');
  } catch (e) {
    toast(e.message || '拉取版本清单失败', 'error');
  } finally {
    state.manifestLoading = false;
    render();
  }
}

function openInstallOptions(id, url) {
  const choices = [
    { id: 'vanilla', name: '原版', desc: '只安装 Minecraft，不装加载器' },
    { id: 'fabric', name: 'Fabric', desc: '轻量、更新快，模组生态最大' },
    { id: 'quilt', name: 'Quilt', desc: 'Fabric 分支，兼容大部分 Fabric 模组' },
    { id: 'forge', name: 'Forge', desc: '老牌加载器，适合大型整合包' },
    { id: 'neoforge', name: 'NeoForge', desc: 'Forge 新分支，适合 1.20.2+' },
    { id: 'optifine', name: 'OptiFine', desc: '高清修复，适合光影和低配优化' }
  ];
  openModal({
    title: '安装 Minecraft ' + id,
    desc: '像 PCL2 一样选择加载器、加载器版本和光影加载器；版本留空时自动选择稳定版。',
    body: '<div class="grid-2"><div class="field"><label>加载器版本</label>' +
      '<input class="input" id="installLoaderVersion" placeholder="留空自动选择，例如 0.16.14" /></div>' +
      '<div class="field"><label>光影加载器</label><select class="input" id="installShaderType">' +
      '<option value="">不安装</option><option value="iris">Iris</option>' +
      '<option value="oculus">Oculus（Forge）</option>' +
      '<option value="optifine">OptiFine（原版独立 / Forge 兼容）</option></select>' +
      '<select class="input" id="installShaderVersion" style="margin-top:6px" disabled><option value="">光影加载器版本：自动最新</option></select></div></div>' +
      '<div class="card-subtitle" style="margin:6px 0 10px">选择下面的模组加载器开始安装；原版不使用光影加载器。</div>' +
      '<div class="loader-choices">' + choices.map((c) =>
      '<button class="loader-choice" data-action="choose-loader" data-id="' + esc(id) +
      '" data-url="' + esc(url) + '" data-loader="' + c.id + '">' +
      '<strong>' + c.name + '</strong><span>' + c.desc + '</span></button>').join('') + '</div>' +
      '<div class="card-subtitle" style="margin-top:10px">Forge / NeoForge 会调用官方安装器，需要 Java；Forge + OptiFine 会把 OptiFine 放入 mods；光影加载器会额外下载一个模组。</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' }]
  });
  setTimeout(() => {
    const shaderSelect = $('installShaderType');
    if (shaderSelect) shaderSelect.onchange = () => loadShaderVersions(id);
  }, 0);
}

async function loadShaderVersions(mcVersion) {
  const type = $('installShaderType') ? $('installShaderType').value : '';
  const target = $('installShaderVersion');
  if (!target) return;
  if (!type) {
    target.disabled = true;
    target.innerHTML = '<option value="">光影加载器版本：自动最新</option>';
    return;
  }
  target.disabled = true;
  target.innerHTML = '<option value="">加载中…</option>';
  const res = type === 'optifine'
    ? await api.optifineVersions(mcVersion)
    : await api.shaderVersions(type, mcVersion, type === 'oculus' ? 'forge' : '');
  if (!res.ok || !res.versions.length) {
    target.innerHTML = '<option value="">自动最新</option>';
    target.disabled = false;
    return;
  }
  target.innerHTML = '<option value="">自动最新</option>' + res.versions.map((v) =>
    type === 'optifine'
      ? '<option value="' + esc(v.patch) + '">' + esc(v.label) + '</option>'
      : '<option value="' + esc(v.id) + '">' + esc(v.name || v.version) + '</option>').join('');
  target.disabled = false;
}

async function openOptifinePicker(id, url) {
  toast('正在获取 OptiFine 版本…');
  const res = await api.optifineVersions(id);
  if (!res.ok || !res.versions.length) {
    toast(res.error || '没有找到 OptiFine 版本', 'error');
    return;
  }
  const options = res.versions.map((v) =>
    '<option value="' + esc(v.patch) + '">' + esc(v.label) + (v.forge ? ' · ' + esc(v.forge) : '') + '</option>').join('');
  openModal({
    title: '选择 OptiFine 版本',
    desc: '会先安装原版，再运行 OptiFine 安装器。',
    body: '<div class="field"><label>OptiFine 版本</label><select class="input" id="optifineVersionSelect">' +
      options + '</select></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '安装 OptiFine', kind: 'primary', action: 'confirm-optifine-install', id, url }]
  });
}

async function installOptifineVersion(id, url, patch) {
  closeModal();
  toast('开始安装 OptiFine，进度见右下角任务');
  const res = await api.optifineInstall(id, url, patch);
  if (!res.ok) { toast(res.error || 'OptiFine 安装失败', 'error'); return; }
  state.installed = res.installed || state.installed;
  toast(res.result && res.result.versionId ? 'OptiFine 已安装：' + res.result.versionId : 'OptiFine 安装完成', 'success');
  render();
}

async function openLoaderVersionPicker(id, url, loader, shader, shaderType, shaderVersion) {
  if (loader === 'vanilla') {
    await installVersionWithLoader(id, url, loader, shader, shaderType, '');
    return;
  }
  toast('正在获取 ' + loader + ' 可用版本…');
  const res = await api.loaderVersions(loader, id);
  if (!res.ok || !res.versions || !res.versions.length) {
    toast(res.error || '没有找到可用加载器版本', 'error');
    return;
  }
  const options = res.versions.map((v) =>
    '<option value="' + esc(v.version) + '"' + (v.version === res.recommended ? ' selected' : '') + '>' +
    esc(v.version) + (v.version === res.recommended ? '（推荐）' : v.stable ? '（稳定）' : '') + '</option>').join('');
  openModal({
    title: '选择 ' + loader + ' 版本',
    desc: '推荐版本已自动选中，也可以选择其他版本。',
    body: '<div class="field"><label>加载器版本</label>' +
      '<select class="input" id="loaderVersionSelect">' + options + '</select></div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '安装此版本', kind: 'primary', action: 'confirm-loader-install',
        id, url, loader, shader: shader ? '1' : '', shaderType, shaderVersion }]
  });
}

async function installVersionWithLoader(id, url, loader, shader, shaderType, loaderVersion, shaderVersion) {
  if (!id) return;
  closeModal();
  askVersionName('给下载的版本起名', id, async (name) => {
    state.installing = id;
    render();
    try {
      const res = await api.installVersionWithLoader(id, url, loader, !!shader, shaderType || '', loaderVersion || '', shaderVersion || '');
      if (!res.ok) throw new Error(res.error || '安装失败');
      state.installed = res.installed;
      if (res.versionId) state.config.lastVersionId = res.versionId;
      if (name) await setVersionName(res.versionId || id, name);
      const loaderName = loader === 'vanilla' ? '' : (' + ' + loader);
      toast(id + loaderName + (res.shader ? ' + 光影加载器' : '') + ' 安装完成', 'success');
      if (res.missing && res.missing.length) {
        showErrorModal('安装文件不完整', res.missing.map((m) => m.type + ': ' + m.name).join('\n'));
      }
      if (res.shaderError) {
        toast('光影加载器未安装：' + res.shaderError, 'error');
      }
    } catch (e) {
      toast(e.message || '安装失败', 'error');
      showErrorModal('安装失败', e.message || '');
    } finally {
      state.installing = '';
      render();
    }
  });
}

async function installVersion(id, url) {
  if (!id) return;
  askVersionName('给下载的版本起名', id, async (name) => {
    state.installing = id;
    render();
    try {
      const res = await api.installVersion(id, url);
      if (!res.ok) throw new Error(res.error || '安装失败');
      state.installed = res.installed;
      state.config.lastVersionId = id;
      if (name) await setVersionName(res.versionId || id, name);
      toast(id + ' 安装完成', 'success');
      if (res.missing && res.missing.length) {
        showErrorModal('安装文件不完整', res.missing.map((m) => m.type + ': ' + m.name).join('\n'));
      }
    } catch (e) {
      toast(e.message || '安装失败', 'error');
    } finally {
      state.installing = '';
      render();
    }
  });
}

async function autoRepairAll() {
  const targets = state.installed.filter((v) => !String(v.id).startsWith('2.0-'));
  if (!targets.length) { toast('没有需要补全的版本', 'error'); return; }
  let ok = 0;
  for (const version of targets) {
    try {
      const res = await api.repairVersion(version.id);
      if (res.ok) ok++;
    } catch { /* continue */ }
  }
  toast('自动补全完成：' + ok + ' / ' + targets.length + ' 个版本', ok === targets.length ? 'success' : '');
  const installed = await api.listInstalled();
  state.installed = Array.isArray(installed) ? installed : (installed.versions || state.installed);
  render();
}

async function repairVersion(id) {
  if (!id) return;
  toast('开始补全 ' + id + ' 的文件，进度见右下角');
  const res = await api.repairVersion(id);
  if (!res.ok) {
    toast(res.error || '补全失败', 'error');
    showErrorModal('版本补全失败', res.error || '');
    return;
  }
  state.installed = res.installed;
  toast(id + ' 文件已补全', 'success');
  render();
}

function openLaunchAccountPicker(versionId) {
  const list = state.accounts.map((a) => '<button class="account-pick" data-action="launch-with-account" data-id="' +
    esc(a.id) + '" data-version="' + esc(versionId || currentVersionId() || '') + '">' +
    avatar(a.name || '?', '') +
    '<span class="account-pick-main"><b>' + esc(a.name || '未命名') + '</b><small>' +
    esc(a.kind === 1 ? '微软账户' : a.kind === 2 ? '第三方验证' : '离线账户') + '</small></span>' +
    (a.id === state.activeAccountId ? '<span class="tag tag-blue">当前</span>' : '') + '</button>').join('');
  openModal({
    title: '选择启动账户',
    desc: '开发者版多账号功能：本次启动使用选中的账户，不修改其他版本。',
    body: '<div class="account-pick-list">' + list + '</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' }]
  });
}

let openGLSupport = null;
function detectOpenGL() {
  if (openGLSupport !== null) return openGLSupport;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    openGLSupport = !!gl;
  } catch { openGLSupport = false; }
  return openGLSupport;
}

function getRenderInfo() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { ok: false, renderer: '未检测到 OpenGL', version: '' };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return { ok: true, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), version: gl.getParameter(gl.VERSION) };
  } catch { return { ok: false, renderer: '检测失败', version: '' }; }
}

async function analyzeRenderLog() {
  let text = '';
  try { const log = await api.latestLog(); text = typeof log === 'string' ? log : (log && log.text) || ''; } catch {}
  const lines = String(text || '').split(/\r?\n/).filter((line) => /opengl|GL context|GLX|Failed to create|Unsupported|driver|pixel format|Could not/i.test(line)).slice(-30);
  openModal({
    title: '游戏 OpenGL 日志分析',
    desc: lines.length ? '发现以下可能相关的日志：' : '最近日志中没有发现明显的 OpenGL 错误。',
    body: '<pre style="max-height:320px;overflow:auto;white-space:pre-wrap;font-size:11px">' + esc(lines.join('\n') || '未找到日志') + '</pre><div class="card-subtitle">如果日志里出现 Failed to create GL context，建议先安装 OpenGL 兼容包或更新显卡驱动。</div>',
    actions: [{ label: '知道了', kind: 'primary', action: 'close-modal' }]
  });
}

function showOpenGLWarning() {
  openModal({
    title: 'OpenGL 检测',
    desc: '您的设备没有opengl,将无法正常启动游戏，是否打开软件渲染。',
    body: '<div class="card-subtitle">软件渲染可以修复启动器界面黑屏，但 Minecraft Java 版仍需要显卡驱动提供 OpenGL。建议同时更新显卡驱动。</div>',
    className: 'notice-modal',
    actions: [
      { label: '取消', kind: 'ghost', action: 'close-modal' },
      { label: '仍然启动', kind: 'ghost', action: 'open-gl-continue' },
      { label: '打开软件渲染', kind: 'primary', action: 'enable-software-render' }
    ]
  });
}

async function collectPreflight(versionId) {
  if (!window.EMCLPreflight) return [];
  let installedIds = null;
  let javaCandidates = null;
  try {
    const list = await api.listInstalled();
    if (Array.isArray(list)) installedIds = list.map((v) => v.id);
  } catch { /* 读取失败时不阻止启动 */ }
  if (!state.config.javaPath) {
    try {
      const list = await api.detectJava();
      if (Array.isArray(list)) javaCandidates = list;
    } catch { /* 忽略 */ }
  }
  return window.EMCLPreflight.check({
    versionId,
    installedIds,
    accountCount: (state.accounts || []).length,
    javaCandidates,
    javaPath: state.config.javaPath,
    maxMemory: Number(state.config.maxMemory || 0)
  });
}

async function doLaunch(versionId, accountId, options) {
  if (state.launching || state.gameRunning) return;
  const id = versionId || currentVersionId();
  if (!id) {
    toast('请先安装一个游戏版本', 'error');
    setPage('versions');
    return;
  }
  if (isDeveloper() && !accountId && state.accounts.length > 1) {
    openLaunchAccountPicker(id);
    return;
  }
  try {
    if (!state.skipModCheckOnce) {
      const compat = await api.checkMods(id);
      const mismatched = (compat && compat.mismatched) || [];
      const conflicts = (compat && compat.conflicts) || [];
      if (mismatched.length || conflicts.length) {
        state.pendingLaunch = { id, accountId };
        state.pendingMismatch = mismatched.slice();
        const rows = mismatched.slice(0, 20).map((f) =>
          '<div class="content-row"><span class="content-name">' + esc(f) + '</span></div>').join('') +
          conflicts.slice(0, 20).map((c) =>
            '<div class="content-row"><span class="content-name">重复模组 ' + esc(c) + '</span></div>').join('');
        openModal({
          title: mismatched.length ? '模组与加载器不匹配' : '检测到重复模组',
          desc: mismatched.length
            ? '这些模组与当前版本的加载器不匹配，继续启动可能导致游戏崩溃。可以禁用它们后再启动。'
            : '检测到多个模组使用相同 ID，可能导致冲突。建议只保留其中一个。',
          body: '<div class="card" style="max-height:240px;overflow:auto">' + rows + '</div>' +
            '<div class="card-subtitle">禁用的文件会移动到同目录的 mods-disabled，不会删除。</div>',
          actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
            mismatched.length
              ? { label: '禁用不匹配模组并启动', kind: 'primary', action: 'disable-mismatched-mods' }
              : { label: '仍然启动', kind: 'primary', action: 'launch-anyway' }]
        });
        return;
      }
    }
    state.skipModCheckOnce = false;
  } catch { /* 兼容性检查失败不阻止启动 */ }
  try {
    if (!state.skipPreflightOnce) {
      const issues = await collectPreflight(id);
      if (issues.length) {
        state.pendingLaunch = { id, accountId };
        state.pendingPreflight = issues;
        const hasError = issues.some((it) => it.level === 'error');
        const rows = issues.map((it) =>
          '<div class="preflight-row ' + (it.level === 'error' ? 'err' : 'warn') + '"><b>' +
          esc(it.title) + '</b><span>' + esc(it.hint) + '</span></div>').join('');
        openModal({
          title: '启动前检查',
          desc: hasError ? '发现必须先处理的问题，修正后再启动。' : '发现以下提醒，可以继续启动，也建议先处理。',
          body: '<div class="card preflight-list">' + rows + '</div>',
          actions: hasError
            ? [{ label: '打开设置', kind: 'primary', action: 'goto', page: 'settings' },
              { label: '取消', action: 'close-modal' }]
            : [{ label: '取消', action: 'close-modal' },
              { label: '仍然启动', kind: 'primary', action: 'preflight-continue' }]
        });
        return;
      }
    }
    state.skipPreflightOnce = false;
  } catch { /* 预检失败不阻止启动 */ }
  clearTimeout(state.launchWaitTimer);
  state.launchingVersionId = id;
  state.launching = true;
  state.launchProgress = 3;
  state.launchProgressText = '准备启动';
  state.logLines = [];
  render();
  try {
    const res = await api.launch(id, accountId);
    if (!res.ok) {
      state.launching = false;
      render();
      showErrorModal('启动失败', res.error || '未知错误');
      return;
    }
    state.gameRunning = true;
    state.launchWaiting = true;
    state.launchProgress = 72;
    state.launchProgressText = '等待游戏窗口';
    state.launchLogFile = res.logFile || '';
    state.launchWaitTimer = setTimeout(() => {
      state.launchWaiting = false;
      state.launchWaitTimer = null;
      renderLaunchProgress();
    }, 25000);
    state.config.lastVersionId = id;
    if (accountId) {
      state.activeAccountId = accountId;
      state.config.lastAccountId = accountId;
    }
  } catch (e) {
    showErrorModal('启动失败', e.message || '未知错误');
  } finally {
    state.launching = false;
    render();
  }
}

async function doStop() {
  try {
    const res = await api.killGame();
    if (res.ok) toast('已请求结束游戏进程');
    else toast(res.error || '没有正在运行的游戏', 'error');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function selectVersion(id) {
  state.config.lastVersionId = id;
  await api.patchConfig({ lastVersionId: id });
  state.resourceVersionId = id;
  toast('已切换到 ' + id);
  render();
}

function openLoaderModal(mcVersion) {
  openModal({
    title: '安装模组加载器',
    desc: '为原版 ' + mcVersion + ' 安装加载器。Fabric / Quilt 直接写入版本；Forge / NeoForge 会调用官方安装器，可能需要几分钟。',
    body: '<div class="loader-choices">' +
      ['Fabric', 'Quilt', 'Forge', 'NeoForge'].map((name) =>
        '<button class="loader-choice" data-action="install-loader" data-type="' + name.toLowerCase() +
        '" data-mc="' + esc(mcVersion) + '"><strong>' + name + '</strong><span>' +
        (name === 'Fabric' ? '轻量、生态最大' : name === 'Quilt' ? 'Fabric 分支' : name === 'Forge' ? '老牌加载器' : 'Forge 新分支') +
        '</span></button>').join('') + '</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' }]
  });
}

async function installLoader(type, mc) {
  closeModal();
  askVersionName('给加载器版本起名', type + '-' + mc, async (name) => {
    toast('开始安装 ' + type + '，进度见右下角任务', '');
    try {
      const res = await api.installLoader(type, mc);
      if (!res.ok) throw new Error(res.error || '安装失败');
      state.installed = res.installed;
      if (res.result.versionId) state.config.lastVersionId = res.result.versionId;
      if (name) await setVersionName(res.result.versionId || mc, name);
      toast(res.result.message || '加载器安装完成', 'success');
    } catch (e) {
      toast(e.message || '加载器安装失败', 'error');
      showErrorModal('加载器安装失败', e.message || '');
    } finally {
      render();
    }
  });
}

async function importFolder() {
  const res = await api.importFolder();
  if (res.canceled) return;
  state.config.gameDir = res.gameDir;
  state.installed = res.installed;
  state.config.lastVersionId = res.installed[0] ? res.installed[0].id : '';
  toast('已导入游戏目录，识别到 ' + res.installed.length + ' 个版本', 'success');
  state.page = 'versions';
  render();
}

async function importModpack() {
  const pick = await api.chooseModpack();
  if (pick.canceled) return;
  askVersionName('给导入的整合包起名', '', async (name) => {
    toast('正在导入整合包，进度见右下角', '');
    const res = await api.importModpack(pick.filePath);
    if (!res.ok) {
      toast(res.error || '导入失败', 'error');
      showErrorModal('整合包导入失败', res.error || '');
      return;
    }
    state.installed = res.installed;
    if (res.result.versionId) {
      state.config.lastVersionId = res.result.versionId;
      if (name) await setVersionName(res.result.versionId, name);
    }
    state.modpackResult = res.result.message;
    state.page = 'modpacks';
    toast(res.result.message, 'success');
    render();
  });
}

async function loadContent() {
  if (state.resourceKind === 'recommend') return;
  const vid = state.resourceVersionId || currentVersionId();
  if (!vid) { state.contentData = null; return; }
  state.resourceVersionId = vid;
  state.contentLoading = true;
  state.contentError = '';
  try {
    if (state.resourceKind === 'modpack') {
      state.contentData = null;
      return;
    }
    const res = await api.listContent(state.resourceKind, vid);
    if (!res.ok) throw new Error(res.error || '读取失败');
    state.contentData = res.data;
    try {
      const trust = await api.contentTrust(vid);
      if (trust && trust.ok) {
        const map = {};
        for (const it of (trust.items || [])) map[it.kind + ':' + it.file] = it;
        state.contentTrust = { hasLock: !!trust.hasLock, map };
      } else state.contentTrust = null;
    } catch { state.contentTrust = null; }
    if (state.resourceKind === 'datapack') {
      state.worlds = res.data.worlds || [];
      if (!state.worlds.some((w) => w.name === state.resourceWorld)) {
        state.resourceWorld = state.worlds[0] ? state.worlds[0].name : '';
      }
    }
  } catch (e) {
    state.contentError = e.message;
  } finally {
    state.contentLoading = false;
  }
}

async function selectResourceSource(source) {
  if (source === 'curseforge') {
    const st = await api.curseforgeStatus();
    if (!st.ok) { toast(st.error || 'CurseForge 不可用', 'error'); return; }
    if (!st.configured) {
      openModal({
        title: '配置 CurseForge API Key',
        desc: 'CurseForge 搜索需要你自己的 API Key。只保存在本机，仅开发者版使用。',
        body: '<div class="field"><label>API Key</label>' +
          '<input class="input" id="curseforgeKeyInput" type="password" placeholder="粘贴 CurseForge API Key" /></div>' +
          '<div class="card-subtitle">在 CurseForge for Studios 申请 API Key 后填入。</div>',
        actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' },
          { label: '保存并启用', kind: 'primary', action: 'save-curseforge-key' }]
      });
      return;
    }
  }
  state.resourceSource = source;
  state.resourceHits = [];
  state.resourceError = '';
  render();
}

function openCurseForgeKeyManager() {
  openModal({
    title: 'CurseForge 密钥迁移',
    desc: '用密码加密后复制到另一台电脑，再在另一台电脑粘贴导入。密码不会离开本机。',
    body: '<div class="field"><label>导出密码</label><input class="input" id="cfExportPass" type="password" placeholder="至少 6 位" /></div>' +
      '<div class="row"><button class="btn btn-soft" data-action="cf-export-key">加密并复制到剪贴板</button></div>' +
      '<div class="field" style="margin-top:14px"><label>导入密码</label><input class="input" id="cfImportPass" type="password" placeholder="输入导出时设置的密码" /></div>' +
      '<div class="field"><label>迁移文本</label><textarea class="input" id="cfImportPayload" rows="5" placeholder="粘贴另一台电脑导出的文本"></textarea></div>' +
      '<div class="row"><button class="btn btn-ghost" data-action="cf-read-clipboard">从剪贴板读取</button>' +
      '<button class="btn btn-primary" data-action="cf-import-key">导入并启用</button></div>' +
      '<div class="card-subtitle" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--line)">' +
      '也可以使用开发者代理：客户端不需要 API Key，Key 保存在 Cloudflare Worker。</div>' +
      '<div class="field"><label>代理地址</label><input class="input" id="cfProxyUrl" placeholder="https://xxx.workers.dev/v1" /></div>' +
      '<div class="field"><label>代理访问令牌（可选）</label><input class="input" id="cfProxyToken" type="password" /></div>' +
      '<div class="row"><button class="btn btn-soft" data-action="cf-save-proxy">保存代理并启用</button></div>',
    actions: [{ label: '关闭', kind: 'ghost', action: 'close-modal' }]
  });
}

async function exportCurseForgeKey() {
  const pass = $('cfExportPass') ? $('cfExportPass').value : '';
  const res = await api.curseforgeExportKey(pass);
  if (!res.ok) { toast(res.error || '导出失败', 'error'); return; }
  try { await navigator.clipboard.writeText(res.payload); } catch { /* ignore */ }
  const box = $('cfImportPayload');
  if (box) box.value = res.payload;
  toast('迁移文本已复制，请保存到安全位置', 'success');
}

async function importCurseForgeKey() {
  const pass = $('cfImportPass') ? $('cfImportPass').value : '';
  const box = $('cfImportPayload');
  const payload = box ? box.value.trim() : '';
  if (!payload) { toast('请先粘贴迁移文本', 'error'); return; }
  const res = await api.curseforgeImportKey(payload, pass);
  if (!res.ok) { toast(res.error || '导入失败', 'error'); return; }
  state.resourceSource = 'curseforge';
  closeModal();
  toast('CurseForge 密钥已导入', 'success');
  render();
}

async function saveCurseForgeProxy() {
  const proxy = $('cfProxyUrl') ? $('cfProxyUrl').value.trim() : '';
  const token = $('cfProxyToken') ? $('cfProxyToken').value.trim() : '';
  if (!proxy) { toast('请输入代理地址', 'error'); return; }
  const res = await api.curseforgeSetProxy(proxy, token);
  if (!res.ok) { toast(res.error || '代理验证失败', 'error'); return; }
  closeModal();
  state.resourceSource = 'curseforge';
  state.resourceHits = [];
  toast('CurseForge 代理已启用', 'success');
  render();
}

async function readCurseForgeClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    const box = $('cfImportPayload');
    if (box) box.value = text;
  } catch { toast('读取剪贴板失败，请手动粘贴', 'error'); }
}

async function saveCurseForgeKey() {
  const input = $('curseforgeKeyInput');
  const key = input ? input.value.trim() : '';
  if (!key) { toast('请输入 API Key', 'error'); return; }
  const res = await api.curseforgeSetKey(key);
  if (!res.ok) { toast(res.error || 'API Key 验证失败', 'error'); return; }
  closeModal();
  state.resourceSource = 'curseforge';
  state.resourceHits = [];
  toast('CurseForge 已启用', 'success');
  render();
}

async function doSearch() {
  if (state.resourceSearching) return;
  const input = $('resourceSearch');
  if (input) state.resourceQuery = input.value.trim();
  state.resourceSearching = true;
  state.resourceError = '';
  state.resourceFallback = false;
  render();
  try {
    const vid = state.resourceVersionId || currentVersionId();
    const res = await api.searchContent(state.resourceKind, state.resourceQuery,
      gameVersionOf(vid), loaderOf(vid), state.resourceSource);
    if (!res.ok) throw new Error(res.error || '搜索失败');
    state.resourceHits = res.hits || [];
    state.resourceFallback = !!res.fallback;
    if (!state.resourceHits.length) state.resourceError = '没有匹配结果，换个关键词或检查版本过滤。';
  } catch (e) {
    state.resourceError = e.message;
  } finally {
    state.resourceSearching = false;
    render();
  }
}

async function installResource(projectId, projectOverride, kindOverride, skipName, chosenName) {
  const project = projectOverride || state.resourceHits.find((h) => h.project_id === projectId);
  if (!project) return;
  const kind = kindOverride || state.resourceKind;
  if (kind === 'modpack' && !skipName) {
    askVersionName('给下载的整合包起名', project.title || '', async (name) => {
      await installResource(projectId, project, kind, true, name);
    });
    return;
  }
  const vid = state.resourceVersionId || currentVersionId();
  if (!vid) { toast('请先安装或选择一个版本', 'error'); return; }
  if (kind === 'datapack' && !state.resourceWorld) {
    toast('请先选择一个存档', 'error');
    return;
  }
  state.installing = projectId;
  render();
  try {
    let res;
    if (kind === 'modpack' && state.resourceSource === 'curseforge') {
      res = await api.installContent('modpack', project, {
        source: 'curseforge', versionId: vid, gameVersion: gameVersionOf(vid), loader: loaderOf(vid)
      });
      if (res.ok) {
        state.installed = res.installed || state.installed;
        state.modpackResult = (res.result && res.result.result && res.result.result.message) || 'CurseForge 整合包安装完成';
      }
    } else if (kind === 'modpack') {
      res = await api.downloadModpack(project, { gameVersion: gameVersionOf(vid) });
      if (res.ok) {
        state.installed = res.installed;
        state.modpackResult = res.result.message;
        if (res.result.versionId) {
          state.config.lastVersionId = res.result.versionId;
          if (chosenName) await setVersionName(res.result.versionId, chosenName);
        }
      }
    } else {
      res = await api.installContent(kind, project, {
        versionId: vid,
        gameVersion: gameVersionOf(vid),
        loader: loaderOf(vid),
        world: state.resourceWorld,
        source: state.resourceSource
      });
    }
    if (!res.ok) throw new Error(res.error || '安装失败');
    toast((state.resourceKind === 'modpack' ? '整合包安装完成' : project.title + ' 已安装'), 'success');
    if (state.resourceKind === 'modpack') {
      state.page = 'modpacks';
    } else if (state.resourceKind === 'recommend') {
      await loadRecommendations(true);
    } else {
      await loadContent();
    }
  } catch (e) {
    toast(e.message || '安装失败', 'error');
    showErrorModal('安装失败', e.message || '');
  } finally {
    state.installing = '';
    render();
  }
}

async function toggleContent(kind, filePath, enabled) {
  const res = await api.toggleContent(kind, filePath, enabled);
  if (!res.ok) { toast(res.error || '操作失败', 'error'); return; }
  toast(res.enabled ? '已启用' : '已禁用');
  await loadContent();
  render();
}

async function removeContent(kind, filePath, name) {
  if (!confirm('确定删除「' + name + '」？文件会从磁盘删除，不可恢复。')) return;
  const res = await api.removeContent(kind, filePath);
  if (!res.ok) { toast(res.error || '删除失败', 'error'); return; }
  toast('已删除');
  await loadContent();
  render();
}

async function loginOffline() {
  const input = $('offlineName');
  const name = input ? input.value.trim() : '';
  try {
    const res = await api.loginOffline(name);
    if (!res.ok) throw new Error(res.error || '登录失败');
    state.accounts = res.accounts;
    state.activeAccountId = res.activeAccountId;
    state.accountInspectId = res.activeAccountId;
    state.accountAdding = false;
    accountError = '';
    toast('离线账户已添加', 'success');
    render();
  } catch (e) {
    accountError = e.message;
    render();
  }
}

async function loginMicrosoft() {
  if (state.msBusy) return;
  state.msBusy = true;
  accountError = '';
  render();
  try {
    const res = await api.loginMicrosoft(state.config.msClientId);
    if (!res.ok) throw new Error(res.error || '登录失败');
    state.accounts = res.accounts;
    state.activeAccountId = res.activeAccountId;
    state.accountInspectId = res.activeAccountId;
    state.accountAdding = false;
    toast('微软账户登录成功', 'success');
  } catch (e) {
    accountError = e.message;
    toast(e.message || '微软登录失败', 'error');
  } finally {
    state.msBusy = false;
    render();
  }
}

async function loginThird() {
  const server = $('thirdServer') ? $('thirdServer').value.trim() : '';
  const username = $('thirdUser') ? $('thirdUser').value.trim() : '';
  const password = $('thirdPass') ? $('thirdPass').value : '';
  try {
    const res = await api.loginThirdParty(server, username, password);
    if (!res.ok) throw new Error(res.error || '登录失败');
    state.accounts = res.accounts;
    state.activeAccountId = res.activeAccountId;
    state.accountInspectId = res.activeAccountId;
    state.accountAdding = false;
    accountError = '';
    toast('第三方账户已添加', 'success');
    render();
  } catch (e) {
    accountError = e.message;
    render();
  }
}

async function selectAccount(id) {
  const res = await api.selectAccount(id);
  if (res.ok) {
    state.activeAccountId = id;
    toast('已切换账户');
    render();
  }
}

async function removeAccount(id) {
  if (!confirm('确定移除这个账户？')) return;
  const res = await api.removeAccount(id);
  if (res.ok) {
    state.accounts = res.accounts;
    state.activeAccountId = res.activeAccountId;
    toast('账户已移除');
    render();
  }
}

async function refreshAccount(id) {
  const res = await api.refreshAccount(id);
  if (!res.ok) { toast(res.error || '刷新失败', 'error'); return; }
  state.accounts = res.accounts;
  toast('凭据已刷新', 'success');
  render();
}

async function chooseGameDir() {
  const res = await api.chooseGameDir();
  if (res.canceled) return;
  state.config.gameDir = res.gameDir;
  state.installed = res.installed;
  toast('游戏目录已切换', 'success');
  render();
}

async function chooseJava() {
  const res = await api.chooseJava();
  if (res.canceled) return;
  state.java = res.java;
  toast('Java 已更新', 'success');
  render();
}

async function detectJava() {
  const list = await api.detectJava();
  state.javaList = list;
  if (!list.length) { toast('没有自动检测到 Java，可手动选择或下载', 'error'); return; }
  openModal({
    title: '检测到 ' + list.length + ' 个 Java',
    desc: '选择用于启动游戏的 Java。版本不满足时会提示。',
    body: '<div class="loader-choices">' + list.map((j) =>
      '<button class="loader-choice" data-action="pick-java" data-path="' + esc(j.path) + '">' +
      '<strong>Java ' + j.major + '</strong><span>' + esc(j.version) + ' · ' + esc(j.path) + '</span></button>').join('') + '</div>',
    actions: [{ label: '取消', kind: 'ghost', action: 'close-modal' }]
  });
}

async function pickJava(path) {
  closeModal();
  try {
    const res = await api.setJava(path);
    if (!res.ok) throw new Error(res.error || '设置失败');
    state.java = res.java;
    toast('已选择 Java ' + res.java.major, 'success');
    render();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function downloadJava(major) {
  toast('开始下载 Java ' + major + '，进度见右下角');
  const res = await api.downloadJava(major);
  if (!res.ok) { toast(res.error || '下载失败', 'error'); return; }
  state.java = res.java;
  toast('Java ' + major + ' 已安装', 'success');
  render();
}

async function setTheme(color) {
  state.config.accent = color;
  applyAccent(color);
  await api.patchConfig({ accent: color });
  toast('主题色已更新');
  render();
}

async function openLogs() {
  if (state.launchLogFile) await api.showItem(state.launchLogFile);
  else await api.openPath(state.config.gameDir);
}

async function loadLatestLog() {
  try {
    state.latestLog = await api.latestLog();
  } catch {
    state.latestLog = '';
  }
  if (state.page === 'logs') render();
}

async function copyLog() {
  const text = state.logLines.length
    ? state.logLines.map((l) => '[' + l.level + '] ' + l.text).join('\n')
    : state.latestLog;
  if (!text) { toast('没有可复制的日志', 'error'); return; }
  try {
    await navigator.clipboard.writeText(text);
    toast('日志已复制', 'success');
  } catch {
    toast('复制失败', 'error');
  }
}

/* ---------------- Modal / bindings ---------------- */

function openModal({ title, desc, body, actions, className }) {
  const root = $('modalRoot');
  if (!root.classList.contains('open')) state.modalReturnFocus = document.activeElement;
  root.classList.add('open');
  root.classList.toggle('drawer-root', className === 'launcher-center');
  root.innerHTML = '<div class="modal' + (className ? ' ' + className : '') + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle" tabindex="-1">' +
    (className === 'launcher-center' ? '<div class="notification-heading"><h3 id="modalTitle">' + esc(title) +
      '</h3><button class="notification-close" data-action="close-modal" aria-label="关闭通知">' + icon('close', 18) + '</button></div>' : '<h3 id="modalTitle">' + esc(title) + '</h3>') +
    (desc ? '<div class="modal-desc">' + esc(desc) + '</div>' : '') +
    (body || '') +
    '<div class="modal-actions">' + (actions || []).map((a) => {
      const extra = Object.keys(a)
        .filter((k) => !['label', 'kind', 'action'].includes(k))
        .map((k) => ' data-' + esc(k) + '="' + esc(a[k]) + '"').join('');
      return '<button class="btn ' + (a.kind === 'primary' ? 'btn-primary' : 'btn-ghost') +
        '" data-action="' + esc(a.action) + '"' + extra + '>' + esc(a.label) + '</button>';
    }).join('') + '</div></div>';
  requestAnimationFrame(() => {
    const target = root.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled]), [role="dialog"]');
    if (target) target.focus();
  });
}

function closeModal() {
  state.noticeOpenId = '';
  clearNoticeRetry();
  const root = $('modalRoot');
  root.classList.remove('open');
  root.classList.remove('drawer-root');
  root.innerHTML = '';
  const target = state.modalReturnFocus;
  if (target && target.isConnected) target.focus();
  else if (state.page === 'home') document.querySelector('.scene-notices')?.focus();
  state.modalReturnFocus = null;
}

function saveSize(bytes) {
  if (!bytes) return '0 KB';
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  return Math.max(1, Math.round(bytes / 1024)) + ' KB';
}

async function openSavesModal() {
  const versionId = currentVersionId();
  if (!versionId) { toast('请先安装并选择一个版本', 'error'); return; }
  let res;
  try { res = await api.savesList(versionId); } catch (e) { res = { ok: false, error: e.message }; }
  if (!res || !res.ok) {
    toast('读取存档失败：' + ((res && res.error) || '未知错误'), 'error');
    return;
  }
  const worlds = res.worlds || [];
  let body = '';
  if (!worlds.length) {
    body = '<div class="card"><div class="inline-note">当前实例还没有存档。进入游戏创建世界后，这里会出现可备份的存档。</div></div>';
  } else {
    body = '<div class="saves-list">' + worlds.map((w) => {
      const backups = w.backups || [];
      const rows = backups.length
        ? backups.map((b) => '<div class="save-backup"><span class="save-backup-name">' + esc(b.label) +
            ' · ' + saveSize(b.size) + '</span><span class="save-backup-actions">' +
            '<button class="btn btn-ghost btn-sm" data-action="save-restore" data-world="' + esc(w.name) +
            '" data-file="' + esc(b.file) + '">回滚</button>' +
            '<button class="btn btn-ghost btn-sm danger-text" data-action="save-remove" data-world="' + esc(w.name) +
            '" data-file="' + esc(b.file) + '">删除</button></span></div>').join('')
        : '<div class="save-empty">暂无快照</div>';
      return '<div class="save-row"><div class="save-row-head"><div><b>' + esc(w.name) + '</b><span>' +
        backups.length + ' 个快照</span></div><button class="btn btn-soft btn-sm" data-action="save-backup" data-world="' +
        esc(w.name) + '">立即备份</button></div>' + rows + '</div>';
    }).join('') + '</div>';
  }
  openModal({
    title: '存档快照与回滚',
    desc: '当前实例：' + versionId + '。快照保存在实例目录的 emcl-backups/saves 下；回滚前会自动再备份当前存档。',
    body,
    actions: [{ label: '关闭', action: 'close-modal' }]
  });
}

function openLightMultiplayerModal() {
  const body = '<div class="card"><div class="inline-note">轻量联机不需要租服务器或做端口映射：房主用组网工具创建房间，伙伴加入同一网络后，在游戏里“对局域网开放”即可联机。EMCL 不内置这些工具，也不会上传存档。</div>' +
    '<div class="light-mp-grid">' +
    '<div class="light-mp-card"><b>Terracotta（陶瓦联机）</b><span>专为 Minecraft 局域网联机设计：房主创建房间获得房间码，伙伴输入房间码加入，开箱即用。</span>' +
    '<div class="inline-actions"><button class="btn btn-soft btn-sm" data-action="open-url" data-url="https://burningtnt.github.io/Terracotta/">使用文档</button>' +
    '<button class="btn btn-ghost btn-sm" data-action="open-url" data-url="https://github.com/burningtnt/Terracotta">GitHub</button></div></div>' +
    '<div class="light-mp-card"><b>EasyTier</b><span>通用 P2P 组网：房主和伙伴加入同一个虚拟网络，再按虚拟 IP 连接；适合需要自定义网络或跨平台组网的场景。</span>' +
    '<div class="inline-actions"><button class="btn btn-soft btn-sm" data-action="open-url" data-url="https://easytier.cn">官网</button>' +
    '<button class="btn btn-ghost btn-sm" data-action="open-url" data-url="https://github.com/EasyTier/EasyTier">GitHub</button></div></div>' +
    '</div></div>' +
    '<div class="card"><b>联机步骤</b><ol class="light-mp-steps"><li>房主下载并打开 Terracotta 或 EasyTier，创建房间/网络，把房间码或虚拟 IP 发给伙伴。</li>' +
    '<li>伙伴加入同一房间/网络。</li><li>房主进入单人世界，按 Esc → 对局域网开放；记下聊天栏里的端口。</li>' +
    '<li>伙伴进入多人游戏 → 直接连接，输入“房主虚拟 IP:端口”；Terracotta 通常会自动发现局域网世界。</li></ol></div>' +
    '<div class="card-subtitle">提示：联机前请确认双方 Minecraft 版本和模组一致；公共网络下不要随意分享房间码。本入口只提供工具说明，不代管账号或流量。</div>';
  openModal({
    title: '轻量联机（Terracotta / EasyTier）',
    desc: '不租服务器，也能和伙伴一起玩。',
    body,
    actions: [{ label: '关闭', action: 'close-modal' }]
  });
}

const INSTANCE_TEMPLATES = [
  {
    id: 'vanilla', title: '原版生存', desc: '最新正式版、4GB 内存、G1GC；不启用版本隔离，适合只玩原版的玩家。',
    playerType: 'vanilla', maxMemory: 4096, minMemory: 1024, gc: 'G1GC', isolation: false, page: 'resources', tab: 'versions'
  },
  {
    id: 'modded', title: '模组整合', desc: '4GB 内存、G1GC、开启版本隔离；跳转到整合包页，导入或在线下载整合包。',
    playerType: 'modded', maxMemory: 4096, minMemory: 1024, gc: 'G1GC', isolation: true, page: 'modpacks'
  },
  {
    id: 'server', title: '服务器服主', desc: '开启版本隔离与 NBT/服务器功能；跳转到服务器页，添加或生成服务端。',
    playerType: 'server', maxMemory: 4096, minMemory: 1024, gc: 'G1GC', isolation: true, page: 'servers'
  },
  {
    id: 'creator', title: '资源 / 光影创作', desc: '2GB 内存、开启版本隔离；跳转到资源页搜索资源、光影和整合包。',
    playerType: 'creator', maxMemory: 2048, minMemory: 512, gc: 'G1GC', isolation: true, page: 'resources', tab: 'resources', resourceKind: 'resourcepack'
  }
];

function openInstanceTemplates() {
  const body = '<div class="card"><div class="inline-note">按用途一键预置玩家类型、内存、GC 与版本隔离，然后跳转到对应的安装/管理页面。模板只修改启动器配置，不下载游戏本体；之后仍需要你选择或导入版本。</div>' +
    '<div class="light-mp-grid template-grid">' + INSTANCE_TEMPLATES.map((t) =>
      '<div class="light-mp-card"><b>' + esc(t.title) + '</b><span>' + esc(t.desc) + '</span>' +
      '<div class="inline-actions"><button class="btn btn-soft btn-sm" data-action="apply-template" data-template="' + esc(t.id) + '">套用模板</button></div></div>').join('') +
    '</div></div>';
  openModal({
    title: '实例模板',
    desc: '选一个最接近你玩法的模板，之后再安装或导入具体版本。',
    body,
    actions: [{ label: '关闭', action: 'close-modal' }]
  });
}

const PLAYER_TYPES = {
  vanilla: { label: '休闲原版', hint: '玩原版生存、创造，偶尔加资源包', nbt: false, servers: false, dev: false, java: true, isolation: false },
  modded: { label: '模组 / 整合包', hint: '经常安装模组、光影和整合包', nbt: false, servers: false, dev: false, java: true, isolation: true },
  server: { label: '服务器服主', hint: '开服、管理玩家和调试存档', nbt: true, servers: true, dev: false, java: true, isolation: false },
  creator: { label: '资源 / 光影创作者', hint: '制作资源包、光影、皮肤或地图', nbt: true, servers: false, dev: false, java: true, isolation: true },
  developer: { label: '开发者 / 技术玩家', hint: '调试启动器、公告和内部功能', nbt: true, servers: true, dev: true, java: true, isolation: true }
};

function showPlayerTypeSetup() {
  const cards = Object.entries(PLAYER_TYPES).map(([id, p]) =>
    '<button class="player-type-card" data-action="choose-player-type" data-type="' + id + '">' +
    '<b>' + p.label + '</b><small>' + p.hint + '</small><span>选择 →</span></button>').join('');
  openModal({
    title: '你是哪种类型的玩家？',
    desc: 'EMCL 会根据你的玩法推荐功能，之后可以在“设置 → 功能”中随时修改。',
    className: 'player-type-modal',
    body: '<div class="player-type-grid">' + cards + '</div>',
    actions: []
  });
}

function showRecommendedFeatures(type) {
  const preset = PLAYER_TYPES[type] || PLAYER_TYPES.vanilla;
  const current = state.config || {};
  const selected = {
    nbt: preset.nbt,
    servers: preset.servers,
    dev: preset.dev,
    java: preset.java,
    isolation: preset.isolation
  };
  const items = [
    { id: 'frNbt', title: 'NBT 编辑器', hint: 'level.dat、playerdata 和 .nbt 文件', checked: selected.nbt },
    { id: 'frServers', title: '服务器工具', hint: '本地服务端、RCON 和内网穿透', checked: selected.servers },
    ...(isDeveloper() ? [{ id: 'frDevTools', title: '开发者工具', hint: '开发者设置和公告管理', checked: selected.dev }] : [])
  ];
  const cards = items.map((f) => '<label class="first-run-option"><input type="checkbox" id="' + f.id + '"' + (f.checked ? ' checked' : '') + '>' +
    '<span class="first-run-check"></span><span><b>' + f.title + '</b><small>' + f.hint + '</small></span></label>').join('');
  openModal({
    title: '为「' + preset.label + '」推荐这些功能',
    desc: '推荐项已经勾选，你可以取消不需要的；应用后仍可在设置中修改。',
    className: 'first-run-modal',
    body: '<div class="first-run-options">' + cards + '</div>' +
      '<label class="first-run-option"><input type="checkbox" id="frAutoJava"' + (selected.java ? ' checked' : '') + '>' +
      '<span class="first-run-check"></span><span><b>自动安装 Java 17</b><small>缺少 Java 时自动下载，适合第一次使用</small></span></label>' +
      '<label class="first-run-option"><input type="checkbox" id="frIsolation"' + (selected.isolation ? ' checked' : '') + '>' +
      '<span class="first-run-check"></span><span><b>版本隔离</b><small>每个版本独立保存模组和配置，模组玩家推荐</small></span></label>' +
      '<label class="first-run-option"><input type="checkbox" id="frShortcut" checked>' +
      '<span class="first-run-check"></span><span><b>创建桌面快捷方式</b><small>以后可以从桌面直接打开 EMCL</small></span></label>',
    actions: [{ label: '应用推荐', kind: 'primary', action: 'player-type-finish' }]
  });
}

async function finishPlayerTypeSetup() {
  const get = (id) => {
    const el = document.getElementById(id);
    return !!(el && el.checked);
  };
  const makeShortcut = get('frShortcut');
  const autoJava = get('frAutoJava');
  const type = onboardingPlayerType || 'vanilla';
  const patch = {
    playerType: type,
    playerTypeAsked: true,
    firstRun: false,
    featureNbt: get('frNbt'),
    featureServers: get('frServers'),
    autoInstallJava: autoJava,
    isolation: get('frIsolation')
  };
  if (isDeveloper()) patch.featureDevTools = get('frDevTools');
  try {
    const res = await api.patchConfig(patch);
    state.config = res.config;
    state.firstRun = false;
  } catch (e) {
    toast(e.message || '保存推荐功能失败', 'error');
    return;
  }
  closeModal();
  render();
  if (makeShortcut && api.createDesktopShortcut) {
    api.createDesktopShortcut().then((r) => {
      if (r && r.ok) toast('已创建桌面快捷方式', 'success');
    }).catch(() => {});
  }
  if (autoJava && (!state.java || !state.java.ok || state.java.tooOld)) {
    setTimeout(() => downloadJava(17).catch(() => {}), 500);
  }
}

function showFirstRunSetup() {
  const c = state.config || {};
  const features = [
    { id: 'frNbt', key: 'featureNbt', title: 'NBT 编辑器', hint: '查看和修改 level.dat、playerdata 和 .nbt 文件', checked: c.featureNbt !== false },
    { id: 'frServers', key: 'featureServers', title: '服务器工具', hint: '本地服务器、RCON、内网穿透和服务器推荐', checked: c.featureServers !== false },
    ...(isDeveloper() ? [{ id: 'frDevTools', key: 'featureDevTools', title: '开发者工具', hint: '开发者设置、公告管理和内部测试入口', checked: c.featureDevTools !== false }] : [])
  ];
  const cards = features.map((f) => '<label class="first-run-option"><input type="checkbox" id="' + f.id + '"' + (f.checked ? ' checked' : '') + '>' +
    '<span class="first-run-check"></span><span><b>' + f.title + '</b><small>' + f.hint + '</small></span></label>').join('');
  openModal({
    title: '选择你需要的功能',
    desc: 'EMCL 会记住这次选择，以后可以在“设置 → 功能”中随时修改。',
    className: 'first-run-modal',
    body: '<div class="first-run-core"><span class="tag tag-blue">始终启用</span><b>游戏安装与启动</b><small>版本、账户、资源、皮肤和更新</small></div>' +
      '<div class="first-run-options">' + cards + '</div>' +
      '<label class="first-run-option"><input type="checkbox" id="frAutoJava">' +
      '<span class="first-run-check"></span><span><b>自动安装 Java 17</b><small>首次启动缺少 Java 时自动下载；也可以以后手动安装</small></span></label>' +
      '<label class="first-run-option"><input type="checkbox" id="frShortcut" checked>' +
      '<span class="first-run-check"></span><span><b>创建桌面快捷方式</b><small>以后可以从桌面直接打开 EMCL</small></span></label>',
    actions: [{ label: '完成设置', kind: 'primary', action: 'first-run-finish' }]
  });
}

async function finishFirstRunSetup() {
  const get = (id) => {
    const el = document.getElementById(id);
    return !!(el && el.checked);
  };
  const makeShortcut = get('frShortcut');
  const autoJava = get('frAutoJava');
  const patch = {
    firstRun: false,
    featureNbt: get('frNbt'),
    featureServers: get('frServers'),
    autoInstallJava: autoJava
  };
  if (isDeveloper()) patch.featureDevTools = get('frDevTools');
  try {
    const res = await api.patchConfig(patch);
    state.config = res.config;
    state.firstRun = false;
  } catch (e) {
    toast(e.message || '保存功能选择失败', 'error');
    return;
  }
  closeModal();
  render();
  if (makeShortcut && api.createDesktopShortcut) {
    api.createDesktopShortcut().then((r) => {
      if (r && r.ok) toast('已创建桌面快捷方式', 'success');
      else if (r && r.error) toast(r.error, 'error');
    }).catch(() => {});
  }
  if (autoJava && (!state.java || !state.java.ok || state.java.tooOld)) {
    setTimeout(() => downloadJava(17).catch(() => {}), 400);
  }
}

function redactSensitive(text) {
  return String(text || '')
    .replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, '<redacted-jwt>')
    .replace(/(access[_-]?token|refresh[_-]?token|authorization|bearer|client[_-]?secret)\s*[:=]\s*[^\s,;]+/gi,
      '$1=<redacted>')
    .replace(/[A-Za-z0-9+/_-]{120,}={0,2}/g, '<redacted-long-token>');
}

function feedbackLogTail(limit = 3000) {
  const raw = state.latestLog || (state.logLines || []).map((l) => l.text).join('\n');
  if (!raw) return '（没有可用日志）';
  return redactSensitive(raw.split(/\r?\n/).slice(-80).join('\n')).slice(-limit);
}

function feedbackSystemInfo() {
  const account = currentAccount();
  const java = state.java;
  return [
    'EMCL ' + displayVersion(),
    '通道: ' + (isDeveloper() ? '开发者版本' : '发布版'),
    '系统: ' + (navigator.userAgent || navigator.platform || ''),
    'Java: ' + (java && java.ok ? (java.version + ' / ' + java.path) : '未检测到'),
    '当前版本: ' + (currentVersionId() || '无'),
    '账户类型: ' + (account ? accountKind(account.kind) : '未登录'),
    '内存设置: ' + (state.config ? (state.config.minMemory + ' - ' + state.config.maxMemory + ' MB') : '')
  ].join('\n');
}

function buildFeedbackReport() {
  const type = $('feedbackType') ? $('feedbackType').value : '其他';
  const title = $('feedbackTitle') ? $('feedbackTitle').value.trim() : '';
  const detail = $('feedbackDetail') ? $('feedbackDetail').value.trim() : '';
  const includeLog = $('feedbackIncludeLog') ? $('feedbackIncludeLog').checked : true;
  const body = [
    '### 问题描述',
    detail || '（请补充复现步骤、期望结果和实际结果）',
    '',
    '### 环境信息',
    '```text',
    feedbackSystemInfo(),
    '```',
    includeLog ? '\n### 最近日志\n```text\n' + feedbackLogTail() + '\n```' : ''
  ].join('\n');
  return { type, title: title || (type + '反馈'), body };
}

function openFeedbackModal() {
  const version = (state.appVersion || (typeof displayVersion === 'function' ? displayVersion() : '')).replace(/^v/, '');
  const feedbackApp = isDeveloper() ? '开发者版' : (document.title.includes('Sianh') ? '商弦特供版' : 'EMCL 发布版');
  const url = 'https://www.emcl.life/feedback/?app=' + encodeURIComponent(feedbackApp) +
    '&version=' + encodeURIComponent(version);
  api.openExternal(url).then((res) => {
    if (res && res.ok === false) toast(res.error || '打开反馈页面失败', 'error');
    else toast('已打开网页反馈，请填写邮箱后提交', 'success');
  }).catch((e) => toast(e.message || '打开反馈页面失败', 'error'));
}

async function copyFeedbackReport() {
  const report = buildFeedbackReport();
  const text = '## ' + report.title + '\n\n' + report.body;
  try {
    await navigator.clipboard.writeText(text);
    toast('错误报告已复制，可粘贴到任意反馈渠道', 'success');
  } catch {
    toast('复制失败', 'error');
  }
}

async function submitFeedback() {
  const report = buildFeedbackReport();
  const body = report.body.slice(0, 6000);
  const title = '[Bug] ' + report.title.slice(0, 80);
  const url = 'https://github.com/MC-Enderman7810/EndermanMineCraftLauncher/issues/new' +
    '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
  const res = await api.openUpdate(url);
  if (!res || !res.ok) {
    toast((res && res.error) || '打开 GitHub 失败，请先复制报告', 'error');
    return;
  }
  toast('已打开 GitHub，请检查内容后点击提交', 'success');
}

function showNoticeDialog({ title, message, actions }) {
  const root = document.createElement('div');
  root.className = 'modal-root open notice-layer';
  root.innerHTML = '<div class="modal notice-modal"><h3>' + esc(title) + '</h3>' +
    '<div class="modal-desc">' + esc(message) + '</div><div class="modal-actions"></div></div>';
  const bar = root.querySelector('.modal-actions');
  (actions || [{ label: '知道了', kind: 'primary' }]).forEach((action) => {
    const btn = document.createElement('button');
    btn.className = 'btn ' + (action.kind === 'primary' ? 'btn-primary' : 'btn-ghost');
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      if (action.onClick) action.onClick();
      root.remove();
    });
    bar.appendChild(btn);
  });
  document.body.appendChild(root);
}

function showErrorModal(title, message) {
  const sig = String(title) + '|' + String(message);
  if (state.lastError && state.lastError.sig === sig && Date.now() - state.lastError.at < 2000 &&
      $('modalRoot').classList.contains('open')) return;
  state.lastError = { title, message, sig, at: Date.now() };
  openModal({
    title,
    desc: '请查看错误详情；可以复制完整信息，方便反馈或排查。',
    body: '<pre class="error-detail">' + esc(String(message || '未知错误')) + '</pre>' +
      '<div class="card-subtitle" style="margin-top:8px">复制内容会包含版本、系统、错误信息和最近日志。</div>',
    actions: [
      { label: '复制错误信息（含日志文件）', kind: 'primary', action: 'copy-error' },
      { label: '发送到支持邮箱', kind: 'ghost', action: 'email-error' },
      { label: '查看日志', kind: 'ghost', action: 'goto-logs' },
      { label: '知道了', kind: 'ghost', action: 'close-modal' }
    ]
  });
}

async function copyErrorInfo() {
  const err = state.lastError || { title: '错误', message: '未知错误' };
  let logs = (state.logLines || []).slice(-80).map((line) => {
    if (typeof line === 'string') return line;
    return (line && (line.text || line.message)) || String(line);
  }).join('\n');
  try {
    const latest = await api.latestLog();
    const text = typeof latest === 'string' ? latest : (latest && latest.text);
    if (text) {
      logs += '\n\n--- 最近启动日志 ---\n' + text.split(/\r?\n/).slice(-250).join('\n');
    }
  } catch { /* ignore */ }
  const text = [
    'EMCL 错误报告',
    '时间：' + new Date().toLocaleString(),
    '版本：' + (state.appVersion || '') + (isDeveloper() ? 'kfz' : ''),
    '系统：' + navigator.userAgent,
    '标题：' + err.title,
    '',
    '错误信息：',
    String(err.message || ''),
    '',
    '最近日志：',
    logs || '（无）'
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    toast('错误信息已复制', 'success');
  } catch {
    showErrorModal('复制失败', '无法访问剪贴板，请打开「日志」页手动复制。');
  }
}

async function emailErrorInfo() {
  const err = state.lastError || { title: '错误', message: '未知错误' };
  let logs = (state.logLines || []).slice(-50).map((line) => {
    if (typeof line === 'string') return line;
    return (line && (line.text || line.message)) || String(line);
  }).join('\n');
  try {
    const latest = await api.latestLog();
    const text = typeof latest === 'string' ? latest : (latest && latest.text);
    if (text) logs += '\n\n--- 最近启动日志 ---\n' + text.split(/\r?\n/).slice(-150).join('\n');
  } catch { /* ignore */ }
  const body = [
    'EMCL 错误报告',
    '时间：' + new Date().toLocaleString(),
    '版本：' + (state.appVersion || '') + (isDeveloper() ? 'kfz' : ''),
    '系统：' + navigator.userAgent,
    '标题：' + err.title,
    '',
    '错误信息：',
    String(err.message || ''),
    '',
    '最近日志：',
    logs || '（无）'
  ].join('\n').slice(0, 1800);
  const subject = '[EMCL] ' + err.title;
  const url = 'mailto:' + SUPPORT_EMAIL +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(body);
  try {
    const res = await api.openExternal(url);
    if (!res || res.ok === false) {
      toast((res && res.error) || '无法打开邮件客户端，邮箱地址可手动复制', 'error');
    } else {
      toast('已打开邮件客户端，请确认发送', 'success');
    }
  } catch (e) {
    toast(e.message || '无法打开邮件客户端，邮箱地址可手动复制', 'error');
  }
}

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const message = reason && reason.message ? reason.message : String(reason || '未知错误');
  showErrorModal('未处理的错误', message);
});
window.addEventListener('error', (event) => {
  if (event && event.message) showErrorModal('程序错误', event.message);
});

function bind() {
  document.querySelector('.sidebar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav]');
    if (btn) setPage(btn.dataset.nav);
  });
  $('accountMini').addEventListener('click', () => setPage('accounts'));
  $('workspaceHelp').addEventListener('click', () => showLauncherCenter());

  $('winMin').addEventListener('click', () => api.windowMinimize());
  $('winMax').addEventListener('click', () => api.windowMaximize());
  $('winClose').addEventListener('click', () => api.windowClose());

  $('content').addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.tagName === 'BUTTON' && el.disabled) return;
    if (el.tagName === 'A') e.preventDefault();
    const menu = el.closest('.action-menu');
    if (menu) menu.open = false;
    try { await handleAction(el.dataset.action, el); }
    catch (err) { toast(err.message || '操作失败', 'error'); }
  });

  $('content').addEventListener('change', async (e) => {
    if (e.target.id === 'skinFileInput') {
      await uploadLocalSkin(e.target.files && e.target.files[0]);
      return;
    }
    if (e.target.id === 'nbtSearch') {
      state.nbtSearch = e.target.value;
      render();
      return;
    }
    if (e.target.dataset && e.target.dataset.nbtEdit) {
      const path = nbtPathFromData(e.target.dataset.nbtEdit);
      const parent = nbtParentOf(path);
      const key = path[path.length - 1];
      const tag = nbtGetByPath(state.nbtRoot, path);
      if (!parent || !tag) return;
      try {
        tag.value = nbtParseLeafValue(tag.type, e.target.value);
        state.nbtDirty = true;
        state.nbtError = '';
        render();
      } catch (err) {
        toast(err.message || 'NBT 值格式错误', 'error');
        render();
      }
      return;
    }
    if (e.target.dataset && e.target.dataset.skinVariant) {
      state.skinVariant = e.target.value === 'slim' ? 'slim' : 'steve';
      drawSkinCanvas();
      return;
    }
    if (e.target.dataset && e.target.dataset.skinLayer) {
      state.skinLayers[e.target.dataset.skinLayer] = !!e.target.checked;
      drawSkinCanvas();
      return;
    }
    const el = e.target.closest('[data-change]');
    if (el) {
      const key = el.dataset.change;
      if (key === 'version-filter') {
        state.versionFilter = el.value;
        render();
      } else if (key === 'resource-source') {
        await selectResourceSource(el.value);
        if (el.isConnected) el.value = state.resourceSource;
      } else if (key === 'resource-version') {
        state.resourceVersionId = el.value;
        state.resourceHits = [];
        if (state.resourceKind === 'recommend') await loadRecommendations(true);
        else await loadContent();
        render();
      } else if (key === 'mods-version') {
        state.modsVersionId = el.value;
        state.modsData = null;
        await loadMods(true);
      } else if (key === 'resource-world') {
        state.resourceWorld = el.value;
        render();
      } else if (key === 'maxMemory' || key === 'minMemory') {
        await patchSetting(key, Number(el.value));
      } else if (key === 'colorMode') {
        await api.patchConfig({ colorMode: el.value });
        state.config.colorMode = el.value;
        applyColorMode(el.value);
      } else if (key === 'softwareRenderer') {
        await api.patchConfig({ softwareRenderer: el.checked });
        state.config.softwareRenderer = el.checked;
        toast(el.checked ? '兼容模式已开启，重启后生效' : '兼容模式已关闭，重启后生效');
      } else if (key === 'mesaRenderer') {
        await api.patchConfig({ mesaRenderer: el.checked });
        state.config.mesaRenderer = el.checked;
        toast(el.checked ? 'Mesa3D 软件渲染已开启，启动游戏时生效' : 'Mesa3D 软件渲染已关闭');
      } else if (key === 'language') {
        const lang = ['zh-CN', 'zh-TW', 'en-US', 'ja-JP', 'ko-KR', 'fr-FR', 'ru-RU'].includes(el.value)
          ? el.value : 'zh-CN';
        await api.patchConfig({ language: lang });
        location.reload();
      } else if (key === 'playerType') {
        await patchSetting('playerType', el.value);
        state.config.playerType = el.value;
        render();
      } else if (['isolation', 'closeAfterLaunch', 'featureNbt', 'featureServers', 'featureDevTools', 'autoInstallJava'].includes(key)) {
        await patchSetting(key, el.checked);
        if (state.page === 'nbt' && key === 'featureNbt' && !el.checked) state.page = 'home';
        if (state.page === 'servers' && key === 'featureServers' && !el.checked) state.page = 'home';
        render();
      } else if (key === 'downloadSource' || key === 'gc' || key === 'jvmArgs') {
        await patchSetting(key, el.value);
      }
      return;
    }
    const range = e.target.closest('[data-range]');
    if (range) {
      const key = range.dataset.range;
      const label = $(key + 'Label');
      if (label) label.textContent = range.value + ' MB';
      await patchSetting(key, Number(range.value));
    }
  });

  $('content').addEventListener('input', (e) => {
    const range = e.target.closest('[data-range]');
    if (range) {
      const label = $(range.dataset.range + 'Label');
      if (label) label.textContent = range.value + ' MB';
    }
    if (e.target.id === 'versionSearch') {
      state.versionQuery = e.target.value;
    }
    if (e.target.id === 'modsSearch') {
      state.modsQuery = e.target.value;
      render();
      const input = $('modsSearch');
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    }
    if (e.target.id === 'pickerSearch') {
      state.pickerQuery = e.target.value;
      const list = document.querySelector('.version-picker-list');
      if (list) {
        const query = state.pickerQuery.trim().toLocaleLowerCase();
        let visible = 0;
        list.querySelectorAll('.version-picker-row').forEach((row) => {
          row.hidden = !!query && !row.textContent.toLocaleLowerCase().includes(query);
          if (!row.hidden) visible++;
        });
        const empty = document.querySelector('.version-picker-no-match');
        if (empty) empty.hidden = visible > 0;
      }
    }
  });

  $('content').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'offlineName') { loginOffline(); return; }
    if (e.key === 'Enter' && e.target.id === 'thirdPass') { loginThird(); return; }
    if (e.key === 'Enter' && e.target.id === 'versionSearch') {
      state.versionQuery = e.target.value;
      render();
    }
    if (e.key === 'Enter' && e.target.id === 'resourceSearch') {
      doSearch();
    }
    if (e.key === 'Enter' && e.target.id === 'serverCommand') {
      sendServerCommand();
    }
  });

  $('modalRoot').addEventListener('click', async (e) => {
    if (e.target === $('modalRoot')) {
      if (state.noticeOpenId) return;
      closeModal();
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const menu = el.closest('.action-menu');
    if (menu) menu.open = false;
    try { await handleAction(el.dataset.action, el); }
    catch (err) { toast(err.message || '操作失败', 'error'); }
  });
  document.addEventListener('toggle', (e) => {
    const menu = e.target;
    if (!(menu instanceof HTMLDetailsElement) || !menu.classList.contains('action-menu') || !menu.open) return;
    document.querySelectorAll('.action-menu[open]').forEach((other) => { if (other !== menu) other.open = false; });
    requestAnimationFrame(() => {
      if (!menu.open || !menu.isConnected) return;
      const box = menu.querySelector('.action-menu-items');
      const anchor = menu.querySelector('summary').getBoundingClientRect();
      const size = box.getBoundingClientRect();
      box.style.left = Math.max(12, Math.min(anchor.right - size.width, innerWidth - size.width - 12)) + 'px';
      box.style.top = Math.max(12, Math.min(anchor.bottom + 5, innerHeight - size.height - 12)) + 'px';
    });
  }, true);
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.action-menu')) document.querySelectorAll('.action-menu[open]').forEach((menu) => { menu.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.action-menu[open]').forEach((menu) => { menu.open = false; menu.querySelector('summary').focus(); });
  });
  window.addEventListener('resize', () => document.querySelectorAll('.action-menu[open]').forEach((menu) => { menu.open = false; }));
  document.addEventListener('scroll', (e) => {
    if (e.target instanceof Element && e.target.closest('.action-menu-items')) return;
    document.querySelectorAll('.action-menu[open]').forEach((menu) => { menu.open = false; });
  }, true);
  $('modalRoot').addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !state.noticeOpenId) { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const items = Array.from($('modalRoot').querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'))
      .filter((el) => el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !items.includes(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !items.includes(document.activeElement))) { e.preventDefault(); first.focus(); }
  });
}

async function patchSetting(key, value) {
  try {
    const res = await api.patchConfig({ [key]: value });
    state.config = res.config;
    applyAccent(state.config.accent);
    if (key === 'gameDir') toast('游戏目录已更新');
  } catch (e) {
    toast(e.message || '保存失败', 'error');
  }
}

(async function init() {
  if (!api || typeof api.getState !== 'function') {
    $('content').innerHTML = '<div class="bridge-help" role="alert"><h2>请从启动器打开此页面</h2>' +
      '<p>直接在浏览器中打开源文件时，无法连接启动器功能。</p>' +
      '<p>运行 <code>npm run start:dev</code> 启动开发版，或运行 ' +
      '<code>npm run preview:ui</code> 后访问 <code>http://127.0.0.1:4174</code> 查看界面预览。</p></div>';
    return;
  }
  bind();
  try {
    const s = await api.getState();
    state.config = s.config;
    state.accounts = s.accounts;
    state.activeAccountId = s.activeAccountId;
    state.installed = s.installed;
    state.java = s.java;
    state.appVersion = s.appVersion || '';
    state.tasks = s.tasks || [];
    state.resourceVersionId = currentVersionId();
    state.firstRun = s.config.firstRun;
    state.page = 'home';
    state.glInfo = getRenderInfo();
    openGLSupport = detectOpenGL();
    if (!openGLSupport && !state.config.softwareRenderer) setTimeout(showOpenGLWarning, 900);
    if (window.EMCL_I18N) window.EMCL_I18N.setLanguage(state.config.language || 'zh-CN');
    render();
    if (!state.config.playerTypeAsked) setTimeout(showPlayerTypeSetup, 300);
    else if (state.firstRun) setTimeout(showFirstRunSetup, 300);
    if (!state.firstRun && state.config.autoInstallJava && (!state.java || !state.java.ok || state.java.tooOld)) {
      setTimeout(() => downloadJava(17).catch(() => {}), 1200);
    }
    loadLatestLog();
    loadLocalAnnouncements();
    loadAnnouncerStatus();
    loadAnnouncements(false);
    loadServers();
    checkForUpdates(false, false);
    if (!state.installed.length) {
      // 首次启动不自动拉清单，避免无网络时卡住
    }
  } catch (e) {
    document.getElementById('content').innerHTML = '<div class="card">' + emptyState('启动器初始化失败：' + e.message, 'info') + '</div>';
  }

  api.onServerLog(({ id, line }) => {
    if (id !== state.serverId) return;
    state.serverLogs.push(line);
    state.serverLogs = state.serverLogs.slice(-300);
    if (state.page === 'servers') render();
  });
  api.onServerState(() => loadServers());

  api.onTask((task) => {
    const index = state.tasks.findIndex((t) => t.id === task.id);
    if (index >= 0) state.tasks[index] = task;
    else state.tasks.unshift(task);
    renderTasks();
    if (task.state === 'done' && /install|loader|modpack|content/.test(task.id)) {
      setTimeout(async () => {
        try {
          state.installed = await api.listInstalled();
          render();
        } catch { /* ignore */ }
      }, 800);
    }
  });

  setInterval(refreshServerStatus, 6000);
  setInterval(() => {
    if (state.page === 'skins' && document.visibilityState === 'visible' && !state.skinLoading && currentAccount() && currentAccount().kind !== 0) {
      loadSkinPage(true);
    }
  }, 60000);

  api.onLaunchProgress((info) => {
    if (!info) return;
    state.launchProgress = Number(info.percent) || 0;
    if (state.launchWaiting && Number(info.percent) >= 90) state.launchWaiting = false;
    state.launchProgressText = info.text || '';
    renderLaunchProgress();
  });

  api.onLaunchLog((line) => {
    if (state.launchWaiting && line && line.text &&
        /LWJGL|Setting user|Created:|Sound engine|OpenAL|Backend library/i.test(line.text)) {
      state.launchProgress = 90;
      state.launchProgressText = '创建游戏窗口';
      renderLaunchProgress();
    }
    state.logLines.push(line);
    if (state.logLines.length > 600) state.logLines.shift();
    if (state.page === 'logs') {
      const box = $('logBox');
      if (box) {
        const span = document.createElement('span');
        span.className = 'log-line ' + (line.level === 'err' ? 'err' : 'out');
        span.textContent = line.text;
        document.querySelector('.log-empty')?.remove();
        box.appendChild(span);
        box.scrollTop = box.scrollHeight;
      }
    }
  });

  api.onLaunchExit((info) => {
    clearTimeout(state.launchWaitTimer);
    state.launchWaitTimer = null;
    state.gameRunning = false;
    state.launching = false;
    state.launchWaiting = false;
    state.launchProgress = 0;
    state.launchProgressText = '';
    if (info && info.code === 0) toast('游戏已退出', 'success');
    else toast('游戏进程结束，退出码 ' + (info ? info.code : '?'), '');
    render();
  });

  api.onVersionsChanged((installed) => {
    state.installed = installed;
    render();
  });

  api.onWindowMaximized(() => {});

  api.onDevUpdateStatus((update) => {
    if (!update) return;
    state.devUpdate = update;
    if (state.page === 'settings') render();
  });

  api.onUpdateStatus((update) => {
    if (!update) return;
    state.update = update;
    state.updateChecking = false;
    if (update.hasUpdate && state.notifiedUpdate !== update.latest) {
      state.notifiedUpdate = update.latest;
      toast('发现新版本 ' + update.latest, 'success');
    }
    render();
  });

  api.onAnnouncements((result) => {
    if (!result || !result.ok) return;
    state.announcements = result.items || [];
    if (unseenPopupAnnouncements().length) scheduleAnnouncementPopup();
    render();
  });

  const dropOverlay = document.createElement('div');
  dropOverlay.id = 'emclDropOverlay';
  dropOverlay.innerHTML = '<div class="emcl-drop-card"><b>松开以导入</b><span>模组：.jar · 资源包 / 光影 / 数据包：.zip · 整合包：.mrpack</span></div>';
  document.body.appendChild(dropOverlay);
  let dragDepth = 0;
  document.addEventListener('dragenter', (event) => {
    if (!event.dataTransfer || !Array.from(event.dataTransfer.types || []).includes('Files')) return;
    event.preventDefault();
    dragDepth += 1;
    dropOverlay.classList.add('show');
  });
  document.addEventListener('dragover', (event) => {
    if (!event.dataTransfer || !Array.from(event.dataTransfer.types || []).includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  });
  document.addEventListener('dragleave', (event) => {
    if (!event.dataTransfer || !Array.from(event.dataTransfer.types || []).includes('Files')) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) dropOverlay.classList.remove('show');
  });
  document.addEventListener('drop', async (event) => {
    if (!event.dataTransfer || !event.dataTransfer.files || !event.dataTransfer.files.length) return;
    event.preventDefault();
    dragDepth = 0;
    dropOverlay.classList.remove('show');
    await handleDroppedFiles(Array.from(event.dataTransfer.files));
  });
})();
