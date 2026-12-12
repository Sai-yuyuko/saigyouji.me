const test = require("node:test");
const assert = require("node:assert/strict");
const { COMMANDS, PRESET_FAQS, matchCommands } = require("../palette.js");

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
  }
});
