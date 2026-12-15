const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {
  COMMANDS,
  PRESET_FAQS,
  matchCommands,
  TERMINAL_COMMANDS,
  TERMINAL_WORKS_FALLBACK,
  TERMINAL_ANGYA_CLEARED_FALLBACK,
  TERMINAL_VIRTUAL_FILES,
  SUDO_LINES,
  formatDeployedTime,
  formatSiteUptime,
  parseTerminalLine,
  suggestTerminalCommand,
  execTerminalLine,
  completeTerminalInput
} = require("../palette.js");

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

test("terminal entry stays hidden in command palette until developer mode is unlocked", () => {
  const locked = matchCommands(COMMANDS, "terminal", false);
  const unlocked = matchCommands(COMMANDS, "terminal", true);

  assert.equal(locked.some((c) => c.id === "dev-terminal"), false);
  assert.equal(unlocked.some((c) => c.id === "dev-terminal"), true);
});

test("every terminal command defines name, trilingual help, and run handler", () => {
  const visible = TERMINAL_COMMANDS.filter((c) => !c.hidden);
  const expectedVisible = ["help", "whoami", "ls", "status", "version", "cat", "ping", "sakura", "theme", "season", "moon", "almanac", "date", "lang", "play", "clear", "exit", "neofetch", "achievements"];
  assert.deepEqual(visible.map((c) => c.name), expectedVisible);
  assert.ok(TERMINAL_COMMANDS.some((c) => c.name === "event" && c.hidden === true));
  assert.ok(TERMINAL_COMMANDS.some((c) => c.name === "sudo" && c.hidden === true));
  assert.ok(TERMINAL_COMMANDS.some((c) => c.name === "neofetch" && !c.hidden));

  for (const cmd of TERMINAL_COMMANDS) {
    assert.ok(typeof cmd.name === "string" && cmd.name.length > 0);
    assert.ok(cmd.help && cmd.help.en && cmd.help.zh && cmd.help.ja, `missing trilingual help for ${cmd.name}`);
    assert.equal(typeof cmd.run, "function", `missing run handler for ${cmd.name}`);
  }
});

test("play completes and launches from the terminal in the current language", async () => {
  assert.equal(completeTerminalInput("pl").value, "play");
  const calls = [];
  const ctx = { lang: "ja", play: lang => calls.push(lang) };
  await execTerminalLine("help", ctx);
  assert.deepEqual(calls, []);
  const result = await execTerminalLine(" PLAY ", ctx);
  assert.equal(result.isError, false);
  assert.deepEqual(calls, ["ja"]);
  const failure = await execTerminalLine("play", {
    lang: "zh", play() { throw new Error("offline"); }
  });
  assert.equal(failure.isError, true);
  assert.match(failure.lines[0], /加载失败/);
});

test("parseTerminalLine handles empty input, extra whitespace, and uppercase commands", () => {
  assert.deepEqual(parseTerminalLine(""), { name: "", args: [], raw: "" });
  assert.deepEqual(parseTerminalLine("   \t  "), { name: "", args: [], raw: "" });
  assert.deepEqual(parseTerminalLine("  LS   works  "), { name: "ls", args: ["works"], raw: "LS   works" });
  assert.deepEqual(parseTerminalLine("WHOAMI"), { name: "whoami", args: [], raw: "WHOAMI" });
});

test("execTerminalLine handles empty, unknown, case-insensitive, and trilingual commands", async () => {
  const emptyRes = await execTerminalLine("   ");
  assert.equal(emptyRes.empty, true);
  assert.deepEqual(emptyRes.lines, []);

  for (const lang of ["en", "zh", "ja"]) {
    const unknown = await execTerminalLine("nonexistent-cmd", { lang });
    assert.equal(unknown.isError, true);
    assert.equal(unknown.lines.length, 1);
    assert.ok(unknown.lines[0].includes("nonexistent-cmd"));

    const visibleCount = TERMINAL_COMMANDS.filter((c) => !c.hidden).length;
    const helpRes = await execTerminalLine("  HELP  ", { lang });
    assert.equal(helpRes.isError, false);
    assert.equal(helpRes.lines.length, visibleCount);
    assert.ok(helpRes.lines.some((l) => l.startsWith("status")));
    assert.equal(helpRes.lines.some((l) => l.startsWith("sudo")), false);
  }

  const aliasHelp = await execTerminalLine("?", { lang: "en" });
  assert.equal(aliasHelp.isError, false);
  assert.equal(aliasHelp.lines.length, TERMINAL_COMMANDS.filter((c) => !c.hidden).length);

  const whoamiZh = await execTerminalLine("whoami", { lang: "zh" });
  assert.equal(whoamiZh.isError, false);
  assert.ok(whoamiZh.lines.some((l) => l.includes("Saigyouji UUZ")));
});

test("ls command lists works and stays in sync with projects-data.js", async () => {
  const projectsData = loadBrowserData("projects-data.js", "PROJECTS_DATA");
  assert.deepEqual(
    TERMINAL_WORKS_FALLBACK.map((w) => ({ id: w.id, name: w.name, language: w.language })),
    Array.from(projectsData.projects, (p) => ({ id: p.id, name: p.name, language: p.language }))
  );

  const rootLs = await execTerminalLine("ls", { lang: "en" });
  assert.equal(rootLs.isError, false);
  assert.ok(rootLs.lines[0].includes("ls works"));

  const worksLs = await execTerminalLine("ls WORKS", { lang: "en" });
  assert.equal(worksLs.isError, false);
  assert.equal(worksLs.lines.length, projectsData.projects.length);
  assert.ok(worksLs.lines.some((l) => l.includes("vrchat-whisper-osc")));

  const badLs = await execTerminalLine("ls /secret", { lang: "ja" });
  assert.equal(badLs.isError, true);
  assert.ok(badLs.lines[0].includes("/secret"));
});

test("clear and exit invoke context callbacks", async () => {
  let cleared = false;
  let closed = false;

  const clearRes = await execTerminalLine("clear", { clear: () => { cleared = true; } });
  assert.equal(cleared, true);
  assert.deepEqual(clearRes.lines, []);

  const exitRes = await execTerminalLine("quit", { close: () => { closed = true; } });
  assert.equal(closed, true);
  assert.deepEqual(exitRes.lines, []);
});

test("async status and version commands format success and handle timeout/HTTP/network errors", async () => {
  const okStatus = await execTerminalLine("status", {
    lang: "en",
    fetch: async () => ({ ok: true, json: async () => ({ mode: "coding", online: true }) })
  });
  assert.equal(okStatus.isError, false);
  assert.ok(okStatus.lines.join("\n").includes('"mode": "coding"'));

  const okVersion = await execTerminalLine("version", {
    lang: "en",
    fetch: async () => ({ ok: true, json: async () => ({ commit: "abc1234", deployedAt: "2026-12-13" }) })
  });
  assert.equal(okVersion.isError, false);
  assert.ok(okVersion.lines.some((l) => l.includes("commit") && l.includes("abc1234")));

  const httpErr = await execTerminalLine("status", {
    lang: "zh",
    fetch: async () => ({ ok: false, status: 503 })
  });
  assert.equal(httpErr.isError, true);
  assert.ok(httpErr.lines[0].includes("HTTP 503"));

  const timeoutErr = await execTerminalLine("version", {
    lang: "en",
    fetch: async () => {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    }
  });
  assert.equal(timeoutErr.isError, true);
  assert.ok(timeoutErr.lines[0].toLowerCase().includes("timed out"));

  const netErr = await execTerminalLine("status", {
    lang: "ja",
    fetch: async () => { throw new Error("network down"); }
  });
  assert.equal(netErr.isError, true);
  assert.ok(netErr.lines[0].length > 0);
});

test("completeTerminalInput supports command and argument completion", () => {
  assert.equal(completeTerminalInput("wh").value, "whoami");
  assert.equal(completeTerminalInput("ls").value, "ls ");
  assert.equal(completeTerminalInput("ls w").value, "ls works");
  assert.equal(completeTerminalInput("cat n").value, "cat now");
  assert.equal(completeTerminalInput("theme d").value, "theme dark");
  assert.equal(completeTerminalInput("lang j").value, "lang ja");
  assert.equal(completeTerminalInput("achiev").value, "achievements ");
  assert.equal(completeTerminalInput("achievements l").value, "achievements list");
  assert.equal(completeTerminalInput("achievements o").value, "achievements open");
  assert.deepEqual(completeTerminalInput("zzz").candidates, []);
});

test("cat reads virtual files (now and hidden /etc/shiroyuki) in all languages", async () => {
  for (const key of ["now", "/etc/shiroyuki"]) {
    const file = TERMINAL_VIRTUAL_FILES[key];
    assert.ok(file && file.en.length && file.zh.length && file.ja.length, `missing trilingual virtual file: ${key}`);
  }

  const nowRes = await execTerminalLine("cat ./now", { lang: "zh" });
  assert.equal(nowRes.isError, false);
  assert.ok(nowRes.lines[0].includes("now"));

  const secretRes = await execTerminalLine("cat /etc/shiroyuki", { lang: "ja" });
  assert.equal(secretRes.isError, false);
  assert.ok(secretRes.lines.some((l) => l.includes("/etc/shiroyuki")));

  const missingRes = await execTerminalLine("cat /etc/passwd", { lang: "en" });
  assert.equal(missingRes.isError, true);
  assert.ok(missingRes.lines[0].includes("/etc/passwd"));
});

test("ping measures RTT latency and handles errors gracefully", async () => {
  let tick = 100;
  const okPing = await execTerminalLine("ping", {
    lang: "en",
    perfNow: () => { tick += 42; return tick; },
    fetch: async () => ({ ok: true, status: 200 })
  });
  assert.equal(okPing.isError, false);
  assert.ok(okPing.lines.some((l) => l.includes("rtt=42 ms")));

  const failPing = await execTerminalLine("ping", {
    lang: "zh",
    fetch: async () => {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    }
  });
  assert.equal(failPing.isError, true);
  assert.ok(failPing.lines[0].includes("超时"));
});

test("sakura, theme, and lang commands reuse site actions and respect reduced motion", async () => {
  let stormCount = 0;
  const stormOk = await execTerminalLine("sakura", {
    lang: "zh",
    reducedMotion: false,
    triggerSakura: () => { stormCount += 1; }
  });
  assert.equal(stormOk.isError, false);
  assert.equal(stormCount, 1);

  const stormSkipped = await execTerminalLine("sakura", {
    lang: "en",
    reducedMotion: true,
    triggerSakura: () => { stormCount += 1; }
  });
  assert.equal(stormSkipped.isError, false);
  assert.equal(stormCount, 1);
  assert.ok(stormSkipped.lines[0].toLowerCase().includes("reduced motion"));

  let activeTheme = "dark";
  const themeRes = await execTerminalLine("theme light", {
    lang: "en",
    theme: activeTheme,
    setTheme: (next) => { activeTheme = next; }
  });
  assert.equal(themeRes.isError, false);
  assert.equal(activeTheme, "light");
  assert.ok(themeRes.lines[0].includes("Light"));

  const badTheme = await execTerminalLine("theme neon", { lang: "en" });
  assert.equal(badTheme.isError, true);

  let activeLang = "en";
  let refreshedLang = "";
  const langRes = await execTerminalLine("lang ja", {
    lang: activeLang,
    setLang: (next) => { activeLang = next; },
    refreshUi: (next) => { refreshedLang = next; }
  });
  assert.equal(langRes.isError, false);
  assert.equal(activeLang, "ja");
  assert.equal(refreshedLang, "ja");
  assert.ok(langRes.lines[0].includes("日本語"));

  const badLang = await execTerminalLine("lang fr", { lang: "en" });
  assert.equal(badLang.isError, true);

  // Season terminal command & completion
  assert.equal(completeTerminalInput("sea").value, "season ");
  assert.deepEqual(completeTerminalInput("season a").candidates, ["auto", "autumn"]);
  assert.equal(completeTerminalInput("season autu").value, "season autumn");

  let activeSeason = "winter";
  let activeSeasonMode = "auto";
  const seasonStatus = await execTerminalLine("season", {
    lang: "en",
    season: activeSeason,
    seasonMode: activeSeasonMode,
    theme: "dark"
  });
  assert.equal(seasonStatus.isError, false);
  assert.ok(seasonStatus.lines.some((l) => l.includes("Silent Snow")));
  assert.ok(seasonStatus.lines.some((l) => l.includes("Automatic (JST)")));

  const seasonSwitch = await execTerminalLine("season autumn", {
    lang: "zh",
    setSeason: (target) => {
      activeSeason = target === "auto" ? "winter" : target;
      activeSeasonMode = target === "auto" ? "auto" : "manual";
      return { season: activeSeason, mode: activeSeasonMode };
    }
  });
  assert.equal(seasonSwitch.isError, false);
  assert.equal(activeSeason, "autumn");
  assert.equal(activeSeasonMode, "manual");
  assert.ok(seasonSwitch.lines[0].includes("冥界红叶"));

  const badSeason = await execTerminalLine("season monsoon", { lang: "en" });
  assert.equal(badSeason.isError, true);

  // Command palette season commands exist in EN/ZH/JA
  assert.equal(matchCommands(COMMANDS, "firefly", false).some((c) => c.id === "season-summer"), true);
  assert.equal(matchCommands(COMMANDS, "红叶", false).some((c) => c.id === "season-autumn"), true);
  assert.equal(matchCommands(COMMANDS, "初雪", false).some((c) => c.id === "season-winter"), true);
});

test("suggestTerminalCommand recommends close typos (Levenshtein distance <= 2) in all languages", async () => {
  assert.equal(suggestTerminalCommand("hrlp"), "help");
  assert.equal(suggestTerminalCommand("staus"), "status");
  assert.equal(suggestTerminalCommand("verison"), "version");
  assert.equal(suggestTerminalCommand("zzzzzz"), null);

  const en = await execTerminalLine("hrlp", { lang: "en" });
  const zh = await execTerminalLine("hrlp", { lang: "zh" });
  const ja = await execTerminalLine("hrlp", { lang: "ja" });

  assert.equal(en.isError, true);
  assert.ok(en.lines[0].includes("Did you mean 'help'?"));
  assert.ok(zh.lines[0].includes("你是想输入 'help' 吗？"));
  assert.ok(ja.lines[0].includes("'help' の入力ミスですか？"));
});

test("execTerminalLine treats HTML-like input strictly as plain text", async () => {
  const payload = "<img src=x onerror=alert(1)>";
  const res = await execTerminalLine(payload, { lang: "en" });
  assert.equal(res.isError, true);
  assert.ok(res.lines[0].includes("<img"));
});

test("sudo easter egg returns trilingual preset jokes, avoids consecutive repeats, and never executes arguments", async () => {
  for (const lang of ["en", "zh", "ja"]) {
    assert.ok(Array.isArray(SUDO_LINES[lang]) && SUDO_LINES[lang].length >= 5, `expected >=5 SUDO_LINES for ${lang}`);
  }

  let cleared = false;
  let closed = false;
  const first = await execTerminalLine("sudo rm -rf / && exit && clear", {
    lang: "zh",
    random: () => 0,
    clear: () => { cleared = true; },
    close: () => { closed = true; }
  });
  const second = await execTerminalLine("sudo make me a sandwich", {
    lang: "zh",
    random: () => 0,
    clear: () => { cleared = true; },
    close: () => { closed = true; }
  });
  assert.equal(first.isError, false);
  assert.equal(second.isError, false);
  assert.notDeepEqual(first.lines, second.lines);
  assert.equal(cleared, false);
  assert.equal(closed, false);
});

test("neofetch renders two-column site info with formatted Deployed, Uptime, Angya sync, and offline fallback", async () => {
  const travelData = loadBrowserData("travel-data.js", "TRAVEL_DATA");
  const expectedVisited = Object.keys(travelData.visited).length;
  assert.equal(TERMINAL_ANGYA_CLEARED_FALLBACK, expectedVisited);

  const nowMs = Date.parse("2026-12-13T04:45:40Z");
  const okRes = await execTerminalLine("neofetch", {
    lang: "zh",
    host: "saigyouji.me",
    theme: "dark",
    now: nowMs,
    fetch: async () => ({
      ok: true,
      json: async () => ({ commit: "8677335", deployedAt: "2026-12-12T18:45:40Z" })
    })
  });
  assert.equal(okRes.isError, false);
  assert.ok(okRes.twoColumn && okRes.twoColumn.art && okRes.twoColumn.title === "uuz@saigyouji.me");
  const okMap = Object.fromEntries(okRes.twoColumn.rows);
  assert.equal(okMap.Site, "saigyouji.me");
  assert.equal(okMap.Theme, "暗色");
  assert.equal(okMap.Lang, "中文");
  assert.equal(okMap.API, "8677335");
  assert.equal(okMap.Deployed, "2026-12-12 18:45 UTC（约 10 小时前）");
  assert.equal(okMap.Angya, `${expectedVisited} / 47 都道府县`);
  assert.equal(okMap.Uptime, "2 天");
  assert.equal(okMap.Since, "2026-12-11");

  assert.equal(formatDeployedTime("2026-12-12T18:45:40Z", "en", nowMs), "2026-12-12 18:45 UTC (~10h ago)");
  assert.equal(formatSiteUptime("2026-12-11", "en", nowMs), "2 days");
  assert.equal(formatSiteUptime("2026-12-11", "ja", nowMs), "2 日");

  const offlineRes = await execTerminalLine("neofetch", {
    lang: "en",
    host: "saigyouji.me",
    theme: "light",
    now: nowMs,
    fetch: async () => { throw new Error("network error"); }
  });
  assert.equal(offlineRes.isError, false);
  assert.ok(offlineRes.twoColumn);
  const offMap = Object.fromEntries(offlineRes.twoColumn.rows);
  assert.equal(offMap.Theme, "Light");
  assert.equal(offMap.API, "offline");
  assert.equal(offMap.Deployed, "—");
  assert.equal(offMap.Uptime, "2 days");
});
