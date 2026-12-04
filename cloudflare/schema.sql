CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  date TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '公告',
  url TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT '其他',
  message TEXT NOT NULL,
  app TEXT NOT NULL DEFAULT 'EMCL',
  version TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_date ON announcements(date DESC);

CREATE TABLE IF NOT EXISTS dev_devices (
  id TEXT PRIMARY KEY,
  ip TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  host TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  arch TEXT NOT NULL DEFAULT '',
  app TEXT NOT NULL DEFAULT 'EMCL 开发者版',
  version TEXT NOT NULL DEFAULT '',
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_dev_devices_seen ON dev_devices(last_seen DESC);

-- HarmonyOS edition: one row per HAP/APP download, keyed by request.
CREATE TABLE IF NOT EXISTS harmony_downloads (
  id TEXT PRIMARY KEY,
  ip TEXT NOT NULL,
  file TEXT NOT NULL,
  variant TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT '',
  ua TEXT NOT NULL DEFAULT '',
  referer TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  asn TEXT NOT NULL DEFAULT '',
  colo TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_harmony_downloads_created ON harmony_downloads(created_at DESC);

-- HarmonyOS edition: one row per installation that launched the app.
CREATE TABLE IF NOT EXISTS harmony_devices (
  id TEXT PRIMARY KEY,
  ip TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  brand TEXT NOT NULL DEFAULT '',
  device_type TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  sdk TEXT NOT NULL DEFAULT '',
  arch TEXT NOT NULL DEFAULT '',
  app TEXT NOT NULL DEFAULT 'EMCL 鸿蒙版',
  package TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL DEFAULT '',
  app_id TEXT NOT NULL DEFAULT '',
  fingerprint TEXT NOT NULL DEFAULT '',
  net_type TEXT NOT NULL DEFAULT '',
  net_carrier TEXT NOT NULL DEFAULT '',
  local_ip TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  asn TEXT NOT NULL DEFAULT '',
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_harmony_devices_seen ON harmony_devices(last_seen DESC);
