"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Window } = require("happy-dom");
const { createStore } = require("../journal-backup.js");
const ach = require("../achievements.js");
const almanac = require("../almanac.js");
const data = require("../achievements-data.js");
const events = require("../almanac-data.js");
const keys = [ach.STORAGE_KEY, almanac.ALMANAC_STORAGE_KEY, ach.RHYTHM_RECORD_KEY];
const credentialKey = "saigyouji-recollection-cred-v1";
function setup(todayStr = "2026-12-16") {
  const storage = ach.createMemoryStorage();
  const engine = ach.createEngine({ storage, data });
  const store = createStore({ storage, keys, credentialKey, preview: () => false, data, events, almanac, state: engine.getState,
    visited: () => 15, today: () => todayStr, sanitize: ach.sanitizeState,
    qualifiesForUltimate: engine.qualifiesForUltimate,
    merge: ach.mergeStates, validScore: ach.isValidRhythmRecord });
  const a = engine.getState();
  a.firstVisit = "2026-07-07";
  a.resetEpoch = 5;
  a.progress.photos = ["1", "2", "3", "4", "5", "6"];
  a.progress.memoryFragments = ["origin"];
  a.progress.pageSeq = ["home"];
  a.prefs.toasts = false;
  const journal = { version: 1, firstVisit: a.firstVisit, firstVisitMoonDate: a.firstVisit,
    firstVisitMoon: "full", tanzaku: { 2026: { wish: "do not disclose", writtenAt: a.firstVisit } },
    omikuji: { 2026: { fortuneId: "kichi", drawnAt: "2026-01-01" } },
    memories: [{ year: 2026, date: a.firstVisit, eventId: "tanabata", moonPhase: "full", note: "do not disclose" }] };
  [a, journal, { score: 45000, maxCombo: 32 }].forEach((v, i) => storage.setItem(keys[i], JSON.stringify(v)));
  const local = store.read();
  const file = JSON.parse(store.encode(local));
  return { local, engine, storage, store, file, decode: () => store.decode(JSON.stringify(file)) };
}

test("all seven clear combinations are isolated, including story data, scores and settings", () => {
  for (let mask = 1; mask < 8; mask++) {
    const { storage, local, store } = setup();
    const achievements = Boolean(mask & 1), almanac = Boolean(mask & 2), rhythm = Boolean(mask & 4);
    storage.setItem(credentialKey, "cached letters and receipts");
    storage.setItem("saigyouji-rhythm-latency", "settings");
    assert.throws(() => store.clear(local, {}), /stale/);
    store.clear(local, { achievements, almanac, rhythm });
    const after = store.read();
    assert.equal(after.raw[0] !== local.raw[0], achievements);
    assert.equal(after.raw[1] !== local.raw[1], almanac);
    assert.equal(after.raw[2] === null, rhythm);
    assert.equal(after.a.progress.photos.length, achievements ? 0 : 6);
    assert.equal(after.a.firstVisit, achievements && almanac ? "2026-12-16" : local.a.firstVisit);
    assert.equal(after.a.prefs.toasts, false);
    assert.equal(storage.getItem(credentialKey), achievements ? null : "cached letters and receipts");
    assert.equal(storage.getItem("saigyouji-rhythm-latency"), "settings");
    assert.equal(after.journal.memories.length, almanac ? 0 : 1);
    assert.equal(after.journal.firstVisitMoonCleared === true, almanac);
    if (almanac) {
      assert.doesNotMatch(after.raw[1], /do not disclose/);
      const restore = store.plan(after, store.decode(store.encode(after)), true);
      assert.equal(restore.journal.firstVisitMoon, null);
    }
  }
});

test("clear rolls back journal, score and cached letter if the achievement write fails", () => {
  const { storage, local, store } = setup();
  storage.setItem(credentialKey, "old letter");
  const write = storage.setItem.bind(storage);
  storage.setItem = (k, v) => {
    if (k === keys[0]) throw Error("quota");
    write(k, v);
  };
  const scopes = { achievements: true, almanac: true, rhythm: true };
  assert.throws(() => store.clear(local, scopes), /failed/);
  assert.deepEqual(store.read().raw, local.raw);
  assert.equal(storage.getItem(credentialKey), "old letter");
  write(keys[1], "{}");
  assert.throws(() => store.clear(local, scopes), /stale/);
  assert.equal(storage.getItem(keys[1]), "{}");
});

test("backup omits both wish copies, receipts, game settings and transient sequences", () => {
  const { storage, store, local } = setup();
  storage.setItem("saigyouji-recollection-cred-v1", "private");
  const text = store.encode(local, false, false);
  assert.doesNotMatch(text, /do not disclose|private|tanzaku|resetEpoch|pageSeq|prefs|rhythm|note/);
  const next = store.plan(local, store.decode(text), true);
  assert.deepEqual(next.journal.tanzaku, local.journal.tanzaku);
  assert.deepEqual(next.score, local.score);
  assert.equal(next.journal.memories[0].note, "do not disclose");
});

test("merge reconciles dates, cumulative awards, moon, records and imported fragments without granting story access", () => {
  const { local, file, decode, store, engine } = setup();
  const a = file.data.achievements;
  a.firstVisit = "2025-01-01";
  a.progress.photos = ["6", "7", "8", "9", "10"];
  a.progress.memoryFragments = ["origin","creation","journey","time","melody"];
  file.data.almanac.firstVisitMoon = "new";
  file.data.rhythm = { score: 40000, maxCombo: 40 };
  const result = store.plan(local, decode());
  assert.deepEqual(result.score, { score: 45000, maxCombo: 40 });
  assert.equal(result.journal.firstVisitMoon, "new");
  assert.equal(result.journal.firstVisitMoonDate, a.firstVisit);
  assert.equal(result.a.progress.photos.length, 10);
  assert.equal(result.a.unlocked.scenery_collector, "2026-12-16");
  assert.deepEqual(result.a.progress.pageSeq, []);
  assert.equal(result.a.resetEpoch, 6);
  store.commit(local, result, {});
  engine.syncFromStorage();
  assert.equal(engine.getState().prefs.toasts, false);
  assert.equal(engine.getQueueLength(), 0);
  assert.deepEqual(engine.getMemoryState().collected, ["origin"]);
  assert.equal(engine.getMemoryState().complete, false);
  assert.equal(engine.getState().progress.archivedFragments.length, 4);
  const reexport = store.decode(store.encode(store.read()));
  assert.equal(reexport.a.progress.memoryFragments.length, 5);
  assert.equal(store.plan(store.read(), reexport).journal.memories.length, 1);
});

test("conflicts must be resolved independently and notes follow the chosen wish", () => {
  const { local, file, decode, store } = setup();
  file.data.almanac.tanzaku[2026].wish = "another wish";
  file.data.almanac.omikuji[2026].fortuneId = "daikichi";
  const incoming = decode();
  const pending = store.plan(local, incoming);
  assert.equal(pending.conflicts.length, 2);
  assert.throws(() => store.commit(local, pending, {}), /conflict/);
  const choices = { "tanzaku/2026": "file", "omikuji/2026": "local" };
  store.commit(local, store.plan(local, incoming, false, choices), choices);
  assert.equal(store.read().journal.memories[0].note, "another wish");
  assert.equal(store.read().journal.omikuji[2026].fortuneId, "kichi");
});

test("preview cannot clobber newer records and a failed third write restores both earlier writes", () => {
  const { storage, local, file, decode, store } = setup();
  file.data.almanac.memories = [];
  file.data.achievements.progress.photos = [];
  file.data.rhythm.score = 500;
  const result = store.plan(local, decode(), true);
  assert.equal(result.a.progress.photos.length, 0);
  const put = storage.setItem.bind(storage);
  storage.setItem = (k, v) => { if (k === keys[0]) throw Error("quota"); put(k,v); };
  assert.throws(() => store.commit(local, result, {}), /failed/);
  assert.deepEqual(store.read().raw, local.raw);
  put(keys[2], "{}");
  assert.throws(() => store.commit(local, result, {}), /stale/);
  assert.equal(storage.getItem(keys[2]), "{}");
});

test("reject invalid versions, impossible calendar dates, unknown IDs and malformed records", () => {
  const { store, file } = setup();
  assert.throws(() => store.decode("{"), /invalid/);
  for (const mutate of [
    f => f.schemaVersion = 99,
    f => f.data.achievements.firstVisit = "2026-02-30",
    f => f.data.achievements.unlocked.unknown = null,
    f => f.data.achievements.progress.prefectures = [48],
    f => f.data.almanac.tanzaku[2026].wish = "x".repeat(161),
    f => f.data.almanac.memories[0].eventId = "unknown",
    f => f.data.rhythm.score = 999999
  ]) {
    const copy = structuredClone(file);
    mutate(copy);
    assert.throws(() => store.decode(JSON.stringify(copy)));
  }
});

test("export downloads readable JSON without unchecked fields or credentials", async t => {
  const w = new Window({ url: "https://saigyouji.me/" });
  t.after(() => w.close());
  const doc = w.document;
  for (const file of ["almanac-data", "almanac", "achievements-data", "achievements", "journal-backup"]) {
    w.eval(fs.readFileSync(path.join(__dirname, "..", file + ".js"), "utf8"));
  }
  const browserToday = w.SaigyoujiAchievements.getState().firstVisit;
  const { local, store } = setup(browserToday);
  w.localStorage.setItem(keys[1], local.raw[1]);
  w.localStorage.setItem(keys[2], local.raw[2]);
  w.localStorage.setItem("saigyouji-recollection-cred-v1", JSON.stringify({ visitorId: "private_id_123" }));
  let blob, filename;
  w.URL.createObjectURL = file => { blob = file; return "blob:local"; };
  w.HTMLAnchorElement.prototype.click = function () { filename = this.download; };
  w.SaigyoujiAchievements.openModal();
  doc.querySelector("#ach-backup-btn").click();
  await new Promise(resolve => setImmediate(resolve));
  const dialog = doc.querySelector(".journal-backup");
  for (const box of dialog.querySelectorAll('input[type="checkbox"]')) box.click();
  let release, revoked, ready;
  const downloaded = new Promise(resolve => { ready = resolve; });
  const timer = w.setTimeout;
  w.setTimeout = (fn, delay, ...args) => {
    if (delay === 30000) { release = fn; ready(); return 1; }
    return timer.call(w, fn, delay, ...args);
  };
  w.URL.revokeObjectURL = url => { revoked = url; };
  dialog.querySelector("#ach-reset-btn").click();
  const panel = doc.querySelector(".journal-clear[open]");
  panel.querySelector("#ach-clear-rhythm").click();
  panel.querySelector("#ach-export-before-clear").click();
  assert.equal(w.localStorage.getItem(keys[2]), local.raw[2]);
  assert.ok(panel.open);
  await downloaded;
  w.setTimeout = timer;
  release();
  assert.equal(revoked, "blob:local");
  assert.match(filename, /^Hakugyokurou-Journal-\d{4}-\d{2}-\d{2}\.json$/);
  const text = await blob.text();
  assert.doesNotMatch(text, /private_id_123|do not disclose|tanzaku|rhythm/);
  assert.equal(store.decode(text).journal.memories.length, 1);
  panel.querySelector("#ach-reset-confirm").click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(w.localStorage.getItem(keys[2]), null);
  assert.ok(dialog.open);
  assert.equal(dialog.querySelector("table").textContent.includes("45000"), false);
  assert.equal(doc.querySelector(".journal-clear"), null);
});

test("journal opens local backup dialog in all three languages, previews changes before overwrite", async t => {
  const w = new Window({ url: "https://saigyouji.me/" });
  t.after(() => w.close());
  const doc = w.document;
  const load = name => w.eval(fs.readFileSync(path.join(__dirname, "..", name + ".js"), "utf8"));
  for (const name of ["almanac-data", "almanac", "achievements-data", "achievements", "journal-backup"]) load(name);
  const api = w.SaigyoujiAchievements;
  for (const [lang, title] of [["en","Journal backup"], ["ja","旅人手帳のデータ管理"], ["zh-CN","旅人手帐 · 存档管理"]]) {
    doc.documentElement.lang = lang;
    await new Promise(resolve => setImmediate(resolve));
    api.openModal();
    doc.querySelector("#ach-backup-btn").click();
    await new Promise(resolve => setImmediate(resolve));
    const dlg = doc.querySelector("dialog.journal-backup");
    assert.ok(dlg?.open, doc.querySelector("#ach-backup-btn").textContent);
    assert.equal(dlg.querySelector("h2").textContent, title);
    if (lang === "zh-CN") {
      const input = dlg.querySelector('input[type="file"]');
      const file = setup().file;
      const before = w.localStorage.getItem(keys[0]);
      Object.defineProperty(input, "files", { value: [{ size: 2200, text: async () => JSON.stringify(file) }] });
      input.dispatchEvent(new w.Event("change"));
      await new Promise(resolve => setImmediate(resolve));
      const select = dlg.querySelector("select");
      assert.ok(select, dlg.textContent);
      select.selectedIndex = 1;
      select.dispatchEvent(new w.Event("change"));
      const apply = dlg.querySelector("section button");
      assert.equal(apply.disabled, true);
      assert.equal(w.localStorage.getItem(keys[0]), before);
      dlg.querySelector("section input").click();
      assert.equal(apply.disabled, false);
      apply.click();
      assert.match(dlg.textContent, /手帐已恢复/);
      assert.equal(api.getState().firstVisit, "2026-07-07");
      assert.equal(api.getMemoryState().complete, false);
    }
    dlg.close();
    await new Promise(resolve => setImmediate(resolve));
    api.closeModal();
  }
});

test("journal file verifies SHA-256 before preview, accepting older unsigned files", async () => {
  const { store, local, file } = setup();
  file.siteVersion = "2.2.0";
  assert.ok(await store.decodeFile(JSON.stringify(file)));
  const signed = JSON.parse(await store.encodeFile(local));
  assert.match(signed.sha256, /^[a-f0-9]{64}$/);
  assert.ok(await store.decodeFile(JSON.stringify(signed)));
  signed.data.achievements.firstVisit = "2026-07-06";
  await assert.rejects(store.decodeFile(JSON.stringify(signed)), /corrupt/);
  signed.sha256 = null;
  await assert.rejects(store.decodeFile(JSON.stringify(signed)), /corrupt/);
});

test("legacy files, validation and merged summer kitchen progress", () => {
  const {file, local, store, decode} = setup();
  const p = file.data.achievements.progress;
  delete p.recipes;
  delete p.summerRecipes;
  assert.deepEqual(decode().a.progress.recipes, []);
  p.recipes = ["unknown"];
  assert.throws(decode);
  p.recipes = p.summerRecipes = ["yakitori"];
  local.a.progress.recipes = local.a.progress.summerRecipes = ["yakisoba"];
  const merged = store.plan(local, decode()).a;
  assert.equal(merged.unlocked.summer_stall, "2026-12-16");
  assert.deepEqual(merged.progress.recipes, ["yakisoba","yakitori"]);
});
test("anomaly history survives backup and older files remain readable", () => {
  const {local, store, file, decode} = setup();
  const p = file.data.achievements.progress;
  p.anomalyDays = ["2026-07-07", "2026-07-10"];
  p.kitchenVisited = true;
  const merged = store.plan(local, decode()).a.progress;
  assert.deepEqual(merged.anomalyDays, p.anomalyDays);
  assert.equal(merged.kitchenVisited, true);
  delete p.anomalyDays;
  delete p.kitchenVisited;
  assert.doesNotThrow(() => store.plan(local, decode()));
});

test("cross-timezone backup exported one calendar day ahead imports cleanly while far-future dates are rejected", () => {
  const { local, store, file, decode } = setup("2026-12-16");
  file.data.achievements.progress.anomalyDays = ["2026-12-15", "2026-12-17"];
  const decoded = decode();
  assert.deepEqual(decoded.a.progress.anomalyDays, ["2026-12-15", "2026-12-17"]);
  assert.deepEqual(store.plan(local, decoded).a.progress.anomalyDays, ["2026-12-15", "2026-12-17"]);
  file.data.achievements.progress.anomalyDays = ["2027-12-31"];
  assert.throws(decode, /invalid/);
});
