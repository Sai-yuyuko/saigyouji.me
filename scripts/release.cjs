const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createHash } = require("node:crypto");
const { outputs: searchOutputs } = require("./build-search-index.cjs");
const { pages } = require("../pwa.js");

const root = path.resolve(__dirname, "..");
const origin = "https://saigyouji.me";
const offlinePages = [...pages.filter(page => page !== "/").map(page => page.slice(1)), "offline.html"];
// These loads are initiated by JavaScript and aren't visible in the page HTML.
const offlineScripts = ["palette.js", "journal-backup.js", "almanac-effects.js"];
const offlineImages = ["assets/moon-full.webp", "assets/moon-farside.webp"];
const releaseQuery = "__RELEASE__";
const readText = file => fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
const readAsset = file => /\.(?:html|js|css|json|webmanifest|svg)$/.test(file)
  ? readText(file) : fs.readFileSync(path.join(root, file));

function localAsset(reference, from) {
  if (!reference || reference.startsWith("#")) return null;
  const url = new URL(reference, `${origin}/${from}`);
  return url.origin === origin ? url : null;
}

function stamp(file, source, version) {
  if (file.endsWith(".html")) {
    return source.replace(/<(?:script|link)\b[^>]*>/gi, tag =>
      tag.replace(/\b(src|href)=(['"])([^'"]+)\2/gi, (attribute, name, quote, ref) => {
        const url = localAsset(ref, file);
        if (!url || !/\.(?:js|css)$/.test(url.pathname)) return attribute;
        // Keep the original relative URL usable in file:// previews.
        url.searchParams.set("v", version);
        return `${name}=${quote}${ref.split(/[?#]/, 1)[0]}${url.search}${url.hash}${quote}`;
      }));
  }
  if (file.endsWith(".js")) {
    // Dynamic local resources opt in with a ?v= value, maintained here on release.
    return source.replace(/(\b[\w.-]+\.(?:js|css|json)\?v=)[\w.-]+(?=["'`])/g, (_, key) => key + version);
  }
  return source;
}

function buildRelease() {
  const sources = new Map();
  for (const file of fs.readdirSync(root).sort()) {
    if (!/\.(?:html|js|css)$/.test(file) || file.endsWith(".local.js") || file === "sw.js") continue;
    sources.set(file, stamp(file, readText(file), releaseQuery));
  }
  const indexes = Object.entries(searchOutputs()).map(([name, content]) => [`assets/${name}`, content]);

  const precache = new Set(["/", ...offlinePages.map(file => `/${file}`)]);
  function add(url) {
    if (!url) return;
    const key = url.pathname + url.search;
    if (precache.has(key)) return;
    precache.add(key);
    if (url.pathname.endsWith(".css")) {
      const file = url.pathname.slice(1);
      for (const [, ref] of readText(file).matchAll(/url\(\s*["']?([^"')\s]+)/g)) add(localAsset(ref, file));
    }
  }
  for (const page of offlinePages) {
    const html = sources.get(page);
    if (!html) throw new Error(`Missing offline page ${page}`);
    for (const [tag] of html.matchAll(/<(?:script|link|img)\b[^>]*>/gi)) {
      const ref = /\b(?:src|href)=["']([^"']+)["']/i.exec(tag)?.[1];
      const url = localAsset(ref, page);
      if (url && !/\.html$/.test(url.pathname) && url.pathname !== "/") add(url);
    }
  }
  for (const file of [...offlineScripts, "assets/search-index.json"]) {
    add(localAsset(`/${file}?v=${releaseQuery}`, "index.html"));
  }
  const sandbox = { window: {} };
  vm.runInNewContext(sources.get("kitchen-data.js"), sandbox);
  for (const recipe of sandbox.window.KITCHEN_DATA.recipes) {
    add(localAsset(recipe.cover, "kitchen.html"));
    add(localAsset(recipe.cover.replace("/kitchen/", "/kitchen/thumbs/"), "kitchen.html"));
  }
  for (const file of offlineImages) add(localAsset(`/${file}`, "index.html"));
  for (const { src } of JSON.parse(readText("site.webmanifest")).icons) add(localAsset(src, "index.html"));

  const hash = createHash("sha256");
  for (const [file, content] of [...sources, ...indexes]) hash.update(`${file}\0${content}\0`);
  const urls = [...precache].sort();
  for (const url of urls) {
    const file = decodeURIComponent(url.split("?", 1)[0].slice(1)) || "index.html";
    hash.update(`${url}\0`);
    if (!sources.has(file) && !indexes.some(([name]) => name === file)) {
      hash.update(readAsset(file));
    }
  }
  const version = hash.digest("hex").slice(0, 16);
  const manifest = {
    version,
    cacheName: `saigyouji-${version}`,
    pages,
    searchIndex: `/assets/search-index.json?v=${version}`,
    precache: urls.map(url => url.replaceAll(releaseQuery, version))
  };
  const files = new Map(indexes);
  for (const [file, source] of sources) files.set(file, stamp(file, source, version));
  manifest.revisions = Object.fromEntries(manifest.precache.map(url => {
    const file = decodeURIComponent(url.split("?", 1)[0].slice(1)) || "index.html";
    const bytes = files.get(file) ?? readAsset(file);
    return [url, createHash("sha256").update(bytes).digest("hex")];
  }));
  files.set("assets/offline-release.json", JSON.stringify(manifest, null, 2) + "\n");
  files.set("sw.js", `// Generated by scripts/release.cjs.\nimportScripts("/pwa-worker.js?v=${version}");\n` +
    `startOfflineWorker(${JSON.stringify(manifest, null, 2)});\n`);
  return { manifest, files };
}

function main() {
  const args = process.argv.slice(2);
  const check = args[0] === "--check";
  if (args.length && (!check || args.length !== 1)) throw new Error("Usage: node scripts/release.cjs [--check]");
  const { manifest, files } = buildRelease();
  const changed = [];
  for (const [file, content] of files) {
    if (fs.existsSync(path.join(root, file)) && readText(file) === content) continue;
    changed.push(file);
    if (!check) fs.writeFileSync(path.join(root, file), content);
  }
  if (check && changed.length) {
    console.error("Release files are out of date. Run node scripts/release.cjs.\n" + changed.join("\n"));
    process.exitCode = 1;
    return;
  }
  console.log(`Release ${manifest.version} · ${manifest.precache.length} offline URLs${check ? " verified" : ""}`);
}

if (require.main === module) main();
module.exports = { buildRelease };
