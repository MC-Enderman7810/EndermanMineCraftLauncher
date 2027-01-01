(function () {
  'use strict';

  function detectOS() {
    var ua = navigator.userAgent || '';
    if (/HarmonyOS/i.test(ua)) return 'harmony';
    if (/Android/i.test(ua)) return 'android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
    if (/Mac OS X|Macintosh/i.test(ua)) return 'mac';
    if (/Linux/i.test(ua) && !/Android/i.test(ua)) return 'linux';
    if (/Windows/i.test(ua)) {
      // Windows on ARM exposes ARM in the UA or via userAgentData.
      if (/ARM/i.test(ua) || (navigator.userAgentData && /ARM/i.test(navigator.userAgentData.platform || ''))) return 'windows-arm';
      return 'windows';
    }
    return 'unknown';
  }

  var OS = detectOS();
  var VERSION = '1.27.00.07';
  var ANDROID_VERSION = '1.4.1';
  var LEGACY_VERSION = '1.26.26.67';
  var BASE = 'https://github.com/MC-Enderman7810/EndermanMineCraftLauncher/releases/download/';
  var PLAT = 'https://github.com/MC-Enderman7810/EMCL-macOS/releases/download/platforms-v1/';
  var MAP = {
    windows: { name: 'Windows 10 / 11', version: VERSION, label: '下载 Windows 便携版 ' + VERSION, href: './downloads/EMCL-Portable-' + VERSION + '.exe', note: '便携版约 97MB；安装版请从 Microsoft Store 获取' },
    'windows-arm': { name: 'Windows on ARM', version: VERSION, label: '下载 Windows 便携版 ' + VERSION, href: './downloads/EMCL-Portable-' + VERSION + '.exe', note: 'Windows ARM 设备通过 x64 转译运行；原生 ARM 支持仍在打磨' },
    mac: { name: 'macOS', version: LEGACY_VERSION, label: '下载 macOS 版', href: './download.html#allPlatforms', note: '提供 Intel 与 Apple Silicon 原生构建，未签名' },
    linux: { name: 'Linux', version: LEGACY_VERSION, label: '下载 Linux AppImage', href: PLAT + 'EMCL-1.26.2-6.67.AppImage', note: '提供 AppImage 与 .deb；AppImage 需先赋予执行权限' },
    legacy: { name: '旧版 Windows', version: LEGACY_VERSION, label: '下载旧版 Windows', href: './download.html#allPlatforms', note: 'Windows 7 / 8 / 8.1 使用 Legacy 构建' },
    android: { name: 'Android', version: ANDROID_VERSION, label: '下载 Android ' + ANDROID_VERSION + '（约 60MB）', href: './downloads/android/EMCL-Android-1.4.1-arm64.apk', note: 'arm64 · 约 60MB · 直连 api.emcl.life，Java 17/21 运行时按需下载' },
    harmony: { name: 'HarmonyOS', label: '查看鸿蒙签名指引', href: './harmony.html', note: '普通用户请勿直接安装未签名 HAP；HarmonyOS 4 及以下可使用 Android 1.4.1 APK' },
    ios: { name: 'iOS / iPadOS', label: '查看可用平台', href: './download.html#allPlatforms', note: '目前未提供 iOS 原生版本' },
    unknown: { name: '你的设备', label: '查看全部平台', href: './download.html#allPlatforms', note: '未能自动识别系统，请手动选择' }
  };
  var info = MAP[OS] || MAP.unknown;

  function setText(sel, text) {
    var el = document.querySelector(sel);
    if (el) el.textContent = text;
  }

  function applyHero() {
    var primary = document.getElementById('heroPrimary');
    if (primary) {
      primary.textContent = info.label;
      primary.setAttribute('href', info.href);
    }
    var kicker = document.getElementById('heroKicker');
    if (kicker) kicker.innerHTML = '<span class="dot"></span> ' + info.name + (info.version ? ' · 正式版 ' + info.version : '');
    var note = document.getElementById('heroOsNote');
    if (note) note.textContent = info.note;

    // Download page: mark the recommended platform card.
    document.querySelectorAll('.platform-card[data-platform]').forEach(function (card) {
      var p = card.getAttribute('data-platform');
      var recommended = (OS === 'windows' && p === 'windows') || (OS === 'windows-arm' && p === 'windows') || (OS === 'mac' && p === 'mac') || (OS === 'linux' && p === 'linux') || (OS === 'android' && p === 'android') || (OS === 'harmony' && p === 'harmony');
      if (recommended) card.classList.add('recommended');
    });
  }

  function applyCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        function done() {
          var old = btn.textContent;
          btn.textContent = '已复制';
          setTimeout(function () { btn.textContent = old; }, 1400);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          ta.remove();
          done();
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { applyHero(); applyCopyButtons(); });
  } else {
    applyHero();
    applyCopyButtons();
  }
})();
