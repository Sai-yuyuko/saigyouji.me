// Build-time only. Requires sharp 0.34. Original illustrations stay untouched.
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const dir = path.join(__dirname, "../assets/kitchen");
const thumbs = path.join(dir, "thumbs");

async function build() {
  fs.mkdirSync(thumbs, { recursive: true });
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith(".webp"))) {
    await sharp(path.join(dir, file)).resize(640, 480).webp({ quality: 82, effort: 5 })
      .toFile(path.join(thumbs, file));
  }
}

build().catch(error => { console.error(error); process.exitCode = 1; });
