const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { Window } = require("happy-dom");
const { outputs } = require("../scripts/build-search-index.cjs");
const { searchGroups, COMMANDS, matchCommands } = require("../palette.js");
const rows = require("../assets/search-index.json");
const release = require("../assets/offline-release.json");
const read = file => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");
const search = query => searchGroups(COMMANDS, rows, query, false);

test("published search assets match public data and have unique targets", () => {
  for (const [file, expected] of Object.entries(outputs())) {
    assert.equal(read("assets/" + file).replace(/\r\n/g, "\n"), expected,
      "Regenerate with node scripts/release.cjs");
  }
  assert.equal(new Set(rows.map(r => r.url)).size, rows.length);
  assert.equal(rows.filter(r => r.type === "travel").length, 47);
  assert.equal(rows.filter(r => r.type === "arcade").length, 7);
  assert.ok(rows.filter(r => r.type === "changelog").length >= 10);
  assert.ok(rows.every(r => r.keywords.every(k => typeof k === "string" && k.length)));
  assert.deepEqual(new Set(rows.map(r => r.type)), new Set(["work", "article", "arcade", "recipe", "darkroom", "travel", "changelog"]));
});

test("darkroom search targets an individual world by title and preset", () => {
  const hit = search("Orion")[0];
  assert.match(hit.url, /^darkroom\.html#shot-/);
  assert.ok(search("Adaptive Airy").some(row => row.url === hit.url));
  const pair = search("Respite").filter(row => row.type === "darkroom");
  assert.deepEqual(pair.map(row => row.badge), ["Film · 21:57", "Film · 22:00"]);
  assert.notEqual(pair[0].url, pair[1].url);
});

test("arcade scores, hardware, and changelog versions resolve accurately", () => {
  assert.equal(search("193")[0].url, "arcade.html#game-arcaea");
  assert.equal(search("16.76")[0].url, "arcade.html#game-chunithm");
  for (const q of ["舞極", "舞极"]) assert.equal(search(q)[0].url, "arcade.html#game-maimai");
  assert.equal(search("FAUCETWO")[0].url, "arcade.html#game-sdvx");
  assert.equal(search("Pico 4")[0].url, "arcade.html#game-beatsaber");
  assert.equal(search("v2.5.0")[0].url, "index.html#changelog-v2.5.0");
  assert.equal(search("AudioContext")[0].url, "article-web-rhythm-sync.html#main-content");
  assert.equal(search("Yuki Mart")[0].url, "article-darkroom-photography.html#main-content");
  assert.equal(search("Torii")[0].url, "article-torii-sunset.html#main-content");
  assert.equal(search("RIFF")[0].url, "article-r2-photo-pipeline.html#main-content");
  assert.ok(search("dHash").some(r => r.url === "article-r2-photo-pipeline.html#main-content"));
  for (const q of ["Arcahv", "Aftertide", "VRChat", "World"]) {
    assert.ok(search(q).some(r => r.url === "projects.html#arcahv-aftertide"), `expected search("${q}") to include Arcahv - AFTERTIDE`);
  }
});

test("arcade hash navigation clears conflicting filters and flashes target card", t => {
  const { window, document } = mount(t, "arcade", "#game-sdvx");
  assert.ok(document.querySelector("#game-sdvx .rj-game-card").classList.contains("is-flash"));
  document.querySelector(".filter-pill:nth-child(2)").click();
  assert.equal(document.getElementById("game-chunithm"), null);
  window.location.hash = "#game-chunithm";
  window.dispatchEvent(new window.Event("hashchange"));
  assert.ok(document.querySelector("#game-chunithm .rj-game-card").classList.contains("is-flash"));
});

test("selecting an older changelog version from search expands the modal and targets the entry", async t => {
  const window = new Window({
    url: "https://saigyouji.me/index.html?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true }
  });
  t.after(() => window.happyDOM.abort());
  const { document } = window;
  window.localStorage.setItem("saigyouji-lang", "zh");
  document.write(read("index.html"));
  document.close();
  window.eval(read("site-core.js"));
  window.SiteCore.initSakura = () => {};
  const ctx = {
    window, document, navigator: window.navigator, localStorage: window.localStorage,
    location: window.location, history: window.history, URL, URLSearchParams, Intl,
    Event: window.Event, AbortSignal, AbortController,
    setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    requestAnimationFrame: fn => fn(),
    Audio: function () { return Object.assign(new window.EventTarget(), { play: async () => {}, pause() {} }); },
    fetch: async (url) => (String(url).includes("search-index.json") ? { ok: true, json: async () => rows } : { ok: false })
  };
  vm.runInNewContext(read("config.js"), ctx, { filename: "config.js" });
  window.SITE_CONFIG.statusApi = window.SITE_CONFIG.viewsApi = "";
  vm.runInNewContext(read("app.js"), ctx, { filename: "app.js" });
  vm.runInNewContext(read("palette.js"), ctx, { filename: "palette.js" });

  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  const input = document.getElementById("cmd-input");
  input.value = "v2.3.0";
  input.dispatchEvent(new window.Event("input"));
  await flush();
  assert.equal(document.querySelector('[role="option"] .cmd-item-title')?.textContent, "v2.3.0");
  input.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await flush();
  if (window.location.hash === "#changelog-v2.3.0") window.dispatchEvent(new window.Event("hashchange"));

  const modal = document.getElementById("changelog-modal");
  assert.equal(modal.hidden, false);
  const target = document.getElementById("changelog-v2.3.0");
  assert.ok(target, "Expected #changelog-v2.3.0 to be rendered after expanding earlier updates");
  assert.ok(target.classList.contains("is-target"));
  assert.match(target.textContent, /探索白玉楼/);
});

test("cross-language aliases, recipe codes, ingredients and grouped ranking", () => {
  for (const q of ["金枪鱼", "ツナ", "Ｔｕ ＮＡ", "Ｍ０１"]) assert.equal(search(q)[0].url, "kitchen.html#tuna-pasta");
  for (const q of ["京都", "きょうと", "Kyoto", "Kyōto", "kyouto"]) assert.equal(search(q)[0].url, "travel.html#pref-26");
  for (const q of ["味醂", "みりん", "mirin"]) assert.equal(search(q)[0].url, "kitchen.html#yakitori");
  assert.equal(search("coffee")[0].code, "B02");
  assert.equal(search("牛奶").filter(r => r.type === "recipe").length, 3); // only three are shown per group
  for (const query of ["D02", "蜂蜜黄油司康", "Honey Butter Scones", "はちみつバタースコーン"]) {
    assert.equal(search(query)[0].url, "kitchen.html#honey-butter-scones");
  }
  for (const query of ["D03", "可丽饼", "Mini Crêpes", "crepes", "ミニクレープ"]) {
    assert.equal(search(query)[0].url, "kitchen.html#mini-crepes");
  }
  for (const query of ["D05", "皇帝煎饼", "Honig-Kaiserschmarrn", "カイザーシュマーレン"]) {
    assert.equal(search(query)[0].url, "kitchen.html#honig-kaiserschmarrn");
  }
  for (const query of ["D04", "巧克力碎煎饼", "Chocolate Pancake Bites", "偶然の発見"]) {
    assert.equal(search(query)[0].url, "kitchen.html#chocolate-pancake-bites");
  }
  assert.deepEqual(new Set(search("cloud flare").map(r => r.type)), new Set(["article", "work", "changelog"]));
  assert.deepEqual(search(" "), matchCommands(COMMANDS, "", false));
  const broad = search("a");
  assert.ok(broad.length <= 10 && !broad.some(r => r.devOnly));
  for (const r of broad) assert.ok(broad.filter(x => x.type === r.type).length <= 3);
});

function mount(t, page, hash = "", local = false) {
  const window = new Window({
    url: (local ? "file:///site/" : "https://saigyouji.me/") + page + ".html?lang=zh" + hash,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true }
  });
  t.after(() => window.happyDOM.abort());
  const { document } = window;
  window.localStorage.setItem("saigyouji-lang", "zh");
  const ctx = { window, document, navigator: window.navigator, localStorage: window.localStorage,
    location: window.location, history: window.history, URL, URLSearchParams, Event: window.Event,
    AbortSignal, AbortController, setTimeout, clearTimeout, requestAnimationFrame: fn => fn(),
    fetch: async () => ({ ok: false }) };
  const run = file => vm.runInNewContext(read(file), ctx, { filename: file });
  if (page !== "index") {
    document.write(read(page + ".html"));
    document.close();
    window.eval(read("site-core.js"));
    window.SiteCore.initSakura = () => {};
    window.SiteCore.loadPreview = () => {};
    run(page + "-data.js");
    run(page + ".js");
  }
  run("palette.js");
  const key = (target, key, ctrlKey = false) =>
    target.dispatchEvent(new window.KeyboardEvent("keydown", { key, ctrlKey, bubbles: true }));
  key(document, "k", true);
  const input = document.getElementById("cmd-input");
  const type = q => {
    input.value = q;
    input.dispatchEvent(new window.Event("input"));
  };
  return { window, document, ctx, input, type, run, key: k => key(input, k) };
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test("one lazy request, latest input wins, grouped selection and Escape", async t => {
  const { window, ctx, input, document, type, key } = mount(t, "index");
  const measures = () => window.performance.getEntriesByName("site-search:results", "measure").length;
  const previousMeasures = measures();
  let resolve;
  const calls = [];
  ctx.fetch = url => new Promise(done => { calls.push(url); resolve = done; });
  type("  ");
  assert.equal(calls.length, 0);
  type("tuna");
  type("牛奶");
  resolve({ ok: true, json: async () => rows });
  await flush();
  assert.equal(document.querySelectorAll('[role="option"]').length, search("牛奶").length);
  assert.equal(measures(), previousMeasures + 1);
  assert.equal(document.querySelector("mark").textContent, "牛奶");
  key("ArrowDown");
  const active = document.getElementById(input.getAttribute("aria-activedescendant"));
  assert.equal(active.getAttribute("aria-selected"), "true");
  assert.ok(active.textContent.includes("M13"));
  type("no_such_result_9988");
  assert.equal(input.hasAttribute("aria-activedescendant"), false);
  assert.deepEqual(calls, [release.searchIndex]);
  key("Escape");
  assert.ok(document.querySelector(".cmd-backdrop").hidden);
});

test("offline search keeps network-only results visible and blocks opening them until reconnect", async t => {
  const { window, document, ctx, type, key, run } = mount(t, "index");
  ctx.fetch = async () => ({ ok: true, json: async () => rows });
  Object.defineProperty(window.navigator, "onLine", { configurable: true, value: false });
  run("pwa.js");
  type("CHUNITHM");
  await flush();
  const result = [...document.querySelectorAll('[role="option"]')].find(item => item.textContent.includes("CHUNITHM"));
  assert.equal(result.getAttribute("aria-disabled"), "true");
  assert.match(result.textContent, /需要联网/);
  result.click();
  assert.equal(document.querySelector(".cmd-backdrop").hidden, false);

  type("AudioContext");
  const article = [...document.querySelectorAll('[role="option"]')].find(item => item.textContent.includes("Calibration"));
  assert.ok(article);
  assert.equal(article.hasAttribute("aria-disabled"), false);

  type("CHUNITHM");
  Object.defineProperty(window.navigator, "onLine", { configurable: true, value: true });
  window.dispatchEvent(new window.Event("online"));
  assert.equal(document.querySelector('[role="option"][aria-disabled="true"]'), null);
  key("Escape");
});

test("failed index keeps commands usable and can retry", async t => {
  const { ctx, document, type } = mount(t, "index");
  type("厨房");
  await flush();
  assert.match(document.querySelector(".cmd-empty").textContent, /仍可使用命令/);
  assert.ok(document.querySelector('[role="option"]'));
  ctx.fetch = async () => ({ ok: true, json: async () => rows });
  type("D01");
  await flush();
  assert.match(document.querySelector('[role="option"]').textContent, /松饼/);
});

test("file preview loads generated script only after input", async t => {
  const { document, type, run, window } = mount(t, "index", "", true);
  assert.equal(document.querySelector("script"), null);
  let script;
  document.head.appendChild = node => { script = node; return node; };
  type("coffee");
  assert.ok(script.src.endsWith(`/assets/search-index.local.js?v=${release.version}`));
  run("assets/search-index.local.js");
  script.dispatchEvent(new window.Event("load"));
  await flush();
  assert.match(document.querySelector('[role="option"]').textContent, /B02/);
});

test("project and article hashes survive filtering and repeated selection", async t => {
  const { document, ctx, key, type, window } = mount(t, "projects", "#ArcSF");
  assert.ok(document.getElementById("ArcSF"));
  const pills = document.querySelectorAll(".filter-pill");
  pills[pills.length - 1].click();
  assert.ok(document.getElementById("web-rhythm-sync"));
  assert.equal(document.getElementById("ArcSF"), null);
  ctx.fetch = async () => ({ ok: true, json: async () => rows });
  type("ArcSF");
  await flush();
  key("Enter");
  assert.ok(document.getElementById("ArcSF"));

  pills[pills.length - 1].click();
  assert.equal(document.getElementById("arcahv-aftertide"), null);
  document.getElementById("cmd-trigger").click();
  type("Arcahv");
  await flush();
  key("Enter");
  assert.equal(window.location.hash, "#arcahv-aftertide");
  window.dispatchEvent(new window.Event("hashchange"));
  assert.ok(document.getElementById("arcahv-aftertide"));
});

test("prefecture hash selects the corresponding detail on load and navigation", t => {
  const { document, window } = mount(t, "travel", "#pref-26");
  const name = () => document.getElementById("detail-name").textContent;
  assert.equal(name(), "京都府");
  window.location.hash = "#pref-4";
  window.dispatchEvent(new window.Event("hashchange"));
  assert.equal(name(), "宫城县");
});

test("a recipe selected from the palette opens in the current kitchen", async t => {
  const { ctx, type, key, document, window } = mount(t, "kitchen");
  ctx.fetch = async () => ({ ok: true, json: async () => rows });
  type("Ｍ０１");
  await flush();
  key("Enter");
  assert.equal(window.location.hash, "#tuna-pasta");
  window.dispatchEvent(new window.Event("hashchange"));
  assert.equal(document.getElementById("recipe-modal").hidden, false);
  assert.match(document.getElementById("recipe-modal-title").textContent, /金枪鱼/);
});

test("closing during loading keeps the dialog closed and reuses the index", async t => {
  const { ctx, type, key, document, window } = mount(t, "index");
  let calls = 0;
  ctx.fetch = async () => { calls++; return { ok: true, json: async () => rows }; };
  type("tuna");
  key("Escape");
  await flush();
  assert.ok(document.querySelector(".cmd-backdrop").hidden);
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
  type("きょうと");
  assert.equal(calls, 1);
  assert.match(document.querySelector('[role="option"]').textContent, /京都府/);
});

test("early Enter waits for ranking and a changed query cancels it", async t => {
  const { ctx, type, key, document, window } = mount(t, "kitchen");
  ctx.fetch = async () => ({ ok: true, json: async () => rows });
  type("coffee");
  key("Enter");
  assert.equal(window.location.hash, "");
  await flush();
  assert.equal(window.location.hash, "#verona-mocha");
  assert.ok(document.querySelector(".cmd-backdrop").hidden);

  const next = mount(t, "index");
  next.ctx.fetch = ctx.fetch;
  next.type("coffee");
  next.key("Enter");
  next.type("B02");
  await flush();
  assert.equal(next.document.querySelector(".cmd-backdrop").hidden, false);
  assert.match(next.document.querySelector('[role="option"]').textContent, /B02/);
});

test("footer trigger reopens the palette and an open recipe keeps exclusive focus", t => {
  const { document, key, window } = mount(t, "kitchen");
  key("Escape");
  document.getElementById("cmd-trigger").click();
  assert.equal(document.querySelector(".cmd-backdrop").hidden, false);
  key("Escape");
  window.location.hash = "#pancakes";
  window.dispatchEvent(new window.Event("hashchange"));
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
  assert.equal(document.querySelector(".cmd-backdrop").hidden, true);
  assert.equal(document.getElementById("recipe-modal").hidden, false);
});
