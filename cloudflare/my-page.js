export const MY_PAGE = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MC_Enderman7810 · 个人主页</title>
<meta name="description" content="MC_Enderman7810 的个人主页：EMCL Minecraft Java 启动器开发、商弦特供版和跨平台项目。">
<style>
:root{--bg:#081426;--bg2:#0d2039;--card:#102842;--line:rgba(160,205,255,.16);--text:#eef7ff;--muted:#9db4cc;--accent:#58b7ff;--accent2:#8d7cff;--good:#42d392}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(900px 500px at 85% -5%,rgba(88,183,255,.18),transparent 60%),linear-gradient(160deg,var(--bg),#07101f 70%);color:var(--text);font-family:"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif;line-height:1.75}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}.wrap{width:min(1040px,calc(100% - 40px));margin:0 auto}
header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:22px 0;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--text)}.brand img{width:34px;height:34px;border-radius:10px;object-fit:cover}.brand small{display:block;color:var(--muted);font-size:10px;letter-spacing:1.3px;font-weight:600}
nav{display:flex;align-items:center;gap:18px;font-size:13px;font-weight:700}nav a{color:var(--muted)}nav a:hover{color:var(--accent)}
nav select{background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:5px 8px;font:inherit;font-size:12px}
.lang-picker{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--muted);font-size:12px;font-weight:700;cursor:pointer}
.lang-picker:hover{border-color:var(--accent);color:var(--text)}
.lang-picker select{border:0;background:transparent;padding:2px 0;color:var(--text);font-size:12px;cursor:pointer;outline:none;color-scheme:dark}
.lang-picker select option{background:#102842;color:#eef7ff}
.lang-globe{font-size:14px;line-height:1}
.hero{display:flex;align-items:center;gap:28px;padding:64px 0 44px;flex-wrap:wrap}.avatar{width:112px;height:112px;border-radius:26px;object-fit:cover;border:1px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,.35);background:var(--bg2)}
.eyebrow{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:11px;font-weight:700;letter-spacing:.5px}.dot{width:7px;height:7px;border-radius:50%;background:var(--good);box-shadow:0 0 0 4px rgba(66,211,146,.14)}
h1{margin:12px 0 6px;font-size:clamp(36px,7vw,58px);line-height:1.08;letter-spacing:-2px}h1 .grad{background:linear-gradient(100deg,var(--accent),var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:var(--muted);font-size:16px;margin:0;max-width:580px}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:13px;font-weight:800}.btn:hover{text-decoration:none;border-color:var(--accent)}.btn.primary{background:linear-gradient(120deg,#2f8fe8,#6c72ef);border-color:transparent}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:10px 0 26px}.card{padding:22px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(160deg,rgba(16,40,66,.9),rgba(9,24,43,.9));box-shadow:0 14px 38px rgba(0,0,0,.16)}.card h2{margin:0 0 8px;font-size:18px}.card p{margin:0;color:var(--muted);font-size:13px}.wide{grid-column:1/-1}
.tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.tag{font-size:11px;color:#b9dfff;border:1px solid var(--line);border-radius:999px;padding:4px 9px;background:rgba(88,183,255,.06)}
ul{margin:10px 0 0;padding-left:20px;color:var(--muted);font-size:13px}li{margin:4px 0}li b{color:var(--text)}
footer{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:26px 0 40px;border-top:1px solid var(--line);color:var(--muted);font-size:12px}
@media(max-width:760px){.hero{padding-top:40px;gap:18px}.avatar{width:84px;height:84px;border-radius:20px}.grid{grid-template-columns:1fr}.wide{grid-column:auto}nav{flex-wrap:wrap;gap:10px}nav a{font-size:11px}}
</style>
</head>
<body>
<div class="wrap">
<header>
<a class="brand" href="https://my.emcl.life"><img src="https://avatars.githubusercontent.com/MC-Enderman7810" alt=""><span>MC_Enderman7810<small>PERSONAL SITE</small></span></a>
<nav>
<a href="#about" data-i18n="navAbout">关于</a><a href="#projects" data-i18n="navProjects">项目</a><a href="https://www.emcl.life" data-i18n="navEmcl">EMCL 官网</a><a href="https://www.emcl.life/feedback/" data-i18n="navFeedback">反馈</a><a href="https://github.com/MC-Enderman7810" target="_blank" rel="noopener">GitHub</a>
<label class="lang-picker" for="langSelect"><span class="lang-globe" aria-hidden="true">🌐</span><span data-i18n="langLabel">语言</span><select id="langSelect" aria-label="Language"><option value="zh-CN">简体中文</option><option value="zh-TW">繁體中文</option><option value="en-US">English</option><option value="ja-JP">日本語</option><option value="ko-KR">한국어</option><option value="fr-FR">Français</option><option value="ru-RU">Русский</option></select></label>
</nav>
</header>
<section class="hero">
<img class="avatar" src="https://avatars.githubusercontent.com/MC-Enderman7810" alt="MC_Enderman7810">
<div>
<span class="eyebrow"><i class="dot"></i> <span data-i18n="eyebrow">EMCL 开发者</span></span>
<h1><span data-i18n="heroHi">你好，我是</span> <span class="grad">MC_Enderman7810</span></h1>
<p class="sub" data-i18n="heroText">Minecraft Java 启动器 EMCL 的开发者。把安装、启动、资源下载和模组管理放进一个清晰、好用的界面里。</p>
<div class="actions">
<a class="btn primary" href="https://www.emcl.life/download.html" data-i18n="btnDownload">下载 EMCL</a>
<a class="btn" href="https://github.com/MC-Enderman7810" target="_blank" rel="noopener">GitHub</a>
<a class="btn" href="mailto:EMCLsupport2026@163.com" data-i18n="btnContact">联系我</a>
</div>
</div>
</section>
<section class="grid" id="about">
<article class="card wide"><h2 data-i18n="aboutTitle">关于我 / About</h2><p data-i18n="aboutText">我是 EMCL（Enderman MineCraft Launcher）的维护者，关注 Minecraft Java 版启动器、Windows / macOS / Linux / Android / HarmonyOS 多平台体验，以及让工具变得更简单、更可靠。</p><div class="tags"><span class="tag">Electron</span><span class="tag">Java</span><span class="tag">Kotlin</span><span class="tag">ArkTS</span><span class="tag">Minecraft</span></div></article>
<article class="card"><h2 data-i18n="emclTitle">EMCL 启动器</h2><p data-i18n="emclText">支持版本安装、Forge / Fabric / NeoForge / Quilt、OptiFine、Modrinth 模组与资源下载、离线 / 微软账户、模组管理和多语言界面。</p><div class="actions"><a class="btn" href="https://www.emcl.life" data-i18n="btnSite">官网</a><a class="btn" href="https://www.emcl.life/download.html" data-i18n="btnDownloadShort">下载</a></div></article>
<article class="card"><h2 data-i18n="sianhTitle">商弦特供版</h2><p data-i18n="sianhText">SianhGheln 专属配色、独立数据目录、独立更新清单和节日主题，作为定制版本案例展示。</p><div class="actions"><a class="btn" href="https://www.emcl.life/sianhgheln/" data-i18n="btnView">查看</a></div></article>
</section>
<section class="grid" id="projects">
<article class="card wide"><h2 data-i18n="projectsTitle">项目 / Projects</h2><ul><li><b>EMCL</b> — <span data-i18n="proj1">Minecraft Java 启动器，跨 Windows、macOS、Linux 和旧版 Windows。</span></li><li><b>EMCL Android / HarmonyOS</b> — <span data-i18n="proj2">移动端移植与节日主页支持。</span></li><li><b>SianhGheln Edition</b> — <span data-i18n="proj3">商弦特供版，独立品牌与数据目录。</span></li><li><span data-i18n="proj4">自定义版本服务 — 名称、图标、配色、背景和服务器入口定制。</span> <a href="https://www.emcl.life/custom.html" data-i18n="linkCustom">了解定制</a></li></ul></article>
<article class="card"><h2 data-i18n="contactTitle">联系 / Contact</h2><p data-i18n="contactText">问题、建议或定制咨询都可以发邮件。</p><div class="actions"><a class="btn" href="mailto:EMCLsupport2026@163.com">EMCLsupport2026@163.com</a></div></article>
<article class="card"><h2 data-i18n="siteTitle">站点</h2><p data-i18n="siteText">EMCL 主站与公告、反馈、项目仓库。</p><div class="actions"><a class="btn" href="https://www.emcl.life" data-i18n="btnHome">主站</a><a class="btn" href="https://www.emcl.life/announcements.html" data-i18n="btnNews">公告</a><a class="btn" href="https://github.com/MC-Enderman7810" target="_blank" rel="noopener">GitHub</a></div></article>
</section>
<footer><span>© 2026 MC_Enderman7810</span><span><span data-i18n="footerNoAffiliation">与 Mojang Studios、Microsoft 无隶属关系</span> · <a href="https://www.emcl.life/privacy.html" data-i18n="footerPrivacy">隐私</a></span></footer>
</div>
<script>
(function(){
  var I18N = {
    'zh-CN': {
      title:'MC_Enderman7810 · 个人主页',
      desc:'MC_Enderman7810 的个人主页：EMCL Minecraft Java 启动器开发、商弦特供版和跨平台项目。',
      navAbout:'关于',langLabel:'语言',navProjects:'项目',navEmcl:'EMCL 官网',navFeedback:'反馈',eyebrow:'EMCL 开发者',
      heroHi:'你好，我是',heroText:'Minecraft Java 启动器 EMCL 的开发者。把安装、启动、资源下载和模组管理放进一个清晰、好用的界面里。',
      btnDownload:'下载 EMCL',btnContact:'联系我',aboutTitle:'关于我 / About',
      aboutText:'我是 EMCL（Enderman MineCraft Launcher）的维护者，关注 Minecraft Java 版启动器、Windows / macOS / Linux / Android / HarmonyOS 多平台体验，以及让工具变得更简单、更可靠。',
      emclTitle:'EMCL 启动器',emclText:'支持版本安装、Forge / Fabric / NeoForge / Quilt、OptiFine、Modrinth 模组与资源下载、离线 / 微软账户、模组管理和多语言界面。',
      btnSite:'官网',btnDownloadShort:'下载',sianhTitle:'商弦特供版',sianhText:'SianhGheln 专属配色、独立数据目录、独立更新清单和节日主题，作为定制版本案例展示。',btnView:'查看',
      projectsTitle:'项目 / Projects',proj1:'Minecraft Java 启动器，跨 Windows、macOS、Linux 和旧版 Windows。',proj2:'移动端移植与节日主页支持。',proj3:'商弦特供版，独立品牌与数据目录。',proj4:'自定义版本服务 — 名称、图标、配色、背景和服务器入口定制。',linkCustom:'了解定制',
      contactTitle:'联系 / Contact',contactText:'问题、建议或定制咨询都可以发邮件。',siteTitle:'站点',siteText:'EMCL 主站与公告、反馈、项目仓库。',btnHome:'主站',btnNews:'公告',
      footerNoAffiliation:'与 Mojang Studios、Microsoft 无隶属关系',footerPrivacy:'隐私'
    },
    'zh-TW': {
      title:'MC_Enderman7810 · 個人主頁',
      desc:'MC_Enderman7810 的個人主頁：EMCL Minecraft Java 啟動器開發、商弦特供版和跨平台專案。',
      navAbout:'關於',langLabel:'語言',navProjects:'專案',navEmcl:'EMCL 官網',navFeedback:'回饋',eyebrow:'EMCL 開發者',
      heroHi:'你好，我是',heroText:'Minecraft Java 啟動器 EMCL 的開發者。把安裝、啟動、資源下載和模組管理放進一個清晰、好用的介面裡。',
      btnDownload:'下載 EMCL',btnContact:'聯絡我',aboutTitle:'關於我 / About',
      aboutText:'我是 EMCL（Enderman MineCraft Launcher）的維護者，關注 Minecraft Java 版啟動器、Windows / macOS / Linux / Android / HarmonyOS 多平台體驗，以及讓工具變得更簡單、更可靠。',
      emclTitle:'EMCL 啟動器',emclText:'支援版本安裝、Forge / Fabric / NeoForge / Quilt、OptiFine、Modrinth 模組與資源下載、離線 / 微軟帳戶、模組管理和多語言介面。',
      btnSite:'官網',btnDownloadShort:'下載',sianhTitle:'商弦特供版',sianhText:'SianhGheln 專屬配色、獨立資料目錄、獨立更新清單和節日主題，作為客製版本案例展示。',btnView:'查看',
      projectsTitle:'專案 / Projects',proj1:'Minecraft Java 啟動器，跨 Windows、macOS、Linux 和舊版 Windows。',proj2:'行動端移植與節日主頁支援。',proj3:'商弦特供版，獨立品牌與資料目錄。',proj4:'客製版本服務 — 名稱、圖示、配色、背景和伺服器入口客製。',linkCustom:'了解客製',
      contactTitle:'聯絡 / Contact',contactText:'問題、建議或客製諮詢都可以寄信。',siteTitle:'網站',siteText:'EMCL 主站與公告、回饋、專案倉庫。',btnHome:'主站',btnNews:'公告',
      footerNoAffiliation:'與 Mojang Studios、Microsoft 無隸屬關係',footerPrivacy:'隱私'
    },
    'en-US': {
      title:'MC_Enderman7810 · Personal site',
      desc:'Personal site of MC_Enderman7810: developer of the EMCL Minecraft Java launcher, SianhGheln Edition and cross-platform projects.',
      navAbout:'About',langLabel:'Language',navProjects:'Projects',navEmcl:'EMCL site',navFeedback:'Feedback',eyebrow:'EMCL DEVELOPER',
      heroHi:"Hi, I'm",heroText:'Developer of the EMCL Minecraft Java launcher. Installation, launching, resource downloads and mod management in one clear, friendly interface.',
      btnDownload:'Download EMCL',btnContact:'Contact me',aboutTitle:'About',
      aboutText:'I maintain EMCL (Enderman MineCraft Launcher), focusing on Minecraft Java launchers, the Windows / macOS / Linux / Android / HarmonyOS experience, and tools that stay simple and reliable.',
      emclTitle:'EMCL Launcher',emclText:'Version installs, Forge / Fabric / NeoForge / Quilt, OptiFine, Modrinth mods and resources, offline and Microsoft accounts, mod management and a multilingual interface.',
      btnSite:'Website',btnDownloadShort:'Download',sianhTitle:'SianhGheln Edition',sianhText:'SianhGheln colors, a separate data directory and update manifest, and holiday themes, shown as a custom-edition example.',btnView:'View',
      projectsTitle:'Projects',proj1:'Minecraft Java launcher for Windows, macOS, Linux and legacy Windows.',proj2:'Mobile ports with holiday home pages.',proj3:'SianhGheln special edition with its own brand and data directory.',proj4:'Custom editions — name, icon, colors, background and server entry.',linkCustom:'Learn more',
      contactTitle:'Contact',contactText:'Email me with questions, suggestions or custom-edition inquiries.',siteTitle:'Site',siteText:'EMCL main site, announcements, feedback and repositories.',btnHome:'Main site',btnNews:'News',
      footerNoAffiliation:'Not affiliated with Mojang Studios or Microsoft',footerPrivacy:'Privacy'
    },
    'ja-JP': {
      title:'MC_Enderman7810 · 個人サイト',
      desc:'MC_Enderman7810 の個人サイト。EMCL Minecraft Java ランチャーの開発、SianhGheln エディション、クロスプラットフォームのプロジェクトを紹介します。',
      navAbout:'私について',langLabel:'言語',navProjects:'プロジェクト',navEmcl:'EMCL 公式',navFeedback:'フィードバック',eyebrow:'EMCL 開発者',
      heroHi:'こんにちは、',heroText:'Minecraft Java ランチャー EMCL の開発者です。インストール、起動、リソースのダウンロード、MOD 管理を分かりやすい一つの画面にまとめています。',
      btnDownload:'EMCL をダウンロード',btnContact:'お問い合わせ',aboutTitle:'私について',
      aboutText:'EMCL（Enderman MineCraft Launcher）のメンテナンスをしています。Minecraft Java ランチャーと Windows / macOS / Linux / Android / HarmonyOS の使い勝手、そしてシンプルで信頼できるツールづくりに関心があります。',
      emclTitle:'EMCL ランチャー',emclText:'バージョンのインストール、Forge / Fabric / NeoForge / Quilt、OptiFine、Modrinth の MOD とリソース、オフライン / Microsoft アカウント、MOD 管理、多言語 UI に対応しています。',
      btnSite:'公式サイト',btnDownloadShort:'ダウンロード',sianhTitle:'SianhGheln エディション',sianhText:'SianhGheln の配色、独立したデータフォルダーと更新マニフェスト、季節のテーマを備えたカスタム版の例です。',btnView:'見る',
      projectsTitle:'プロジェクト',proj1:'Windows、macOS、Linux、旧 Windows 向けの Minecraft Java ランチャー。',proj2:'モバイル版への移植と季節のホームページ。',proj3:'独自ブランドとデータフォルダーを持つ SianhGheln 特別版。',proj4:'カスタム版 — 名前、アイコン、配色、背景、サーバー入口を変更できます。',linkCustom:'詳しく見る',
      contactTitle:'お問い合わせ',contactText:'ご質問、ご提案、カスタム版のご相談はメールでどうぞ。',siteTitle:'サイト',siteText:'EMCL 公式サイト、お知らせ、フィードバック、リポジトリ。',btnHome:'メインサイト',btnNews:'お知らせ',
      footerNoAffiliation:'Mojang Studios および Microsoft とは提携していません',footerPrivacy:'プライバシー'
    },
    'ko-KR': {
      title:'MC_Enderman7810 · 개인 사이트',
      desc:'MC_Enderman7810의 개인 사이트입니다. EMCL Minecraft Java 런처 개발, SianhGheln 에디션, 크로스 플랫폼 프로젝트를 소개합니다.',
      navAbout:'소개',langLabel:'언어',navProjects:'프로젝트',navEmcl:'EMCL 공식',navFeedback:'피드백',eyebrow:'EMCL 개발자',
      heroHi:'안녕하세요,',heroText:'Minecraft Java 런처 EMCL 개발자입니다. 설치, 실행, 리소스 다운로드, 모드 관리를 하나의 깔끔한 화면에 담았습니다.',
      btnDownload:'EMCL 다운로드',btnContact:'문의하기',aboutTitle:'소개',
      aboutText:'EMCL(Enderman MineCraft Launcher)을 유지 관리하며 Minecraft Java 런처, Windows / macOS / Linux / Android / HarmonyOS 경험, 더 간단하고 믿을 수 있는 도구를 고민합니다.',
      emclTitle:'EMCL 런처',emclText:'버전 설치, Forge / Fabric / NeoForge / Quilt, OptiFine, Modrinth 모드와 리소스, 오프라인 / Microsoft 계정, 모드 관리, 다국어 인터페이스를 지원합니다.',
      btnSite:'공식 사이트',btnDownloadShort:'다운로드',sianhTitle:'SianhGheln 에디션',sianhText:'SianhGheln 전용 색상, 별도 데이터 폴더와 업데이트 목록, 계절 테마를 적용한 맞춤 제작 사례입니다.',btnView:'보기',
      projectsTitle:'프로젝트',proj1:'Windows, macOS, Linux, 구버전 Windows를 지원하는 Minecraft Java 런처.',proj2:'모바일 포팅과 계절 홈 페이지.',proj3:'자체 브랜드와 데이터 폴더를 갖춘 SianhGheln 특별판.',proj4:'맞춤 제작 — 이름, 아이콘, 색상, 배경, 서버 주소 변경.',linkCustom:'더 알아보기',
      contactTitle:'문의',contactText:'질문, 제안, 맞춤 제작 문의는 이메일로 보내 주세요.',siteTitle:'사이트',siteText:'EMCL 공식 사이트, 공지, 피드백, 저장소.',btnHome:'메인 사이트',btnNews:'공지',
      footerNoAffiliation:'Mojang Studios 및 Microsoft와 제휴 관계가 없습니다',footerPrivacy:'개인정보'
    },
    'fr-FR': {
      title:'MC_Enderman7810 · Site personnel',
      desc:'Site personnel de MC_Enderman7810 : développement du lanceur EMCL pour Minecraft Java, édition SianhGheln et projets multiplateformes.',
      navAbout:'À propos',langLabel:'Langue',navProjects:'Projets',navEmcl:'Site EMCL',navFeedback:'Commentaires',eyebrow:'DÉVELOPPEUR EMCL',
      heroHi:'Bonjour, je suis',heroText:"Développeur du lanceur EMCL pour Minecraft Java. Installation, lancement, téléchargement de ressources et gestion des mods dans une interface claire et agréable.",
      btnDownload:'Télécharger EMCL',btnContact:'Me contacter',aboutTitle:'À propos',
      aboutText:"Je maintiens EMCL (Enderman MineCraft Launcher), avec un intérêt pour les lanceurs Minecraft Java, l'expérience Windows / macOS / Linux / Android / HarmonyOS et des outils simples et fiables.",
      emclTitle:'Lanceur EMCL',emclText:'Installation de versions, Forge / Fabric / NeoForge / Quilt, OptiFine, mods et ressources Modrinth, comptes hors ligne et Microsoft, gestion des mods et interface multilingue.',
      btnSite:'Site',btnDownloadShort:'Télécharger',sianhTitle:'Édition SianhGheln',sianhText:'Couleurs SianhGheln, dossier de données et manifeste de mise à jour séparés, thèmes saisonniers : un exemple de version personnalisée.',btnView:'Voir',
      projectsTitle:'Projets',proj1:'Lanceur Minecraft Java pour Windows, macOS, Linux et anciennes versions de Windows.',proj2:'Portages mobiles et pages d’accueil saisonnières.',proj3:'Édition spéciale SianhGheln avec sa marque et son dossier de données.',proj4:'Versions personnalisées : nom, icône, couleurs, arrière-plan et entrée serveur.',linkCustom:'En savoir plus',
      contactTitle:'Contact',contactText:'Écrivez-moi pour vos questions, suggestions ou demandes de version personnalisée.',siteTitle:'Site',siteText:'Site EMCL, annonces, commentaires et dépôts.',btnHome:'Site principal',btnNews:'Actualités',
      footerNoAffiliation:'Sans affiliation avec Mojang Studios ou Microsoft',footerPrivacy:'Confidentialité'
    },
    'ru-RU': {
      title:'MC_Enderman7810 · Личный сайт',
      desc:'Личный сайт MC_Enderman7810: разработка лаунчера EMCL для Minecraft Java, издание SianhGheln и кроссплатформенные проекты.',
      navAbout:'Обо мне',langLabel:'Язык',navProjects:'Проекты',navEmcl:'Сайт EMCL',navFeedback:'Отзывы',eyebrow:'РАЗРАБОТЧИК EMCL',
      heroHi:'Привет, я',heroText:'Разработчик лаунчера EMCL для Minecraft Java. Установка, запуск, загрузка ресурсов и управление модами в одном понятном интерфейсе.',
      btnDownload:'Скачать EMCL',btnContact:'Связаться',aboutTitle:'Обо мне',
      aboutText:'Поддерживаю EMCL (Enderman MineCraft Launcher): лаунчеры Minecraft Java, опыт Windows / macOS / Linux / Android / HarmonyOS и инструменты, которые остаются простыми и надёжными.',
      emclTitle:'Лаунчер EMCL',emclText:'Установка версий, Forge / Fabric / NeoForge / Quilt, OptiFine, моды и ресурсы Modrinth, офлайн- и Microsoft-аккаунты, управление модами и многоязычный интерфейс.',
      btnSite:'Сайт',btnDownloadShort:'Скачать',sianhTitle:'Издание SianhGheln',sianhText:'Фирменные цвета SianhGheln, отдельная папка данных и манифест обновлений, сезонные темы — пример индивидуальной версии.',btnView:'Открыть',
      projectsTitle:'Проекты',proj1:'Лаунчер Minecraft Java для Windows, macOS, Linux и старых версий Windows.',proj2:'Мобильные порты и сезонные страницы.',proj3:'Специальное издание SianhGheln со своим брендом и папкой данных.',proj4:'Индивидуальные версии — название, значок, цвета, фон и адрес сервера.',linkCustom:'Подробнее',
      contactTitle:'Контакты',contactText:'Пишите на почту с вопросами, предложениями или запросами на индивидуальную версию.',siteTitle:'Сайт',siteText:'Основной сайт EMCL, новости, отзывы и репозитории.',btnHome:'Основной сайт',btnNews:'Новости',
      footerNoAffiliation:'Не связаны с Mojang Studios или Microsoft',footerPrivacy:'Конфиденциальность'
    }
  };
  var select = document.getElementById('langSelect');
  var saved = 'zh-CN';
  try { saved = localStorage.getItem('emcl-my-lang') || 'zh-CN'; } catch (e) {}
  if (!I18N[saved]) saved = 'zh-CN';
  function apply(lang) {
    var d = I18N[lang] || I18N['zh-CN'];
    document.documentElement.lang = lang;
    document.title = d.title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', d.desc);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (d[key] !== undefined) el.textContent = d[key];
    });
    if (select) select.value = lang;
    try { localStorage.setItem('emcl-my-lang', lang); } catch (e) {}
  }
  if (select) select.addEventListener('change', function () { apply(select.value); });
  apply(saved);
})();
</script>
</body>
</html>`;
