# EMCL API Worker (api.emcl.life)

Cloudflare Worker + D1 backing `api.emcl.life`: announcements, feedback, developer
device reports, and the HarmonyOS download / launch telemetry.

## Bindings

See `wrangler.toml`:

| Binding | Kind | Purpose |
| --- | --- | --- |
| `DB` | D1 (`emcl_feedback`) | announcements, feedback, dev_devices, harmony_downloads, harmony_devices |
| `KV` | KV namespace | admin session tokens and login rate limiting |
| `ALLOWED_ORIGIN` | var | CORS origin for the website |
| `DEV_DEVICE_KEY` | secret/var (optional) | key expected in `X-EMCL-Dev-Key`; defaults to the built-in dev key |
| `HARMONY_DEVICE_KEY` | secret/var (optional) | key expected in `X-EMCL-Harmony-Key`; defaults to `emcl-harmony-device-2026` |

## HarmonyOS endpoints

| Route | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/harmony/download/:file` | GET | none | Records IP / UA / referer / country, then 302-redirects to `https://www.emcl.life/downloads/harmony/:file`. File name must match `EMCL-Harmony[-PC]-<version>-unsigned.(hap\|app)` |
| `/api/harmony/device` | POST | `X-EMCL-Harmony-Key` | Upserts one launch report (device, OS, app version, signature, network environment) |
| `/api/harmony/downloads` | GET | admin token | 500 newest download rows |
| `/api/harmony/downloads/:id` | DELETE | admin token | Remove one download row |
| `/api/harmony/devices` | GET | admin token | 500 newest launch reports |
| `/api/harmony/devices/:id` | DELETE | admin token | Remove one launch report |

Launch report body (all fields optional except `deviceId`):

```json
{
  "deviceId": "hs-...",
  "platform": "harmonyos",
  "variant": "phone",
  "model": "Pura 90",
  "brand": "HUAWEI",
  "deviceType": "phone",
  "os": "HarmonyOS 6.1.1",
  "sdk": "24",
  "arch": "arm64-v8a",
  "app": "EMCL 鸿蒙版",
  "packageName": "com.emcl.launcher",
  "version": "1.0.1",
  "appId": "com.emcl.launcher_...",
  "fingerprint": "AA:BB:...",
  "netType": "wifi",
  "netCarrier": "",
  "localIp": "192.168.1.5"
}
```

`ip`, `country`, `city`, `asn` and `colo` are filled from Cloudflare request data,
never trusted from the body.

## Deploy

```powershell
cd <repo>
npx wrangler d1 execute emcl_feedback --remote --file=cloudflare/schema.sql
npx wrangler deploy
```

Optional key override:

```powershell
npx wrangler secret put HARMONY_DEVICE_KEY
```

The admin dashboard for these tables is `docs/dev/index.html` on
<https://www.emcl.life/dev/> (developer password required).
