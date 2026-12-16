"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Window } = require("happy-dom");

const ROOT = path.resolve(__dirname, "..");
const AlmanacData = require("../almanac-data.js");
const Almanac = require("../almanac.js");
const AlmanacEffects = require("../almanac-effects.js");
const Palette = require("../palette.js");

test("Moon phase algorithm matches NAOJ December 2026 reference ephemeris", () => {
  // 2026-12-17 14:43 JST -> First Quarter (~90 deg, ~50% illumination)
  const fq = Almanac.computeMoonPhase(Date.parse("2026-12-17T14:43:00+09:00"));
  assert.equal(fq.phaseKey, "first-quarter");
  assert.ok(fq.illumination >= 48 && fq.illumination <= 52, `Expected ~50%, got ${fq.illumination}`);

  // 2026-12-24 10:28 JST -> Full Moon (~180 deg, ~100% illumination)
  const full = Almanac.computeMoonPhase(Date.parse("2026-12-24T10:28:00+09:00"));
  assert.equal(full.phaseKey, "full");
  assert.equal(full.isFullMoon, true);
  assert.equal(full.daysToNextFullMoon, 0);
  assert.ok(full.illumination >= 99.5, `Expected ~100%, got ${full.illumination}`);

  // 2026-12-31 03:59 JST -> Last Quarter (~270 deg, ~50% illumination)
  const lq = Almanac.computeMoonPhase(Date.parse("2026-12-31T03:59:00+09:00"));
  assert.equal(lq.phaseKey, "last-quarter");
  assert.ok(lq.illumination >= 48 && lq.illumination <= 52, `Expected ~50%, got ${lq.illumination}`);

  // 2026-12-09 09:52 JST -> New Moon (~0 deg, ~0% illumination)
  const nm = Almanac.computeMoonPhase(Date.parse("2026-12-09T09:52:00+09:00"));
  assert.equal(nm.phaseKey, "new");
  assert.ok(nm.illumination <= 1.0, `Expected ~0%, got ${nm.illumination}`);
});

test("JST time-of-day periods follow 5-band schedule", () => {
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T05:00:00+09:00")), "dawn");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T07:59:00+09:00")), "dawn");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T08:00:00+09:00")), "day");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T15:59:00+09:00")), "day");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T16:00:00+09:00")), "dusk");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T17:59:00+09:00")), "dusk");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T18:00:00+09:00")), "night");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T22:59:00+09:00")), "night");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T23:00:00+09:00")), "midnight");
  assert.equal(Almanac.getTimePeriod(Date.parse("2026-12-16T04:59:00+09:00")), "midnight");
});

test("Christmas Eve 2026 combines Full Moon and Christmas event orthogonally", () => {
  const state = Almanac.resolveState({
    nowMs: Date.parse("2026-12-24T20:00:00+09:00"),
    firstVisit: "2026-12-16"
  });
  assert.equal(state.moon.phaseKey, "full");
  assert.equal(state.timePeriod, "night");
  assert.equal(state.primaryEvent.id, "christmas");
});

test("NYE countdown window activates only at 23:50-24:00 JST on Dec 31 and transitions to New Year", () => {
  const before = Almanac.resolveState({ nowMs: Date.parse("2026-12-31T23:49:00+09:00") });
  assert.equal(before.primaryEvent, null);

  const during = Almanac.resolveState({ nowMs: Date.parse("2026-12-31T23:55:00+09:00") });
  assert.equal(during.primaryEvent.id, "nye");

  const newYear = Almanac.resolveState({ nowMs: Date.parse("2027-01-01T00:00:05+09:00") });
  assert.equal(newYear.primaryEvent.id, "newyear");

  const jan3 = Almanac.resolveState({ nowMs: Date.parse("2027-01-03T23:59:00+09:00") });
  assert.equal(jan3.primaryEvent.id, "newyear");

  const jan4 = Almanac.resolveState({ nowMs: Date.parse("2027-01-04T00:00:00+09:00") });
  assert.equal(jan4.primaryEvent, null);
});

test("Site Anniversary and Visitor First-Visit Anniversary match from Year 1 onward", () => {
  // Launch day itself (year 0) is not an anniversary
  const launch = Almanac.resolveState({
    nowMs: Date.parse("2026-12-11T12:00:00+09:00"),
    firstVisit: "2026-12-11"
  });
  assert.equal(launch.primaryEvent, null);

  // 1st Site Anniversary (2027-12-11) outranks Visitor Anniversary (85 > 70) while both match
  const firstAnniv = Almanac.resolveState({
    nowMs: Date.parse("2027-12-11T12:00:00+09:00"),
    firstVisit: "2026-12-11"
  });
  assert.equal(firstAnniv.primaryEvent.id, "anniversary");
  assert.equal(firstAnniv.primaryEvent._meta.years, 1);
  assert.equal(firstAnniv.events.length, 2);

  // Visitor First-Visit Anniversary on an ordinary day
  const visitorAnniv = Almanac.resolveState({
    nowMs: Date.parse("2027-12-16T12:00:00+09:00"),
    firstVisit: "2026-12-16"
  });
  assert.equal(visitorAnniv.primaryEvent.id, "visitor_anniversary");
  assert.equal(visitorAnniv.primaryEvent._meta.years, 1);
});

test("Declarative config-driven event matching works for newly added events without core changes", () => {
  const customEvents = [
    ...AlmanacData.EVENTS,
    {
      id: "custom_festival",
      category: "seasonal",
      priority: 80,
      enabled: true,
      matcher: { type: "lunar_table", dates: { 2027: "06-21" } },
      name: { en: "Solstice", zh: "夏至", ja: "夏至" },
      greeting: { en: "Longest day.", zh: "白昼最长的一天。", ja: "一番長い日。" }
    }
  ];
  const matched = Almanac.resolveState({
    nowMs: Date.parse("2027-06-21T20:00:00+09:00"),
    events: customEvents
  });
  assert.equal(matched.primaryEvent.id, "custom_festival");
});

test("Weighted Omikuji draw selects valid fortunes deterministically", () => {
  const first = AlmanacEffects.drawWeightedFortune(AlmanacData.OMIKUJI_FORTUNES, () => 0.01);
  assert.equal(first.id, "daikichi");
  const last = AlmanacEffects.drawWeightedFortune(AlmanacData.OMIKUJI_FORTUNES, () => 0.99);
  assert.equal(last.id, "suekichi");
});

test("Terminal commands moon, almanac, date, and owner preview work cleanly", async () => {
  const fixedNow = Date.parse("2026-12-24T20:30:00+09:00");

  const moonRes = await Palette.execTerminalLine("moon", { lang: "en", now: fixedNow });
  assert.equal(moonRes.isError, false);
  assert.ok(moonRes.lines.some((l) => l.includes("Full Moon")));

  const almRes = await Palette.execTerminalLine("almanac", { lang: "en", now: fixedNow });
  assert.equal(almRes.isError, false);
  assert.ok(almRes.lines.some((l) => l.includes("2026-12-24")));
  assert.ok(almRes.lines.some((l) => l.includes("Christmas")));

  const dateRes = await Palette.execTerminalLine("date", { lang: "en", now: fixedNow });
  assert.equal(dateRes.isError, false);
  assert.ok(dateRes.lines.some((l) => l.includes("13 days")));

  // Preview blocked when allowPreview is not set
  const denied = await Palette.execTerminalLine("event preview newyear", { lang: "en" });
  assert.equal(denied.isError, true);

  // Preview allowed in owner/local mode and reset cleanly
  const okPrev = await Palette.execTerminalLine("event preview newyear", { lang: "en", allowPreview: true });
  assert.equal(okPrev.isError, false);
  assert.equal(Almanac.getPreview().event, "newyear");

  const okMoon = await Palette.execTerminalLine("moon preview new", { lang: "en", allowPreview: true });
  assert.equal(okMoon.isError, false);
  assert.equal(Almanac.getPreview().moon, "new");

  const resetRes = await Palette.execTerminalLine("event reset", { lang: "en", allowPreview: true });
  assert.equal(resetRes.isError, false);
  assert.equal(Almanac.getPreview().event, null);
  assert.equal(Almanac.getPreview().moon, null);
});

function createAlmanacDom(url = "https://saigyouji.me/") {
  const win = new Window({ url });
  win.document.documentElement.lang = "zh-CN";
  win.document.documentElement.setAttribute("data-theme", "dark");
  win.document.documentElement.setAttribute("data-season", "winter");
  win.document.body.innerHTML = `
    <div class="bg-orb bg-orb-sakura"></div>
    <canvas id="sakura-canvas"></canvas>
    <main class="container">
      <section class="hero-card">
        <div class="avatar-wrap"></div>
        <p id="profile-season-welcome"></p>
      </section>
    </main>
  `;
  const canvas = win.document.getElementById("sakura-canvas");
  canvas.getContext = () => ({
    clearRect() {}, save() {}, restore() {}, translate() {}, rotate() {},
    beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, closePath() {}
  });
  const load = (file) => win.eval(fs.readFileSync(path.join(ROOT, file), "utf8"));
  load("site-core.js");
  load("almanac-data.js");
  load("almanac.js");
  load("almanac-effects.js");
  return win;
}

test("visualOnly sakura-storm event from NYE celebration does not unlock sakura_storm achievement", () => {
  const win = createAlmanacDom("http://localhost:8080/");
  win.eval(fs.readFileSync(path.join(ROOT, "achievements-data.js"), "utf8"));
  win.eval(fs.readFileSync(path.join(ROOT, "achievements.js"), "utf8"));

  assert.equal(win.SaigyoujiAchievements.isUnlocked("sakura_storm"), false);

  // Visual-only NYE celebration burst must NOT unlock achievement
  win.dispatchEvent(new win.CustomEvent("saigyouji:sakura-storm", { detail: { visualOnly: true, source: "almanac-nye" } }));
  assert.equal(win.SaigyoujiAchievements.isUnlocked("sakura_storm"), false);

  // Regular user-triggered sakura-storm still unlocks normally
  win.dispatchEvent(new win.CustomEvent("saigyouji:sakura-storm"));
  assert.equal(win.SaigyoujiAchievements.isUnlocked("sakura_storm"), true);
  win.happyDOM.close();
});

test("NYE midnight holds celebration banner for 10s before transitioning to New Year", () => {
  const win = createAlmanacDom();
  const preMidnight = Date.parse("2026-12-31T23:59:55+09:00");
  win.Almanac.refresh(preMidnight, { force: true });
  assert.ok(win.document.getElementById("almanac-nye-banner"), "NYE banner mounted");

  // 1 second past midnight: routine refresh must hold and show celebration instead of jumping straight to Omikuji
  const after1s = Date.parse("2027-01-01T00:00:01+09:00");
  win.Almanac.refresh(after1s);
  assert.ok(win.document.querySelector(".almanac-nye-celebrate-title"), "Midnight celebration shown and held");
  assert.equal(win.document.getElementById("almanac-omikuji-btn"), null);

  // 12 seconds past midnight: hold expired, routine refresh transitions cleanly to New Year Omikuji
  const after12s = Date.parse("2027-01-01T00:00:12+09:00");
  win.Almanac.refresh(after12s);
  assert.ok(win.document.getElementById("almanac-omikuji-btn"), "Transitioned to New Year Omikuji after hold");
  win.happyDOM.close();
});

test("Routine 60s refresh does not close an open Omikuji modal, and modal pauses particles & restores focus", () => {
  const win = createAlmanacDom();
  const sakura = win.SiteCore.initSakura({ petalCount: 6 });

  const newYearNoon = Date.parse("2027-01-01T12:00:00+09:00");
  win.Almanac.refresh(newYearNoon, { force: true });

  const btn = win.document.getElementById("almanac-omikuji-btn");
  assert.ok(btn, "Omikuji button mounted");
  btn.focus();
  btn.click();

  const backdrop = win.document.querySelector(".almanac-modal-backdrop");
  assert.ok(backdrop, "Omikuji modal opened");
  assert.equal(sakura.isPausedByOverlay(), true, "Background particles paused while Almanac modal is open");

  // Focus moved inside modal
  assert.ok(backdrop.contains(win.document.activeElement), "Focus moved into modal");

  // Routine 60s refresh while reading modal must NOT close it
  win.Almanac.refresh(newYearNoon + 60000);
  assert.ok(win.document.querySelector(".almanac-modal-backdrop"), "Modal stays open across routine refresh");

  // Closing modal restores focus to trigger button and unpauses overlay flag
  const closeBtn = backdrop.querySelector(".almanac-omikuji-close");
  closeBtn.click();
  assert.equal(win.document.querySelector(".almanac-modal-backdrop"), null);
  assert.equal(win.document.activeElement, btn, "Focus restored to trigger button");
  assert.equal(sakura.isPausedByOverlay(), false, "Overlay pause cleared after modal close");
  sakura.stop();
  win.happyDOM.close();
});

test("Fantasy full-moon WebP renders inside the Moon Info Card only on click, with no background moon", () => {
  const moonWebp = path.join(ROOT, "assets", "moon-full.webp");
  assert.ok(fs.existsSync(moonWebp), "assets/moon-full.webp should exist");
  const sizeKb = fs.statSync(moonWebp).size / 1024;
  assert.ok(sizeKb >= 10 && sizeKb <= 60, `Expected 10-60 KB WebP, got ${sizeKb.toFixed(1)} KB`);

  const win = createAlmanacDom();
  win.Almanac.refresh(Date.parse("2026-12-24T20:00:00+09:00"), { force: true });
  assert.equal(win.document.documentElement.getAttribute("data-moon"), "full");
  assert.equal(win.document.getElementById("almanac-ambient-moon"), null, "No background ambient moon");
  assert.ok(win.document.querySelector(".almanac-stars"), "Sparse night starfield preserved");

  // Clicking the welcome moon icon opens the refined Moon Info Card with the textured WebP moon
  const btn = win.Almanac.createWelcomeMoonButton();
  win.document.getElementById("profile-season-welcome").appendChild(btn);
  btn.click();

  const card = win.document.getElementById("almanac-moon-card");
  assert.ok(card, "Moon Info Card opened");
  assert.ok(card.querySelector('image[href="./assets/moon-full.webp"]'), "Uses textured moon-full.webp inside Moon Info Card");
  assert.ok(card.querySelector("mask#almanac-ambient-moon-mask"), "Uses dynamic SVG phase mask");
  win.happyDOM.close();
});

test("Existing visitor firstVisitMoon is back-calculated from stored firstVisit date", () => {
  const win = createAlmanacDom();
  win.localStorage.setItem(
    "saigyouji-achievements-v1",
    JSON.stringify({ version: 1, firstVisit: "2026-12-11", unlocked: {} })
  );
  // Remove any auto-written almanac entry from initial load and re-run on Dec 24 (Full Moon)
  win.localStorage.removeItem("saigyouji-almanac-v1");
  win.Almanac.ensureFirstVisitMoonStored(Date.parse("2026-12-24T20:00:00+09:00"), false);

  const saved = JSON.parse(win.localStorage.getItem("saigyouji-almanac-v1"));
  const expectedMoon = win.Almanac.computeMoonPhaseForJstDate("2026-12-11");
  assert.equal(saved.firstVisit, "2026-12-11");
  assert.equal(saved.firstVisitMoon, expectedMoon.phaseKey);
  assert.notEqual(saved.firstVisitMoon, "full", "Must not use Dec 24 Full Moon for a Dec 11 first visit");
  win.happyDOM.close();
});

test("Phase 2 A-tier events match configured dates (Hanami, Tanabata, Tsukimi, 115, Pi, 727)", () => {
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2027-04-03T12:00:00+09:00") }).primaryEvent.id, "hanami");
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2027-07-07T20:00:00+09:00") }).primaryEvent.id, "tanabata");
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2027-09-15T20:00:00+09:00") }).primaryEvent.id, "tsukimi");
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2026-09-25T20:00:00+09:00") }).primaryEvent.id, "tsukimi");
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2027-01-15T12:00:00+09:00") }).primaryEvent.id, "day_115");
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2027-03-14T12:00:00+09:00") }).primaryEvent.id, "pi_day");
  assert.equal(Almanac.resolveState({ nowMs: Date.parse("2027-07-27T12:00:00+09:00") }).primaryEvent.id, "day_727");
});

test("Phase 2 terminal easter eggs: 115 Day, Pi Day, and 727 special window", async () => {
  const res115 = await Palette.execTerminalLine("115", { lang: "en", now: Date.parse("2027-01-15T12:00:00+09:00") });
  assert.equal(res115.isError, false);
  assert.ok(res115.lines.some((l) => l.includes("Happy 115 Day.")));

  const resPi = await Palette.execTerminalLine("pi", { lang: "en" });
  assert.equal(resPi.isError, false);
  assert.ok(resPi.lines.some((l) => l.includes("Yuyuko has eaten the pie.")));

  const res727 = await Palette.execTerminalLine("727", { lang: "en", now: Date.parse("2027-07-27T07:27:00+09:00") });
  assert.equal(res727.isError, false);
  assert.ok(res727.lines.some((l) => l.includes("WHEN YOU SEE IT!")));
  assert.ok(res727.lines.some((l) => l.includes("07:27 JST")));
});

test("Tanabata Tanzaku saves wish locally and recalls previous year wish on next Tanabata", () => {
  const win = createAlmanacDom();
  win.AlmanacEffects.saveTanzaku(2026, "愿来年樱花如期而至", "2026-07-07");

  const tana2027 = Date.parse("2027-07-07T21:00:00+09:00");
  win.Almanac.refresh(tana2027, { force: true });
  const btn = win.document.getElementById("almanac-tanabata-btn");
  assert.ok(btn, "Tanabata button mounted");
  btn.click();

  const prev = win.document.querySelector(".almanac-tanzaku-prev-body");
  assert.ok(prev, "Previous year wish recall rendered");
  assert.equal(prev.textContent, "愿来年樱花如期而至");

  const input = win.document.querySelector(".almanac-tanzaku-input");
  input.value = "想去北海道看雪";
  win.document.querySelector(".almanac-ceremony-primary").click();

  const saved = win.AlmanacEffects.readSavedTanzaku(2027);
  assert.equal(saved.wish, "想去北海道看雪");
  win.happyDOM.close();
});

test("Traveler's Journal renders independent 4th Almanac section without rarity or completion denominator", () => {
  const win = createAlmanacDom();
  win.eval(fs.readFileSync(path.join(ROOT, "achievements-data.js"), "utf8"));
  win.eval(fs.readFileSync(path.join(ROOT, "achievements.js"), "utf8"));

  // Visit Hanami 2027 -> quietly recorded in independent saigyouji-almanac-v1, NOT in Secrets
  win.Almanac.refresh(Date.parse("2027-04-03T15:00:00+09:00"), { force: true });
  const journalData = win.Almanac.getJournalData();
  assert.ok(journalData.memories.some((m) => m.eventId === "hanami" && m.year === 2027));
  assert.equal(win.SaigyoujiAchievements.getSummary().unlockedSecrets.length, 0, "Almanac events never pollute Secrets");

  // Export & import round-trip
  const exported = win.Almanac.exportData();
  assert.ok(exported.includes("hanami"));
  assert.equal(win.Almanac.importData(exported), true);

  // Open Journal modal, switch to 4th Almanac primary tab, and verify section renders cleanly
  win.SaigyoujiAchievements.openModal();
  const almTab = win.document.querySelector('.ach-primary-tab[data-page="almanac"]');
  assert.ok(almTab, "Almanac primary tab rendered");
  almTab.click();
  const almSection = win.document.querySelector('.ach-almanac-section[data-section="almanac"]');
  assert.ok(almSection, "Independent 4th Almanac section rendered on Almanac tab");
  assert.ok(almSection.textContent.includes("2027.04.03"));
  assert.ok(almSection.textContent.includes("西行妖花见祭"));
  assert.equal(almSection.querySelector(".ach-secrets-count"), null, "No completion rate / denominator in Almanac");
  win.happyDOM.close();
});

async function requestReset(win) {
  if (!win.JournalBackup) win.eval(fs.readFileSync(path.join(ROOT, "journal-backup.js"), "utf8"));
  if (!win.document.querySelector(".journal-backup[open]")) win.document.getElementById("ach-backup-btn").click();
  await new Promise(resolve => setImmediate(resolve));
  win.document.querySelector("dialog.journal-backup[open] #ach-reset-btn").click();
  await new Promise(resolve => setImmediate(resolve));
}

test("Journal reset supports clearing achievements and Almanac/wishes independently or together", async () => {
  const win = createAlmanacDom();
  win.eval(fs.readFileSync(path.join(ROOT, "achievements-data.js"), "utf8"));
  win.eval(fs.readFileSync(path.join(ROOT, "achievements.js"), "utf8"));

  // Seed both an achievement and a private Tanabata wish
  win.SaigyoujiAchievements.track("theme_change", { theme: "light" });
  win.AlmanacEffects.saveTanzaku(2027, "我的私人七夕愿望", "2027-07-07");
  win.Almanac.recordMemory({ year: 2027, date: "2027-07-07", eventId: "tanabata", note: "我的私人七夕愿望" }, false);

  win.SaigyoujiAchievements.openModal();
  await requestReset(win);

  // Case 1: select only Almanac & wishes
  const achCheck = win.document.getElementById("ach-clear-achievements");
  const almCheck = win.document.getElementById("ach-clear-almanac");
  assert.equal(achCheck.checked, false);
  assert.equal(almCheck.checked, false);
  assert.equal(win.document.getElementById("ach-reset-confirm").disabled, true);
  almCheck.click();
  win.document.getElementById("ach-reset-confirm").click();

  assert.equal(win.AlmanacEffects.readSavedTanzaku(2027), null, "Tanabata wish cleared");
  assert.equal(win.Almanac.getJournalData().memories.length, 0, "Almanac memories cleared");
  win.Almanac.ensureFirstVisitMoonStored(Date.now(), false);
  assert.equal(win.Almanac.getJournalData().firstVisitMoon, null, "Refresh must not recreate the cleared moon");
  assert.equal(win.SaigyoujiAchievements.isUnlocked("day_and_night"), true, "Achievements preserved when unchecked");

  // Case 2: explicitly check both scopes
  win.AlmanacEffects.saveTanzaku(2027, "第二条愿望", "2027-07-07");
  await new Promise(resolve => setImmediate(resolve));
  win.document.querySelector(".journal-backup[open]").close();
  await new Promise(resolve => setImmediate(resolve));
  await requestReset(win);
  win.document.getElementById("ach-clear-achievements").click();
  win.document.getElementById("ach-clear-almanac").click();
  win.document.getElementById("ach-reset-confirm").click();
  assert.equal(win.AlmanacEffects.readSavedTanzaku(2027), null, "Full clear removes Tanabata wishes");
  assert.equal(win.SaigyoujiAchievements.isUnlocked("day_and_night"), false, "Full clear resets achievements");
  win.happyDOM.close();
});

test("Tanabata and Omikuji report honest error message when localStorage write fails", () => {
  const win = createAlmanacDom();
  Object.defineProperty(win, "localStorage", {
    configurable: true,
    value: {
      getItem: () => null,
      setItem: () => { throw new Error("QuotaExceededError"); },
      removeItem: () => {}
    }
  });
  try {
    // 1. Tanabata wish failure
    win.Almanac.refresh(Date.parse("2027-07-07T21:00:00+09:00"), { force: true });
    const tanaBtn = win.document.getElementById("almanac-tanabata-btn");
    tanaBtn.click();
    win.document.querySelector(".almanac-tanzaku-input").value = "测试存储失败";
    win.document.querySelector(".almanac-ceremony-primary").click();
    const tanaNote = win.document.querySelector(".almanac-ceremony-note");
    assert.ok(tanaNote.textContent.includes("暂时无法保存"), "Shows honest Tanabata save failure message");
    assert.ok(tanaBtn.textContent.includes("写下"), "Does not falsely switch button to View");

    // 2. New Year Omikuji failure
    win.Almanac.refresh(Date.parse("2027-01-01T12:00:00+09:00"), { force: true });
    const omiBtn = win.document.getElementById("almanac-omikuji-btn");
    omiBtn.click();
    const omiNote = win.document.querySelector(".almanac-omikuji-meta");
    assert.ok(omiNote.textContent.includes("暂时无法保存"), "Shows honest Omikuji save failure message");
    assert.ok(omiBtn.textContent.includes("抽取"), "Does not falsely switch Omikuji button to View");
  } finally {
    win.happyDOM.close();
  }
});

test("CI guard: Tsukimi lunar date table maintains at least 2 years of runway", () => {
  const tsukimi = AlmanacData.EVENTS.find((e) => e.id === "tsukimi");
  assert.ok(tsukimi && tsukimi.matcher && tsukimi.matcher.dates, "Tsukimi lunar table exists");
  const years = Object.keys(tsukimi.matcher.dates).map(Number).filter(Number.isFinite);
  const maxYear = Math.max(...years);
  const currentJstYear = Almanac.getJstParts(Date.now()).year;
  assert.ok(
    maxYear >= currentJstYear + 2,
    `Tsukimi lunar table only covers through ${maxYear} (need at least ${currentJstYear + 2})`
  );
});

test("Clearing is opt-in and Escape closes only the active dialog", async () => {
  const win = createAlmanacDom();
  for (const name of ["achievements-data", "achievements"]) win.eval(fs.readFileSync(path.join(ROOT, name + ".js"), "utf8"));
  win.SaigyoujiAchievements.openModal();
  await requestReset(win);
  const doc = win.document;
  const panel = doc.querySelector(".journal-clear");
  assert.equal(doc.activeElement.id, "ach-reset-cancel");
  assert.equal(panel.querySelectorAll("input:checked").length, 0);
  assert.equal(panel.querySelectorAll("input").length, 3);
  const key = win.SaigyoujiAchievements.STORAGE_KEY;
  const before = win.localStorage.getItem(key);
  doc.getElementById("ach-clear-achievements").click();
  doc.activeElement.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(win.localStorage.getItem(key), before);
  assert.equal(panel.open, false);
  assert.equal(doc.activeElement.id, "ach-reset-btn");
  assert.ok(doc.querySelector(".journal-backup[open]"));
  assert.equal(doc.getElementById("achievements-modal").hidden, false);
  win.happyDOM.close();
});

test("Moon Info Card flips upward when anchor is near bottom of viewport", () => {
  const win = createAlmanacDom();
  win.innerHeight = 500;
  win.Almanac.refresh(Date.parse("2026-12-24T20:00:00+09:00"), { force: true });
  const btn = win.Almanac.createWelcomeMoonButton();
  btn.getBoundingClientRect = () => ({ left: 200, top: 440, bottom: 464, width: 24, height: 24 });
  win.document.getElementById("profile-season-welcome").appendChild(btn);
  btn.click();

  const card = win.document.getElementById("almanac-moon-card");
  assert.ok(card, "Moon card opened");
  const topPx = parseInt(card.style.top, 10);
  assert.ok(topPx < 440, `Expected card to flip above anchor (top < 440), got ${topPx}`);
  win.happyDOM.close();
});

test("Secret 'other_side_moon' unlocks by observing today's moon and rotating Moon of First Encounter (keyboard & drag)", () => {
  const win = createAlmanacDom();
  win.eval(fs.readFileSync(path.join(ROOT, "achievements-data.js"), "utf8"));
  win.eval(fs.readFileSync(path.join(ROOT, "achievements.js"), "utf8"));

  assert.equal(win.SaigyoujiAchievements.isUnlocked("other_side_moon"), false);

  // Step 1: Observe today's moon via homepage welcome moon button
  win.Almanac.refresh(Date.parse("2026-12-24T20:00:00+09:00"), { force: true });
  const todayBtn = win.Almanac.createWelcomeMoonButton();
  win.document.getElementById("profile-season-welcome").appendChild(todayBtn);
  todayBtn.click();
  assert.equal(win.SaigyoujiAchievements.isUnlocked("other_side_moon"), false, "Not unlocked until far side is revealed");

  // Step 2: Open Journal -> Almanac tab -> rotate Moon of First Encounter via keyboard ArrowRight
  win.SaigyoujiAchievements.openModal();
  win.document.querySelector('.ach-primary-tab[data-page="almanac"]').click();
  const firstMoonBtn = win.document.getElementById("almanac-firstmoon-btn");
  assert.ok(firstMoonBtn, "Interactive Moon of First Encounter button rendered");

  firstMoonBtn.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  assert.ok(firstMoonBtn.classList.contains("is-farside"), "Moon rotated to far side");
  const img = firstMoonBtn.querySelector("image.almanac-moon-texture");
  assert.equal(img.getAttribute("href"), "./assets/moon-farside.webp", "Swaps on-demand to real lunar far-side WebP");
  const whisper = win.document.querySelector(".ach-almanac-farside-whisper");
  assert.equal(whisper.hidden, false, "Far-side whisper revealed");
  assert.ok(whisper.textContent.includes("无法直接看见"));

  // Repeated keydown event must be ignored
  firstMoonBtn.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowRight", repeat: true, bubbles: true }));
  assert.ok(firstMoonBtn.classList.contains("is-farside"), "Repeated keydown ignored");

  // Flipping back to near side hides whisper and restores near-side texture
  firstMoonBtn.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  assert.equal(firstMoonBtn.classList.contains("is-farside"), false, "Flipped back to near side");
  assert.equal(whisper.hidden, true, "Whisper hidden when flipped back to near side");
  assert.equal(img.getAttribute("href"), "./assets/moon-full.webp", "Restored near-side texture");

  assert.equal(win.SaigyoujiAchievements.isUnlocked("other_side_moon"), true, "Unlocked '向こう側の月' secret");
  const secretDef = require("../achievements-data.js").SECRETS.find((s) => s.id === "other_side_moon");
  assert.deepEqual(secretDef.title, { en: "向こう側の月", zh: "向こう側の月", ja: "向こう側の月" });
  const farWebp = path.join(ROOT, "assets", "moon-farside.webp");
  assert.ok(fs.existsSync(farWebp) && fs.statSync(farWebp).size / 1024 <= 60, "moon-farside.webp exists and <= 60 KB");
  win.happyDOM.close();
});

test("Toggling notifications while reset confirmation is open preserves unchecked clear-scope boxes", async () => {
  const win = createAlmanacDom();
  win.eval(fs.readFileSync(path.join(ROOT, "achievements-data.js"), "utf8"));
  win.eval(fs.readFileSync(path.join(ROOT, "achievements.js"), "utf8"));

  win.SaigyoujiAchievements.openModal();
  await requestReset(win);
  const achCheck = win.document.getElementById("ach-clear-achievements");
  win.document.getElementById("ach-clear-almanac").click();

  // Toggle Unlock Notifications switch -> re-renders modal
  win.document.getElementById("ach-toast-switch").click();
  assert.equal(win.document.getElementById("ach-clear-achievements").checked, false, "Unchecked achievements scope preserved across re-render");
  assert.equal(win.document.getElementById("ach-clear-almanac").checked, true, "Almanac scope preserved");
  win.happyDOM.close();
});
