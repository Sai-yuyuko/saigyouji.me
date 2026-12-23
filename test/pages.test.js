const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { Window } = require("happy-dom");
const { formatRelativeTime, formatDeployedTime } = require("../palette.js");

const rootDir = path.join(__dirname, "..");
const paletteSource = fs.readFileSync(path.join(rootDir, "palette.js"), "utf8");
const notFoundHtml = fs.readFileSync(path.join(rootDir, "404.html"), "utf8");
const notFoundJs = fs.readFileSync(path.join(rootDir, "404.js"), "utf8");
const colophonHtml = fs.readFileSync(path.join(rootDir, "colophon.html"), "utf8");
const colophonJs = fs.readFileSync(path.join(rootDir, "colophon.js"), "utf8");

function mount404(t, { url = "https://saigyouji.me/missing?q=1#top", lang = "en", finePointer = false, coarsePointer = false } = {}) {
  const window = new Window({
    url,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => window.happyDOM.abort());
  window.document.write(notFoundHtml);
  window.document.close();
  window.localStorage.setItem("saigyouji-lang", lang);
  window.matchMedia = (query) => ({
    matches: (finePointer && query === "(pointer: fine)") || (coarsePointer && query === "(pointer: coarse)"),
    media: query,
    addListener() {},
    removeListener() {}
  });
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8"), {
    window, document: window.document, localStorage: window.localStorage
  });
  vm.runInNewContext(notFoundJs, {
    window,
    document: window.document,
    localStorage: window.localStorage,
    navigator: window.navigator
  });
  return window;
}

function mountColophon(t, { lang = "en", fetchImpl } = {}) {
  const window = new Window({
    url: `https://saigyouji.me/colophon.html?lang=${lang}`,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => window.happyDOM.abort());
  window.document.write(colophonHtml);
  window.document.close();
  window.localStorage.setItem("saigyouji-lang", lang);

  // Load palette.js first so window.SaiUtil is populated just like in the browser
  vm.runInNewContext(paletteSource, {
    window,
    document: window.document,
    localStorage: window.localStorage,
    sessionStorage: window.sessionStorage,
    navigator: window.navigator,
    history: window.history,
    location: window.location,
    URLSearchParams: window.URLSearchParams,
    setTimeout,
    clearTimeout,
    AbortController,
    fetch: fetchImpl
  });

  vm.runInNewContext(colophonJs, {
    window,
    document: window.document,
    localStorage: window.localStorage,
    navigator: window.navigator,
    URLSearchParams: window.URLSearchParams,
    setTimeout,
    clearTimeout,
    AbortController,
    fetch: fetchImpl
  });
  return window;
}

test("no HTML page contains inline <script> blocks or inline on*= event handlers", () => {
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "kitchen.html", "colophon.html", "404.html"];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/i, `${file} should not contain inline <script>`);
    assert.doesNotMatch(html, /\bon[a-z]+\s*=/i, `${file} should not contain inline event handlers`);
  }
});

test("404.html uses absolute paths and noindex meta", () => {
  assert.match(notFoundHtml, /<meta name="robots" content="noindex"\s*\/>/);
  assert.doesNotMatch(notFoundHtml, /(?:href|src)="\.\//);
});

test("404 terminal renders pathname without query/hash, handles bad encoding, and truncates long paths", (t) => {
  const win1 = mount404(t, { url: "https://saigyouji.me/no-such-room?evil=<script>#hash", lang: "zh" });
  const log1 = win1.document.getElementById("nf-term-log").textContent;
  assert.ok(log1.includes("bash: /no-such-room: No such file or directory"));
  assert.ok(!log1.includes("evil="));
  assert.ok(!log1.includes("#hash"));
  assert.ok(log1.includes("试试 help 或按 Ctrl+K"));
  assert.equal(win1.document.getElementById("nf-term-log").getAttribute("role"), "log");
  assert.notEqual(win1.document.activeElement, win1.document.getElementById("nf-term-input"));

  const winBad = mount404(t, { url: "https://saigyouji.me/%E0%A4%A", lang: "en", finePointer: true });
  const logBad = winBad.document.getElementById("nf-term-log").textContent;
  assert.ok(logBad.includes("bash: /%E0%A4%A: No such file or directory"));
  assert.equal(winBad.document.activeElement, winBad.document.getElementById("nf-term-input"));

  const longSeg = "a".repeat(80);
  const winLong = mount404(t, { url: `https://saigyouji.me/${longSeg}`, lang: "en" });
  const errLine = winLong.document.querySelector(".term-line--error").textContent;
  assert.ok(errLine.includes("…: No such file or directory"));
  assert.ok(errLine.length < 110);

  const winTouch = mount404(t, { url: "https://saigyouji.me/nope", lang: "zh", coarsePointer: true });
  const logTouch = winTouch.document.getElementById("nf-term-log").textContent;
  assert.ok(logTouch.includes("点下方按钮或输入 help"));
  assert.ok(!logTouch.includes("Ctrl+K"));
  const clauses = [...winTouch.document.querySelectorAll("#nf-desc .nb")].map((el) => el.textContent);
  assert.deepEqual(clauses, [
    "你访问的路径不存在于白玉楼中——",
    "可以在上方终端输入命令，",
    "或直接点击下方按钮返回。"
  ]);
});

test("404 terminal suggests likely route and handles mini commands", (t) => {
  const win = mount404(t, { url: "https://saigyouji.me/works", lang: "en" });
  const hintLink = win.document.querySelector(".nf-term-link");
  assert.ok(hintLink, "expected did-you-mean link");
  assert.equal(hintLink.getAttribute("href"), "/projects.html");
  assert.equal(hintLink.textContent, "/projects.html");

  const input = win.document.getElementById("nf-term-input");
  const submit = (cmd) => {
    input.value = cmd;
    input.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  };

  submit("help");
  assert.ok(win.document.getElementById("nf-term-log").textContent.includes("cd <page>"));

  submit("ls");
  assert.ok(win.document.getElementById("nf-term-log").textContent.includes("works/"));

  submit("sudo rm -rf /");
  assert.ok(win.document.getElementById("nf-term-log").textContent.includes("No root here. Only sakura."));

  submit("foobar");
  assert.ok(win.document.getElementById("nf-term-log").textContent.includes("bash: foobar: command not found"));

  submit("clear");
  assert.equal(win.document.getElementById("nf-term-log").textContent, "");
});

test("formatRelativeTime and formatDeployedTime stay consistent across EN/ZH/JA", () => {
  const now = Date.parse("2026-12-15T18:45:40Z");
  const iso = "2026-12-12T18:45:40Z";
  assert.equal(formatRelativeTime(iso, "en", now), "~3d ago");
  assert.equal(formatRelativeTime(iso, "zh", now), "约 3 天前");
  assert.equal(formatRelativeTime(iso, "ja", now), "約 3 日前");
  assert.equal(formatDeployedTime(iso, "zh", now), "2026-12-12 18:45 UTC（约 3 天前）");
});

test("colophon fetches /version once, renders commit link & <time>, and re-formats on lang switch", async (t) => {
  let fetchCount = 0;
  const fetchImpl = async () => {
    fetchCount += 1;
    return new Response(JSON.stringify({
      service: "saigyouji-api",
      commit: "ee1d564",
      deployedAt: "2026-12-12T18:45:40Z"
    }), { status: 200 });
  };

  const win = mountColophon(t, { lang: "en", fetchImpl });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  assert.equal(fetchCount, 1);
  assert.equal(typeof win.SaiUtil.formatRelativeTime, "function");

  const meta = win.document.getElementById("api-build-info");
  assert.equal(meta.hidden, false);
  assert.ok(meta.textContent.includes("API build ee1d564 · deployed"));

  const link = meta.querySelector("a");
  assert.ok(link);
  assert.equal(link.href, "https://github.com/Sai-yuyuko/saigyouji-api/commit/ee1d564");
  assert.equal(link.getAttribute("rel"), "noopener noreferrer");

  const timeEl = meta.querySelector("time");
  assert.ok(timeEl);
  assert.equal(timeEl.dateTime, "2026-12-12T18:45:40Z");
  assert.ok(timeEl.title.includes("2026-12-12 18:45 UTC"));

  // Switch to ZH and JA without triggering another network request
  win.document.querySelector('.lang-btn[data-lang="zh"]').click();
  assert.ok(meta.textContent.includes("API 版本 ee1d564 · "));
  assert.ok(meta.textContent.includes("部署"));

  win.document.querySelector('.lang-btn[data-lang="ja"]').click();
  assert.ok(meta.textContent.includes("API ビルド ee1d564 · "));
  assert.ok(meta.textContent.includes("デプロイ"));
  assert.equal(fetchCount, 1);
});

test("colophon keeps API build info hidden silently on fetch failure", async (t) => {
  const fetchImpl = async () => {
    throw new Error("network down");
  };
  const win = mountColophon(t, { lang: "zh", fetchImpl });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  const meta = win.document.getElementById("api-build-info");
  assert.equal(meta.hidden, true);
  assert.equal(meta.textContent, "");
});

test("every HTML page defines a strict <meta> CSP without unsafe-inline script-src", () => {
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "darkroom.html", "kitchen.html", "colophon.html", "404.html"];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    const match = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    assert.ok(match, `${file} missing Content-Security-Policy meta tag`);
    const csp = match[1];
    assert.match(csp, /\bdefault-src\s+'self'/);
    assert.match(csp, /\bfont-src\s+'self'/);
    assert.match(csp, /\bobject-src\s+'none'/);
    assert.match(csp, /\bbase-uri\s+'self'/);
    assert.match(csp, /\bform-action\s+'self'/);
    const scriptSrc = csp.match(/\bscript-src\s+([^;]+)/);
    assert.ok(scriptSrc, `${file} missing script-src`);
    assert.doesNotMatch(scriptSrc[1], /'unsafe-inline'|'unsafe-eval'/);
    assert.doesNotMatch(csp, /frame-ancestors|report-uri|fonts\.googleapis\.com|fonts\.gstatic\.com/);
  }
});

test("shared assets use consistent ?v= cache-busting versions across all HTML pages", () => {
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "kitchen.html", "colophon.html", "404.html"];
  const versionsByAsset = new Map();

  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    const matches = html.matchAll(/(?:href|src|content)="([^"]+\?v=([\da-f]+))"/g);
    for (const match of matches) {
      const rawUrl = match[1].split("?")[0];
      const normalized = rawUrl
        .replace(/^https:\/\/saigyouji\.me\//, "")
        .replace(/^(?:\.\/|\/)/, "");
      const version = match[2];
      if (!versionsByAsset.has(normalized)) {
        versionsByAsset.set(normalized, []);
      }
      versionsByAsset.get(normalized).push({ file, version });
    }
  }

  for (const [asset, entries] of versionsByAsset.entries()) {
    if (entries.length <= 1) continue;
    const expectedVersion = entries[0].version;
    const mismatches = entries.filter((e) => e.version !== expectedVersion);
    assert.equal(
      mismatches.length,
      0,
      `${asset}: expected v=${expectedVersion}, found ${mismatches.map((e) => `${e.file} (v=${e.version})`).join(", ")}`
    );
  }
});

test("static HTML does not hardcode stale dynamic counts on Works and Angya", () => {
  const projectsHtml = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const travelHtml = fs.readFileSync(path.join(rootDir, "travel.html"), "utf8");

  assert.match(projectsHtml, /<div id="works-count" class="works-count"><\/div>/);
  assert.match(travelHtml, /<span id="visited-count">—<\/span>/);
  assert.match(travelHtml, /<div id="angya-percent" class="angya-percent"><\/div>/);
});

test("theme-init.js loads synchronously before styles.css and safely applies theme and lang", (t) => {
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "kitchen.html", "colophon.html", "404.html"];
  const themeInitJs = fs.readFileSync(path.join(rootDir, "theme-init.js"), "utf8");

  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
    assert.ok(headMatch, `${file} missing <head>`);
    const head = headMatch[1];
    const initMatch = head.match(/<script\s+src="([^"]*theme-init\.js\?v=[\da-f]+)"([^>]*)><\/script>/i);
    assert.ok(initMatch, `${file} missing synchronous theme-init.js in <head>`);
    assert.doesNotMatch(initMatch[2], /\b(?:defer|async)\b/i, `${file} theme-init.js must be synchronous`);
    const cssIndex = head.search(/<link[^>]+href="[^"]*styles\.css\?v=[\da-f]+"/i);
    assert.ok(cssIndex > initMatch.index, `${file} must load theme-init.js before styles.css`);
  }

  const runThemeInit = ({ url = "https://saigyouji.me/", storage = {}, throwOnStorage = false, navLang = "en-US", nowIso = null } = {}) => {
    const win = new Window({
      url,
      settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
    });
    t.after(() => win.happyDOM.abort());
    win.document.write('<!DOCTYPE html><html lang="en" data-theme="dark"><head></head><body></body></html>');
    win.document.close();

    const fakeStorage = {
      getItem(key) {
        if (throwOnStorage) throw new Error("SecurityError");
        return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null;
      }
    };

    const FixedDate = nowIso ? class extends Date {
      constructor(...args) {
        if (args.length === 0) super(nowIso);
        else super(...args);
      }
      static now() {
        return Date.parse(nowIso);
      }
    } : Date;

    vm.runInNewContext(themeInitJs, {
      window: win,
      document: win.document,
      localStorage: fakeStorage,
      navigator: { language: navLang },
      URLSearchParams: win.URLSearchParams,
      Date: FixedDate
    });
    return win.document.documentElement;
  };

  const lightRoot = runThemeInit({ storage: { "saigyouji-theme": "light", "saigyouji-lang": "zh", "saigyouji-season": "autumn" } });
  assert.equal(lightRoot.getAttribute("data-theme"), "light");
  assert.equal(lightRoot.getAttribute("data-season"), "autumn");
  assert.equal(lightRoot.getAttribute("data-season-mode"), "manual");
  assert.equal(lightRoot.lang, "zh-CN");

  const invalidRoot = runThemeInit({ storage: { "saigyouji-theme": "neon", "saigyouji-lang": "zh", "saigyouji-season": "monsoon" }, url: "https://saigyouji.me/?lang=ja", nowIso: "2026-04-15T03:00:00Z" });
  assert.equal(invalidRoot.getAttribute("data-theme"), "dark");
  assert.equal(invalidRoot.getAttribute("data-season"), "spring");
  assert.equal(invalidRoot.getAttribute("data-season-mode"), "auto");
  assert.equal(invalidRoot.lang, "ja");

  // JST UTC+9 month boundary checks
  assert.equal(runThemeInit({ nowIso: "2026-02-28T15:00:00Z" }).getAttribute("data-season"), "spring");
  assert.equal(runThemeInit({ nowIso: "2026-05-31T15:00:00Z" }).getAttribute("data-season"), "summer");
  assert.equal(runThemeInit({ nowIso: "2026-08-31T15:00:00Z" }).getAttribute("data-season"), "autumn");
  assert.equal(runThemeInit({ nowIso: "2026-11-30T15:00:00Z" }).getAttribute("data-season"), "winter");

  const autoStoredRoot = runThemeInit({ storage: { "saigyouji-season": "auto" }, nowIso: "2026-07-10T00:00:00Z" });
  assert.equal(autoStoredRoot.getAttribute("data-season"), "summer");
  assert.equal(autoStoredRoot.getAttribute("data-season-mode"), "auto");

  const navRoot = runThemeInit({ navLang: "ja-JP" });
  assert.equal(navRoot.lang, "ja");

  const errRoot = runThemeInit({ throwOnStorage: true, navLang: "zh-CN", nowIso: "2026-12-15T12:00:00Z" });
  assert.equal(errRoot.getAttribute("data-theme"), "dark");
  assert.equal(errRoot.getAttribute("data-season"), "winter");
  assert.equal(errRoot.getAttribute("data-season-mode"), "auto");
  assert.equal(errRoot.lang, "zh-CN");
});

test("site-core.js initSakura respects reduced motion, pauses rAF when off, and handles sakura-storm & storage errors", (t) => {
  const siteCoreJs = fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8");
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");

  const mountSakura = ({ reducedMotion = false, savedPetals = null, throwStorage = false } = {}) => {
    const win = new Window({
      url: "https://saigyouji.me/",
      settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
    });
    t.after(() => win.happyDOM.abort());
    win.document.write(indexHtml);
    win.document.close();

    const canvas = win.document.getElementById("sakura-canvas");
    const noop = () => {};
    canvas.getContext = () => ({
      clearRect: noop,
      save: noop,
      restore: noop,
      translate: noop,
      rotate: noop,
      beginPath: noop,
      closePath: noop,
      arc: noop,
      moveTo: noop,
      lineTo: noop,
      quadraticCurveTo: noop,
      bezierCurveTo: noop,
      fill: noop,
      stroke: noop
    });

    let nextRafId = 1;
    let rafCalls = 0;
    let canceledIds = [];
    const storageMap = new Map();
    if (savedPetals !== null) storageMap.set("saigyouji-petals", savedPetals);

    const fakeStorage = {
      getItem(k) {
        if (throwStorage) throw new Error("SecurityError");
        return storageMap.has(k) ? storageMap.get(k) : null;
      },
      setItem(k, v) {
        if (throwStorage) throw new Error("SecurityError");
        storageMap.set(k, String(v));
      }
    };

    win.matchMedia = (q) => ({
      matches: reducedMotion && q === "(prefers-reduced-motion: reduce)",
      media: q
    });

    vm.runInNewContext(siteCoreJs, {
      window: win,
      document: win.document,
      localStorage: fakeStorage,
      requestAnimationFrame: () => { rafCalls += 1; return nextRafId++; },
      cancelAnimationFrame: (id) => { canceledIds.push(id); }
    });

    const handle = win.SiteCore.initSakura({ petalCount: 4 });
    return { win, handle, canceledIds, storageMap, getRafCalls: () => rafCalls };
  };

  // Reduced motion defaults petals to off and blocks sakura-storm
  const reduced = mountSakura({ reducedMotion: true });
  assert.equal(reduced.win.document.getElementById("sakura-canvas").width, 0);
  assert.equal(reduced.handle.isEnabled(), false);
  assert.equal(reduced.handle.isRunning(), false);
  reduced.win.dispatchEvent(new reduced.win.CustomEvent("saigyouji:sakura-storm"));
  assert.equal(reduced.handle.isEnabled(), false);
  assert.equal(reduced.handle.isRunning(), false);

  // Normal mode starts rAF, popover opens, effects switch pauses & cancels rAF, storm re-enables
  const normal = mountSakura({ reducedMotion: false });
  assert.equal(normal.handle.isEnabled(), true);
  assert.equal(normal.handle.isRunning(), true);
  const toggleBtn = normal.win.document.getElementById("petals-toggle");
  assert.equal(toggleBtn.getAttribute("aria-pressed"), "true");

  toggleBtn.click();
  const popover = normal.win.document.getElementById("season-popover");
  assert.equal(popover.hidden, false);

  const effectsSwitch = normal.win.document.getElementById("effects-toggle");
  assert.ok(effectsSwitch);
  effectsSwitch.click();
  const surface = normal.win.document.getElementById("sakura-canvas");
  assert.equal(surface.width, 0);
  assert.equal(normal.handle.isEnabled(), false);
  assert.equal(normal.handle.isRunning(), false);
  assert.equal(toggleBtn.getAttribute("aria-pressed"), "false");
  assert.equal(effectsSwitch.getAttribute("aria-checked"), "false");
  assert.ok(normal.canceledIds.length >= 1);

  normal.win.dispatchEvent(new normal.win.CustomEvent("saigyouji:sakura-storm"));
  assert.equal(normal.handle.isEnabled(), true);
  assert.equal(normal.handle.isRunning(), true);

  assert.equal(surface.width, normal.win.innerWidth);
  assert.equal(surface.height, normal.win.innerHeight);

  // Switching season preserves data-theme and does not start duplicate rAF loops
  normal.win.document.documentElement.setAttribute("data-theme", "light");
  const rafBeforeSeason = normal.getRafCalls();
  const autumnOption = popover.querySelector('[data-season-option="autumn"]');
  assert.ok(autumnOption);
  autumnOption.click();
  assert.equal(normal.win.document.documentElement.getAttribute("data-season"), "autumn");
  assert.equal(normal.win.document.documentElement.getAttribute("data-season-mode"), "manual");
  assert.equal(normal.win.document.documentElement.getAttribute("data-theme"), "light");
  assert.equal(normal.handle.getSeason(), "autumn");
  assert.equal(normal.getRafCalls(), rafBeforeSeason);

  // Storage errors never throw
  const errCase = mountSakura({ throwStorage: true });
  assert.equal(errCase.handle.isEnabled(), true);
});

test("all 6 HTML pages wire seasonal canvas/popover, and 404 & colophon support seasons", (t) => {
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "kitchen.html", "colophon.html", "404.html"];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    assert.match(html, /id="sakura-canvas"/, `${file} missing #sakura-canvas`);
    assert.match(html, /id="petals-toggle"/, `${file} missing #petals-toggle`);
    assert.match(html, /site-core\.js\?v=[\da-f]+"/, `${file} missing site-core.js`);
  }

  // 404 seasonal quotes update across seasons and languages
  const nfWin = mount404(t, { url: "https://saigyouji.me/lost", lang: "zh" });
  nfWin.document.documentElement.setAttribute("data-season", "winter");
  nfWin.dispatchEvent(new nfWin.CustomEvent("saigyouji:season-change", { detail: { season: "winter", mode: "manual" } }));
  const quoteEl = nfWin.document.getElementById("nf-season-quote");
  assert.ok(quoteEl && quoteEl.textContent.includes("白雪覆盖了足迹"));
  nfWin.document.querySelector('.lang-btn[data-lang="en"]').click();
  assert.ok(quoteEl.textContent.includes("Fresh snow covered every footprint"));

  // Colophon season swatches render and switch data-season without altering data-theme
  const colWin = mountColophon(t, { lang: "en" });
  colWin.document.documentElement.setAttribute("data-theme", "light");
  const swatches = colWin.document.querySelectorAll("#season-swatches .season-swatch-card");
  assert.equal(swatches.length, 4);
  const summerCard = colWin.document.querySelector('#season-swatches [data-season="summer"]');
  assert.ok(summerCard);
  summerCard.click();
  assert.equal(colWin.document.documentElement.getAttribute("data-season"), "summer");
  assert.equal(colWin.document.documentElement.getAttribute("data-theme"), "light");
});

test("projects.js sanitizes live release links, uses button previews, sets aria-pressed, and manages lightbox focus", async (t) => {
  const projectsHtml = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const projectsDataJs = fs.readFileSync(path.join(rootDir, "projects-data.js"), "utf8");
  const projectsJs = fs.readFileSync(path.join(rootDir, "projects.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/projects.html?lang=en",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(projectsHtml);
  win.document.close();

  const fetchImpl = async () => new Response(JSON.stringify({
    releases: {
      "vrchat-whisper-osc": {
        tag: "<img src=x onerror=alert(1)>",
        url: "javascript:alert(1)"
      },
      "VRChatCaptureTranslator": {
        tag: "v9.9.9",
        url: "https://github.com/Sai-yuyuko/VRChatCaptureTranslator/releases/tag/v9.9.9"
      }
    }
  }), { status: 200 });

  vm.runInNewContext(projectsDataJs, { window: win });
  win.eval(fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8"));
  win.SiteCore.initSakura = () => {};
  Object.defineProperty(win.navigator, "connection", { value: { effectiveType: "3g" } });
  vm.runInNewContext(projectsJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URLSearchParams: win.URLSearchParams,
    URL,
    setTimeout,
    clearTimeout,
    AbortController,
    fetch: fetchImpl
  });

  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  const actionLinks = [...win.document.querySelectorAll(".project-actions a")];
  assert.ok(!actionLinks.some((a) => a.getAttribute("href").startsWith("javascript:")));
  assert.equal(win.document.querySelectorAll(".project-actions img").length, 0);
  assert.ok(actionLinks.some((a) => a.textContent.includes("<img src=x onerror=alert(1)>")));
  assert.ok(actionLinks.some((a) => a.href === "https://github.com/Sai-yuyuko/VRChatCaptureTranslator/releases/tag/v9.9.9"));

  const previewBtn = win.document.querySelector(".project-preview");
  assert.ok(previewBtn, "expected a preview button");
  assert.equal(previewBtn.tagName, "BUTTON");
  assert.equal(previewBtn.getAttribute("type"), "button");

  const filterBtns = [...win.document.querySelectorAll("#filter-row button")];
  assert.ok(filterBtns.length > 0);
  assert.equal(filterBtns[0].getAttribute("aria-pressed"), "true");
  assert.equal(filterBtns[1].getAttribute("aria-pressed"), "false");

  const deferred = win.document.querySelector(".project-preview .image-placeholder");
  assert.ok(deferred);
  assert.equal(deferred.parentElement.querySelector("img").getAttribute("src"), null);
  deferred.parentElement.click();
  const gif = win.document.querySelector("#lightbox-img");
  assert.match(gif.src, /\.gif$/);
  gif.dispatchEvent(new win.Event("error"));
  win.document.querySelector(".image-recovery button").click();
  assert.equal(win.document.querySelector("#lightbox-img").src, gif.src);
  assert.equal(win.document.querySelector(".image-recovery"), null);
  win.document.querySelector("#lightbox-close").click();

  // Lightbox focus moves to close button on open and restores to trigger on close
  previewBtn.focus();
  previewBtn.click();
  const lightbox = win.document.getElementById("lightbox");
  const lightboxClose = win.document.getElementById("lightbox-close");
  assert.equal(lightbox.hidden, false);
  assert.equal(win.document.activeElement, lightboxClose);

  lightboxClose.click();
  assert.equal(lightbox.hidden, true);
  assert.equal(win.document.activeElement, previewBtn);
});

test("a11y attributes on filter rows, lightboxes, and arcade eyebrow are consistent", () => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const projectsHtml = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const arcadeHtml = fs.readFileSync(path.join(rootDir, "arcade.html"), "utf8");

  assert.match(projectsHtml, /id="filter-row"[^>]*role="group"/);
  assert.match(arcadeHtml, /id="filter-row"[^>]*role="group"/);
  assert.match(indexHtml, /id="lightbox"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(projectsHtml, /id="lightbox"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.doesNotMatch(arcadeHtml, /SINCE 2021/);
});

test("projects.js partitions articles into Writing section, formats dynamic counts, and renders Ecosystem secondary links", (t) => {
  const projectsHtml = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const projectsDataJs = fs.readFileSync(path.join(rootDir, "projects-data.js"), "utf8");
  const projectsJs = fs.readFileSync(path.join(rootDir, "projects.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/projects.html?lang=en",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(projectsHtml);
  win.document.close();

  vm.runInNewContext(projectsDataJs, { window: win });
  win.eval(fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8"));
  win.SiteCore.initSakura = () => {};
  vm.runInNewContext(projectsJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URLSearchParams: win.URLSearchParams,
    URL,
    setTimeout,
    clearTimeout,
    AbortController
  });

  const doc = win.document;
  assert.equal(doc.getElementById("works-count").textContent, "1 World · 8 Projects · 4 Articles");
  assert.equal(doc.getElementById("worlds-section").hidden, false);
  assert.equal(doc.getElementById("worlds-count").textContent, "01");
  assert.ok(doc.getElementById("worlds-grid").classList.contains("worlds-grid--single"));
  assert.equal(doc.querySelectorAll("#worlds-grid .world-card--hero").length, 1);
  assert.equal(doc.querySelectorAll("#featured-slot .project-card").length, 1);
  assert.equal(doc.querySelectorAll("#projects-grid .project-card").length, 7);
  assert.equal(doc.querySelectorAll("#articles-list .article-card").length, 4);
  assert.equal(doc.getElementById("articles-section").hidden, false);
  assert.equal(doc.getElementById("articles-head").hidden, false);
  assert.equal(doc.getElementById("articles-count").textContent, "04");

  const ecoCard = [...doc.querySelectorAll("#projects-grid .project-card")]
    .find((el) => el.querySelector(".project-name")?.textContent === "saigyouji.me Ecosystem");
  assert.ok(ecoCard, "expected Ecosystem card");
  assert.equal(ecoCard.querySelectorAll(".project-actions a").length, 2);
  assert.equal(ecoCard.querySelectorAll(".project-secondary-links a").length, 3);

  doc.querySelector('.lang-btn[data-lang="zh"]').click();
  assert.equal(doc.getElementById("works-count").textContent, "1 个世界 · 8 个项目 · 4 篇文章");
  assert.equal(doc.getElementById("worlds-title").textContent, "世界 · VRChat Worlds");

  doc.querySelector('.lang-btn[data-lang="ja"]').click();
  assert.equal(doc.getElementById("works-count").textContent, "1 ワールド · 8 作品 · 4 記事");
  assert.equal(doc.getElementById("worlds-title").textContent, "ワールド · VRChat Worlds");

  doc.querySelector('.lang-btn[data-lang="en"]').click();
  const filterBtns = [...doc.querySelectorAll("#filter-row button")];
  const worldsBtn = filterBtns.find((b) => b.textContent === "Worlds");
  const articleBtn = filterBtns.find((b) => b.textContent === "Articles");
  const vrchatBtn = filterBtns.find((b) => b.textContent === "VRChat");

  worldsBtn.click();
  assert.equal(doc.getElementById("works-count").textContent, "1 World");
  assert.equal(doc.getElementById("worlds-section").hidden, false);
  assert.equal(doc.getElementById("worlds-head").hidden, true);
  assert.equal(doc.getElementById("featured-slot").hidden, true);
  assert.equal(doc.getElementById("projects-grid").hidden, true);
  assert.equal(doc.getElementById("articles-section").hidden, true);

  articleBtn.click();
  assert.equal(doc.getElementById("works-count").textContent, "4 Articles");
  assert.equal(doc.getElementById("worlds-section").hidden, true);
  assert.equal(doc.getElementById("featured-slot").hidden, true);
  assert.equal(doc.getElementById("projects-grid").hidden, true);
  assert.equal(doc.getElementById("articles-head").hidden, true);
  assert.equal(doc.querySelectorAll("#articles-list .article-card").length, 4);

  vrchatBtn.click();
  assert.equal(doc.getElementById("worlds-section").hidden, false);
  assert.equal(doc.getElementById("worlds-head").hidden, false);
  assert.equal(doc.getElementById("articles-section").hidden, false);
  assert.equal(doc.querySelectorAll("#articles-list .article-card").length, 2);
  assert.ok(doc.querySelector('#articles-list a[href="./article-darkroom-photography.html"]'));
  assert.ok(doc.querySelector('#articles-list a[href="./article-torii-sunset.html"]'));
});

test("Arcahv - AFTERTIDE world card renders cover lightbox, VRChat link, and copy World ID toast", async (t) => {
  const projectsHtml = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const projectsDataJs = fs.readFileSync(path.join(rootDir, "projects-data.js"), "utf8");
  const projectsJs = fs.readFileSync(path.join(rootDir, "projects.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/projects.html?lang=en",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(projectsHtml);
  win.document.close();

  let copiedText = "";
  Object.defineProperty(win.navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (txt) => { copiedText = txt; } }
  });

  vm.runInNewContext(projectsDataJs, { window: win });
  win.eval(fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8"));
  win.SiteCore.initSakura = () => {};
  vm.runInNewContext(projectsJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URLSearchParams: win.URLSearchParams,
    URL,
    setTimeout,
    clearTimeout,
    AbortController
  });

  const doc = win.document;
  const worldsEl = doc.getElementById("worlds-section");
  const gridEl = doc.getElementById("projects-grid");
  const articlesEl = doc.getElementById("articles-section");
  assert.ok(gridEl.compareDocumentPosition(worldsEl) & win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.ok(worldsEl.compareDocumentPosition(articlesEl) & win.Node.DOCUMENT_POSITION_FOLLOWING);

  const card = doc.getElementById("arcahv-aftertide");
  assert.ok(card, "expected #arcahv-aftertide card");
  assert.equal(card.querySelector(".world-name").textContent, "Arcahv - AFTERTIDE");
  assert.equal(card.querySelectorAll(".world-meta-pill").length, 4);

  const launchLink = card.querySelector(".project-actions a");
  assert.equal(launchLink.href, "https://vrchat.com/home/world/wrld_5caaaa56-0c92-403a-80df-916b37d716ec");
  assert.equal(launchLink.getAttribute("target"), "_blank");
  assert.equal(launchLink.getAttribute("rel"), "noopener noreferrer");

  const coverBtn = card.querySelector(".world-cover");
  coverBtn.focus();
  coverBtn.click();
  assert.equal(doc.getElementById("lightbox").hidden, false);
  assert.match(doc.getElementById("lightbox-img").src, /arcahv-aftertide-cover\.webp$/);
  doc.getElementById("lightbox-close").click();
  assert.equal(doc.getElementById("lightbox").hidden, true);
  assert.equal(doc.activeElement, coverBtn);

  card.querySelector(".world-copy-btn").click();
  await new Promise((r) => setImmediate(r));
  assert.equal(copiedText, "wrld_5caaaa56-0c92-403a-80df-916b37d716ec");
  const toast = doc.getElementById("toast");
  assert.ok(toast.classList.contains("is-visible"));
  assert.match(toast.textContent, /wrld_5caaaa56-0c92-403a-80df-916b37d716ec/);
});

test("VRC-Darkroom renders uncropped interactive before/after comparison slider and lightbox zoom", (t) => {
  const projectsHtml = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const projectsDataJs = fs.readFileSync(path.join(rootDir, "projects-data.js"), "utf8");
  const projectsJs = fs.readFileSync(path.join(rootDir, "projects.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/projects.html?lang=en",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(projectsHtml);
  win.document.close();

  vm.runInNewContext(projectsDataJs, { window: win });
  win.eval(fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8"));
  win.SiteCore.initSakura = () => {};
  vm.runInNewContext(projectsJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URLSearchParams: win.URLSearchParams,
    URL,
    setTimeout,
    clearTimeout,
    AbortController
  });

  const doc = win.document;
  const compare = doc.querySelector("#VRC-Darkroom .project-compare");
  assert.ok(compare, "expected .project-compare inside #VRC-Darkroom");
  assert.equal(compare.style.getPropertyValue("--split"), "50%");
  assert.equal(compare.querySelector(".compare-tag--before").textContent, "Original");
  assert.equal(compare.querySelector(".compare-tag--after").textContent, "Airy v3.7");

  const range = compare.querySelector(".compare-range");
  range.value = "72";
  range.dispatchEvent(new win.Event("input"));
  assert.equal(compare.style.getPropertyValue("--split"), "72%");

  doc.querySelector('.lang-btn[data-lang="zh"]').click();
  assert.equal(doc.querySelector("#VRC-Darkroom .compare-tag--before").textContent, "原片");

  doc.querySelector('.lang-btn[data-lang="ja"]').click();
  assert.equal(doc.querySelector("#VRC-Darkroom .compare-tag--before").textContent, "原版");

  const zoomBtn = doc.querySelector("#VRC-Darkroom .compare-zoom-btn");
  zoomBtn.click();
  assert.equal(doc.getElementById("lightbox").hidden, false);
  assert.match(doc.getElementById("lightbox-img").src, /vrc-darkroom-preview\.webp$/);
  doc.getElementById("lightbox-close").click();
  assert.equal(doc.getElementById("lightbox").hidden, true);
});

test("config.js defines trilingual seasonal welcomes and app.js updates #profile-bio on season change", (t) => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const configJs = fs.readFileSync(path.join(rootDir, "config.js"), "utf8");
  const siteCoreJs = fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(indexHtml);
  win.document.close();

  const noop = () => {};
  const canvas = win.document.getElementById("sakura-canvas");
  canvas.getContext = () => ({
    clearRect: noop, save: noop, restore: noop, translate: noop, rotate: noop,
    beginPath: noop, closePath: noop, arc: noop, moveTo: noop, lineTo: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, fill: noop, stroke: noop
  });

  vm.runInNewContext(configJs, { window: win });
  for (const lang of ["en", "zh", "ja"]) {
    const loc = win.SITE_CONFIG.i18n[lang];
    assert.ok(loc && typeof loc.bio === "string" && loc.bio.length > 0, `missing bio for ${lang}`);
    for (const s of ["spring", "summer", "autumn", "winter"]) {
      assert.ok(loc.seasonWelcomes && typeof loc.seasonWelcomes[s] === "string" && loc.seasonWelcomes[s].length > 0, `missing ${lang}.${s} welcome`);
      assert.ok(loc.seasonStatus && typeof loc.seasonStatus[s] === "string" && loc.seasonStatus[s].length > 0, `missing ${lang}.${s} status`);
    }
  }

  vm.runInNewContext(siteCoreJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: noop
  });

  const timers = new Map();
  win.SiteCore.setSeason("winter", { silent: true });
  vm.runInNewContext(appJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URLSearchParams: win.URLSearchParams,
    Intl,
    setTimeout,
    clearTimeout,
    setInterval: (fn, ms) => { timers.set(ms, fn); return ms; },
    clearInterval: (id) => timers.delete(id)
  });

  assert.ok(timers.has(1000));
  Object.defineProperty(win.document, "hidden", { configurable: true, value: true });
  win.document.dispatchEvent(new win.Event("visibilitychange"));
  assert.equal(timers.has(1000), false);
  Object.defineProperty(win.document, "hidden", { configurable: true, value: false });
  win.document.dispatchEvent(new win.Event("visibilitychange"));
  assert.ok(timers.has(1000));

  const bioEl = win.document.getElementById("profile-bio");
  const welcomeEl = win.document.getElementById("profile-season-welcome");
  const statusEl = win.document.getElementById("profile-status");
  assert.ok(!bioEl.textContent.includes("热咖啡"));
  assert.equal(welcomeEl.hidden, false);
  assert.ok(welcomeEl.querySelector("svg"));
  assert.ok(welcomeEl.textContent.includes("热咖啡"));
  assert.equal(statusEl.textContent, "在白玉楼赏雪中");

  win.SiteCore.setSeason("autumn");
  assert.ok(welcomeEl.textContent.includes("热茶"));
  assert.equal(statusEl.textContent, "在白玉楼赏枫中");

  win.document.querySelector('.lang-btn[data-lang="ja"]').click();
  assert.ok(welcomeEl.textContent.includes("温かいお茶"));
  assert.equal(statusEl.textContent, "白玉楼で紅葉狩り中");

  win.SiteCore.setSeason("summer");
  assert.ok(welcomeEl.textContent.includes("蛍"));
  assert.equal(statusEl.textContent, "白玉楼で夕涼み中");
});


test("site-core.js initSakura pauses on open overlays without clearing canvas and caps FPS on low-power/coarse devices", async (t) => {
  const siteCoreJs = fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8");
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");

  const runSakura = ({ coarse = false, cores = 8, targetFps, season } = {}) => {
    const win = new Window({
      url: "https://saigyouji.me/",
      settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
    });
    t.after(() => win.happyDOM.abort());
    win.document.write(indexHtml);
    win.document.close();

    const ys = [];
    if (season) win.document.documentElement.dataset.season = season;
    let clearCalls = 0;
    const noop = () => {};
    const canvas = win.document.getElementById("sakura-canvas");
    canvas.getContext = () => ({
      clearRect: () => { clearCalls += 1; ys.length = 0; },
      save: noop, restore: noop, translate: (_, y) => ys.push(y), rotate: noop,
      beginPath: noop, closePath: noop, arc: noop, moveTo: noop, lineTo: noop,
      quadraticCurveTo: noop, bezierCurveTo: noop, fill: noop, stroke: noop
    });

    let rafQueue = [];
    let nextId = 1;
    win.matchMedia = (q) => ({
      matches: coarse && q === "(pointer: coarse)",
      media: q
    });

    vm.runInNewContext(siteCoreJs, {
      window: win,
      document: win.document,
      localStorage: win.localStorage,
      navigator: { hardwareConcurrency: cores },
      Math: Object.assign(Object.create(Math), { random: () => 0.5 }),
      MutationObserver: win.MutationObserver,
      requestAnimationFrame: (fn) => { const id = nextId++; rafQueue.push({ id, fn }); return id; },
      cancelAnimationFrame: (id) => { rafQueue = rafQueue.filter((item) => item.id !== id); }
    });

    const handle = win.SiteCore.initSakura({ petalCount: 4, targetFps });
    return {
      win,
      handle,
      getClearCalls: () => clearCalls,
      stepFrame: (ts) => {
        const next = rafQueue.shift();
        if (next) next.fn(ts);
        return ys[0];
      }
    };
  };

  for (const season of ["spring", "summer", "autumn", "winter"]) {
    const { win, stepFrame } = runSakura({ season });
    const root = win.document.documentElement;
    const direction = season === "summer" ? -1 : 1;
    const start = stepFrame(1000);
    const normal = stepFrame(1020);
    root.setAttribute("data-rewind", "");
    const back = stepFrame(1040);
    root.removeAttribute("data-rewind");
    const resumed = stepFrame(1060);
    assert.equal(Math.sign(normal - start), direction, season);
    assert.equal(Math.sign(back - normal), -direction, season);
    assert.equal(Math.sign(resumed - back), direction, season);
  }

  // Coarse pointer defaults to 30 FPS and skips < 30ms frames
  const lowPower = runSakura({ coarse: true, cores: 8 });
  assert.equal(lowPower.handle.getTargetFps(), 30);
  lowPower.stepFrame(1000);
  assert.equal(lowPower.getClearCalls(), 1);
  lowPower.stepFrame(1010); // 10ms later (< 30ms threshold for 30fps) -> skipped
  assert.equal(lowPower.getClearCalls(), 1);
  lowPower.stepFrame(1035); // 35ms later -> drawn
  assert.equal(lowPower.getClearCalls(), 2);

  // Opening #lightbox pauses rAF without clearing last frame; closing resumes
  const desktop = runSakura({ coarse: false, cores: 8 });
  assert.equal(desktop.handle.getTargetFps(), 60);
  assert.equal(desktop.handle.isRunning(), true);
  const doc = desktop.win.document;
  const query = doc.querySelector.bind(doc);
  let scans = 0;
  doc.querySelector = (selector) => { scans++; return query(selector); };
  for (let i = 0; i < 120; i++) desktop.stepFrame(i * 1000 / 120);
  assert.equal(scans, 0, "Idle animation frames skip overlay queries");
  assert.equal(desktop.getClearCalls(), 60);
  doc.querySelector = query;
  const clearsBeforeModal = desktop.getClearCalls();
  const lightbox = desktop.win.document.getElementById("lightbox");
  lightbox.hidden = false;
  await new Promise((r) => setImmediate(r));
  assert.equal(desktop.handle.isPausedByOverlay(), true);
  assert.equal(desktop.handle.isRunning(), false);
  assert.equal(desktop.getClearCalls(), clearsBeforeModal);

  lightbox.hidden = true;
  await new Promise((r) => setImmediate(r));
  const detail = doc.createElement("div");
  detail.className = "recipe-modal-backdrop";
  doc.body.appendChild(detail);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(desktop.handle.isRunning(), false);
  detail.hidden = true;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(desktop.handle.isPausedByOverlay(), false);
  assert.equal(desktop.handle.isRunning(), true);
});

test("projects.js localizes preview aria-label, alt text, and lightbox labels across EN/ZH/JA", (t) => {
  const html = fs.readFileSync(path.join(rootDir, "projects.html"), "utf8");
  const dataSrc = fs.readFileSync(path.join(rootDir, "projects-data.js"), "utf8");
  const projectsSrc = fs.readFileSync(path.join(rootDir, "projects.js"), "utf8");

  const win = new Window({ url: "https://saigyouji.me/projects.html" });
  t.after(() => win.close());
  win.document.write(html);
  win.localStorage.setItem("saigyouji-lang", "en");

  const ctx = {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URL,
    URLSearchParams,
    fetch: async () => new Response("{}", { status: 404 }),
    setTimeout,
    clearTimeout
  };
  vm.runInNewContext(dataSrc, ctx);
  win.eval(fs.readFileSync(path.join(rootDir, "site-core.js"), "utf8"));
  win.SiteCore.initSakura = () => {};
  vm.runInNewContext(projectsSrc, ctx);

  const getArcBtn = () => [...win.document.querySelectorAll(".project-preview")]
    .find((el) => (el.getAttribute("aria-label") || "").includes("ArcSF"));

  // EN
  let btn = getArcBtn();
  assert.ok(btn, "ArcSF preview button should exist in EN");
  assert.equal(btn.getAttribute("aria-label"), "Preview ArcSF");
  assert.equal(btn.querySelector("img").getAttribute("alt"), "ArcSF preview");
  assert.equal(win.document.getElementById("lightbox").getAttribute("aria-label"), "Project preview");
  assert.equal(win.document.getElementById("lightbox-close").getAttribute("aria-label"), "Close preview");

  // ZH
  win.document.querySelector('.lang-btn[data-lang="zh"]').click();
  btn = getArcBtn();
  assert.equal(btn.getAttribute("aria-label"), "预览 ArcSF");
  assert.equal(btn.querySelector("img").getAttribute("alt"), "ArcSF 预览图");
  assert.equal(win.document.getElementById("lightbox").getAttribute("aria-label"), "项目预览");
  assert.equal(win.document.getElementById("lightbox-close").getAttribute("aria-label"), "关闭预览");

  // JA
  win.document.querySelector('.lang-btn[data-lang="ja"]').click();
  btn = getArcBtn();
  assert.equal(btn.getAttribute("aria-label"), "ArcSF をプレビュー");
  assert.equal(btn.querySelector("img").getAttribute("alt"), "ArcSF のプレビュー");
  assert.equal(win.document.getElementById("lightbox").getAttribute("aria-label"), "プロジェクトのプレビュー");
  assert.equal(win.document.getElementById("lightbox-close").getAttribute("aria-label"), "プレビューを閉じる");
});

test("live status expires, refreshes on reconnect and foreground, and ignores out-of-order responses", async t => {
  const { win, requests, timers, setNow } = mountNetworkHome(t);
  const pill = win.document.querySelector(".status-pill");
  const send = async (index, game) => {
    requests[index]({ ok: true, json: async () => ({ active: true, game }) });
    await new Promise(resolve => setImmediate(resolve));
  };
  await send(0, "One");
  assert.match(pill.textContent, /One/);
  setNow(180001);
  timers.get(180000)();
  assert.ok(!pill.classList.contains("is-live"));
  win.dispatchEvent(new win.Event("online"));
  win.document.dispatchEvent(new win.Event("visibilitychange"));
  await send(2, "Latest");
  await send(1, "Stale");
  assert.match(pill.textContent, /Latest/);
});

test("BGM reports actionable errors, resets playing state and supports retry", async t => {
  const { win, media } = mountNetworkHome(t);
  const toggle = win.document.getElementById("bgm-toggle");
  const ui = win.SITE_CONFIG.i18n.zh.ui;
  const toast = win.document.getElementById("toast");
  async function tryPlay(error, message) {
    media.play = async () => { if (error) throw { name: error }; };
    toggle.click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(toast.textContent, message);
    assert.equal(toggle.classList.contains("is-playing"), !error);
  }
  await tryPlay("NotAllowedError", ui.bgmBlocked);
  await tryPlay("NotSupportedError", ui.bgmUnsupported);
  Object.defineProperty(win.navigator, "onLine", { value: false, configurable: true });
  await tryPlay("NetworkError", ui.bgmOffline);
  Object.defineProperty(win.navigator, "onLine", { value: true });
  await tryPlay(null, ui.bgmPlay);
  media.error = { code: 2 };
  media.dispatchEvent(new win.Event("error"));
  assert.equal(toast.textContent, ui.bgmFailed);
  assert.ok(!toggle.classList.contains("is-playing"));
  await tryPlay(null, ui.bgmPlay);
  assert.equal(media.error, null);
});

function mountNetworkHome(t) {
  const win = new Window({ url: "https://saigyouji.me/?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true } });
  t.after(() => win.close());
  const source = name => fs.readFileSync(path.join(rootDir, name), "utf8");
  win.document.write(source("index.html"));
  win.document.close();
  win.eval(source("config.js"));
  win.SITE_CONFIG.viewsApi = "";
  const timers = new Map();
  const requests = [];
  let now = 0;
  const media = new win.EventTarget();
  media.load = () => { media.error = null; };
  vm.runInNewContext(source("app.js"), {
    window: win, document: win.document, localStorage: win.localStorage, navigator: win.navigator,
    URLSearchParams, Intl, AbortController, Date: class extends Date { static now() { return now; } },
    fetch: () => new Promise(resolve => requests.push(resolve)),
    Audio: function () { return media; },
    setTimeout(fn, ms) { timers.set(ms, fn); return ms; }, clearTimeout(ms) { timers.delete(ms); },
    setInterval() {}, clearInterval() {}
  });
  return { win, timers, requests, media, setNow(value) { now = value; } };
}

test("first paint contains the localized profile, tags and full social grid before BGM", t => {
  const { syncHome } = require("../scripts/sync-home.cjs");
  const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  assert.equal(syncHome(html), html, "Run node scripts/sync-home.cjs after updating config.js");
  const win = new Window({ settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true } });
  t.after(() => win.close());
  const doc = win.document;
  doc.write(html);
  doc.close();
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, "config.js"), "utf8"), { window: win });
  const { links, i18n } = win.SITE_CONFIG;
  const cards = [...doc.querySelectorAll("#links-grid > .link-card")];
  assert.equal(cards.length, links.length);
  assert.ok(cards.length > 0);
  assert.ok(html.indexOf('id="links-grid"') < html.indexOf('class="card bgm-card"'));
  assert.equal(doc.querySelector("#profile-season-welcome").hidden, false);
  for (const lang of ["en", "zh", "ja"]) {
    const selector = '[data-initial-lang="' + lang + '"]';
    assert.equal(doc.querySelector("#profile-bio " + selector).textContent, i18n[lang].bio);
    assert.deepEqual([...doc.querySelectorAll("#profile-tags " + selector + " .tag")].map(el => el.textContent),
      Array.from(i18n[lang].tags, tag => "# " + tag));
    cards.forEach((card, i) => {
      assert.equal(card.querySelector(".link-name").textContent, links[i].name);
      assert.equal(card.querySelector(".link-desc " + selector).textContent, i18n[lang].linksDesc[links[i].id]);
    });
  }
});

test("kitchen.js renders 13 recipes, filters categories, switches languages, checks ingredients, and manages modal focus", (t) => {
  const kitchenHtml = fs.readFileSync(path.join(rootDir, "kitchen.html"), "utf8");
  const kitchenDataJs = fs.readFileSync(path.join(rootDir, "kitchen-data.js"), "utf8");
  const kitchenJs = fs.readFileSync(path.join(rootDir, "kitchen.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/kitchen.html?lang=zh#verona-mocha",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(kitchenHtml);
  win.document.close();

  vm.runInNewContext(kitchenDataJs, { window: win });
  win.SiteCore = { initSakura: () => {} };
  const kitchenEvents = [];
  win.SaigyoujiAchievements = {track: (name, payload) => kitchenEvents.push([name, payload?.id])};
  vm.runInNewContext(kitchenJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    URLSearchParams: win.URLSearchParams,
    URL,
    setTimeout,
    clearTimeout
  });

  const doc = win.document;
  assert.equal(doc.querySelectorAll("#recipes-grid .recipe-card").length, 13);
  assert.equal(doc.getElementById("kitchen-count").textContent, "13 道食谱");

  const recipes = win.KITCHEN_DATA.recipes;
  assert.equal(new Set(recipes.map(recipe => recipe.cover)).size, recipes.length);
  for (const recipe of recipes) {
    const image = doc.querySelector('[data-recipe-id="' + recipe.id + '"] .recipe-cover img');
    const thumb = recipe.cover.replace("/kitchen/", "/kitchen/thumbs/");
    assert.equal(image.getAttribute("src"), thumb);
    assert.ok(fs.statSync(path.join(rootDir, thumb)).size < fs.statSync(path.join(rootDir, recipe.cover)).size);
    assert.equal(doc.querySelector(".recipe-ai-tag, #kitchen-art-note"), null);
    assert.equal(image.alt, "");
    assert.equal(image.closest("button").getAttribute("aria-haspopup"), "dialog");
    assert.ok(fs.existsSync(path.join(rootDir, recipe.cover)), recipe.cover);
  }

  // Deep-link hash #verona-mocha opens the recipe modal automatically
  const modal = doc.getElementById("recipe-modal");
  assert.equal(modal.hidden, false);
  assert.ok(doc.getElementById("recipe-modal-title").textContent.includes("Verona Mocha"));

  assert.equal(modal.querySelector(".recipe-modal-hero img").alt, recipes.find(r => r.id === "verona-mocha").alt.zh);
  assert.equal(modal.querySelector(".recipe-modal-hero img").getAttribute("src"),
    recipes.find(recipe => recipe.id === "verona-mocha").cover);

  // Ingredient check-off toggles aria-checked
  const firstIng = doc.querySelector(".recipe-ingredient-row");
  assert.ok(firstIng);
  assert.equal(firstIng.getAttribute("aria-checked"), "false");
  firstIng.click();
  assert.equal(firstIng.getAttribute("aria-checked"), "true");

  // Close modal via close button
  doc.getElementById("recipe-modal-close").click();
  assert.equal(modal.hidden, true);

  assert.deepEqual(kitchenEvents[0], ["recipe_view", "verona-mocha"]);
  doc.getElementById("recipe-random").click();
  const pick = doc.getElementById("recipe-pick");
  assert.equal(pick.hidden, false);
  assert.equal(kitchenEvents.at(-1)[0], "recipe_suggest");
  pick.click();
  assert.deepEqual(kitchenEvents.at(-1), ["recipe_view", pick.hash.slice(1)]);
  doc.getElementById("recipe-modal-close").click();

  // Switch to EN and filter by Sweets & Drinks
  doc.querySelector('.lang-btn[data-lang="en"]').click();
  assert.equal(doc.getElementById("kitchen-count").textContent, "13 Recipes");
  const filterBtns = [...doc.querySelectorAll("#filter-row button")];
  const sweetsBtn = filterBtns.find((b) => b.textContent === "Sweets & Drinks");
  assert.ok(sweetsBtn);
  sweetsBtn.click();
  assert.equal(doc.querySelectorAll("#recipes-grid .recipe-card").length, 5);
  assert.equal(doc.getElementById("kitchen-count").textContent, "5 Recipes");

  const discoveriesBtn = [...doc.querySelectorAll("#filter-row button")].find((b) => b.textContent === "Happy Accidents");
  assert.ok(discoveriesBtn);
  discoveriesBtn.click();
  const discoveryCount = recipes.filter((r) => r.category === "discoveries").length;
  assert.equal(discoveryCount, 1);
  assert.equal(doc.querySelectorAll("#recipes-grid .recipe-card").length, discoveryCount);
  const discoveryTrigger = doc.querySelector('[data-recipe-id="chocolate-pancake-bites"] .recipe-card-trigger');
  assert.ok(discoveryTrigger);
  discoveryTrigger.click();
  assert.equal(doc.querySelector(".recipe-base-link").getAttribute("href"), "#mini-crepes");
  doc.querySelector(".recipe-base-link").click();
  assert.equal(win.location.hash, "#mini-crepes");
  assert.equal(doc.getElementById("recipe-modal-title").textContent, "Mini Crêpes");
  doc.getElementById("recipe-modal-close").click();
  sweetsBtn.click();

  // Open a card and verify focus moves to close button & restores on Escape
  const firstTrigger = doc.querySelector(".recipe-card-trigger");
  firstTrigger.focus();
  firstTrigger.click();
  assert.equal(modal.hidden, false);
  assert.equal(doc.activeElement, doc.getElementById("recipe-modal-close"));
  doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(modal.hidden, true);
  assert.equal(doc.activeElement, firstTrigger);
});

function mountKitchenTest(t, { blocked = false, clipboard, saved } = {}) {
  const win = new Window({
    url: "https://saigyouji.me/kitchen.html",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  const doc = win.document;
  doc.write(fs.readFileSync(path.join(rootDir, "kitchen.html"), "utf8"));
  doc.close();
  if (saved) win.sessionStorage.setItem(...saved);
  const fail = () => { throw Error("Storage unavailable"); };
  if (blocked) Object.defineProperty(win, "sessionStorage", {get: fail});
  const ctx = vm.createContext({
    window: win, document: doc, URLSearchParams, URL, navigator: { language: "zh", clipboard },
    localStorage: blocked ? { getItem: fail, setItem: fail } : win.localStorage,
    setTimeout: () => 0
  });
  for (const name of ["site-core", "kitchen-data", "kitchen"]) {
    if (win.SiteCore) win.SiteCore.initSakura = () => {};
    vm.runInContext(fs.readFileSync(path.join(rootDir, name + ".js"), "utf8"), ctx);
  }
  return {win, doc, get: id => doc.getElementById(id)};
}

test("kitchen works without persistent or session storage and offers manual copy", async t => {
  const {win, doc, get} = mountKitchenTest(t, { blocked: true });
  assert.equal(doc.querySelectorAll(".recipe-card").length, 13);
  doc.querySelector('[data-lang="ja"]').click();
  assert.equal(win.SiteCore.getStorage("saigyouji-lang"), "ja");
  doc.querySelector(".recipe-card-trigger").click();
  const row = doc.querySelector(".recipe-ingredient-row");
  row.click();
  assert.equal(row.getAttribute("aria-checked"), "true");
  get("recipe-copy-link").click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(get("recipe-manual-copy").hidden, false);
  assert.equal(get("recipe-manual-copy").querySelector("input").value, "https://saigyouji.me/kitchen.html?lang=ja#tuna-pasta");
  assert.equal(get("recipe-copy-link").textContent, "リンクをコピー");
});

test("kitchen history, focus loop, successful copy and tab-local ingredients", async t => {
  let copied;
  const {win, doc, get} = mountKitchenTest(t, { clipboard: { writeText(url) { copied = url; } } });
  const first = doc.querySelector(".recipe-card-trigger");
  const length = win.history.length;
  first.click();
  assert.equal(win.history.length, length + 1);
  assert.ok(doc.querySelector("main").hasAttribute("inert"));
  const tab = shiftKey => doc.dispatchEvent(new win.KeyboardEvent("keydown", {key:"Tab", shiftKey, cancelable:true}));
  tab(true);
  assert.equal(doc.activeElement.id, "recipe-next");
  tab(false);
  assert.equal(doc.activeElement.id, "recipe-modal-close");
  get("recipe-copy-link").click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(copied, "https://saigyouji.me/kitchen.html?lang=zh#tuna-pasta");
  assert.equal(get("recipe-copy-link").textContent, "已复制 ✓");
  doc.querySelector(".recipe-ingredient-row").click();
  const key = "saigyouji-ingredients-v1:tuna-pasta";
  const reload = mountKitchenTest(t, {saved: [key, win.sessionStorage.getItem(key)]});
  reload.doc.querySelector(".recipe-card-trigger").click();
  assert.equal(reload.doc.querySelector(".recipe-ingredient-row").getAttribute("aria-checked"), "true");
  get("recipe-next").click();
  assert.equal(win.history.length, length + 1);
  assert.equal(win.location.hash, "#pancakes");
  const back = new Promise(resolve => win.addEventListener("popstate", resolve, {once:true}));
  win.history.back();
  await back;
  assert.equal(get("recipe-modal").hidden, true);
  assert.ok(doc.activeElement === first);
  assert.ok(!doc.querySelector("main").hasAttribute("inert"));
  const forward = new Promise(resolve => win.addEventListener("popstate", resolve, {once:true}));
  win.history.forward();
  await forward;
  assert.equal(get("recipe-modal").hidden, false);
  assert.equal(win.location.hash, "#pancakes");
});

test("kitchen recommendations stay in category and terminal cook restores the full menu", async t => {
  const {win, doc, get} = mountKitchenTest(t, { clipboard: { writeText: async () => { throw Error("Permission denied"); } } });
  doc.querySelectorAll("#filter-row button")[1].click();
  const ids = [...doc.querySelectorAll(".recipe-card")].map(el => el.dataset.recipeId);
  assert.equal(ids.length, 5);
  for (let i=0;i<20;i++) {
    get("recipe-random").click();
    assert.ok(ids.includes(get("recipe-pick").hash.slice(1)));
  }
  doc.querySelectorAll("#filter-row button")[2].click();
  assert.equal(get("recipe-pick").hidden, true);
  win.dispatchEvent(new win.CustomEvent("saigyouji:open-recipe", {detail:"verona-mocha"}));
  assert.equal(doc.querySelectorAll(".recipe-card").length,13);
  get("recipe-copy-link").click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(get("recipe-manual-copy").hidden,false);
  get("recipe-next").click();
  assert.equal(get("recipe-manual-copy").hidden,true);
  assert.equal(win.location.hash, "#yakitori");
});

test("home links to the classic layout without preloading it", t => {
  const { syncHome } = require("../scripts/sync-home.cjs");
  const { win } = mountNetworkHome(t);
  const doc = win.document;
  const classic = fs.readFileSync(path.join(rootDir, "classic.html"), "utf8");
  assert.equal(syncHome(classic), classic);
  assert.match(classic, /name="robots" content="noindex/);
  assert.doesNotMatch(classic, /home\.css|explore-grid|vrc-plate/);
  assert.equal(doc.querySelector("#classic-home").getAttribute("href"), "./classic.html");
  assert.equal(doc.querySelectorAll('[href="./classic.html"]').length, 1);
  assert.equal(doc.querySelectorAll(".explore-card svg.explore-art").length, 4);
  assert.ok(doc.querySelector(".vrc-plate #profile-avatar"));
  assert.equal(doc.querySelectorAll(".vrc-season").length, 4);
  assert.equal(doc.querySelectorAll(".vrc-season--spring .vrc-star").length, 3);
  assert.equal(doc.querySelector(".vrc-rank"), null);
  assert.ok(doc.querySelector(".status-pill").disabled);
});

test("photography article switches prose and captions without replacing the photographs", t => {
  const win = new Window({
    url: "https://saigyouji.me/article-darkroom-photography.html?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  const doc = win.document;
  doc.write(fs.readFileSync(path.join(rootDir, "article-darkroom-photography.html"), "utf8"));
  doc.close();
  const get = selector => doc.querySelector(selector);
  const images = [...doc.querySelectorAll(".article-prose img")];
  const originals = images.map(img => img.alt);
  assert.equal(images.length, 3);
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, "article.js"), "utf8"), {
    window: win, document: doc, navigator: win.navigator, URLSearchParams
  });
  for (const [lang, badge] of [["zh", "技术文章 · 中文"], ["en", "ARTICLE · EN"], ["ja", "技術記事 · 英語原文"], ["zh", "技术文章 · 中文"]]) {
    get('.lang-btn[data-lang="' + lang + '"]').click();
    const zh = lang === "zh";
    assert.equal(get("#article-badge").textContent, badge);
    assert.equal(get("#article-lang-notice").hidden, lang !== "ja");
    assert.equal(get(".article-prose").lang, zh ? "zh-CN" : "en");
    for (const part of doc.querySelectorAll("[data-body-lang]")) {
      assert.equal(part.hidden, part.dataset.bodyLang !== (zh ? "zh" : "en"));
    }
    assert.match(get("#sec-5 span:not([hidden])").textContent, zh ? /为什么我决定保留原片/ : /Why I kept/);
    images.forEach((img, i) => {
      assert.equal(doc.querySelectorAll(".article-prose img")[i], img);
      assert.equal(img.alt, zh ? img.dataset.altZh : originals[i]);
      const caption = img.parentElement.nextElementSibling;
      assert.equal(caption.querySelector("a").href, img.parentElement.href);
      assert.match(caption.querySelector("span:not([hidden])").textContent, zh ? /暗房|原片/ : /Darkroom|original/);
    });
  }
});
