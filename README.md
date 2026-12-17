# saigyouji.me

[![Unit Tests](https://github.com/Sai-yuyuko/saigyouji.me/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Sai-yuyuko/saigyouji.me/actions/workflows/test.yml) [![Live](https://img.shields.io/badge/Live-saigyouji.me-d889aa)](https://saigyouji.me/) [![License: MIT](https://img.shields.io/badge/License-MIT-89a9d8)](LICENSE)

**Saigyouji UUZ’s personal site** brings together my projects, rhythm game timeline, and travels across Japan, with a small serverless backend and a few hidden things.

[![saigyouji.me banner featuring Saigyouji UUZ’s avatar and interests in Unity, VRChat tools, and rhythm games](assets/og-home.png)](https://saigyouji.me/)

## Pages

| Page | What you'll find |
| --- | --- |
| [Home](https://saigyouji.me/) | My profile, contact links, a mini music player, and the site changelog. |
| [Works](https://saigyouji.me/projects.html) | VRChat tools, computer vision experiments, and web projects with tag filters and GitHub release links. |
| [Play](https://saigyouji.me/arcade.html) | My rhythm game journey since 2020, from mobile and arcade games to home controllers and VR. |
| [Angya](https://saigyouji.me/travel.html) | Follow my travels across Japan (全国行脚) on an interactive map of all 47 prefectures, with regional progress, wishlist markers, a random unvisited prefecture picker, trilingual travel notes, and curated photo albums with a full-screen lightbox. |
| [Colophon](https://saigyouji.me/colophon.html) | How the site works, live API build metadata, design influences, asset credits, and privacy notes. |

## Features

- **Traveler's Journal** — 20 local-only commemorative achievements across 5 series (with silent retroactive backfill for Moonlit Steps records), accessible from the homepage footer, `Ctrl+K`, or `achievements [list|open]` in the terminal.
- **Command palette** — Press `Ctrl+K` or `/` to jump between pages.
- **Offline access** — Install the site from your browser. When the home footer says “Ready for offline use”, Home, search, the Journal, Kitchen, and both articles can open without a connection.
- **Site assistant** — Preset answers run locally in the browser. After verification, visitors can also ask Gemini a question in their own words.
- **Live status** — The homepage shows a manual update, the game I’m playing on Steam, or the track I’m listening to via ListenBrainz.
- **Share cards** — Turn the Angya map and travel progress into a square or landscape PNG to download or share.
- **Languages and themes** — Switch between English, Chinese, and Japanese, and pair the Four Seasons of Hakugyokurou (Spring, Summer, Autumn, Winter) independently with Dark and Light modes.

## Architecture

- [saigyouji.me](https://github.com/Sai-yuyuko/saigyouji.me) serves static HTML, CSS, and vanilla JavaScript through [GitHub Pages](https://pages.github.com/), with self-hosted WOFF2 fonts and zero third-party font requests. No build step is required.
- [Cloudflare R2](https://developers.cloudflare.com/r2/) (`img.saigyouji.me`) hosts the travel photo albums (EXIF-stripped WebP images and thumbnails with immutable edge caching) so the Git repository stays lightweight.
- [saigyouji-api](https://github.com/Sai-yuyuko/saigyouji-api) uses Cloudflare Workers and KV to provide live status, sync GitHub releases, count visits anonymously, and handle AI questions.
- [japan-angya-map](https://github.com/Sai-yuyuko/japan-angya-map) packages the Angya map as a standalone template for anyone who wants to track their own travels.
- All pages enforce a strict `<meta>` Content Security Policy (`script-src` without `'unsafe-inline'`, `font-src 'self'`, and explicit allowlists for R2, Workers, and verification assets), verified in CI.

## Development

For a local preview, run `npx serve .` from the repository root and open the local URL printed in the terminal.

Run the tests from the repository root with Node.js 22. Only the tests need npm dependencies.

```bash
npm ci --prefix test --ignore-scripts
node --test
```

GitHub Actions runs [unit tests](.github/workflows/test.yml) on every push and pull request and [checks links](.github/workflows/link-check.yml) weekly. For manual checks before release, see the [release checklist](docs/testing.md).

Before committing changes to pages, styles, scripts, or indexed content, run `node scripts/release.cjs`. It derives a build version from the release content, updates asset URLs, regenerates both search indexes, and writes the [offline resource list](assets/offline-release.json). CI uses `node scripts/release.cjs --check` to verify these outputs without modifying files. The public changelog version stays in `config.js`.

## Quick Updates

| To update | Edit |
| --- | --- |
| Profile, links, music, quotes, and changelog | [`config.js`](config.js) — run `node scripts/sync-home.cjs` after changing the bio, tags or social links to refresh the initial HTML |
| Traveler's Journal achievements & copy | [`achievements-data.js`](achievements-data.js) |
| Site search | After editing works, recipes, prefectures, rhythm games or the changelog, run `node scripts/sync-home.cjs` if homepage counts changed, then run `node scripts/release.cjs`. Edit kana and aliases in the search generator. |
| Works showcase | [`projects-data.js`](projects-data.js) |
| Rhythm game timeline | [`arcade-data.js`](arcade-data.js) |
| Travel map, notes, and albums | [`travel-data.js`](travel-data.js) — run [`scripts/sync-angya-photos.py`](scripts/sync-angya-photos.py) to strip EXIF/GPS metadata, export WebP pairs, upload to R2, and append entries |
| Self-hosted fonts & Chinese serif subset | Run [`scripts/build-fonts.py`](scripts/build-fonts.py) (`--subset-serif` after updating Chinese headings, quotes, or share-card copy) |

## Credits & License

- **Source code** is available under the [MIT License](LICENSE).
- **Personal writing, travel notes, and photos** remain the author’s property. All rights reserved (see [`assets/travel/COPYRIGHT.md`](assets/travel/COPYRIGHT.md)).
- **Third-party artwork, game screenshots, music, and fonts** remain subject to their respective copyrights and licenses. Self-hosted OFL font licenses are kept in [`LICENSES/`](LICENSES/).
- **Map data** comes from [Geolonia’s japanese-prefectures](https://github.com/geolonia/japanese-prefectures) (MIT, © Geolonia Inc.).
- **Touhou Project** © ZUN / Team Shanghai Alice (上海アリス幻樂団). TAMUSIC arranged the background music.

I run saigyouji.me as an unofficial, non-commercial Touhou Project fan site. See the [Colophon](https://saigyouji.me/colophon.html) for full credits and font licensing details.

