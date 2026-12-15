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
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "colophon.html", "404.html"];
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
  const htmlFiles = ["index.html", "projects.html", "arcade.html", "travel.html", "colophon.html", "404.html"];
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
