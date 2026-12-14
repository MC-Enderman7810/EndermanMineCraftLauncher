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
  var COMMON_LOCAL = {
    'ja-JP': {
      '首页':'ホーム','主页':'ホーム','功能':'機能','说明':'ガイド','下载':'ダウンロード','安卓版':'Android','鸿蒙版':'HarmonyOS','公告':'ニュース','小游戏':'ミニゲーム','反馈':'フィードバック','历史版本':'バージョン履歴','商弦特供版':'SianhGheln エディション','商弦官网':'SianhGheln 公式サイト','市歌':'市歌','标准版下载':'標準版をダウンロード','版本':'バージョン','安装版':'インストーラー','独立データディレクトリ':'独立データディレクトリ'
    },
    'ko-KR': {
      '首页':'홈','主页':'홈','功能':'기능','说明':'가이드','下载':'다운로드','安卓版':'Android','鸿蒙版':'HarmonyOS','公告':'소식','小游戏':'미니 게임','反馈':'피드백','历史版本':'버전 기록','商弦特供版':'SianhGheln 에디션','商弦官网':'SianhGheln 공식 사이트','市歌':'시가','标准版下载':'표준 버전 다운로드','版本':'버전','安装版':'설치 버전','独立数据目录':'독립 데이터 디렉터리'
    },
    'fr-FR': {
      '首页':'Accueil','主页':'Accueil','功能':'Fonctionnalités','说明':'Guides','下载':'Télécharger','安卓版':'Android','鸿蒙版':'HarmonyOS','公告':'Actualités','小游戏':'Mini-jeux','反馈':'Commentaires','历史版本':'Historique des versions','商弦特供版':'Édition SianhGheln','商弦官网':'Site officiel SianhGheln','市歌':'Chanson de la ville','标准版下载':'Télécharger l’édition standard','版本':'Version','安装版':'Installateur','独立数据目录':'Répertoire de données séparé'
    },
    'ru-RU': {
      '首页':'Главная','主页':'Главная','功能':'Возможности','说明':'Руководства','下载':'Загрузка','安卓版':'Android','鸿蒙版':'HarmonyOS','公告':'Новости','小游戏':'Мини-игры','反馈':'Обратная связь','历史版本':'История версий','商弦特供版':'Издание SianhGheln','商弦官网':'Официальный сайт SianhGheln','市歌':'Городская песня','标准版下载':'Скачать стандартную версию','版本':'Версия','安装版':'Установщик','独立数据目录':'Отдельный каталог данных'
    }
  };  Object.assign(COMMON_LOCAL["ja-JP"], {"从商店下载":"ストアから入手","自动更新":"自動更新","微软 / 离线 / 第三方登录":"Microsoft / オフライン / サードパーティ","OpenGL 自动检测 · 软件渲染兼容":"OpenGL 自動検出 · ソフトウェアレンダリング対応","版本 / Java / 内存":"バージョン / Java / メモリ","模组 / 光影 / 资源包":"MOD / シェーダー / リソースパック","启动 / 停止 / RCON":"起動 / 停止 / RCON","Java / 内存 / 目录":"Java / メモリ / フォルダー","公告与更新":"お知らせと更新","三通道 / 反馈":"3 チャンネル / フィードバック","功能索引":"機能一覧"});
  Object.assign(COMMON_LOCAL["ja-JP"], {"主页":"ホーム","查看详情":"詳細を見る","使用说明":"ガイド","功能总览":"機能一覧","公告、更新与反馈":"お知らせ・更新・フィードバック","下载 EMCL":"EMCL をダウンロード","查看功能清单":"機能一覧を見る","选择下载方式":"ダウンロード方法を選択","便携版":"ポータブル版","微软商店":"Microsoft Store","系统要求":"システム要件","更新内容":"更新内容","已知问题":"既知の問題","提交反馈":"フィードバックを送信","查看完整使用说明":"詳しいガイドを読む","常见问题":"よくある質問","返回":"戻る","复制":"コピー","已复制":"コピーしました","版本隔离":"バージョン分離","游戏目录":"ゲームディレクトリ","启动日志":"起動ログ","日志与设置":"ログと設定","账户与登录":"アカウントとログイン","游戏安装与启动":"ゲームのインストールと起動","资源下载":"リソースのダウンロード","整合包":"MODパック","本地服务器":"ローカルサーバー","皮肤与披风":"スキンとマント","功能说明":"機能ガイド","支持邮箱":"サポートメール","隐私政策":"プライバシーポリシー","服务条款":"利用規約","开发者模式":"開発者モード"});
  Object.assign(COMMON_LOCAL["ko-KR"], {"从商店下载":"스토어에서 받기","自动更新":"자동 업데이트","微软 / 离线 / 第三方登录":"Microsoft / 오프라인 / 타사","OpenGL 自动检测 · 软件渲染兼容":"OpenGL 자동 감지 · 소프트웨어 렌더링 지원","版本 / Java / 内存":"버전 / Java / 메모리","模组 / 光影 / 资源包":"모드 / 셰이더 / 리소스 팩","启动 / 停止 / RCON":"시작 / 중지 / RCON","Java / 内存 / 目录":"Java / 메모리 / 폴더","公告与更新":"공지 및 업데이트","三通道 / 反馈":"3개 채널 / 피드백","功能索引":"기능 색인"});
  Object.assign(COMMON_LOCAL["ko-KR"], {"主页":"홈","查看详情":"자세히 보기","使用说明":"가이드","功能总览":"기능 개요","公告、更新与反馈":"공지 · 업데이트 · 피드백","下载 EMCL":"EMCL 다운로드","查看功能清单":"기능 목록 보기","选择下载方式":"다운로드 방식 선택","便携版":"포터블 버전","微软商店":"Microsoft Store","系统要求":"시스템 요구 사항","更新内容":"업데이트 내용","已知问题":"알려진 문제","提交反馈":"피드백 보내기","查看完整使用说明":"전체 가이드 보기","常见问题":"자주 묻는 질문","返回":"뒤로","复制":"복사","已复制":"복사됨","版本隔离":"버전 격리","游戏目录":"게임 디렉터리","启动日志":"시작 로그","日志与设置":"로그 및 설정","账户与登录":"계정 및 로그인","游戏安装与启动":"게임 설치 및 시작","资源下载":"리소스 다운로드","整合包":"모드팩","本地服务器":"로컬 서버","皮肤与披风":"스킨 및 망토","功能说明":"기능 가이드","支持邮箱":"지원 이메일","隐私政策":"개인정보 처리방침","服务条款":"서비스 약관","开发者模式":"개발자 모드"});
  Object.assign(COMMON_LOCAL["fr-FR"], {"从商店下载":"Obtenir sur Microsoft Store","自动更新":"Mises à jour automatiques","微软 / 离线 / 第三方登录":"Microsoft / Hors ligne / Tiers","OpenGL 自动检测 · 软件渲染兼容":"Détection OpenGL · Rendu logiciel","版本 / Java / 内存":"Version / Java / Mémoire","模组 / 光影 / 资源包":"Mods / Shaders / Packs","启动 / 停止 / RCON":"Démarrer / Arrêter / RCON","Java / 内存 / 目录":"Java / Mémoire / Dossiers","公告与更新":"Actualités et mises à jour","三通道 / 反馈":"3 canaux / Commentaires","功能索引":"Index des fonctions"});
  Object.assign(COMMON_LOCAL["fr-FR"], {"主页":"Accueil","查看详情":"Voir les détails","使用说明":"Guides","功能总览":"Aperçu des fonctionnalités","公告、更新与反馈":"Actualités, mises à jour et commentaires","下载 EMCL":"Télécharger EMCL","查看功能清单":"Voir la liste des fonctionnalités","选择下载方式":"Choisir le mode de téléchargement","便携版":"Version portable","微软商店":"Microsoft Store","系统要求":"Configuration requise","更新内容":"Notes de version","已知问题":"Problèmes connus","提交反馈":"Envoyer un commentaire","查看完整使用说明":"Lire le guide complet","常见问题":"FAQ","返回":"Retour","复制":"Copier","已复制":"Copié","版本隔离":"Isolation des versions","游戏目录":"Dossier de jeu","启动日志":"Journal de démarrage","日志与设置":"Journaux et paramètres","账户与登录":"Comptes et connexion","游戏安装与启动":"Installation et lancement","资源下载":"Téléchargement de ressources","整合包":"Modpacks","本地服务器":"Serveurs locaux","皮肤与披风":"Skins et capes","功能说明":"Guide des fonctionnalités","支持邮箱":"E-mail de support","隐私政策":"Politique de confidentialité","服务条款":"Conditions d’utilisation","开发者模式":"Mode développeur"});
  Object.assign(COMMON_LOCAL["ru-RU"], {"从商店下载":"Получить в Microsoft Store","自动更新":"Автообновление","微软 / 离线 / 第三方登录":"Microsoft / Офлайн / Сторонние","OpenGL 自动检测 · 软件渲染兼容":"Автоопределение OpenGL · Программный рендеринг","版本 / Java / 内存":"Версия / Java / Память","模组 / 光影 / 资源包":"Моды / Шейдеры / Ресурсы","启动 / 停止 / RCON":"Запуск / Стоп / RCON","Java / 内存 / 目录":"Java / Память / Папки","公告与更新":"Новости и обновления","三通道 / 反馈":"3 канала / Отзывы","功能索引":"Индекс функций"});
  Object.assign(COMMON_LOCAL["ru-RU"], {"主页":"Главная","查看详情":"Подробнее","使用说明":"Руководства","功能总览":"Обзор возможностей","公告、更新与反馈":"Новости, обновления и отзывы","下载 EMCL":"Скачать EMCL","查看功能清单":"Список возможностей","选择下载方式":"Выбрать способ загрузки","便携版":"Портативная версия","微软商店":"Microsoft Store","系统要求":"Системные требования","更新内容":"Что нового","已知问题":"Известные проблемы","提交反馈":"Отправить отзыв","查看完整使用说明":"Читать полное руководство","常见问题":"Частые вопросы","返回":"Назад","复制":"Копировать","已复制":"Скопировано","版本隔离":"Изоляция версий","游戏目录":"Папка игры","启动日志":"Журнал запуска","日志与设置":"Журналы и настройки","账户与登录":"Аккаунты и вход","游戏安装与启动":"Установка и запуск игры","资源下载":"Загрузка ресурсов","整合包":"Модпаки","本地服务器":"Локальные серверы","皮肤与披风":"Скины и плащи","功能说明":"Руководство по функциям","支持邮箱":"Почта поддержки","隐私政策":"Политика конфиденциальности","服务条款":"Условия использования","开发者模式":"Режим разработчика"});

  Object.assign(COMMON_LOCAL["ja-JP"], {"南京大屠杀死难者国家公祭日":"南京大虐殺犠牲者国家追悼日","铭记历史 · 缅怀遇难同胞 · 珍爱和平":"歴史を銘記 · 犠牲者を追悼 · 平和を願う","1937年12月13日，南京沦陷，三十万同胞惨遭杀戮。昭昭前事，惕惕后人。铭记历史，缅怀遇难同胞，珍爱和平。":"1937年12月13日、南京は陥落し、30万人の同胞が犠牲になりました。歴史を銘記し、犠牲者を追悼し、平和を大切にしましょう。"});
  Object.assign(COMMON_LOCAL["ko-KR"], {"南京大屠杀死难者国家公祭日":"난징대학살 희생자 국가추모일","铭记历史 · 缅怀遇难同胞 · 珍爱和平":"역사를 기억 · 희생자 추모 · 평화를 소중히","1937年12月13日，南京沦陷，三十万同胞惨遭杀戮。昭昭前事，惕惕后人。铭记历史，缅怀遇难同胞，珍爱和平。":"1937년 12월 13일, 난징이 함락되었고 30만 동포가 희생되었습니다. 역사를 기억하고 희생자를 추모하며 평화를 소중히 여깁시다."});
  Object.assign(COMMON_LOCAL["fr-FR"], {"南京大屠杀死难者国家公祭日":"Journée nationale de commémoration des victimes du massacre de Nankin","铭记历史 · 缅怀遇难同胞 · 珍爱和平":"Se souvenir de l’histoire · Honorer les victimes · Préserver la paix","1937年12月13日，南京沦陷，三十万同胞惨遭杀戮。昭昭前事，惕惕后人。铭记历史，缅怀遇难同胞，珍爱和平。":"Le 13 décembre 1937, Nankin est tombée et 300 000 de nos compatriotes ont été tués. Souvenons-nous de l’histoire, honorons les victimes et préservons la paix."});
  Object.assign(COMMON_LOCAL["ru-RU"], {"南京大屠杀死难者国家公祭日":"Национальный день памяти жертв Нанкинской резни","铭记历史 · 缅怀遇难同胞 · 珍爱和平":"Помнить историю · Чтить память жертв · Беречь мир","1937年12月13日，南京沦陷，三十万同胞惨遭杀戮。昭昭前事，惕惕后人。铭记历史，缅怀遇难同胞，珍爱和平。":"13 декабря 1937 года Нанкин пал, и 300 000 наших соотечественников погибли. Помним историю, чтим память жертв и бережём мир."});

  var siteDicts = (typeof window !== 'undefined' && window.EMCL_SITE_DICTS) ? window.EMCL_SITE_DICTS : {};
  var extraEn = (typeof window !== 'undefined' && window.EMCL_EN_EXTRA) ? window.EMCL_EN_EXTRA : {};
  var autoDicts = (typeof window !== 'undefined' && window.EMCL_AUTO_DICTS) ? window.EMCL_AUTO_DICTS : {};
  var pivotDicts = (typeof window !== 'undefined' && window.EMCL_PIVOT) ? window.EMCL_PIVOT : {};
  var customDicts = (typeof window !== 'undefined' && window.EMCL_CUSTOM_I18N) ? window.EMCL_CUSTOM_I18N : {};
  var dictionaries = {
    'en-US': Object.assign({}, common, autoDicts.en || {}, siteDicts['en-US'] || {}, extraEn, customDicts['en-US'] || {}),
    'ja-JP': Object.assign({}, siteDicts['ja-JP'] || {}, autoDicts.ja || {}, COMMON_LOCAL['ja-JP'], customDicts['ja-JP'] || {}),
    'ko-KR': Object.assign({}, siteDicts['ko-KR'] || {}, autoDicts.ko || {}, COMMON_LOCAL['ko-KR'], customDicts['ko-KR'] || {}),
    'fr-FR': Object.assign({}, siteDicts['fr-FR'] || {}, autoDicts.fr || {}, COMMON_LOCAL['fr-FR'], customDicts['fr-FR'] || {}),
    'ru-RU': Object.assign({}, siteDicts['ru-RU'] || {}, autoDicts.ru || {}, COMMON_LOCAL['ru-RU'], customDicts['ru-RU'] || {})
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


  function versionFix(value) {
    if (!value || currentLang === 'zh-CN') return value;
    var words = { 'en-US': 'Stable', 'ja-JP': '安定版', 'ko-KR': '안정판', 'fr-FR': 'Stable', 'ru-RU': 'Стабильная' };
    var word = words[currentLang];
    if (!word) return value;
    return String(value).replace(/正式版/g, word);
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
        if (value == null && en !== dict) {
          var english = en[key] || en[normalized];
          if (english) value = (pivotDicts[lang] && pivotDicts[lang][english]) || dict[english] || english;
        }
        node.nodeValue = value ? brandFix(versionFix(value)) : versionFix(raw);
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
        if (value == null && en !== dict) {
          var english = en[key] || en[normalized];
          if (english) value = (pivotDicts[lang] && pivotDicts[lang][english]) || dict[english] || english;
        }
        item.el.setAttribute(item.attr, value ? brandFix(versionFix(value)) : versionFix(raw));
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
    return value ? brandFix(versionFix(value)) : versionFix(raw);
  }

  function translateNewNode(node) {
    if (!node || currentLang === 'zh-CN') return;
    if (node.nodeType === 1 && node.closest && node.closest('[data-no-auto]')) return;
    if (node.nodeType === 3 && node.parentElement && node.parentElement.closest('[data-no-auto]')) return;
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
