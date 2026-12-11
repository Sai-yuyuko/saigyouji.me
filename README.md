# saigyouji.me

A lightweight, fast-loading personal homepage for VRChat, themed after **Saigyouji Yuyuko** (midnight plum, sakura pink, and spirit-butterfly cerulean).

## Quick Customization

All profile details live in [`config.js`](./config.js):

- **Profile**: Update `name`, `subtitle`, `statusText`, `bio`, and `tags`.
- **Avatar**: Drop your avatar image into `assets/` (for example `assets/avatar.png`) and set `avatar: "./assets/avatar.png"`.
- **Social Links**: Edit the `links` array (`type: "link"` opens a URL; `type: "copy"` copies an ID or email to the clipboard).
- **VRChat Snapshots**: Put screenshots in `assets/` and update `image` paths inside the `gallery` array.

## Deploy to GitHub Pages

1. Create a public repository on GitHub (for example `saigyouji-me`) and upload all files from this folder.
2. Open **Settings → Pages** in the repository, set **Source** to **Deploy from a branch**, and select `main` / `/ (root)`.
3. Under **Custom domain**, enter `saigyouji.me` (already included in `CNAME`) and enable **Enforce HTTPS** once DNS finishes propagating.
