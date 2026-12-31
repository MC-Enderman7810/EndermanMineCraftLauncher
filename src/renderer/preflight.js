/* 启动前预检：纯函数，便于单测。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EMCLPreflight = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function check(input) {
    var data = input || {};
    var issues = [];
    var versionId = data.versionId || '';
    if (Array.isArray(data.installedIds) && versionId && data.installedIds.indexOf(versionId) < 0) {
      issues.push({
        level: 'error',
        id: 'version',
        title: '版本未安装或已被删除',
        hint: '当前版本「' + versionId + '」不在已安装列表中，请到版本页重新安装或选择其他版本。'
      });
    }
    if (!data.accountCount) {
      issues.push({
        level: 'error',
        id: 'account',
        title: '没有可用账户',
        hint: '请先在账户页登录 Microsoft、离线档案或第三方账户。'
      });
    }
    var mem = Number(data.maxMemory || 0);
    if (mem && mem < 1024) {
      issues.push({
        level: 'warn',
        id: 'memory',
        title: '最大内存偏低',
        hint: '当前最大内存为 ' + mem + ' MB，现代版本建议至少 1024 MB，模组包建议 2048 MB 以上。'
      });
    }
    if (!data.javaPath && Array.isArray(data.javaCandidates) && data.javaCandidates.length === 0) {
      issues.push({
        level: 'warn',
        id: 'java',
        title: '未检测到 Java',
        hint: '没有发现可用的 Java。启动器可能会提示下载或需要到设置页手动指定 Java 路径。'
      });
    }
    return issues;
  }

  return { check: check };
});
