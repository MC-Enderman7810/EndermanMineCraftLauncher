/* Shared light/dark + language state for every public page.
   The language choice is stored once and reused across all pages. */
(function () {
  'use strict';

  var LANGS = ['zh-CN', 'zh-TW', 'en-US', 'ja-JP', 'ko-KR', 'fr-FR', 'ru-RU'];
  var LABELS = {
    'zh-CN': '简体中文', 'zh-TW': '繁體中文', 'en-US': 'English',
    'ja-JP': '日本語', 'ko-KR': '한국어', 'fr-FR': 'Français', 'ru-RU': 'Русский'
  };
  var common = {
    '功能': 'Features', '说明': 'Guides', '下载': 'Download', '公告': 'News',
    '反馈': 'Feedback', '商弦': 'Sianh', '主页': 'Home', '首页': 'Home',
    '开发者模式': 'Developer mode', 'EMCL 开发者模式': 'EMCL Developer Mode',
    'Android 版': 'Android', '鸿蒙版': 'HarmonyOS', '小游戏': 'Mini games',
    '从商店下载': 'Get it from Microsoft Store',
    'Windows 10 / 11 · 正式版 1.26.26.42': 'Windows 10 / 11 · Stable 1.26.26.42',
    '微软 / 离线 / 第三方登录': 'Microsoft / Offline / Third-party',
    'OpenGL 自动检测 · 软件渲染兼容': 'Auto OpenGL detection · Software rendering',
    '此页面仅向内部开发人员开放。请输入访问密码。': 'This page is restricted to internal developers. Enter the access password.',
    '访问密码': 'Access password', '进入开发者模式': 'Enter developer mode',
    '隐私政策': 'Privacy', '服务条款': 'Terms',
    '历史版本': 'Version history', '使用说明': 'Guides', '返回首页': 'Back to home',
    '下载 EMCL': 'Download EMCL', '商弦特供版': 'Sianh Edition',
    '选择下载方式': 'Choose a download', '安装版': 'Installer', '便携版': 'Portable',
    '微软商店': 'Microsoft Store', '系统要求': 'Requirements',
    '更新内容': 'Release notes', '已知问题': 'Known issues',
    '提交反馈': 'Send feedback', '查看完整使用说明': 'Read the full guide',
    '功能清单': 'Feature list', '使用流程': 'How it works', '定制版本': 'Custom builds',
    '常见问题': 'FAQ', '返回': 'Back', '复制': 'Copy', '已复制': 'Copied',
    '简体中文': 'Simplified Chinese', '繁體中文': 'Traditional Chinese',
    '日本語': 'Japanese', '한국어': 'Korean', 'Français': 'French', 'Русский': 'Russian'
  };
  var siteDicts = (typeof window !== 'undefined' && window.EMCL_SITE_DICTS) ? window.EMCL_SITE_DICTS : {};
  var extraEn = (typeof window !== 'undefined' && window.EMCL_EN_EXTRA) ? window.EMCL_EN_EXTRA : {};
  var autoDicts = (typeof window !== 'undefined' && window.EMCL_AUTO_DICTS) ? window.EMCL_AUTO_DICTS : {};
  var dictionaries = {
    'en-US': Object.assign({}, common, autoDicts.en || {}, siteDicts['en-US'] || {}, extraEn),
    'ja-JP': Object.assign({}, siteDicts['ja-JP'] || {}, autoDicts.ja || {}),
    'ko-KR': Object.assign({}, siteDicts['ko-KR'] || {}, autoDicts.ko || {}),
    'fr-FR': Object.assign({}, siteDicts['fr-FR'] || {}, autoDicts.fr || {}),
    'ru-RU': Object.assign({}, siteDicts['ru-RU'] || {}, autoDicts.ru || {})
  };
  var en = dictionaries['en-US'];
  var currentLang = 'zh-CN';

  function read(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  var query = new URLSearchParams(location.search);
  var savedTheme = query.get('theme') || read('emcl-theme', '');
  if (savedTheme !== 'dark' && savedTheme !== 'light') {
    savedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = savedTheme;
  if (query.get('theme')) write('emcl-theme', savedTheme);

  var savedLang = query.get('lang') || read('emcl-lang', 'zh-CN');
  if (LANGS.indexOf(savedLang) < 0) savedLang = 'zh-CN';
  if (query.get('lang')) write('emcl-lang', savedLang);
  document.documentElement.lang = savedLang;
  document.documentElement.dataset.lang = savedLang;

  var originals = new WeakMap();
  var textNodes = [];
  var attrOriginals = new WeakMap();
  var attrNodes = [];
  var zhTwConverter = null;
  var zhTwLoading = false;
  var ORIGINAL_TITLE = document.title;
  var TITLE_EN = {
    'EMCL Android 内测版下载': 'EMCL Android Beta Download',
    '公告 · EMCL': 'Announcements · EMCL',
    '定制版本 · EMCL': 'Custom Builds · EMCL',
    '下载 EMCL - Enderman MineCraft Launcher': 'Download EMCL - Enderman MineCraft Launcher',
    '鸿蒙版 · EMCL': 'HarmonyOS Edition · EMCL',
    '历史版本 · EMCL': 'Version History · EMCL',
    '隐私政策 · EMCL Studio': 'Privacy Policy · EMCL Studio',
    'EMCL 远程控制': 'EMCL Remote Control',
    '商弦特供版 · EMCL': 'Sianh Edition · EMCL',
    '服务条款 · EMCL Studio': 'Terms of Service · EMCL Studio',
    'EMCL 开发者模式': 'EMCL Developer Mode',
    '反馈 · EMCL': 'Feedback · EMCL',
    '账户与登录 - EMCL 使用说明': 'Accounts & Sign-in - EMCL Guides',
    '功能说明总览 - EMCL': 'Guides Overview - EMCL',
    '游戏安装与启动 - EMCL 使用说明': 'Install & Launch - EMCL Guides',
    '整合包 - EMCL 使用说明': 'Modpacks - EMCL Guides',
    '资源下载 - EMCL 使用说明': 'Resource Downloads - EMCL Guides',
    '本地服务器 - EMCL 使用说明': 'Local Servers - EMCL Guides',
    '日志与设置 - EMCL 使用说明': 'Logs & Settings - EMCL Guides',
    '皮肤与披风 - EMCL 使用说明': 'Skins & Capes - EMCL Guides',
    '公告、更新与反馈 - EMCL 使用说明': 'News, Updates & Feedback - EMCL Guides'
  };
  var NOTICE_TEXTS = {
    'en-US': 'Automatic translation; some names and technical terms may differ from the original.',
    'ja-JP': '自動翻訳です。一部の名称や技術用語は原文と異なる場合があります。',
    'ko-KR': '자동 번역입니다. 일부 이름과 기술 용어는 원문과 다를 수 있습니다.',
    'fr-FR': 'Traduction automatique ; certains noms et termes techniques peuvent différer de l’original.',
    'ru-RU': 'Автоматический перевод; некоторые названия и технические термины могут отличаться от оригинала.'
  };

  function collectText() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while (walker.nextNode()) {
      originals.set(walker.currentNode, walker.currentNode.nodeValue);
      textNodes.push(walker.currentNode);
    }
    document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function (el) {
      ['placeholder', 'aria-label', 'title'].forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        var key = el.getAttribute(attr);
        attrOriginals.set(el, attrOriginals.get(el) || {});
        attrOriginals.get(el)[attr] = key;
        attrNodes.push({ el: el, attr: attr });
      });
    });
  }

  function loadZhTwConverter() {
    if (zhTwConverter || zhTwLoading) return;
    zhTwLoading = true;
    var script = document.currentScript;
    var src = script && script.src ? script.src.replace(/site-common\.js.*$/, '') : (location.origin + '/');
    var tag = document.createElement('script');
    tag.src = src + 'assets/opencc-cn2t.js?v=1';
    tag.onload = function () {
      zhTwLoading = false;
      try {
        var api = window.OpenCC || (window.OpenCC = {});
        zhTwConverter = api.Converter({ from: 'cn', to: 'tw' });
        if (document.documentElement.lang === 'zh-TW') applyLanguage('zh-TW');
      } catch (e) {
        console.warn('[EMCL] OpenCC init failed:', e);
      }
    };
    tag.onerror = function () {
      zhTwLoading = false;
      console.warn('[EMCL] OpenCC asset failed to load');
    };
    document.head.appendChild(tag);
  }

  function showTranslationNotice(lang) {
    if (lang === 'en-US') { var existing = document.querySelector('.site-i18n-notice'); if (existing) existing.remove(); return; }
    var id = 'emcl-i18n-notice';
    var note = document.getElementById(id);
    if (lang === 'zh-CN' || lang === 'zh-TW' || !NOTICE_TEXTS[lang]) {
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement('div');
      note.id = id;
      note.className = 'site-i18n-notice';
      note.setAttribute('role', 'status');
      document.body.appendChild(note);
    }
    note.textContent = NOTICE_TEXTS[lang];
  }

  function brandFix(value) {
    if (!value) return value;
    return String(value)
      .replace(/Shangxian|Shang Xian|Shangxian City|Sianh Gheln|Sianh Special Edition|SianhSpecial Edition|Sianh Edition|상 코드|샹 코드|상시안|샹시안|시안 겔른|비즈니스 문자열|비즈니스 스트링|上西|シャンシアン|ビジネスストリング|corde commerciale|chaîne commerciale|Шансянь|Шан Сянь|Шанся|бизнес-строка/gi, 'SianhGheln')
      .replace(/\bSianh(?!Gheln)\b/gi, 'SianhGheln')
      .replace(/business string server|비즈니스\\s*(?:문자열|스트링)\\s*서버/gi, 'SianhGheln server')
      .replace(/business string entrance/gi, 'SianhGheln links')
      .replace(/Shige/gi, 'city song');
  }

  function applyLanguage(lang) {
    if (LANGS.indexOf(lang) < 0) lang = 'zh-CN';
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    write('emcl-lang', lang);
    document.dispatchEvent(new CustomEvent('emcl:language-changed', { detail: { lang: lang } }));
    if (!textNodes.length) collectText();
    showTranslationNotice(lang);

    if (lang === 'zh-TW') {
      if (!zhTwConverter) loadZhTwConverter();
      var convert = zhTwConverter || function (value) { return value; };
      textNodes.forEach(function (node) {
        var raw = originals.get(node);
        if (raw != null) node.nodeValue = convert(raw);
      });
      attrNodes.forEach(function (item) {
        var rawMap = attrOriginals.get(item.el);
        var raw = rawMap && rawMap[item.attr];
        if (raw != null) item.el.setAttribute(item.attr, convert(raw));
      });
    } else {
      var dict = lang === 'zh-CN' ? null : (dictionaries[lang] || en);
      textNodes.forEach(function (node) {
        var raw = originals.get(node);
        if (raw == null) return;
        if (!dict) { node.nodeValue = raw; return; }
        var key = raw.trim();
        var normalized = key.replace(/\s+/g, ' ');
        var value = dict[key];
        if (value == null) value = dict[normalized];
        if (value == null && en !== dict) value = en[key] || en[normalized];
        node.nodeValue = value ? brandFix(value) : raw;
      });
      attrNodes.forEach(function (item) {
        var rawMap = attrOriginals.get(item.el);
        var raw = rawMap && rawMap[item.attr];
        if (raw == null) return;
        if (!dict) { item.el.setAttribute(item.attr, raw); return; }
        var key = raw.trim();
        var normalized = key.replace(/\s+/g, ' ');
        var value = dict[key];
        if (value == null) value = dict[normalized];
        if (value == null && en !== dict) value = en[key] || en[normalized];
        item.el.setAttribute(item.attr, value ? brandFix(value) : raw);
      });
    }
    document.querySelectorAll('select option').forEach(function (option) {
      if (option.closest('#siteLangSelect') || option.closest('#langSelect')) return;
      if (!option.dataset.emclOriginal) option.dataset.emclOriginal = option.textContent;
      var raw = option.dataset.emclOriginal;
      if (lang === 'zh-CN') option.textContent = raw;
      else if (lang === 'zh-TW') option.textContent = zhTwConverter ? zhTwConverter(raw) : raw;
      else option.textContent = translateValue(raw);
    });

    var translatedTitle = ORIGINAL_TITLE;
    if (lang === 'zh-TW') translatedTitle = zhTwConverter ? zhTwConverter(ORIGINAL_TITLE) : ORIGINAL_TITLE;
    else if (lang !== 'zh-CN') {
      var titleDict = dictionaries[lang] || en;
      translatedTitle = lang === 'en-US'
        ? (TITLE_EN[ORIGINAL_TITLE] || titleDict[ORIGINAL_TITLE] || ORIGINAL_TITLE)
        : (titleDict[ORIGINAL_TITLE] || TITLE_EN[ORIGINAL_TITLE] || ORIGINAL_TITLE);
    }
    document.title = translatedTitle;
    var sel = document.getElementById('siteLangSelect');
    if (sel && sel.value !== lang) sel.value = lang;
  }

  function syncThemeButton(button) {
    if (!button) return;
    var dark = document.documentElement.dataset.theme === 'dark';
    button.textContent = dark ? '☀' : '☾';
    button.title = dark ? 'Light mode' : 'Dark mode';
    button.setAttribute('aria-label', button.title);
  }

  function mountControls() {
    var existingTheme = document.getElementById('themeToggle');
    var existingLang = document.getElementById('langSelect');
    if (existingTheme && existingLang) {
      // Homepage has its own controls; attach the shared behaviour.
      existingLang.value = document.documentElement.lang;
      existingLang.addEventListener('change', function () { applyLanguage(existingLang.value); });
      syncThemeButton(existingTheme);
      existingTheme.addEventListener('click', function () {
        var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        write('emcl-theme', next);
        syncThemeButton(existingTheme);
      });
      return;
    }
    if (document.querySelector('.site-prefs')) return;

    var box = document.createElement('div');
    box.className = 'site-prefs';
    box.innerHTML = '<button type="button" id="siteThemeToggle" aria-label="Toggle theme"></button>' +
      '<select id="siteLangSelect" aria-label="Language">' +
      LANGS.map(function (code) {
        return '<option value="' + code + '">' + LABELS[code] + '</option>';
      }).join('') + '</select>';
    document.body.appendChild(box);

    var button = box.querySelector('#siteThemeToggle');
    var select = box.querySelector('#siteLangSelect');
    select.value = document.documentElement.lang;
    syncThemeButton(button);

    button.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      write('emcl-theme', next);
      syncThemeButton(button);
    });
    select.addEventListener('change', function () { applyLanguage(select.value); });
  }

  function translateValue(raw) {
    if (currentLang === 'zh-CN') return raw;
    var dict = dictionaries[currentLang] || en;
    if (!dict) return raw;
    var key = String(raw || '').trim();
    var normalized = key.replace(/\s+/g, ' ');
    var value = dict[key];
    if (value == null) value = dict[normalized];
    if (value == null && dict !== en) value = en[key] || en[normalized];
    return value ? brandFix(value) : raw;
  }

  function translateNewNode(node) {
    if (!node || currentLang === 'zh-CN') return;
    if (node.nodeType === 3) {
      var parent = node.parentElement;
      if (parent && /^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(parent.tagName)) return;
      if (parent && parent.closest && parent.closest('.site-i18n-notice')) return;
      var next = translateValue(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.closest && node.closest('.site-i18n-notice')) return;
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    var textNode;
    while ((textNode = walker.nextNode())) translateNewNode(textNode);
    if (node.querySelectorAll) {
      node.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(function (el) {
        ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (attr) {
          if (!el.hasAttribute(attr)) return;
          var raw = el.getAttribute(attr);
          var value = translateValue(raw);
          if (value !== raw) el.setAttribute(attr, value);
        });
      });
    }
  }

  function watchDynamicContent() {
    if (typeof MutationObserver === 'undefined') return;
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.type === 'characterData') {
          translateNewNode(mutation.target);
          return;
        }
        mutation.addedNodes.forEach(function (node) { translateNewNode(node); });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.emclTranslateDom = translateNewNode;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      collectText();
      applyLanguage(savedLang);
      mountControls();
      watchDynamicContent();
    });
  } else {
    collectText();
    applyLanguage(savedLang);
    mountControls();
    watchDynamicContent();
  }
})();
