"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { gzipSync } = require("node:zlib");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file));
const release = require("../assets/offline-release.json");
const pages = ["index", "classic", "404", "arcade", "projects", "travel", "kitchen", "colophon", "article-web-rhythm-sync", "article-r2-photo-pipeline", "article-torii-sunset", "article-darkroom-photography"].map(p => p + ".html");
const local = (from, url) => {
  const origin = "https://saigyouji.me";
  const u = new URL(url, origin + "/" + from);
  return u.origin === origin ? decodeURIComponent(u.pathname.slice(1)) || "index.html" : null;
};
function links(page) {
  const urls = [...read(page).toString().matchAll(/\b(?:src|href|poster|content)=["']([^"']+)["']/gi)];
  return urls.map(([, url]) => url).filter(u => !u.startsWith("#") && !/\s/.test(u) &&
    /^(?:\.?\/|https:\/\/saigyouji\.me\/)|\.(?:js|css|html|webp|png|svg)(?:\?|$)/i.test(u));
}

test("public references resolve with exact casing and consistent cache versions", () => {
  const files = new Set(execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { cwd: root, encoding: "utf8" }).split("\0"));
  for (const name of files) assert.doesNotMatch(name, /recollection-(?:preview|letter)\.local\./i);
  const versions = new Map();
  function verify(from, url) {
    const file = local(from, url);
    if (!file) return;
    assert.ok(files.has(file) && fs.existsSync(path.join(root, file)), from + " → " + file);
    if (pages.includes(from) && /\.(js|css)$/.test(file)) {
      const version = new URL(url, "https://saigyouji.me/").searchParams.get("v");
      assert.equal(version, release.version, from + " release version for " + file);
      if (versions.has(file)) assert.equal(versions.get(file), version, from + " " + file);
      versions.set(file, version);
    }
  }
  for (const page of pages) for (const url of links(page)) verify(page, url);
  for (const shared of ["styles.css", "site-core.js", "achievements.js"]) {
    assert.ok(versions.has(shared), "Missing shared resource " + shared);
  }
  for (const file of files) {
    if (!/^(?:rhythm\/)?[\w.-]+\.(?:css|js)$/.test(file) || file === "rhythm/local.js") continue;
    const code = read(file).toString();
    if (file.endsWith(".css")) {
      for (const [, url] of code.matchAll(/url\(\s*["']?([^"')\s]+)/g)) verify(file, url);
    } else {
      for (const [, url] of code.matchAll(/(?:from\s+|import\(|require\()["'](\.[^"']+)["']/g)) verify(file, url);
      for (const [, url] of code.matchAll(/new URL\(["']([\w.-]+\.(?:js|css|json))["'],\s*base\)/g)) {
        verify(file === "palette.js" ? "rhythm/game.js" : file, url);
      }
      for (const [, url] of code.matchAll(/(?:assetPrefix\(\) \+ "|\$\{(?:base|getAssetBase\(\))\})([\w.-]+\.(?:js|css))\?v=/g)) verify(file, url);
      for (const line of code.split("\n")) {
        const source = line.replace(/(^|\s)\/\/.*/, "");
        for (const [, url] of source.matchAll(/["'}](\.?\/?assets\/[\w./-]+\.\w+)/g)) verify(file, url);
      }
    }
  }
  for (const name of ["palette.js", "anomaly.js", "journal-backup.js", "almanac-effects.js", "recollection.js", "recollection.css",
    "rhythm/local.js", "rhythm/game.js", "rhythm/game.css", "rhythm/chart.json",
    "assets/moon-full.webp", "assets/moon-farside.webp"]) verify("dynamic", name);
});

test("page resources stay within the pre-offline transfer budgets", t => {
  function budget(label, bytes, limit) {
    t.diagnostic(label + " " + (bytes / 1024).toFixed(1) + " / " + limit + " KiB");
    assert.ok(bytes <= limit * 1024, label + " exceeded budget");
  }
  function weight(html) {
    const assets = new Set(html);
    for (const page of html) for (const url of links(page)) {
      const file = local(page, url);
      if (file && /\.(css|js)$/.test(file)) assets.add(file);
    }
    return [...assets].reduce((total, file) => total + gzipSync(read(file)).length, 0);
  }
  budget("Anomaly on demand", gzipSync(read("anomaly.js")).length, 6);
  budget("Search on demand", gzipSync(read("palette.js")).length + gzipSync(read("assets/search-index.json")).length, 90);
  budget("Home gzip", weight(["index.html"]), 220);
  const fieldNote = "article-darkroom-photography.html";
  const base = weight(pages.filter(page => page !== fieldNote));
  budget("Existing pages gzip, deduplicated", base, 353);
  budget("Photography article gzip, additional resources", weight(pages) - base, 12);
  const fonts = fs.readdirSync(path.join(root, "assets/fonts")).filter(f => f.endsWith(".woff2"));
  budget("Fonts", fonts.reduce((n, file) => n + read("assets/fonts/" + file).length, 0), 350);
  for (const side of ["full", "farside"]) budget(side, read("assets/moon-" + side + ".webp").length, 60);
});

test("the offline list uses the release URLs and limits navigation to the first offline pages", () => {
  assert.equal(release.cacheName, `saigyouji-${release.version}`);
  assert.equal(new Set(release.precache).size, release.precache.length);
  assert.deepEqual([...release.pages].sort(), [
    "/", "/article-darkroom-photography.html", "/article-r2-photo-pipeline.html", "/article-torii-sunset.html", "/article-web-rhythm-sync.html", "/index.html", "/kitchen.html"
  ]);
  assert.deepEqual(release.precache.filter(url => url === "/" || url.endsWith(".html")).sort(),
    [...release.pages, "/offline.html"].sort());
  for (const url of release.precache) {
    assert.match(url, /^\/(?!\/)/);
    assert.doesNotMatch(url, /\/travel\/|\.(?:m4a|mp3)\b|recollection|\.local\.js/);
    assert.ok(fs.existsSync(path.join(root, local("index.html", url))), url);
    assert.match(release.revisions[url], /^[\da-f]{64}$/);
  }
  for (const file of ["palette.js", "journal-backup.js", "almanac-effects.js", "assets/search-index.json"]) {
    assert.ok(release.precache.includes(`/${file}?v=${release.version}`), file);
  }
});

test("palette-loader defers palette.js until triggered by click or Ctrl+K", async (t) => {
  const vm = require("node:vm");
  const { Window } = require("happy-dom");
  const win = new Window({
    url: "https://saigyouji.me/index.html",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  const doc = win.document;
  doc.write(read("index.html").toString("utf8"));
  doc.close();
  vm.runInNewContext(read("palette-loader.js").toString("utf8"), {
    window: win,
    document: doc,
    navigator: win.navigator,
    history: win.history,
    performance: win.performance,
    setTimeout,
    clearTimeout
  });
  assert.equal(typeof win.SaiUtil.formatRelativeTime, "function");
  assert.equal(doc.querySelector('script[src*="palette.js"]'), null);
  let injected = null;
  const origAppend = doc.head.appendChild.bind(doc.head);
  doc.head.appendChild = (node) => {
    if (node && node.tagName === "SCRIPT" && String(node.src || "").endsWith(`palette.js?v=${release.version}`)) {
      injected = node;
      return node;
    }
    return origAppend(node);
  };
  doc.getElementById("cmd-trigger").click();
  assert.ok(injected, "Expected palette-loader to inject palette.js on click");
  let opened = 0;
  win.__saiPalette = { openPalette() { opened += 1; } };
  injected.onload();
  await new Promise((r) => setImmediate(r));
  assert.equal(opened, 1);
  assert.equal(win.performance.getEntriesByName("site-search:open", "measure").length, 1);
});
