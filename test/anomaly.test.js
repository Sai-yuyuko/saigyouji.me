const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { Window } = require("happy-dom");
const ach = require("../achievements.js");
const data = require("../achievements-data.js");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const turn = () => new Promise(resolve => setImmediate(resolve));

function traveler() {
  const storage = ach.createMemoryStorage();
  let day = 1;
  const engine = ach.createEngine({ data, storage, now: () => new Date(2025, 11, day, 12).getTime() });
  const visit = (date, page) => { day = date; engine.track("page_visit", { page }); };
  const progress = () => ach.anomalyProgress(engine.getState());
  return { engine, storage, visit, progress };
}

test("three distinct visits and four places, no extra credit for reloading or elapsed days", () => {
  const { engine, visit, progress } = traveler();
  visit(1, "works");
  visit(1, "play");
  assert.equal(progress().percent, 0);
  visit(12, "angya");
  assert.equal(progress().percent, 25);
  visit(13, "home");
  assert.equal(progress().percent, 50);
  engine.track("anomaly_arrive", { epoch: 0 });
  assert.equal(progress().earned, false);
  visit(13, "kitchen");
  assert.equal(progress().percent, 75);
  assert.equal(engine.isUnlocked("courtyard_stroll"), false);
  assert.equal(engine.track("anomaly_return", { epoch: 0 }).length, 0);
  engine.track("anomaly_arrive", { epoch: 0 });
  assert.equal(progress().percent, 100);
  assert.equal(engine.track("anomaly_arrive", { epoch: 0 }).length, 0);
  engine.track("anomaly_return", { epoch: 0 });
  assert.ok(engine.isUnlocked("tadaima"));
  assert.ok(data.SECRETS.find(x => x.id === "tadaima").ultimateExcluded);
  engine.reset();
  visit(14, "works"); visit(15, "play"); visit(16, "angya"); visit(17, "kitchen");
  assert.equal(progress().days, 3);
  engine.track("anomaly_arrive", { epoch: 0 });
  assert.equal(progress().earned, false);
});

test("legacy saves infer only evidenced dates and recipe visits", () => {
  const old = { firstVisit: "2025-01-01", unlocked: { first_visit: "2025-01-01", bgm_play: "2025-02-10" },
    progress: { recipes: ["pancakes"] } };
  const a = ach.sanitizeState(old, "2025-12-01");
  assert.deepEqual(a.progress.anomalyDays, ["2025-01-01", "2025-02-10"]);
  assert.equal(a.progress.kitchenVisited, true);
  const b = ach.sanitizeState({ progress: { anomalyDays: ["2025-02-30","2027-12-31","2025-04-30","2025-02-10"] } }, "2025-12-01");
  assert.deepEqual(ach.mergeStates(a,b).progress.anomalyDays, ["2025-01-01","2025-02-10","2025-04-30"]);
});

function page(t, user, { classic = false, reduced = false, lang = "zh" } = {}) {
  const file = classic ? "classic.html" : "index.html";
  const win = new Window({ url: "https://saigyouji.me/" + file + "?lang=" + lang,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true } });
  t.after(() => win.happyDOM.abort());
  const doc = win.document;
  doc.write(read(file));
  doc.close();
  win.eval(read("config.js"));
  win.SITE_CONFIG.statusApi = win.SITE_CONFIG.viewsApi = "";
  win.matchMedia = () => ({ matches: reduced });
  win.SaigyoujiAchievements = { anomaly: user.progress, track: user.engine.track, isPreview: () => false };
  const media = new win.EventTarget();
  Object.assign(media, { play: async () => {}, pause: () => { media.paused = true; } });
  const transfers = [];
  const key = "saigyouji-anomaly-trip";
  if (user.ticket) win.sessionStorage.setItem(key, user.ticket);
  const location = { search: "?lang=" + lang, hash: "", set href(url) {
    transfers.push(url);
    user.ticket = win.sessionStorage.getItem(key);
  }};
  const facade = new Proxy(win, { get(target, prop) {
    if (prop === "location") return location;
    return target[prop];
  } });
  vm.runInNewContext(read("app.js"), { window: facade, document: doc, navigator: win.navigator,
    localStorage: win.localStorage, URLSearchParams, Intl, Audio: function () { return media; },
    setTimeout: () => 1, clearTimeout() {}, setInterval() {}, clearInterval() {} });
  if (doc.readyState === "loading") doc.dispatchEvent(new win.Event("DOMContentLoaded"));
  user.ticket = win.sessionStorage.getItem(key);
  const link = doc.querySelector(classic ? "#return-home" : "#classic-home");
  const click = () => {
    // Capture the app's click handler without following the browser's default link.
    link.addEventListener("click", e => e.preventDefault(), { once: true });
    link.click();
    user.ticket = win.sessionStorage.getItem(key);
  };
  return { win, doc, link, click, transfers };
}

test("ordinary navigation stays ordinary; reduced motion skips effects, tickets grant both awards exactly once", async t => {
  const u = traveler();
  u.visit(1,"works"); u.visit(2,"angya"); u.visit(3,"play"); u.visit(3,"kitchen");
  const home = page(t, u, { reduced: true });
  home.click();
  assert.equal(home.transfers.length, 0);
  assert.equal(u.ticket, null);
  home.doc.getElementById("bgm-toggle").click();
  await turn();
  assert.ok(home.link.classList.contains("anomaly-ready"));
  assert.match(home.doc.querySelector("#quote-text").textContent, /最初/);
  home.click();
  await turn();
  assert.equal(home.transfers.length, 1);
  assert.equal(home.doc.querySelector('script[src*="anomaly.js"]'), null);
  const past = page(t,u,{ classic:true });
  assert.ok(u.progress().earned);
  assert.equal(u.ticket,null);
  assert.match(past.doc.querySelector("#quote-text").textContent, /房间/);
  past.click();
  const present = page(t,u);
  assert.ok(u.engine.isUnlocked("tadaima"));
  assert.match(present.doc.querySelector("#quote-text").textContent, /欢迎回来/);
  assert.equal(u.ticket,null);
  const replay = page(t,u,{ reduced:true });
  replay.win.dispatchEvent(new replay.win.Event("saigyouji:anomaly-replay"));
  assert.equal(replay.transfers.length,1);
});

test("four seasonal symbols, skip, cancellation and the date hold and fade clean up", async t => {
  const user = traveler();
  const { win, doc } = page(t,user);
  const symbols = new Set();
  let tick, end, volume, elapsed = 0;
  const animations = new Set();
  win.Element.prototype.animate = function () {
    const item = { cancel() { animations.delete(item); } };
    animations.add(item);
    return item;
  };
  win.scrollTo = () => {};
  vm.runInNewContext(read("anomaly.js"), { window: win, document: doc, performance: { now: () => 0 },
    requestAnimationFrame(fn) { tick = fn; return 1; }, cancelAnimationFrame() {},
    setTimeout(fn, ms) { end = fn; elapsed = ms; return 1; }, clearTimeout() {} });
  for (const season of ["spring","summer","autumn","winter"]) {
    doc.documentElement.dataset.season = season;
    const result = win.HakugyokurouAnomaly({ lang: "ja", fade: scale => { volume = scale; } });
    const dialog = doc.querySelector(".anomaly-scene");
    assert.ok(dialog?.open);
    assert.ok(doc.documentElement.hasAttribute("data-rewind"));
    symbols.add(dialog.querySelector("path.anomaly-symbol").getAttribute("d"));
    assert.equal(elapsed,3350 + 1500 + 800);
    tick(500); assert.equal(volume,.5);
    tick(1000); assert.equal(volume,0);
    tick(3410); assert.equal(dialog.querySelector("time").textContent,"2026.12.11");
    if (season === "spring") dialog.querySelector("button").click();
    if (season === "summer") dialog.dispatchEvent(new win.Event("cancel"));
    if (season === "autumn") win.dispatchEvent(new win.Event("pagehide"));
    if (season === "winter") end();
    assert.equal(await result,season === "winter" ? "complete" : season !== "autumn");
    assert.equal(doc.querySelector(".anomaly-scene"),null);
    assert.equal(animations.size,0);
    assert.equal(doc.documentElement.hasAttribute("data-rewind"),false);
  }
  assert.equal(symbols.size,4);
});
test("leaving cancels loading, local preview travels both ways without awards even when eligible", async t => {
  const user = traveler();
  user.visit(1,"works"); user.visit(2,"play"); user.visit(3,"angya"); user.visit(3,"kitchen");
  assert.ok(user.progress().ready);
  const home = page(t,user);
  const { win, doc } = home;
  win.SaigyoujiAchievements.isPreview = () => true;
  let plays = 0;
  const replay = () => win.dispatchEvent(new win.Event("saigyouji:anomaly-replay"));
  replay();
  const script = doc.querySelector('script[src*="anomaly.js"]');
  win.dispatchEvent(new win.Event("pagehide"));
  win.HakugyokurouAnomaly = async () => { plays++; return "complete"; };
  script.onload();
  await turn();
  assert.equal(plays,0);
  replay();
  await turn();
  assert.equal(plays,1);
  assert.equal(home.transfers.length,1);
  assert.match(home.transfers[0], /classic\.html$/);
  assert.ok(doc.querySelector(".anomaly-light"));
  assert.equal(JSON.parse(user.ticket).light,true);
  win.dispatchEvent(new win.Event("pagehide"));
  assert.equal(doc.querySelector(".anomaly-light"),null);
  const past = page(t,user,{ classic:true });
  assert.match(past.doc.querySelector("#quote-text").textContent, /房间/);
  assert.equal(user.progress().earned,false);
  past.click();
  assert.equal(JSON.parse(user.ticket).preview,true);
  const present = page(t,user);
  assert.match(present.doc.querySelector("#quote-text").textContent, /欢迎回来/);
  assert.equal(user.ticket,null);
  assert.equal(user.engine.isUnlocked("tadaima"),false);
});
