# saigyouji.me

[![Site tests](https://github.com/Sai-yuyuko/saigyouji.me/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Sai-yuyuko/saigyouji.me/actions/workflows/test.yml)

Run `npm ci --prefix test --ignore-scripts` and `node --test` with Node.js 22. See the [release checklist](docs/testing.md) for manual checks.

Personal homepage, project showcase, rhythm game timeline, and Japan Nationwide Angya (全国行脚) map for **Saigyouji UUZ** — live at [https://saigyouji.me](https://saigyouji.me).

## Pages & Highlights

- **Home ([index.html](https://saigyouji.me/))**: Yuyuko Midnight/Spring Sakura dual theme, Arcaea-inspired typography (`GeosansLight` + `Exo-Light`), EN / 中 / 日 switcher, clickable custom email (`uuz@saigyouji.me`), TAMUSIC mini BGM player, curated quotes, and footer changelog modal.
- **Works ([projects.html](https://saigyouji.me/projects.html))**: Multi-tag filterable showcase of VRChat tools (`vrchat-whisper-osc`, `VRChatCaptureTranslator`), computer vision, Gemini AI labs, and web projects with direct Release links.
- **Play ([arcade.html](https://saigyouji.me/arcade.html))**: Chronological 2020–2026 rhythm game journey across Mobile, Arcade, Home Controller, and PC/VR (`BanG Dream!`, `Arcaea`, `maimai DX`, `CHUNITHM`, `SOUND VOLTEX`, `Beat Saber`, `In Falsus`).
- **Angya ([travel.html](https://saigyouji.me/travel.html))**: Interactive Japan 47-prefecture SVG map highlighting visited prefectures in gold with regional progress bars, travel notes, and photo albums.

## Quick Updates

- **Profile, Links, BGM, Quotes & Changelog**: `config.js`
- **Works Showcase**: `projects-data.js`
- **Rhythm Timeline**: `arcade-data.js`
- **Travel Map & Photos**: `travel-data.js` (drop photos into `assets/travel/`)

## License & Disclaimer

Source code is licensed under the [MIT License](./LICENSE). Personal content (text, avatar, travel photos) and third-party game screenshots, nameplates, music, and character assets remain the property of their respective copyright holders. Non-commercial personal site.

