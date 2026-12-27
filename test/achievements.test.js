const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { Window } = require("happy-dom");

const DATA = require("../achievements-data.js");
const ACH = require("../achievements.js");
const { COMMANDS, matchCommands, execTerminalLine } = require("../palette.js");

const rootDir = path.resolve(__dirname, "..");

async function clearAchievements(win) {
  for (const name of ["almanac-data", "almanac", "journal-backup"]) {
    win.eval(fs.readFileSync(path.join(rootDir, name + ".js"), "utf8"));
  }
  const doc = win.document;
  doc.getElementById("ach-backup-btn").click();
  await new Promise(resolve => setImmediate(resolve));
  doc.getElementById("ach-reset-btn").click();
  doc.getElementById("ach-clear-achievements").click();
  doc.getElementById("ach-reset-confirm").click();
  await new Promise(resolve => setImmediate(resolve));
  doc.querySelector(".journal-backup[open]").close();
  await new Promise(resolve => setImmediate(resolve));
}

function mountSecrets(t, url = "https://saigyouji.me/", saved = null) {
  const win = new Window({
    url,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  if (saved) win.localStorage.setItem(ACH.STORAGE_KEY, saved);
  win.document.write(fs.readFileSync(path.join(rootDir, "index.html"), "utf8"));
  win.document.close();
  win.document.documentElement.lang = "zh-CN";
  let time = 0;
  const ctx = {
    window: win, document: win.document, localStorage: win.localStorage, sessionStorage: win.sessionStorage,
    navigator: win.navigator, history: win.history, location: win.location, URLSearchParams, AbortController,
    performance: { now: () => time }, setTimeout: () => 1, clearTimeout() {},
    requestAnimationFrame: (fn) => fn(), MutationObserver: win.MutationObserver
  };
  for (const file of ["achievements-data.js", "achievements.js", "palette.js"]) {
    vm.runInNewContext(fs.readFileSync(path.join(rootDir, file), "utf8"), ctx);
  }
  const avatar = win.document.getElementById("profile-avatar");
  const tap = (gaps) => {
    for (const gap of gaps) {
      time += gap;
      avatar.click();
    }
  };
  return { win, api: win.SaigyoujiAchievements, tap, avatar };
}

test("unlockall previews the full journal locally without changing records, preferences or unread flags", async (t) => {
  for (const url of ["file:///E:/Myweb/index.html", "http://localhost:8000/", "http://127.0.0.1/"]) {
    const { api, win } = mountSecrets(t, url);
    api.track("theme_change", { theme: "light" });
    assert.ok(api.hasUnseen());
    const saved = win.localStorage.getItem(api.STORAGE_KEY);
    const doc = win.document;
    let closed = false;
    const result = await execTerminalLine("unlockall", { achievements: api, close: () => { closed = true; } });
    assert.equal(result.isError, false);
    assert.ok(closed);
    assert.match(doc.querySelector(".ach-eyebrow").textContent, /DEV/);
    assert.equal(doc.querySelectorAll(".ach-card.is-unlocked").length, DATA.ACHIEVEMENTS.length);
    assert.ok(doc.querySelector("#ach-backup-btn").disabled);
    assert.ok(doc.querySelector("#ach-toast-switch").disabled);
    doc.querySelector('.ach-tab[data-series="secret"]').click();
    assert.equal(doc.querySelectorAll(".ach-card.is-unlocked").length, DATA.SECRETS.length);
    assert.equal(doc.querySelectorAll(".ach-card--ultimate").length, 1);
    assert.equal(doc.querySelectorAll(".ach-card").length, DATA.SECRETS.length);
    api.closeModal();
    api.openModal();
    assert.ok(api.hasUnseen());
    assert.equal(api.isUnlocked("xterfusion"), false);
    assert.equal(win.localStorage.getItem(api.STORAGE_KEY), saved);
    const reloaded = mountSecrets(t, url, saved);
    assert.ok(reloaded.api.hasUnseen());
    reloaded.api.openModal();
    assert.equal(reloaded.win.document.querySelector(".ach-secrets-section"), null);
    assert.ok(reloaded.win.document.querySelector(".ach-card.is-locked"));
  }
});

test("unlockall stays unknown on the public site and non-local hosts", async (t) => {
  for (const url of ["https://saigyouji.me/", "http://localhost.example.org/"]) {
    const { api, win } = mountSecrets(t, url);
    assert.equal(api.enablePreview, undefined);
    assert.equal((await execTerminalLine("unlockall", { achievements: api })).isError, true);
    assert.equal(win.document.querySelector(".ach-modal-card"), null);
  }
});

test("five taps use the recorded timing and consume the gesture without stealing seven regular taps", (t) => {
  const { win, api, tap } = mountSecrets(t);
  const before = api.getSummary();
  tap([0, 470, 460, 230, 230, 130, 130]);
  assert.equal(api.isUnlocked("xterfusion"), true);
  assert.equal(win.localStorage.getItem("saigyouji-dev"), null);
  assert.equal(api.getSummary().unlockedCount, before.unlockedCount);
  assert.equal(api.getSummary().percent, before.percent);
  tap([120, 120, 120, 120, 120]);
  assert.equal(win.localStorage.getItem("saigyouji-dev"), "1");
});

test("quick avatar rhythm accepts human timing without confusing even taps or seven-tap unlock", (t) => {
  const { win, api, tap } = mountSecrets(t);
  tap([0, 265, 265, 265, 265]);
  assert.equal(api.isUnlocked("xterfusion"), false);
  tap([2100, 310, 330, 155, 165, 120, 120]);
  assert.equal(api.isUnlocked("xterfusion"), true);
  assert.equal(win.localStorage.getItem("saigyouji-dev"), null);
});

test("avatar rhythm adapts to the first two gaps and rejects unrelated patterns", (t) => {
  const { win, api, tap } = mountSecrets(t);
  for (const gaps of [[140,140,70,70], [620,620,310,310], [240,240,120,240], [180,340,130,130], [120,120,240,240]]) {
    tap([2100, ...gaps]);
    assert.equal(api.isUnlocked("xterfusion"), false, gaps.join(","));
  }
  for (const gaps of [[180,180,90,90], [200,200,100,100], [230,250,110,130], [345,365,170,185], [560,560,280,280]]) {
    tap([2100, ...gaps]);
    assert.equal(api.isUnlocked("xterfusion"), true, gaps.join(","));
    assert.equal(win.localStorage.getItem("saigyouji-dev"), null);
    api.reset();
  }
});

test("regular seven taps unlock only developer mode; rhythm still works afterward", (t) => {
  const { win, api, tap, avatar } = mountSecrets(t);
  tap([0, 150, 150, 150, 150, 150, 150]);
  assert.equal(win.localStorage.getItem("saigyouji-dev"), "1");
  assert.equal(api.isUnlocked("xterfusion"), false);
  tap([2100, 460, 460, 460, 460]);
  assert.equal(api.isUnlocked("xterfusion"), false);
  tap([2100, 450, 485, 215]);
  avatar.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", repeat: true }));
  tap([245]);
  assert.equal(api.isUnlocked("xterfusion"), true);
});

test("1 GOOD requires an exact completed run; no score backfill or repeat notification", () => {
  const storage = ACH.createMemoryStorage();
  storage.setItem(ACH.RHYTHM_RECORD_KEY, JSON.stringify({score: 70500, maxCombo: 71}));
  const engine = ACH.createEngine({ storage, data: DATA });
  for (const [perfect, good, miss] of [[71,0,0], [69,2,0], [69,1,1], [69,1,0]]) {
    engine.track("game_complete", { perfect, good, miss, total: 71 });
    assert.equal(engine.isUnlocked("one_good"), false);
  }
  const run = { perfect: 70, good: 1, miss: 0, total: 71 };
  const before = engine.getSummary();
  engine.track("game_start");
  assert.deepEqual(engine.track("game_complete", run).map(a => a.id), ["one_good"]);
  assert.equal(engine.isDeferring(), false);
  assert.deepEqual(engine.track("game_complete", run), []);
  assert.equal(engine.getSummary().unlockedCount, before.unlockedCount);
  assert.ok(ACH.createEngine({ storage, data: DATA }).isUnlocked("one_good"));
});

test("secret entries are absent before discovery, localized after unlock and hidden again on reset", async (t) => {
  const { win, api } = mountSecrets(t);
  const ctx = { lang: "zh", achievements: api };
  for (const input of ["727 extra", "0727", "7277"]) {
    assert.ok((await execTerminalLine(input, ctx)).isError);
  }
  assert.doesNotMatch((await execTerminalLine("help", ctx)).lines.join(" "), /727/);
  for (const lang of ["en","zh","ja"]) {
    assert.doesNotMatch([...api.formatTerminalSummary(lang), ...api.formatTerminalList(lang)].join(" "), /727|X X XXX|1 GOOD/);
  }
  api.openModal();
  const modal = win.document.getElementById("achievements-modal");
  assert.equal(modal.querySelectorAll(".ach-card").length, 20);
  assert.equal(modal.querySelector('[data-series="secret"]'), null);
  assert.doesNotMatch(modal.textContent, /秘藏|727|X X XXX|1 GOOD/);
  modal.querySelector(".ach-body").scrollTop = 84;
  api.closeModal();
  assert.equal(modal.querySelector(".ach-modal-card").childElementCount, 0);
  api.openModal();
  assert.equal(modal.querySelector(".ach-body").scrollTop, 84);
  api.closeModal();
  assert.equal((await execTerminalLine(" 727 ", ctx)).lines[0], "WYSI!");
  api.openModal();
  modal.querySelector('[data-series="secret"]').click();
  assert.equal(modal.querySelectorAll("[data-secret]").length, 1);
  assert.doesNotMatch(modal.textContent, /X X XXX|1 GOOD/);
  api.closeModal();
  api.track("avatar_rhythm");
  api.track("game_complete", { perfect: 70, good: 1, miss: 0, total: 71 });
  assert.equal(api.getSummary().total, 20);
  api.openModal();
  modal.querySelector('[data-series="secret"]').click();
  assert.deepEqual(Array.from(modal.querySelectorAll(".ach-card"), el => el.dataset.secret), ["xterfusion","wysi","one_good"]);
  for (const lang of ["en","zh","ja"]) {
    assert.match(api.formatTerminalSummary(lang).join(" "), /\+3/);
    assert.match(api.formatTerminalList(lang).join(" "), /X X XXX.*727.*1 GOOD/);
  }
  await clearAchievements(win);
  assert.equal(modal.querySelectorAll(".ach-card").length, 20);
  assert.equal(modal.querySelector('[data-series="secret"]'), null);
});

test("achievements-data defines 20 achievements across 5 series and 4 orthogonal rarities", () => {
  assert.equal(DATA.SERIES.length, 5);
  assert.deepEqual(DATA.SERIES.map((s) => s.id), ["encounter", "wanderlust", "resonance", "hidden", "seasons"]);
  assert.deepEqual(Object.keys(DATA.RARITIES), ["common", "rare", "epic", "legendary"]);
  assert.equal(DATA.RARITIES.common.color, "#C5CCDE");
  assert.equal(DATA.RARITIES.rare.color, "#8DBDF7");
  assert.equal(DATA.RARITIES.epic.color, "#C3A1EE");
  assert.equal(DATA.RARITIES.legendary.color, "#E7C47E");
  assert.equal(DATA.HIDDEN_COLOR, "#817990");
  assert.equal(DATA.ACHIEVEMENTS.length, 20);

  const ids = new Set();
  for (const a of DATA.ACHIEVEMENTS) {
    assert.ok(!ids.has(a.id), `duplicate id: ${a.id}`);
    ids.add(a.id);
    assert.ok(DATA.RARITIES[a.rarity], `invalid rarity on ${a.id}: ${a.rarity}`);
    assert.equal(typeof a.hidden, "boolean", `missing boolean hidden on ${a.id}`);
    assert.ok(DATA.ICONS[a.icon], `missing icon "${a.icon}" for ${a.id}`);
    for (const lang of ["en", "zh", "ja"]) {
      assert.ok(a.title[lang] && a.desc[lang] && a.flavor[lang], `missing ${lang} copy for ${a.id}`);
    }
    if (a.series === "hidden") {
      assert.equal(a.hidden, true, `${a.id} in hidden series must have hidden: true`);
    }
  }

  // Verify specific user-provided rarities, hidden flags, and flavor copy
  const byId = Object.fromEntries(DATA.ACHIEVEMENTS.map((a) => [a.id, a]));
  assert.equal(byId.behind_the_gate.rarity, "rare");
  assert.equal(byId.sakura_storm.rarity, "epic");
  assert.equal(byId.no_root_here.rarity, "rare");
  assert.equal(byId.all_perfect.rarity, "legendary");
  assert.equal(byId.all_perfect.hidden, false);

  assert.equal(byId.first_visit.flavor.zh, "一片樱花，落在了你的肩上。");
  assert.equal(byId.courtyard_stroll.flavor.zh, "庭院的每一处角落，都留下了你的足迹。");
  assert.equal(byId.scenery_collector.flavor.zh, "素未谋面的远方，也成为了你的回忆。");
  assert.equal(byId.first_moonlit_dance.flavor.zh, "月光之下，第一枚音符悄然落下。");
  assert.equal(byId.all_perfect.flavor.zh, "七十一枚音符，没有一片花瓣落空。");
  assert.equal(byId.behind_the_gate.flavor.zh, "你发现了庭院深处的另一扇门。");
  assert.equal(byId.no_root_here.flavor.zh, "白玉楼没有管理员，只有满庭落樱。");
  assert.equal(byId.long_awaited_reunion.flavor.zh, "好久不见，茶还是温的。");
  assert.equal(byId.through_the_seasons.flavor.zh, "花开花落，感谢你陪白玉楼走过四季。");
  assert.ok(DATA.UI_COPY.zh.intro.includes("愿你在这座庭院中留下的足迹，都能成为值得珍藏的回忆。"));
});

test("engine unlocks and deduplicates all 20 achievements accurately", () => {
  let currentMs = Date.parse("2026-12-15T14:00:00Z"); // 23:00 JST, winter
  const storage = ACH.createMemoryStorage();
  let visitedTotal = 2;

  const engine = ACH.createEngine({
    storage,
    now: () => currentMs,
    getNaturalSeason: () => "winter",
    getVisitedCount: () => visitedTotal,
    data: DATA
  });

  // 1. first_visit (silent)
  const first = engine.track("page_visit", {
    page: "home",
    lang: "zh",
    season: "winter",
    naturalSeason: "winter",
    localHour: 14
  });
  assert.equal(first.length, 1);
  assert.equal(first[0].id, "first_visit");
  assert.equal(first[0].silent, true);
  assert.equal(engine.hasUnseen(), false);
  assert.equal(engine.getQueueLength(), 0);

  // 2. courtyard_stroll
  for (const page of ["works", "play", "angya", "colophon"]) {
    engine.track("page_visit", { page, lang: "zh", season: "winter", naturalSeason: "winter", localHour: 14 });
  }
  assert.equal(engine.isUnlocked("courtyard_stroll"), true);

  // 3. day_and_night
  engine.track("theme_change", { theme: "light" });
  assert.equal(engine.isUnlocked("day_and_night"), true);

  // 4. trilingual_traveler
  engine.track("lang_change", { lang: "en" });
  assert.equal(engine.isUnlocked("trilingual_traveler"), false);
  engine.track("lang_change", { lang: "ja" });
  assert.equal(engine.isUnlocked("trilingual_traveler"), true);

  // 5-8. Wanderlust: journey_begins, scenery_collector, with_the_wind, across_the_land
  engine.track("prefecture_view", { code: 13, visited: true, totalVisited: 2 });
  assert.equal(engine.isUnlocked("journey_begins"), true);
  assert.equal(engine.isUnlocked("across_the_land"), false);
  engine.track("prefecture_view", { code: 26, visited: true, totalVisited: 2 });
  assert.equal(engine.isUnlocked("across_the_land"), true);

  // Permanence: even if visitedTotal grows later, across_the_land remains unlocked
  visitedTotal = 10;
  assert.equal(engine.isUnlocked("across_the_land"), true);

  for (let i = 1; i <= 10; i += 1) {
    engine.track("photo_view", { id: `13:photo-${i}.webp` });
  }
  assert.equal(engine.isUnlocked("scenery_collector"), true);

  engine.track("random_prefecture");
  assert.equal(engine.isUnlocked("with_the_wind"), true);

  // 9-12. Resonance + toast deferral during game_start .. game_complete
  engine.track("bgm_play");
  assert.equal(engine.isUnlocked("courtyard_echo"), true);
  // Drain earlier toasts
  while (engine.shiftToast()) {}

  engine.track("game_start");
  assert.equal(engine.isDeferring(), true);
  engine.track("sakura_storm"); // should defer while in game
  assert.equal(engine.shiftToast(), null);

  engine.track("game_complete", { perfect: 71, good: 0, miss: 0, total: 71 });
  assert.equal(engine.isDeferring(), false);
  assert.equal(engine.isUnlocked("first_moonlit_dance"), true);
  assert.equal(engine.isUnlocked("full_combo"), true);
  assert.equal(engine.isUnlocked("all_perfect"), true);
  assert.ok(engine.getQueueLength() >= 3);

  // 13-16. Hidden Realm
  engine.track("dev_unlock");
  engine.track("terminal_command", { command: "ls" });
  engine.track("terminal_command", { command: "sudo" });
  assert.equal(engine.isUnlocked("behind_the_gate"), true);
  assert.equal(engine.isUnlocked("netherworld_terminal"), true);
  assert.equal(engine.isUnlocked("sakura_storm"), true);
  assert.equal(engine.isUnlocked("no_root_here"), true);

  // 17-20. Four Seasons
  // Manual season_change unlocks four_seasons_tour, NOT through_the_seasons
  engine.track("season_change", { season: "spring" });
  engine.track("season_change", { season: "summer" });
  engine.track("season_change", { season: "autumn" });
  assert.equal(engine.isUnlocked("four_seasons_tour"), true);
  assert.equal(engine.isUnlocked("through_the_seasons"), false);

  // dead_of_night (0–5 local hour)
  engine.track("page_visit", { page: "home", lang: "zh", season: "winter", naturalSeason: "winter", localHour: 3 });
  assert.equal(engine.isUnlocked("dead_of_night"), true);

  // long_awaited_reunion (>= 7 calendar days after firstVisit)
  currentMs = Date.parse("2026-12-22T01:00:00Z");
  engine.track("page_visit", { page: "home", lang: "zh", season: "winter", naturalSeason: "spring", localHour: 10 });
  assert.equal(engine.isUnlocked("long_awaited_reunion"), true);

  // through_the_seasons (4 natural seasons)
  engine.track("page_visit", { page: "home", lang: "zh", season: "winter", naturalSeason: "summer", localHour: 10 });
  engine.track("page_visit", { page: "home", lang: "zh", season: "winter", naturalSeason: "autumn", localHour: 10 });
  assert.equal(engine.isUnlocked("through_the_seasons"), true);

  assert.equal(engine.getSummary().unlockedCount, 20);
  assert.equal(engine.getSummary().percent, 100);
});

test("retroactive Moonlit Steps backfill unlocks silently with null date and ignores invalid records", () => {
  // 1. All Perfect record -> unlocks all 3 silently with null date
  const s1 = ACH.createMemoryStorage();
  s1.setItem(ACH.RHYTHM_RECORD_KEY, JSON.stringify({ score: 71000, maxCombo: 71 }));
  const e1 = ACH.createEngine({ storage: s1, data: DATA });
  assert.equal(e1.isUnlocked("first_moonlit_dance"), true);
  assert.equal(e1.isUnlocked("full_combo"), true);
  assert.equal(e1.isUnlocked("all_perfect"), true);
  assert.equal(e1.getState().unlocked.all_perfect, null);
  assert.equal(e1.getQueueLength(), 0);
  assert.equal(e1.hasUnseen(), false);

  // 2. Full Combo (with Goods) -> unlocks first_moonlit_dance + full_combo, not all_perfect
  const s2 = ACH.createMemoryStorage();
  s2.setItem(ACH.RHYTHM_RECORD_KEY, JSON.stringify({ score: 65000, maxCombo: 71 }));
  const e2 = ACH.createEngine({ storage: s2, data: DATA });
  assert.equal(e2.isUnlocked("first_moonlit_dance"), true);
  assert.equal(e2.isUnlocked("full_combo"), true);
  assert.equal(e2.isUnlocked("all_perfect"), false);

  // 3. Invalid / corrupted record -> ignored
  const s3 = ACH.createMemoryStorage();
  s3.setItem(ACH.RHYTHM_RECORD_KEY, JSON.stringify({ score: 999999, maxCombo: 120 }));
  const e3 = ACH.createEngine({ storage: s3, data: DATA });
  assert.equal(e3.isUnlocked("first_moonlit_dance"), false);
  assert.equal(e3.isUnlocked("full_combo"), false);
  assert.equal(e3.isUnlocked("all_perfect"), false);
});

test("storage errors, corrupt JSON, toast preference, and reset are handled safely", () => {
  const brokenStorage = {
    getItem() { throw new Error("SecurityError"); },
    setItem() { throw new Error("SecurityError"); }
  };
  const eBroken = ACH.createEngine({ storage: brokenStorage, data: DATA });
  assert.equal(eBroken.getSummary().unlockedCount, 0);
  eBroken.track("bgm_play");
  assert.equal(eBroken.isUnlocked("courtyard_echo"), true);

  const corruptStorage = ACH.createMemoryStorage();
  corruptStorage.setItem(ACH.STORAGE_KEY, "{not-valid-json");
  const eCorrupt = ACH.createEngine({ storage: corruptStorage, data: DATA });
  eCorrupt.setToastsEnabled(false);
  eCorrupt.track("bgm_play");
  assert.equal(eCorrupt.getQueueLength(), 0);

  eCorrupt.reset();
  assert.equal(eCorrupt.getSummary().unlockedCount, 0);
});

test("Happy-DOM Journal modal renders tabs, masks hidden achievements, reveals on unlock, and supports scoped reset", async (t) => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const dataJs = fs.readFileSync(path.join(rootDir, "achievements-data.js"), "utf8");
  const achJs = fs.readFileSync(path.join(rootDir, "achievements.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/index.html?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(indexHtml);
  win.document.close();
  win.document.documentElement.lang = "zh-CN";
  win.document.documentElement.setAttribute("data-season", "winter");

  // Seed retroactive rhythm record before init
  win.localStorage.setItem(ACH.RHYTHM_RECORD_KEY, JSON.stringify({ score: 71000, maxCombo: 71 }));

  vm.runInNewContext(dataJs, { window: win });
  vm.runInNewContext(achJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    MutationObserver: win.MutationObserver,
    requestAnimationFrame: (fn) => { fn(); return 1; },
    setTimeout,
    clearTimeout
  });

  const api = win.SaigyoujiAchievements;
  assert.ok(api);
  assert.equal(api.isUnlocked("first_visit"), true);
  assert.equal(api.isUnlocked("all_perfect"), true);

  // Trigger a non-silent unlock -> unread dot appears
  api.track("bgm_play");
  const journalBtn = win.document.getElementById("journal-open");
  assert.ok(journalBtn);
  const dot = journalBtn.querySelector(".journal-unread-dot");
  assert.ok(dot && dot.hidden === false);

  // Open modal -> unread dot clears, hidden achievement is masked
  journalBtn.focus();
  journalBtn.click();
  const modal = win.document.getElementById("achievements-modal");
  assert.equal(modal.hidden, false);
  assert.equal(dot.hidden, true);

  const hiddenCard = modal.querySelector('[data-achievement-id="behind_the_gate"]');
  assert.ok(hiddenCard.classList.contains("is-secret-locked"));
  assert.equal(hiddenCard.querySelector(".ach-card-title").textContent, "?????");
  assert.equal(hiddenCard.querySelector(".ach-rarity-pill"), null);

  // Retroactive unlock shows "往昔记录"
  const apCard = modal.querySelector('[data-achievement-id="all_perfect"]');
  assert.equal(apCard.querySelector(".ach-card-date").textContent, "往昔记录");

  // Filter by hidden tab, unlock behind_the_gate, re-render -> title & real rarity revealed
  modal.querySelector('.ach-tab[data-series="hidden"]').click();
  assert.equal(modal.querySelectorAll(".ach-card").length, 4);
  api.track("dev_unlock");
  modal.querySelector('.ach-tab[data-series="hidden"]').click();
  const revealedCard = modal.querySelector('[data-achievement-id="behind_the_gate"]');
  assert.equal(revealedCard.querySelector(".ach-card-title").textContent, "门扉之后");
  assert.equal(revealedCard.querySelector(".ach-rarity-pill").textContent, "稀有");

  await clearAchievements(win);
  assert.equal(api.getSummary().unlockedCount, 0);

  // Escape closes modal and restores focus
  win.document.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(modal.hidden, true);
  assert.equal(win.document.activeElement, journalBtn);
});

test("command palette and terminal integrate Traveler's Journal across EN/ZH/JA", async () => {
  for (const q of ["旅人手帐", "Achievements", "実績"]) {
    const matches = matchCommands(COMMANDS, q, false);
    assert.ok(matches.some((c) => c.id === "open-journal"), `expected open-journal for query "${q}"`);
  }

  const storage = ACH.createMemoryStorage();
  const engine = ACH.createEngine({ storage, data: DATA });
  engine.track("bgm_play");

  let closed = false;
  let opened = false;
  const mockApi = {
    formatTerminalSummary: (lang) => engine.formatTerminalSummary(lang),
    formatTerminalList: (lang) => engine.formatTerminalList(lang),
    openModal: () => { opened = true; }
  };

  const sumRes = await execTerminalLine("achievements", { lang: "en", achievements: mockApi });
  assert.equal(sumRes.isError, false);
  assert.ok(sumRes.lines.some((l) => l.includes("1 / 20")));

  const listRes = await execTerminalLine("achievements list", { lang: "zh", achievements: mockApi });
  assert.equal(listRes.isError, false);
  assert.ok(listRes.lines.some((l) => l.includes("庭院回响")));
  assert.ok(listRes.lines.some((l) => l.includes("?????")));

  const openRes = await execTerminalLine("achievements open", {
    lang: "ja",
    achievements: mockApi,
    close: () => { closed = true; }
  });
  assert.equal(openRes.isError, false);
  assert.equal(closed, true);
  assert.equal(opened, true);
});


test("DEFAULT_VISITED_PREFECTURES matches travel-data.js visited count", () => {
  const code = fs.readFileSync(path.join(rootDir, "travel-data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  const visitedCount = Object.keys(sandbox.window.TRAVEL_DATA.visited).length;
  assert.equal(DATA.DEFAULT_VISITED_PREFECTURES, visitedCount);
});

test("multi-tab shared storage merges progress/unlocks without overwriting and respects resetEpoch", () => {
  const sharedStorage = ACH.createMemoryStorage();
  const tabA = ACH.createEngine({ storage: sharedStorage, data: DATA });
  const tabB = ACH.createEngine({ storage: sharedStorage, data: DATA });

  // Tab B views Tokyo (13), Tab A plays BGM -> both survive
  tabB.track("prefecture_view", { code: 13, visited: true, totalVisited: 14 });
  tabA.track("bgm_play");

  assert.equal(tabA.isUnlocked("courtyard_echo"), true);
  assert.equal(tabA.isUnlocked("journey_begins"), true);
  assert.deepEqual(tabA.getState().progress.prefectures, [13]);

  tabB.syncFromStorage();
  assert.equal(tabB.isUnlocked("courtyard_echo"), true);

  // Tab B resets -> Tab A's subsequent track must not resurrect cleared achievements
  tabB.reset();
  tabA.track("theme_change", { theme: "light" });
  assert.equal(tabA.isUnlocked("courtyard_echo"), false);
  assert.equal(tabA.isUnlocked("journey_begins"), false);
  assert.deepEqual(tabA.getState().progress.prefectures, []);
  assert.equal(tabA.isUnlocked("day_and_night"), true);
});

test("cross-page across_the_land progress uses cached/default count and falls back cleanly when unknown", () => {
  const storage = ACH.createMemoryStorage();
  const engineUnknown = ACH.createEngine({
    storage,
    getVisitedCount: () => 0,
    data: DATA
  });
  engineUnknown.track("prefecture_view", { code: 13, visited: true });
  const def = DATA.ACHIEVEMENTS.find((a) => a.id === "across_the_land");
  assert.deepEqual(engineUnknown.getProgressFor(def), { current: 1, target: null });
  const zhList = engineUnknown.formatTerminalList("zh");
  assert.ok(zhList.some((l) => l.includes("已浏览 1 个地区")));
});

test("reset does not re-import old rhythm records on subsequent reload", () => {
  const storage = ACH.createMemoryStorage();
  storage.setItem(ACH.RHYTHM_RECORD_KEY, JSON.stringify({ score: 71000, maxCombo: 71 }));
  const e1 = ACH.createEngine({ storage, data: DATA });
  assert.equal(e1.isUnlocked("all_perfect"), true);

  e1.reset();
  assert.equal(e1.getSummary().unlockedCount, 0);

  // Reloading against same storage must NOT re-import old rhythm record
  const e2 = ACH.createEngine({ storage, data: DATA });
  assert.equal(e2.getSummary().unlockedCount, 0);
  assert.equal(e2.isUnlocked("all_perfect"), false);

  // Fresh game_complete still unlocks normally
  e2.track("game_complete", { perfect: 71, good: 0, miss: 0, total: 71 });
  assert.equal(e2.isUnlocked("all_perfect"), true);
});

test("modal renders 3px progress meter, unlocked checkmark, preserves tab focus, and traps Tab", (t) => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const dataJs = fs.readFileSync(path.join(rootDir, "achievements-data.js"), "utf8");
  const achJs = fs.readFileSync(path.join(rootDir, "achievements.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/index.html?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(indexHtml);
  win.document.close();
  win.document.documentElement.lang = "zh-CN";

  vm.runInNewContext(dataJs, { window: win });
  vm.runInNewContext(achJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    MutationObserver: win.MutationObserver,
    requestAnimationFrame: (fn) => { fn(); return 1; },
    setTimeout,
    clearTimeout
  });

  const journalBtn = win.document.getElementById("journal-open");
  journalBtn.click();
  const modal = win.document.getElementById("achievements-modal");

  // Home page without travel-data.js shows 0 / 14 (not 0 / 1)
  const acrossCard = modal.querySelector('[data-achievement-id="across_the_land"]');
  assert.equal(acrossCard.querySelector(".ach-card-progress").textContent, "0 / 14");
  assert.ok(acrossCard.querySelector(".ach-card-meter"));

  // Unlocked card has checkmark
  const firstCard = modal.querySelector('[data-achievement-id="first_visit"]');
  assert.ok(firstCard.querySelector(".ach-card-check"));

  // Clicking series tab preserves focus on that tab button
  const encounterTab = modal.querySelector('.ach-tab[data-series="encounter"]');
  encounterTab.click();
  assert.equal(win.document.activeElement, modal.querySelector('.ach-tab[data-series="encounter"]'));

  // Tab key from close button wraps when Shift+Tab pressed
  const closeBtn = win.document.getElementById("achievements-close");
  closeBtn.focus();
  win.document.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }));
  assert.equal(win.document.activeElement.id, "ach-backup-btn");
});


test("cross-tab storage event preserves modal scrollTop and active tab focus", (t) => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const dataJs = fs.readFileSync(path.join(rootDir, "achievements-data.js"), "utf8");
  const achJs = fs.readFileSync(path.join(rootDir, "achievements.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/index.html?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(indexHtml);
  win.document.close();
  win.document.documentElement.lang = "zh-CN";

  vm.runInNewContext(dataJs, { window: win });
  vm.runInNewContext(achJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    MutationObserver: win.MutationObserver,
    requestAnimationFrame: (fn) => { fn(); return 1; },
    setTimeout,
    clearTimeout
  });

  const journalBtn = win.document.getElementById("journal-open");
  journalBtn.click();

  const modal = win.document.getElementById("achievements-modal");
  const wanderTab = modal.querySelector('.ach-tab[data-series="wanderlust"]');
  wanderTab.focus();
  const bodyEl = modal.querySelector(".ach-body");
  bodyEl.scrollTop = 155;

  // Simulate another tab updating localStorage and firing storage event
  const otherTab = ACH.createEngine({ storage: win.localStorage, data: DATA });
  otherTab.track("bgm_play");
  win.dispatchEvent(new win.StorageEvent("storage", {
    key: ACH.STORAGE_KEY,
    newValue: win.localStorage.getItem(ACH.STORAGE_KEY)
  }));

  assert.ok(win.SaigyoujiAchievements.isUnlocked("courtyard_echo"));
  assert.equal(modal.querySelector(".ach-body").scrollTop, 155);
  assert.equal(win.document.activeElement, modal.querySelector('.ach-tab[data-series="wanderlust"]'));
});

test("remote resetEpoch bump clears queued toasts and invokes onReset", () => {
  const sharedStorage = ACH.createMemoryStorage();
  let resetCalls = 0;

  const tabA = ACH.createEngine({
    storage: sharedStorage,
    data: DATA,
    onReset: () => { resetCalls += 1; }
  });
  const tabB = ACH.createEngine({ storage: sharedStorage, data: DATA });

  // Accumulate 4 queued toasts in Tab A
  tabA.track("bgm_play");
  tabA.track("theme_change", { theme: "light" });
  tabA.track("random_prefecture");
  tabA.track("dev_unlock");
  assert.equal(tabA.getQueueLength(), 4);

  // Tab B clears data -> Tab A syncs -> queue cleared & onReset fired
  tabB.reset();
  tabA.syncFromStorage();
  assert.equal(tabA.getSummary().unlockedCount, 0);
  assert.equal(tabA.getQueueLength(), 0);
  assert.equal(resetCalls, 1);
});


test("duplicate photo_view events skip redundant localStorage writes", () => {
  let setCount = 0;
  const baseStorage = ACH.createMemoryStorage();
  const spyStorage = {
    getItem: (k) => baseStorage.getItem(k),
    setItem: (k, v) => {
      setCount += 1;
      baseStorage.setItem(k, v);
    }
  };

  const engine = ACH.createEngine({ storage: spyStorage, data: DATA });
  for (let i = 1; i <= 102; i += 1) {
    engine.track("photo_view", { id: `photo-${i}` });
  }
  const countAfterSeed = setCount;

  // 300 duplicate photo_view events should trigger 0 localStorage.setItem writes
  for (let i = 0; i < 300; i += 1) {
    engine.track("photo_view", { id: `photo-${(i % 102) + 1}` });
  }
  assert.equal(setCount, countAfterSeed);
});


test("cross-tab notification toggle persists after syncing remote preference change", () => {
  const sharedStorage = ACH.createMemoryStorage();
  const tabA = ACH.createEngine({ storage: sharedStorage, data: DATA });
  const tabB = ACH.createEngine({ storage: sharedStorage, data: DATA });

  assert.equal(tabA.getState().prefs.toasts, true);
  assert.equal(tabB.getState().prefs.toasts, true);

  // Tab B disables notifications -> Tab A syncs -> Tab A re-enables notifications
  tabB.setToastsEnabled(false);
  tabA.syncFromStorage();
  assert.equal(tabA.getState().prefs.toasts, false);

  tabA.setToastsEnabled(true);
  assert.equal(tabA.getState().prefs.toasts, true);
  const persisted = JSON.parse(sharedStorage.getItem(ACH.STORAGE_KEY));
  assert.equal(persisted.prefs.toasts, true);
});


test("all main HTML pages include #journal-open footer entry and auto-localize its label", async (t) => {
  const mainPages = ["index.html", "classic.html", "projects.html", "arcade.html", "kitchen.html", "colophon.html", "travel.html"];
  const win = new Window({ url: "https://saigyouji.me/travel.html" });
  t.after(() => win.close());
  for (const file of mainPages) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    win.document.body.innerHTML = html.match(/<footer[^>]*>[\s\S]*?<\/footer>/)[0];
    const rows = win.document.querySelectorAll("footer.footer--stacked > .footer-row");
    assert.equal(rows.length, 2, file);
    assert.ok(rows[0].querySelector("#footer-year"), file);
    const homeLinks = { "index.html": ["./classic.html"], "classic.html": ["./index.html"] };
    assert.deepEqual([...rows[0].querySelectorAll("button, a")].map(el => el.getAttribute("href")),
      homeLinks[file] || [], file);
    for (const selector of ["#cmd-trigger", "#journal-open", "a.footer-link"]) {
      assert.ok(rows[1].querySelector(selector), file);
    }
  }

  win.document.documentElement.lang = "zh-CN";

  const dataSrc = fs.readFileSync(path.join(rootDir, "achievements-data.js"), "utf8");
  const achSrc = fs.readFileSync(path.join(rootDir, "achievements.js"), "utf8");
  const ctx = {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    navigator: win.navigator,
    MutationObserver: win.MutationObserver,
    CustomEvent: win.CustomEvent,
    Event: win.Event,
    StorageEvent: win.StorageEvent,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (fn) => fn()
  };
  vm.runInNewContext(dataSrc, ctx);
  vm.runInNewContext(achSrc, ctx);

  const btn = win.document.getElementById("journal-open");
  assert.ok(btn.parentElement.querySelector(".e115-shard"));
  assert.equal(btn.textContent, "旅人手帐");
  // Create an unread achievement regardless of the visitor's local hour.
  win.SaigyoujiAchievements.track("bgm_play");
  assert.ok(btn.querySelector(".journal-unread-dot"), "unread dot should exist inside #journal-open");

  win.document.documentElement.lang = "ja";
  await new Promise((r) => setImmediate(r));
  assert.equal(btn.textContent, "旅人手帳");
  assert.ok(btn.querySelector(".journal-unread-dot"), "unread dot preserved after lang switch");

  win.document.documentElement.lang = "en";
  await new Promise((r) => setImmediate(r));
  assert.equal(btn.textContent, "Traveler's Journal");
});

test("all 37 secrets and 5 memory fragments have valid trilingual copy and icons", () => {
  assert.equal(DATA.ACHIEVEMENTS.length, 20);
  assert.equal(DATA.SECRETS.length, 37);
  assert.equal(DATA.MEMORY_FRAGMENTS.length, 5);
  const bySeries = { kitchen: 0, rhythm: 0, vrchat: 0, touhou: 0, zombies: 0, memory: 0, ultimate: 0 };
  for (const s of DATA.SECRETS) {
    assert.equal(s.series, "secret");
    assert.ok(DATA.ICONS[s.icon], `Missing icon ${s.icon} for secret ${s.id}`);
    assert.ok(s.title.en && s.title.zh && s.title.ja, `Missing trilingual title for ${s.id}`);
    assert.ok(s.desc.en && s.desc.zh && s.desc.ja, `Missing trilingual desc for ${s.id}`);
    assert.ok(s.flavor.en && s.flavor.zh && s.flavor.ja, `Missing trilingual flavor for ${s.id}`);
    bySeries[s.secretSeries] += 1;
  }
  assert.deepEqual(bySeries, { kitchen: 8, rhythm: 12, vrchat: 4, touhou: 7, zombies: 4, memory: 1, ultimate: 1 });
  for (const f of DATA.MEMORY_FRAGMENTS) {
    assert.ok(f.label.en && f.label.zh && f.label.ja);
    assert.ok(f.quote.en && f.quote.zh && f.quote.ja);
  }
});

test("all 13 new secrets and UUZ ultimate unlock only under exact conditions", () => {
  const engine = ACH.createEngine({ storage: ACH.createMemoryStorage(), data: DATA });

  // MAX -1: requires lastNoteGrade === "Miss"
  engine.track("game_complete", { total: 71, perfect: 70, good: 0, miss: 1, lastNoteGrade: "Perfect" });
  assert.equal(engine.isUnlocked("max_minus_one"), false);
  engine.track("game_complete", { total: 71, perfect: 70, good: 0, miss: 1, lastNoteGrade: "Miss" });
  assert.equal(engine.isUnlocked("max_minus_one"), true);

  // VRChat secrets
  engine.track("mirror_dweller");
  assert.equal(engine.isUnlocked("mirror_dweller"), true);

  engine.track("bgm_muted_play", { count: 2 });
  assert.equal(engine.isUnlocked("youre_on_mute"), false);
  engine.track("bgm_muted_play", { count: 3 });
  assert.equal(engine.isUnlocked("youre_on_mute"), true);

  engine.track("terminal_command", { command: "performance" });
  assert.equal(engine.isUnlocked("very_poor"), true);

  engine.track("random_prefecture", { streak: 9 });
  assert.equal(engine.isUnlocked("just_one_more_world"), false);
  engine.track("random_prefecture", { streak: 10 });
  assert.equal(engine.isUnlocked("just_one_more_world"), true);

  // Touhou: Saigyou Ayakashi requires all 4 conditions (spring + dark + bgmPlaying + sakura_storm)
  engine.track("sakura_storm", { season: "spring", theme: "dark", bgmPlaying: false });
  assert.equal(engine.isUnlocked("saigyou_ayakashi"), false);
  engine.track("sakura_storm", { season: "spring", theme: "light", bgmPlaying: true });
  assert.equal(engine.isUnlocked("saigyou_ayakashi"), false);
  engine.track("sakura_storm", { season: "spring", theme: "dark", bgmPlaying: true });
  assert.equal(engine.isUnlocked("saigyou_ayakashi"), true);

  // Touhou: Spring Snow Incident (winter -> spring direct)
  engine.track("season_change", { season: "summer" });
  engine.track("season_change", { season: "spring" });
  assert.equal(engine.isUnlocked("spring_snow_incident"), false);
  engine.track("season_change", { season: "winter" });
  engine.track("season_change", { season: "spring" });
  assert.equal(engine.isUnlocked("spring_snow_incident"), true);

  // Touhou: Imperishable Night (00:00-05:00 + dark + bgm)
  engine.track("bgm_play", { theme: "light", localHour: 2 });
  assert.equal(engine.isUnlocked("imperishable_night"), false);
  engine.track("bgm_play", { theme: "dark", localHour: 14 });
  assert.equal(engine.isUnlocked("imperishable_night"), false);
  engine.track("bgm_play", { theme: "dark", localHour: 2 });
  assert.equal(engine.isUnlocked("imperishable_night"), true);

  // Touhou: Perfect Cherry Blossom (AP in spring)
  engine.track("game_complete", { total: 71, perfect: 71, good: 0, miss: 0, season: "winter" });
  assert.equal(engine.isUnlocked("perfect_cherry_blossom"), false);
  engine.track("game_complete", { total: 71, perfect: 71, good: 0, miss: 0, season: "spring" });
  assert.equal(engine.isUnlocked("perfect_cherry_blossom"), true);

  // Zombies: The Cycle Continues (summer -> autumn -> spring -> winter)
  engine.track("season_change", { season: "summer" });
  engine.track("season_change", { season: "autumn" });
  engine.track("season_change", { season: "spring" });
  engine.track("season_change", { season: "winter" });
  assert.equal(engine.isUnlocked("cycle_continues"), true);

  // Zombies: Bus Route B (colophon -> angya -> play -> works -> home)
  for (const p of ["colophon", "angya", "play", "works", "home"]) {
    engine.track("page_visit", { page: p, lang: "zh", season: "spring", localHour: 12 });
  }
  assert.equal(engine.isUnlocked("bus_route_b"), true);

  // Zombies: Element 115 (3 shards)
  engine.track("element_115_shard", { page: "home" });
  engine.track("element_115_shard", { page: "works" });
  assert.equal(engine.isUnlocked("element_115"), false);
  engine.track("element_115_shard", { page: "angya" });
  assert.equal(engine.isUnlocked("element_115"), true);

  // Zombies: The Kronorium
  engine.track("terminal_command", { command: "kronorium" });
  assert.equal(engine.isUnlocked("the_kronorium"), true);

  // Still only 1 rhythm secret (max_minus_one), so UUZ must stay locked
  assert.equal(engine.isUnlocked("uuz"), false);

  // Unlock 2 more rhythm secrets (total 3 in rhythm, >=3 in all 4 series) -> UUZ auto-unlocks
  engine.track("avatar_rhythm");
  assert.equal(engine.isUnlocked("uuz"), false);
  engine.track("terminal_command", { command: "727" });
  assert.equal(engine.isUnlocked("uuz"), true);

  // Regular total remains 20
  const summary = engine.getSummary();
  assert.equal(summary.total, 20);
  assert.equal(summary.unlockedSecrets.length, 16);
});

test("journal modal hides Secrets section at 0 unlocked and shows count without denominator when unlocked", (t) => {
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const dataJs = fs.readFileSync(path.join(rootDir, "achievements-data.js"), "utf8");
  const achJs = fs.readFileSync(path.join(rootDir, "achievements.js"), "utf8");

  const win = new Window({
    url: "https://saigyouji.me/index.html?lang=zh",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(indexHtml);
  win.document.close();
  win.document.documentElement.lang = "zh-CN";

  vm.runInNewContext(dataJs, { window: win });
  vm.runInNewContext(achJs, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    MutationObserver: win.MutationObserver,
    requestAnimationFrame: (fn) => { fn(); return 1; },
    setTimeout,
    clearTimeout
  });

  // 0 secrets unlocked -> no secrets section and no secret tab
  win.SaigyoujiAchievements.openModal();
  const modal = win.document.getElementById("achievements-modal");
  assert.equal(modal.querySelector(".ach-secrets-section"), null);
  assert.equal(modal.querySelector('.ach-tab[data-series="secret"]'), null);

  // Unlock 2 secrets -> Secrets primary tab appears with count "2" (never "2 / 17")
  win.SaigyoujiAchievements.track("terminal_command", { command: "performance" });
  win.SaigyoujiAchievements.track("terminal_command", { command: "kronorium" });
  win.SaigyoujiAchievements.openModal();

  const secTab = modal.querySelector('.ach-tab[data-series="secret"]');
  assert.ok(secTab, "Secrets primary tab should render once >=1 secret unlocked");
  secTab.click();
  const secSection = modal.querySelector(".ach-secrets-section");
  assert.ok(secSection, "Secrets section should render on Secrets tab");
  assert.equal(secSection.querySelector(".ach-secrets-count").textContent, "2");
  assert.equal(secSection.querySelectorAll(".ach-card").length, 2);
});

test("hidden terminal commands performance and kronorium work outside help and autocomplete", async () => {
  const paletteMod = require(path.join(rootDir, "palette.js"));
  const tracked = [];
  const fakeAch = { track: (ev, payload) => tracked.push({ ev, payload }) };

  const perfRes = await paletteMod.execTerminalLine("performance", { lang: "zh", achievements: fakeAch });
  assert.equal(perfRes.isError, false);
  assert.ok(perfRes.lines.some((l) => l.includes("Very Poor")));
  assert.ok(tracked.some((t) => t.ev === "terminal_command" && t.payload.command === "performance"));

  const kronRes = await paletteMod.execTerminalLine("kronorium", { lang: "en", achievements: fakeAch });
  assert.equal(kronRes.isError, false);
  assert.ok(kronRes.lines.some((l) => l.includes("KRONORIUM")));
  assert.ok(tracked.some((t) => t.ev === "terminal_command" && t.payload.command === "kronorium"));

  const anomDark = await paletteMod.execTerminalLine("anomaly", { lang: "zh", theme: "dark", achievements: fakeAch });
  assert.equal(anomDark.isError, false);
  assert.ok(anomDark.lines.some((l) => l.includes("Conflict")));
  assert.ok(anomDark.lines.some((l) => l.includes("> Grievous Lady")));

  const anomLight = await paletteMod.execTerminalLine("anomaly", { lang: "zh", theme: "light", achievements: fakeAch });
  assert.equal(anomLight.isError, false);
  assert.ok(anomLight.lines.some((l) => l.includes("Light")));
  assert.ok(anomLight.lines.some((l) => l.includes("> Fracture Ray")));

  // Testify requires both Grievous Lady and Fracture Ray
  const engine = ACH.createEngine({ storage: ACH.createMemoryStorage(), data: DATA });
  const testifyBefore = await paletteMod.execTerminalLine("testify", { lang: "en", achievements: engine });
  assert.ok(testifyBefore.lines.some((l) => l.includes("Axiom of the End")));
  assert.ok(testifyBefore.lines.some((l) => l.includes("The story is not yet complete.")));
  assert.equal(engine.isUnlocked("testify"), false);

  engine.track("terminal_command", { command: "anomaly", theme: "dark" });
  assert.equal(engine.isUnlocked("grievous_lady"), true);
  assert.equal(engine.isUnlocked("fracture_ray"), false);
  engine.track("terminal_command", { command: "testify" });
  assert.equal(engine.isUnlocked("testify"), false);

  engine.track("terminal_command", { command: "anomaly", theme: "light" });
  assert.equal(engine.isUnlocked("fracture_ray"), true);

  // Refuse Fate must NOT unlock Last | Moment before Testify is unlocked
  engine.track("refuse_fate");
  assert.equal(engine.isUnlocked("last_moment"), false, "Last | Moment requires Testify first");

  const testifyAfter = await paletteMod.execTerminalLine("testify", { lang: "en", achievements: engine });
  assert.ok(testifyAfter.lines.some((l) => l.includes("[✓] All conditions satisfied.")));
  assert.ok(testifyAfter.lines.some((l) => l.includes("> Testify")));
  assert.equal(engine.isUnlocked("testify"), true);

  // Last | Moment -> Last | Eternity prerequisite chain
  engine.track("accept_arcaea");
  assert.equal(engine.isUnlocked("last_eternity"), false, "Last | Eternity requires Last | Moment first");
  engine.track("refuse_fate");
  assert.equal(engine.isUnlocked("last_moment"), true);
  engine.track("accept_arcaea");
  assert.equal(engine.isUnlocked("last_eternity"), true);

  // None of the hidden commands should appear in autocomplete
  assert.equal(paletteMod.completeTerminalInput("perf").candidates.length, 0);
  assert.equal(paletteMod.completeTerminalInput("kron").candidates.length, 0);
  assert.equal(paletteMod.completeTerminalInput("anom").candidates.length, 0);
  assert.equal(paletteMod.completeTerminalInput("test").candidates.length, 0);
  assert.equal(paletteMod.completeTerminalInput("recol").candidates.length, 0);
});

test("Recollection of Hakugyokurou fragments, terminal command, Memory card, and ending overlay", async (t) => {
  const paletteMod = require(path.join(rootDir, "palette.js"));
  const engine = ACH.createEngine({ storage: ACH.createMemoryStorage(), data: DATA });

  // Works dwell (3 distinct cards -> creation ready)
  engine.track("work_dwell", { id: "arcsf" });
  engine.track("work_dwell", { id: "cv-screen-trigger" });
  assert.equal(engine.getMemoryState().ready.includes("creation"), false);
  engine.track("work_dwell", { id: "saigyouji-api" });
  assert.equal(engine.getMemoryState().ready.includes("creation"), true);

  // Angya photos from 3 distinct prefectures -> journey ready
  engine.track("photo_view", { id: "13:a.jpg" });
  engine.track("photo_view", { id: "13:b.jpg" });
  engine.track("photo_view", { id: "26:c.jpg" });
  assert.equal(engine.getMemoryState().ready.includes("journey"), false);
  engine.track("photo_view", { id: "27:d.jpg" });
  assert.equal(engine.getMemoryState().ready.includes("journey"), true);

  // Partial collection -> recollection terminal shows FOUND/MISSING and refuses complete
  engine.track("memory_collect", { id: "origin" });
  engine.track("memory_collect", { id: "creation" });
  engine.track("memory_collect", { id: "journey" });
  engine.track("recollection_complete");
  assert.equal(engine.isUnlocked("recollection_hakugyokurou"), false);

  const partialRes = await paletteMod.execTerminalLine("recollection", { lang: "zh", achievements: engine });
  assert.ok(partialRes.lines.some((l) => l.includes("Fragments recovered: 3/5")));
  assert.ok(partialRes.lines.some((l) => l.includes("Origin") && l.includes("FOUND")));
  assert.ok(partialRes.lines.some((l) => l.includes("Time") && l.includes("MISSING")));

  // Collect remaining 2 fragments -> 5/5
  engine.track("memory_collect", { id: "melody" });
  engine.track("memory_collect", { id: "time" });
  const fullRes = await paletteMod.execTerminalLine("recollection", { lang: "zh", achievements: engine });
  assert.ok(fullRes.lines.some((l) => l.includes("Fragments recovered: 5/5")));
  assert.ok(fullRes.lines.some((l) => l.includes("Welcome back, traveler.")));

  // Complete letter unlocks recollection_hakugyokurou, sorted at top of secrets, independent of UUZ
  engine.track("terminal_command", { command: "727" });
  engine.track("recollection_complete");
  assert.equal(engine.isUnlocked("recollection_hakugyokurou"), true);
  assert.equal(engine.isUnlocked("uuz"), false);
  assert.equal(engine.getSummary().unlockedSecrets[0].id, "recollection_hakugyokurou");

  // Ending overlay renders cleanly in reduced-motion mode using provided letter and invokes onComplete
  const recSrc = fs.readFileSync(path.join(rootDir, "recollection.js"), "utf8");
  // Ensure public recollection.js contains zero plaintext letter paragraphs
  assert.doesNotMatch(recSrc, /偶尔煮坏的咖啡|burnt coffee|焦がしてしまうコーヒー/);
  const win = new Window({ url: "https://saigyouji.me/index.html" });
  t.after(() => win.close());
  win.matchMedia = () => ({ matches: true });
  vm.runInNewContext(recSrc, {
    window: win,
    document: win.document,
    requestAnimationFrame: (fn) => { fn(); return 1; },
    cancelAnimationFrame: () => {},
    setTimeout,
    clearTimeout
  });
  let completed = false;
  let kaleidoCompleted = false;
  win.SaigyoujiRecollection.open({
    lang: "zh",
    cachedLetter: { salutation: "致旅人", paragraphs: ["测试来信。"], signature: "—— UUZ" },
    onKaleidoscopeComplete: () => { kaleidoCompleted = true; },
    onComplete: () => { completed = true; }
  });
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(win.document.getElementById("recollection-overlay"));
  assert.equal(kaleidoCompleted, true);
  assert.equal(completed, true);
  engine.track("kaleidoscope_complete");
  assert.equal(engine.isUnlocked("prism_kaleidoscope"), true);
  win.SaigyoujiRecollection.close();
  assert.equal(win.document.getElementById("recollection-overlay"), null);
});

function holdJournalAssets(t, win) {
  const head = win.document.head;
  const timers = new Map();
  const append = head.appendChild.bind(head);
  // Keep requests pending until the test dispatches load/error.
  t.mock.method(head, "appendChild", node => {
    if (node.tagName === "SCRIPT") node.type = "application/x-test";
    if (node.tagName === "LINK") node.rel = "test";
    return append(node);
  });
  const schedule = win.setTimeout.bind(win);
  t.mock.method(win, "setTimeout", (fn, delay, ...args) => {
    if (delay !== 10000) return schedule(fn, delay, ...args);
    timers.set(fn, fn);
    return fn;
  });
  const clear = win.clearTimeout.bind(win);
  t.mock.method(win, "clearTimeout", id => { if (!timers.delete(id)) clear(id); });
  return timers;
}

test("journal backup timeout restores the button and allows a fresh request", async t => {
  const { win, api } = mountSecrets(t);
  api.openModal();
  const timers = holdJournalAssets(t, win);
  const button = win.document.querySelector("#ach-backup-btn");
  const label = button.textContent;
  button.click();
  assert.equal(button.disabled, true);
  const script = () => win.document.querySelector('script[src*="journal-backup.js"]');
  const old = script();
  assert.ok(old);
  for (const expire of timers.values()) expire();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(old.isConnected, false);
  assert.equal(button.disabled, false);
  assert.match(button.textContent, /重试/);
  button.click();
  let opened = 0;
  win.Almanac = { ALMANAC_STORAGE_KEY: "test" };
  win.JournalBackup = { open() { opened++; } };
  script().dispatchEvent(new win.Event("load"));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(opened, 1);
  assert.equal(button.textContent, label);
  assert.equal(timers.size, 0);
});

test("letter waits for CSS, handles script failure and retries only missing resources", async t => {
  const { win, api } = mountSecrets(t);
  const timers = holdJournalAssets(t, win);
  const find = sel => win.document.querySelector(sel);
  const script = () => find('script[src*="recollection.js"]');
  const style = () => find("link[data-recollection-css]");
  const first = api.openRecollection();
  assert.equal(api.openRecollection(), first);
  script().dispatchEvent(new win.Event("error"));
  await first;
  assert.ok(find(".ach-letter-error[open]"));
  assert.equal(style(), null);
  assert.equal(timers.size, 0);
  find(".ach-letter-error button").click();
  const second = api.openRecollection();
  let opened = 0;
  win.SaigyoujiRecollection = { open() { opened++; } };
  script().dispatchEvent(new win.Event("load"));
  assert.equal(opened, 0);
  style().dispatchEvent(new win.Event("error"));
  await second;
  assert.equal(style(), null);
  assert.equal(opened, 0);
  find(".ach-letter-error[open] button").click();
  const third = api.openRecollection();
  assert.equal(timers.size, 1);
  style().dispatchEvent(new win.Event("load"));
  await third;
  assert.equal(opened, 1);
  assert.equal(timers.size, 0);
});

test("letter timeout removes both pending nodes and ignores late load events", async t => {
  const { win, api } = mountSecrets(t);
  const timers = holdJournalAssets(t, win);
  const pending = api.openRecollection();
  const nodes = [...win.document.querySelectorAll('link[data-recollection-css],script[src*="recollection.js"]')];
  assert.equal(nodes.length, 2);
  timers.values().next().value();
  await pending;
  assert.equal(timers.size, 0);
  let opened = 0;
  win.SaigyoujiRecollection = { open() { opened++; } };
  for (const node of nodes) {
    assert.equal(node.isConnected, false);
    node.dispatchEvent(new win.Event("load"));
  }
  assert.equal(opened, 0);
  const dialog = win.document.querySelector(".ach-letter-error[open]");
  assert.match(dialog.textContent, /加载失败/);
  dialog.querySelector("button:last-child").click();
  assert.equal(dialog.open, false);
});

test("NEWEYE unlocks one secret per visit, even across reloads, without changing UUZ", async () => {
  const storage = ACH.createMemoryStorage();
  const create = () => ACH.createEngine({storage, data: DATA});
  const ctx = {lang: "zh", achievements: create()};
  assert.deepEqual((await execTerminalLine("NEWEYE", ctx)).lines, ["NEWEYE · The Nullified"]);
  assert.equal(ctx.achievements.isUnlocked("nullified"), true);
  assert.equal(ctx.achievements.isUnlocked("no_rewind"), false);
  ctx.achievements = create();
  for (let i = 0; i < 2; i++) {
    assert.deepEqual((await execTerminalLine("neweye", ctx)).lines, ["时间不会倒流。"]);
    assert.equal(ctx.achievements.isUnlocked("no_rewind"), true);
  }
  const earned = Object.fromEntries(DATA.SECRETS.filter(d => d.secretSeries !== "rhythm" || ["xterfusion","nullified","no_rewind"].includes(d.id)).map(d => [d.id, true]));
  assert.equal(ctx.achievements.qualifiesForUltimate(earned), false);
});

test("kitchen recipe progress follows original menu, season and local hour", () => {
  const win = {};
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, "kitchen-data.js"), "utf8"), {window: win});
  const menu = win.KITCHEN_DATA.recipes.map(r => ({id:r.id, noodles:r.category === "noodles", title:r.title}));
  assert.deepEqual(JSON.parse(JSON.stringify(menu)), DATA.KITCHEN_MENU);
  const storage = ACH.createMemoryStorage();
  let engine = ACH.createEngine({storage, data:DATA});
  const view = (id, season="spring", localHour=4) => engine.track("recipe_view", {id, season, localHour});
  view("unknown", "winter", 0);
  for (const r of menu.filter(r => r.noodles)) view(r.id);
  assert.ok(engine.isUnlocked("noodle_master"));
  assert.ok(!engine.isUnlocked("ghost_appetite"));
  view("yakitori","summer");
  engine = ACH.createEngine({storage, data:DATA});
  for (const r of menu.filter(r => !["honey-butter-scones", "mini-crepes", "chocolate-pancake-bites", "honig-kaiserschmarrn"].includes(r.id))) view(r.id);
  assert.ok(engine.isUnlocked("ghost_appetite"));
  for (const id of ["summer_stall","snow_zenzai","coffee_break","midnight_diner"]) assert.ok(!engine.isUnlocked(id));
  view("yakisoba","summer",3);
  view("oshiruko","winter");
  view("verona-mocha","winter",15);
  for (const id of ["summer_stall","snow_zenzai","coffee_break","midnight_diner"]) assert.ok(engine.isUnlocked(id));
  assert.equal(engine.getState().progress.recipes.length,10);
  view("honey-butter-scones");
  assert.equal(engine.getState().progress.recipes.length,11);
  view("mini-crepes");
  assert.equal(engine.getState().progress.recipes.length,12);
  view("chocolate-pancake-bites");
  assert.equal(engine.getState().progress.recipes.length,13);
  view("honig-kaiserschmarrn");
  assert.equal(engine.getState().progress.recipes.length,14);
});

test("hungry and cook share a transient suggestion streak with the kitchen button", async () => {
  const engine = ACH.createEngine({storage:ACH.createMemoryStorage(), data:DATA});
  const ctx = {lang:"ja", achievements:engine};
  await execTerminalLine("hungry",ctx);
  assert.ok(engine.isUnlocked("empty_fridge"));
  for (let i=0;i<9;i++) engine.track("recipe_suggest");
  engine.track("recipe_view",{id:"pancakes"});
  for (let i=0;i<9;i++) {
    const result = await execTerminalLine("cook",ctx);
    assert.equal(result.lines[0],DATA.KITCHEN_MENU.find(r=>r.id===result.recipeId).title.ja);
  }
  assert.ok(!engine.isUnlocked("indecisive"));
  engine.track("recipe_suggest");
  assert.ok(engine.isUnlocked("indecisive"));
});
