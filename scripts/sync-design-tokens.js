'use strict';

/** 从 shared/design-tokens.json 生成启动器与官网共用的 CSS 变量文件。 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const tokens = JSON.parse(fs.readFileSync(path.join(root, 'shared', 'design-tokens.json'), 'utf8'));

const lines = [
  '/* 由 shared/design-tokens.json 生成，请勿手改；运行 npm run sync:tokens 更新。 */',
  ':root {',
  '  --emcl-brand: ' + tokens.brand + ';',
  '  --emcl-brand-strong: ' + tokens.brandStrong + ';',
  '  --emcl-brand-soft: ' + tokens.brandSoft + ';',
  '  --emcl-green: ' + tokens.green + ';',
  '  --emcl-orange: ' + tokens.orange + ';',
  '  --emcl-red: ' + tokens.red + ';',
  '  --emcl-radius: ' + tokens.radius + ';',
  '  --emcl-radius-small: ' + tokens.radiusSmall + ';',
  '  --emcl-font: ' + tokens.font + ';',
  '}',
  ''
];
const css = lines.join('\n');

const targets = [
  path.join(root, 'src', 'renderer', 'design-tokens.css'),
  path.join(root, 'docs', 'design-tokens.css')
];
for (const target of targets) {
  fs.writeFileSync(target, css, 'utf8');
  console.log('wrote ' + path.relative(root, target));
}
