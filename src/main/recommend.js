'use strict';

const modrinth = require('./modrinth');

const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;

const KIND_LABELS = {
  mod: '模组',
  shader: '光影',
  resourcepack: '资源包',
  modpack: '整合包'
};

function categoryOf(hit, kind) {
  if (kind === 'shader') return '光影';
  if (kind === 'resourcepack') return '资源包';
  if (kind === 'modpack') return '整合包';
  const list = Array.isArray(hit.categories) ? hit.categories : [];
  const known = list.find((x) => ['optimization', 'adventure', 'decoration', 'technology', 'magic', 'utility', 'worldgen', 'library'].includes(x));
  return {
    optimization: '优化',
    adventure: '冒险',
    decoration: '装饰',
    technology: '科技',
    magic: '魔法',
    utility: '实用',
    worldgen: '世界生成',
    library: '前置'
  }[known] || '模组';
}

async function getRecommendations(gameVersion, loader, kind = 'mod') {
  const type = KIND_LABELS[kind] ? kind : 'mod';
  const key = type + ':' + String(gameVersion || '') + ':' + String(loader || '');
  const now = Date.now();
  if (cache.has(key) && now - cache.get(key).at < CACHE_MS) {
    return cache.get(key).value;
  }
  if (!gameVersion) return { ok: true, items: [], error: '' };
  if (type === 'mod' && !loader) return { ok: true, items: [], error: '' };

  const hits = await modrinth.top(type, gameVersion, loader, 100);
  const items = hits.map((hit) => ({
    slug: hit.slug,
    projectId: hit.project_id,
    title: hit.title,
    description: hit.description || '',
    icon: hit.icon_url || '',
    downloads: hit.downloads || 0,
    category: categoryOf(hit, type),
    available: true,
    versionName: ''
  }));
  const value = { ok: true, items, error: '', kind: type };
  cache.set(key, { at: now, value });
  return value;
}

module.exports = { getRecommendations, KIND_LABELS };
