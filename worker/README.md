# saigyouji-status Cloudflare Worker

Serverless live-status API for [saigyouji.me](https://saigyouji.me) built on Cloudflare Workers + KV.

## Endpoints

- `GET /status` — Returns `{ active, source, preset, game, track, artist, updatedAt }` with `Cache-Control: public, max-age=60` (priority: Manual KV > Steam in-game > ListenBrainz playing-now).
- `POST /status` — Requires `Authorization: Bearer <STATUS_TOKEN>` and JSON body:
  ```json
  { "preset": "coffee", "ttlMinutes": 90 }
  ```
  Allowed presets: `coffee`, `cooking`, `vrchat`, `rhythm`, `coding`, `clear`.

## Required Cloudflare Bindings

1. **KV Namespace**: Variable name `STATUS_KV`
2. **Secret**: Variable name `STATUS_TOKEN` (encrypted in Cloudflare Dashboard; never committed to Git)
3. **Secret (optional)**: Variable name `STEAM_API_KEY` (for automatic Steam in-game status when no manual preset is active)

