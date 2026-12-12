'use strict';

const { fetchJson, fetchText } = require('./util');

async function fabric(mc) {
  const list = await fetchJson('https://meta.fabricmc.net/v2/versions/loader/' + encodeURIComponent(mc));
  const versions = (Array.isArray(list) ? list : [])
    .map((x) => ({ version: x.loader && x.loader.version, stable: !!(x.loader && x.loader.stable) }))
    .filter((x) => x.version);
  return { versions: versions.slice(0, 30), recommended: (versions.find((x) => x.stable) || versions[0] || {}).version || '' };
}

async function quilt(mc) {
  const list = await fetchJson('https://meta.quiltmc.org/v3/versions/loader/' + encodeURIComponent(mc));
  const versions = (Array.isArray(list) ? list : [])
    .map((x) => ({ version: x.loader && x.loader.version, stable: !!(x.loader && x.loader.stable) }))
    .filter((x) => x.version);
  return { versions: versions.slice(0, 30), recommended: (versions.find((x) => x.stable) || versions[0] || {}).version || '' };
}

async function forge(mc) {
  const data = await fetchJson('https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json');
  // Forge 的接口字段从 promotions 改成了 promos，兼容两种命名。
  const promos = data.promos || data.promotions || {};
  const out = [];
  if (promos[mc + '-recommended']) out.push({ version: promos[mc + '-recommended'], stable: true });
  if (promos[mc + '-latest'] && !out.some((x) => x.version === promos[mc + '-latest'])) {
    out.push({ version: promos[mc + '-latest'], stable: false });
  }
  return { versions: out, recommended: (out.find((x) => x.stable) || out[0] || {}).version || '' };
}

async function neoforge(mc) {
  const parts = String(mc).split('.');
  // NeoForge 在 1.20.1–1.21.10 使用独立主版本号；1.21.11 起改为 21.11.x。
  const legacyPrefix = {
    '1.20.1': '47.', '1.20.2': '48.', '1.20.3': '49.', '1.20.4': '49.',
    '1.20.5': '50.', '1.20.6': '50.', '1.21': '51.', '1.21.1': '52.',
    '1.21.3': '53.', '1.21.4': '54.', '1.21.5': '55.', '1.21.6': '56.',
    '1.21.7': '57.', '1.21.8': '58.', '1.21.9': '59.', '1.21.10': '60.'
  };
  const prefix = legacyPrefix[String(mc)] || (parts.length >= 2 ? parts[1] + '.' + parts[2] : '');
  const urls = [
    'https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml',
    'https://bmclapi2.bangbang93.com/maven/net/neoforged/neoforge/maven-metadata.xml'
  ];
  let xml = '';
  let lastError = null;
  for (const url of urls) {
    try {
      xml = await fetchText(url, { timeout: 12000, retries: 0 });
      if (xml) break;
    } catch (error) {
      lastError = error;
    }
  }
  if (!xml) throw lastError || new Error('无法获取 NeoForge 版本列表');
  const all = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map((m) => m[1])
    .filter((v) => !prefix || v.startsWith(prefix + '.'))
    .reverse();
  const versions = all.slice(0, 30).map((v) => ({ version: v, stable: !/beta|alpha/i.test(v) }));
  return { versions, recommended: (versions.find((x) => x.stable) || versions[0] || {}).version || '' };
}

async function list(type, mc) {
  const t = String(type || '').toLowerCase();
  if (!mc) throw new Error('缺少 Minecraft 版本');
  if (t === 'fabric') return fabric(mc);
  if (t === 'quilt') return quilt(mc);
  if (t === 'forge') return forge(mc);
  if (t === 'neoforge') return neoforge(mc);
  throw new Error('不支持查询该加载器版本');
}

module.exports = { list };
