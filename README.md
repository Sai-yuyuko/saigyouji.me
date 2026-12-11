# saigyouji.me

Personal homepage and Japan Nationwide Angya (全国行脚) travel map for **Saigyouji UUZ** — live at [https://saigyouji.me](https://saigyouji.me).

## Highlights

- **Yuyuko Dual Theme**: Midnight Sakura (dark) & Spring Sakura (light) glassmorphism with toggleable falling sakura petals and click-burst particles.
- **Arcaea-Inspired Typography**: `GeosansLight` for display headings paired with `Exo-Light` for UI & clock digits, with clean CJK fallbacks.
- **EN / 中 / 日 Multi-Language**: Instant client-side switching with browser-language auto-detection.
- **Mini BGM Player**: Custom spinning-disc player with seekable progress bar, volume control, and *幽雅に咲かせ、墨染の桜* by TAMUSIC.
- **Nationwide Angya Map ([travel.html](https://saigyouji.me/travel.html))**: Interactive 47-prefecture Japan SVG map highlighting visited prefectures in gold with per-prefecture notes and photo albums.
- **Social Embeds & Zero Build**: Open Graph / Twitter Card preview metadata and pure static HTML/CSS/JS hosted on GitHub Pages.

## Project Structure

- `index.html`, `styles.css`, `app.js`, `config.js` — Main personal card page and localized configuration.
- `travel.html`, `travel.css`, `travel.js`, `travel-data.js`, `japan-map-svg.js` — Interactive Japan 47-prefecture Angya map.
- `assets/` — Avatar, minimalist sakura SVG favicon, BGM audio & cover art, and custom fonts.
- `CNAME` — Custom domain binding (`saigyouji.me`) for GitHub Pages.

## Quick Updates

- **Profile, Links, BGM & Quotes**: Edit `config.js` (shared URLs/paths at the top, localized text inside `i18n`).
- **Travel Map & Photos**: Add prefecture codes (`1`–`47`), notes, and photo paths (`./assets/travel/...`) inside `travel-data.js`.
