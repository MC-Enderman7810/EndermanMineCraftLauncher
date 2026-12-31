/* 启动日志归因：纯函数，可在主进程/Node 单测中复用。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EMCLDiagnose = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RULES = [
    {
      id: 'java-version',
      title: 'Java 版本不匹配',
      test: /UnsupportedClassVersionError|class file version|requires Java|需要 Java|Java 8.*(低于|低于该版本)|当前 Java.*低于|invalid target release/i,
      hint: '该 Minecraft 版本需要不同的 Java。到「版本设置」更换 Java，或让启动器自动匹配：1.8.9 → Java 8，1.17–1.20.4 → Java 17，1.20.5+ → Java 21。'
    },
    {
      id: 'missing-dependency',
      title: '缺少模组依赖',
      test: /Missing or unsupported mandatory dependencies|ModResolutionException|requires (mod|dependency)|NoClassDefFoundError: (net\/fabricmc|org\/spongepowered|me\/shedaniel|kotlin)|fabric-api|cloth-config|architectury|kotlinforforge/i,
      hint: '检查是否缺少 Fabric API、Cloth Config、Architectury、Kotlin 等前置模组；在「资源 → 已安装模组」或整合包页面补齐依赖后重启。'
    },
    {
      id: 'forge-optifine',
      title: 'Forge / OptiFine 冲突',
      test: /OptiFine|optifine|MixinTransformerError|Mixin apply failed|tweakClass|NoSuchMethodError.*(forge|optifine)|Forge.*(crash|failed)|ModLoadingException/i,
      hint: 'Forge 与 OptiFine 的版本需要匹配；尝试移除冲突的 OptiFine 或更换对应 Forge 版本，并确认没有重复安装两个加载器。'
    },
    {
      id: 'opengl',
      title: 'OpenGL 驱动异常',
      test: /GLFW error 65542|WGL: The driver does not appear to support OpenGL|Failed to create window|OpenGL.*not supported|GLX.*error/i,
      hint: '更新显卡驱动；远程桌面/虚拟机请启用 Mesa3D 软件渲染，或在「设置 → 渲染」切换兼容模式。'
    },
    {
      id: 'auth',
      title: '登录凭证失效',
      test: /InvalidCredentialsException|Failed to verify authentication|Status: 401|401 Unauthorized|Invalid session/i,
      hint: '重新登录 Microsoft 账户；离线/第三方账户请重新选择账户或检查皮肤站令牌。'
    },
    {
      id: 'memory',
      title: '内存不足',
      test: /OutOfMemoryError|Java heap space|GC overhead limit exceeded|insufficient memory/i,
      hint: '降低内存上限或关闭其他占内存程序；也可以尝试更小的模组包或减少渲染距离。'
    }
  ];

  function diagnoseLines(lines) {
    var text = Array.isArray(lines) ? lines.map(function (l) { return typeof l === 'string' ? l : (l && l.text) || ''; }).join('\n') : String(lines || '');
    if (!text.trim()) return null;
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i].test.test(text)) {
        return { id: RULES[i].id, title: RULES[i].title, hint: RULES[i].hint };
      }
    }
    return null;
  }

  return { diagnoseLines: diagnoseLines, RULES: RULES };
});
