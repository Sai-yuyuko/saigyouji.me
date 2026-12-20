const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

const HTML_PAGES = [
  "index.html",
  "arcade.html",
  "projects.html",
  "travel.html",
  "kitchen.html",
  "colophon.html",
  "404.html"
];

const CSS_FILES = [
  "styles.css",
  "arcade.css",
  "projects.css",
  "travel.css",
  "kitchen.css"
];

function extractBracedBlock(text, marker) {
  const idx = text.indexOf(marker);
  if (idx === -1) return "";
  const braceStart = text.indexOf("{", idx);
  if (braceStart === -1) return "";
  let depth = 0;
  let inStr = null;
  let escaped = false;
  for (let i = braceStart; i < text.length; i += 1) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inStr !== null) {
      escaped = true;
      continue;
    }
    if (inStr !== null) {
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(braceStart, i + 1);
    }
  }
  return "";
}

function extractHtmlZhText(innerHtml) {
  const zhSpans = [...innerHtml.matchAll(/<span\b[^>]*\bdata-initial-lang="zh"[^>]*>([\s\S]*?)<\/span>/g)];
  if (zhSpans.length > 0) {
    return zhSpans.map((m) => m[1].replace(/<[^>]+>/g, "")).join("");
  }
  return innerHtml.replace(/<[^>]+>/g, "");
}

function collectHtmlSerifChars(html) {
  const chars = new Set();
  for (const cls of ["profile-name", "section-title", "quote-text", "angya-title", "detail-name"]) {
    const re = new RegExp(
      `<(h[1-6]|div|p|blockquote|span)\\b[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/\\1>`,
      "g"
    );
    for (const m of html.matchAll(re)) {
      for (const ch of extractHtmlZhText(m[2])) {
        if (ch.charCodeAt(0) >= 0x20) chars.add(ch);
      }
    }
  }
  const exploreRe = /<div\b[^>]*class="[^"]*\bexplore-copy\b[^"]*"[^>]*>[\s\S]*?<h3\b[^>]*>([\s\S]*?)<\/h3>/g;
  for (const m of html.matchAll(exploreRe)) {
    for (const ch of extractHtmlZhText(m[1])) {
      if (ch.charCodeAt(0) >= 0x20) chars.add(ch);
    }
  }
  return chars;
}

function collectSiteSerifChars() {
  const chars = new Set();

  // 1. config.js: i18n.zh serif fields
  const configText = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
  const zhConfig = extractBracedBlock(configText, "zh: {");
  for (const field of ["name", "linksTitle", "galleryTitle"]) {
    const m = zhConfig.match(new RegExp(`\\b${field}\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
    if (m) {
      for (const ch of m[1]) chars.add(ch);
    }
  }
  const quotesMatch = zhConfig.match(/quotes\s*:\s*\[([\s\S]*?)\]/);
  if (quotesMatch) {
    for (const m of quotesMatch[1].matchAll(/text\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
      for (const ch of m[1]) chars.add(ch);
    }
  }

  // 2. travel-data.js: prefectures[*].zh and i18n.zh.title
  const travelDataText = fs.readFileSync(path.join(ROOT, "travel-data.js"), "utf8");
  for (const m of travelDataText.matchAll(/\bzh\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
    for (const ch of m[1]) chars.add(ch);
  }
  const zhTravel = extractBracedBlock(travelDataText, "zh: {");
  const titleMatch = zhTravel.match(/\btitle\s*:\s*"((?:[^"\\]|\\.)*)"/);
  if (titleMatch) {
    for (const ch of titleMatch[1]) chars.add(ch);
  }

  // 3. share-card.js: DEFAULT_REGIONS[*].name.zh and CARD_COPY.zh
  const shareCardText = fs.readFileSync(path.join(ROOT, "share-card.js"), "utf8");
  for (const m of shareCardText.matchAll(/\bzh\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
    for (const ch of m[1]) chars.add(ch);
  }
  const zhCard = extractBracedBlock(shareCardText, "zh: {");
  for (const m of zhCard.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    for (const ch of m[1]) chars.add(ch);
  }

  // 4. Static & localized serif elements in index.html, classic.html & travel.html
  for (const htmlName of ["index.html", "classic.html", "travel.html"]) {
    const htmlPath = path.join(ROOT, htmlName);
    if (!fs.existsSync(htmlPath)) continue;
    const html = fs.readFileSync(htmlPath, "utf8");
    for (const ch of collectHtmlSerifChars(html)) {
      chars.add(ch);
    }
  }

  // 5. almanac-data.js: serif ceremony strings (Omikuji, NYE celebration, Anniversary/Christmas titles)
  const almanacPath = path.join(ROOT, "almanac-data.js");
  if (fs.existsSync(almanacPath)) {
    const almanacText = fs.readFileSync(almanacPath, "utf8");
    const omikujiMatch = almanacText.match(/const OMIKUJI_FORTUNES\s*=\s*\[([\s\S]*?)\];/);
    if (omikujiMatch) {
      for (const m of omikujiMatch[1].matchAll(/\bzh\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
        for (const ch of m[1]) chars.add(ch);
      }
    }
    const ceremonyBlock = extractBracedBlock(almanacText, "const CEREMONY_COPY =");
    for (const m of ceremonyBlock.matchAll(/\bzh\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
      for (const ch of m[1]) chars.add(ch);
    }
  }

  return [...chars].filter((ch) => ch.charCodeAt(0) >= 0x20);
}

test("HTML pages have no Google Fonts or unused Cormorant requests", () => {
  for (const page of HTML_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, page), "utf8");
    assert.equal(html.includes("fonts.googleapis.com"), false, `${page} still references fonts.googleapis.com`);
    assert.equal(html.includes("fonts.gstatic.com"), false, `${page} still references fonts.gstatic.com`);
    assert.equal(html.includes("Cormorant"), false, `${page} still references Cormorant`);
  }
});

test("self-hosted font assets and OFL license files exist and are non-empty", () => {
  const requiredFiles = [
    "assets/fonts/GeosansLight.woff2",
    "assets/fonts/Inter-Variable.woff2",
    "assets/fonts/Exo-Light.woff2",
    "assets/fonts/NotoSerifSC-Bold-subset.woff2",
    "assets/fonts/serif-chars.txt",
    "LICENSES/Inter-OFL.txt",
    "LICENSES/Exo-OFL.txt",
    "LICENSES/NotoSerifSC-OFL.txt"
  ];
  for (const rel of requiredFiles) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `missing required file: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `empty required file: ${rel}`);
  }
});

test("CSS files define language-specific stacks and drop Noto Sans SC", () => {
  const styles = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
  assert.ok(styles.includes(":lang(zh)"), "styles.css should define :lang(zh) font variables");
  assert.ok(styles.includes(":lang(ja)"), "styles.css should define :lang(ja) font variables");
  for (const cssFile of CSS_FILES) {
    const css = fs.readFileSync(path.join(ROOT, cssFile), "utf8");
    assert.equal(css.includes("Noto Sans SC"), false, `${cssFile} should not reference Noto Sans SC`);
  }
  const colophon = fs.readFileSync(path.join(ROOT, "colophon.html"), "utf8");
  assert.equal(colophon.includes('"Noto Sans SC"'), false, "colophon.html CSS should not reference Noto Sans SC");
});

test("Noto Serif SC subset covers all Chinese serif characters used on the site", () => {
  const subsetCharsPath = path.join(ROOT, "assets", "fonts", "serif-chars.txt");
  const subsetChars = new Set(fs.readFileSync(subsetCharsPath, "utf8"));
  for (const ch of "暗房") assert.ok(subsetChars.has(ch), "Missing Darkroom glyph " + ch);
  const requiredChars = collectSiteSerifChars();
  const missing = requiredChars.filter((ch) => !subsetChars.has(ch));
  assert.deepEqual(
    missing,
    [],
    `Missing ${missing.length} character(s) from assets/fonts/serif-chars.txt: "${missing.join("")}". ` +
      "Run `python scripts/build-fonts.py --subset-serif` to regenerate the Noto Serif SC subset."
  );
});

test("HTML serif extractor captures localized Chinese section titles and explore card headings", () => {
  const sampleHtml = `
    <h2 class="section-title" id="explore-title"><span data-initial-lang="en">Explore</span><span data-initial-lang="zh">探索白玉楼</span><span data-initial-lang="ja">白玉楼を巡る</span></h2>
    <div class="explore-copy">
      <h3><span data-initial-lang="en">Selected Works</span><span data-initial-lang="zh">作品与技术文章</span><span data-initial-lang="ja">制作物と技術記事</span><span aria-hidden="true">→</span></h3>
    </div>
  `;
  const extracted = collectHtmlSerifChars(sampleHtml);
  for (const ch of "探索白玉楼作品与技术文章") {
    assert.ok(extracted.has(ch), `Expected extracted serif chars to include "${ch}"`);
  }
  assert.equal(extracted.has("巡"), false, "Should not pull Japanese-only characters into SC subset");
  assert.equal(extracted.has("術"), false, "Should not pull Japanese-only characters into SC subset");
});
