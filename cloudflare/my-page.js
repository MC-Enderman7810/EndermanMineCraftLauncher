export const MY_PAGE = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MC_Enderman7810 · 个人主页</title>
<meta name="description" content="MC_Enderman7810 的个人主页：EMCL Linux Minecraft Java 启动器开发、商弦特供版和跨平台项目。">
<style>
:root{--bg:#081426;--bg2:#0d2039;--card:#102842;--line:rgba(160,205,255,.16);--text:#eef7ff;--muted:#9db4cc;--accent:#58b7ff;--accent2:#8d7cff;--good:#42d392}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(900px 500px at 85% -5%,rgba(88,183,255,.18),transparent 60%),linear-gradient(160deg,var(--bg),#07101f 70%);color:var(--text);font-family:"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif;line-height:1.75}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}.wrap{width:min(1040px,calc(100% - 40px));margin:0 auto}
header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:22px 0;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--text)}.brand img{width:34px;height:34px;border-radius:10px;object-fit:cover}.brand small{display:block;color:var(--muted);font-size:10px;letter-spacing:1.3px;font-weight:600}
nav{display:flex;gap:18px;font-size:13px;font-weight:700}nav a{color:var(--muted)}nav a:hover{color:var(--accent)}
.hero{display:flex;align-items:center;gap:28px;padding:64px 0 44px;flex-wrap:wrap}.avatar{width:112px;height:112px;border-radius:26px;object-fit:cover;border:1px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,.35);background:var(--bg2)}
.eyebrow{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:11px;font-weight:700;letter-spacing:.5px}.dot{width:7px;height:7px;border-radius:50%;background:var(--good);box-shadow:0 0 0 4px rgba(66,211,146,.14)}
h1{margin:12px 0 6px;font-size:clamp(36px,7vw,58px);line-height:1.08;letter-spacing:-2px}h1 span{background:linear-gradient(100deg,var(--accent),var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:var(--muted);font-size:16px;margin:0;max-width:580px}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:13px;font-weight:800}.btn:hover{text-decoration:none;border-color:var(--accent)}.btn.primary{background:linear-gradient(120deg,#2f8fe8,#6c72ef);border-color:transparent}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:10px 0 26px}.card{padding:22px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(160deg,rgba(16,40,66,.9),rgba(9,24,43,.9));box-shadow:0 14px 38px rgba(0,0,0,.16)}.card h2{margin:0 0 8px;font-size:18px}.card p{margin:0;color:var(--muted);font-size:13px}.wide{grid-column:1/-1}
.tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.tag{font-size:11px;color:#b9dfff;border:1px solid var(--line);border-radius:999px;padding:4px 9px;background:rgba(88,183,255,.06)}
ul{margin:10px 0 0;padding-left:20px;color:var(--muted);font-size:13px}li{margin:4px 0}li b{color:var(--text)}
footer{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:26px 0 40px;border-top:1px solid var(--line);color:var(--muted);font-size:12px}
@media(max-width:700px){.hero{padding-top:40px;gap:18px}.avatar{width:84px;height:84px;border-radius:20px}.grid{grid-template-columns:1fr}.wide{grid-column:auto}nav{display:none}}
</style>
</head>
<body>
<div class="wrap">
<header>
<a class="brand" href="https://my.emcl.life"><img src="https://avatars.githubusercontent.com/MC-Enderman7810" alt=""><span>MC_Enderman7810<small>PERSONAL SITE</small></span></a>
<nav><a href="#about">关于</a><a href="#projects">项目</a><a href="https://www.emcl.life">EMCL 官网</a><a href="https://www.emcl.life/feedback/">反馈</a><a href="https://github.com/MC-Enderman7810" target="_blank" rel="noopener">GitHub</a></nav>
</header>
<section class="hero">
<img class="avatar" src="https://avatars.githubusercontent.com/MC-Enderman7810" alt="MC_Enderman7810">
<div>
<span class="eyebrow"><i class="dot"></i> EMCL DEVELOPER</span>
<h1>你好，我是 <span>MC_Enderman7810</span></h1>
<p class="sub">Minecraft Java 启动器 EMCL 的开发者。把安装、启动、资源下载和模组管理放进一个清晰、好用的界面里。</p>
<div class="actions">
<a class="btn primary" href="https://www.emcl.life/download.html">下载 EMCL</a>
<a class="btn" href="https://github.com/MC-Enderman7810" target="_blank" rel="noopener">GitHub</a>
<a class="btn" href="mailto:EMCLsupport2026@163.com">联系我</a>
</div>
</div>
</section>
<section class="grid" id="about">
<article class="card wide"><h2>关于我 / About</h2><p>我是 EMCL（Enderman MineCraft Launcher）的维护者，关注 Minecraft Java 版启动器、Windows / macOS / Linux / Android / HarmonyOS 多平台体验，以及让工具变得更简单、更可靠。</p><div class="tags"><span class="tag">Electron</span><span class="tag">Java</span><span class="tag">Kotlin</span><span class="tag">ArkTS</span><span class="tag">Minecraft</span></div></article>
<article class="card"><h2>EMCL 启动器</h2><p>支持版本安装、Forge / Fabric / NeoForge / Quilt、OptiFine、Modrinth 模组与资源下载、离线 / 微软账户、模组管理和多语言界面。</p><div class="actions"><a class="btn" href="https://www.emcl.life">官网</a><a class="btn" href="https://www.emcl.life/download.html">下载</a></div></article>
<article class="card"><h2>商弦特供版</h2><p>SianhGheln 专属配色、独立数据目录、独立更新清单和节日主题，作为定制版本案例展示。</p><div class="actions"><a class="btn" href="https://www.emcl.life/sianhgheln/">查看</a></div></article>
</section>
<section class="grid" id="projects">
<article class="card wide"><h2>项目 / Projects</h2><ul><li><b>EMCL</b> — Minecraft Java 启动器，跨 Windows、macOS、Linux 和旧版 Windows。</li><li><b>EMCL Android / HarmonyOS</b> — 移动端移植与节日主页支持。</li><li><b>SianhGheln Edition</b> — 商弦特供版，独立品牌与数据目录。</li><li><b>自定义版本服务</b> — 名称、图标、配色、背景和服务器入口定制。<a href="https://www.emcl.life/custom.html">了解定制</a></li></ul></article>
<article class="card"><h2>联系 / Contact</h2><p>问题、建议或定制咨询都可以发邮件。</p><div class="actions"><a class="btn" href="mailto:EMCLsupport2026@163.com">EMCLsupport2026@163.com</a></div></article>
<article class="card"><h2>站点</h2><p>EMCL 主站与公告、反馈、项目仓库。</p><div class="actions"><a class="btn" href="https://www.emcl.life">主站</a><a class="btn" href="https://www.emcl.life/announcements.html">公告</a><a class="btn" href="https://github.com/MC-Enderman7810" target="_blank" rel="noopener">GitHub</a></div></article>
</section>
<footer><span>© 2026 MC_Enderman7810</span><span>与 Mojang Studios、Microsoft 无隶属关系 · <a href="https://www.emcl.life/privacy.html">隐私</a></span></footer>
</div>
</body>
</html>`;
