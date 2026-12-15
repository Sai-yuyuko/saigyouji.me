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

test("Happy-DOM Journal modal renders tabs, masks hidden achievements, reveals on unlock, and supports 2-step reset", (t) => {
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

  // 2-step reset
  win.document.getElementById("ach-reset-btn").click();
  assert.ok(win.document.getElementById("ach-reset-confirm"));
  win.document.getElementById("ach-reset-confirm").click();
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
  assert.equal(win.document.activeElement.id, "ach-reset-btn");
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
  const mainPages = ["index.html", "projects.html", "arcade.html", "travel.html", "colophon.html"];
  for (const file of mainPages) {
    const html = fs.readFileSync(path.join(rootDir, file), "utf8");
    assert.match(html, /<button\s+id="journal-open"[^>]*class="footer-link"/, `${file} missing #journal-open footer button`);
  }

  const win = new Window({ url: "https://saigyouji.me/travel.html" });
  t.after(() => win.close());
  win.document.documentElement.lang = "zh-CN";
  win.document.body.innerHTML = `<footer class="footer"><button id="journal-open" class="footer-link" type="button">Traveler's Journal</button></footer>`;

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
