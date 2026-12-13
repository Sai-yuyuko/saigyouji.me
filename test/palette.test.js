const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { COMMANDS, PRESET_FAQS, matchCommands } = require("../palette.js");

function loadBrowserData(filename, globalName) {
  const code = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window[globalName];
}

test("every command defines id, trilingual titles, and search keywords", () => {
  assert.ok(Array.isArray(COMMANDS) && COMMANDS.length > 0);
  for (const cmd of COMMANDS) {
    assert.ok(typeof cmd.id === "string" && cmd.id.length > 0, "missing id");
    assert.ok(cmd.title && cmd.title.en && cmd.title.zh && cmd.title.ja, `missing trilingual title for ${cmd.id}`);
    assert.ok(Array.isArray(cmd.keywords) && cmd.keywords.length > 0, `missing keywords for ${cmd.id}`);
    assert.equal(typeof cmd.run, "function", `missing run handler for ${cmd.id}`);
  }
});

test("devOnly commands stay hidden until developer mode is unlocked", () => {
  const locked = matchCommands(COMMANDS, "", false);
  const unlocked = matchCommands(COMMANDS, "", true);

  assert.equal(locked.some((c) => c.devOnly), false);
  assert.equal(unlocked.some((c) => c.devOnly), true);
  assert.ok(unlocked.length > locked.length);
});

test("trilingual fuzzy search matches EN, ZH, and JA keywords", () => {
  const en = matchCommands(COMMANDS, "theme", false);
  const zh = matchCommands(COMMANDS, "主题", false);
  const ja = matchCommands(COMMANDS, "テーマ", false);

  assert.ok(en.some((c) => c.id === "toggle-theme"));
  assert.ok(zh.some((c) => c.id === "toggle-theme"));
  assert.ok(ja.some((c) => c.id === "toggle-theme"));
});

test("multi-token query filters developer commands accurately", () => {
  const locked = matchCommands(COMMANDS, "api status", false);
  const unlocked = matchCommands(COMMANDS, "api status", true);

  assert.equal(locked.length, 0);
  assert.ok(unlocked.some((c) => c.id === "dev-api-status"));
});

test("unmatched query returns empty array", () => {
  const res = matchCommands(COMMANDS, "zzzz-nonexistent-command", true);
  assert.deepEqual(res, []);
});

test("every preset FAQ defines id, trilingual question, and trilingual answer", () => {
  assert.ok(Array.isArray(PRESET_FAQS) && PRESET_FAQS.length >= 6);
  for (const faq of PRESET_FAQS) {
    assert.ok(typeof faq.id === "string" && faq.id.length > 0);
    assert.ok(faq.question && faq.question.en && faq.question.zh && faq.question.ja, `missing FAQ question for ${faq.id}`);
    assert.ok(faq.answer && faq.answer.en && faq.answer.zh && faq.answer.ja, `missing FAQ answer for ${faq.id}`);
    if (faq.link && faq.link.path) {
      assert.ok(fs.existsSync(path.join(__dirname, "..", faq.link.path)), `broken FAQ internal link: ${faq.link.path}`);
    }
    if (Array.isArray(faq.links)) {
      for (const item of faq.links) {
        assert.ok(item.label && item.label.en && item.label.zh && item.label.ja, `missing FAQ link label for ${faq.id}`);
        if (item.path) {
          assert.ok(fs.existsSync(path.join(__dirname, "..", item.path)), `broken FAQ internal link: ${item.path}`);
        }
      }
    }
  }
});

test("preset FAQ counts stay in sync with projects-data.js, arcade-data.js, and travel-data.js", () => {
  const projectsData = loadBrowserData("projects-data.js", "PROJECTS_DATA");
  const arcadeData = loadBrowserData("arcade-data.js", "ARCADE_DATA");
  const travelData = loadBrowserData("travel-data.js", "TRAVEL_DATA");

  const worksCount = String(projectsData.projects.length);
  const gamesCount = String(arcadeData.games.length);
  const visitedCount = String(Object.keys(travelData.visited).length);

  const byId = Object.fromEntries(PRESET_FAQS.map((f) => [f.id, f]));
  for (const lang of ["en", "zh", "ja"]) {
    assert.ok(byId.works.answer[lang].includes(worksCount), `works FAQ (${lang}) out of sync with ${worksCount}`);
    assert.ok(byId.rhythm.answer[lang].includes(gamesCount), `rhythm FAQ (${lang}) out of sync with ${gamesCount}`);
    assert.ok(byId.angya.answer[lang].includes(visitedCount), `angya FAQ (${lang}) out of sync with ${visitedCount}`);
  }
});
