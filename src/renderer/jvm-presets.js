/* 按 Minecraft 版本推荐 JVM 预设：纯函数，便于单测。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EMCLJVM = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function parseVersion(text) {
    const m = String(text || '').match(/(\d+)\.(\d+)(?:\.(\d+))?/);
    if (!m) return null;
    return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3] || 0) };
  }

  function atLeast(v, major, minor, patch) {
    if (!v) return false;
    if (v.major !== major) return v.major > major;
    if (v.minor !== minor) return v.minor > minor;
    return v.patch >= (patch || 0);
  }

  function recommend(gameVersion) {
    const v = parseVersion(gameVersion);
    if (!v) return null;
    let javaMajor = 8;
    let minMemory = 512;
    let maxMemory = 1024;
    let gc = 'G1GC';
    let label = '';
    if (atLeast(v, 1, 20, 5)) {
      javaMajor = 21; minMemory = 1024; maxMemory = 4096; gc = 'G1GC'; label = '1.20.5+';
    } else if (atLeast(v, 1, 17, 0)) {
      javaMajor = 17; minMemory = 1024; maxMemory = 4096; gc = 'G1GC'; label = '1.17–1.20.4';
    } else if (atLeast(v, 1, 12, 0)) {
      javaMajor = 8; minMemory = 1024; maxMemory = 3072; gc = 'G1GC'; label = '1.12–1.16.5';
    } else if (atLeast(v, 1, 7, 0)) {
      javaMajor = 8; minMemory = 512; maxMemory = 2048; gc = 'G1GC'; label = '1.7–1.11';
    } else {
      javaMajor = 8; minMemory = 512; maxMemory = 1024; gc = 'G1GC'; label = '1.6 及更早';
    }
    return {
      gameVersion: v.major + '.' + v.minor + '.' + v.patch,
      javaMajor,
      minMemory,
      maxMemory,
      gc,
      jvmArgs: '',
      range: label,
      reason: 'Minecraft ' + v.major + '.' + v.minor + '.' + v.patch + '（' + label + '）建议 Java ' + javaMajor +
        '、最大内存 ' + maxMemory + ' MB、最小内存 ' + minMemory + ' MB、GC ' + gc + '。'
    };
  }

  return { recommend: recommend, parseVersion: parseVersion };
});
