// Loaded only when the visitor opens backup management. No network or account required.
(function (root) {
  "use strict";
  const LIMIT = 1024 * 1024;
  const FORMAT = "saigyouji-journal";
  const entries = Object.entries;
  const keys = Object.keys;
  const unique = list => [...new Set(list)];
  const object = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const date = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) &&
    Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
  function check(ok, code = "invalid") {
    if (!ok) throw new Error(code);
  }

  function createStore(api) {
    const { storage, data, almanac, events, sanitize, merge, validScore, today, visited } = api;
    const ids = new Set([...data.ACHIEVEMENTS, ...data.SECRETS].map(x => x.id));
    const festivals = new Set([...events.EVENTS, ...events.PERSONAL_EVENTS].map(e => e.id));
    const fortunes = new Map(events.OMIKUJI_FORTUNES.map(f => [f.id, f]));
    const phase = v => typeof v === "string" && Object.hasOwn(events.MOON_PHASES, v);
    const fields = ["anomalyDays", "pages", "languages", "seasons", "naturalSeasons", "prefectures",
      "photos", "recipes", "summerRecipes", "shards", "memoryFragments", "worksViewed", "photoPrefectures"];
    const flags = ["kitchenVisited", "moonTodayObserved", "moonFarSideRevealed"];

    function read() {
      const raw = api.keys.map(k => storage.getItem(k));
      const a = raw[0] === null ? api.state() : JSON.parse(raw[0]);
      const journal = raw[1] === null ? almanac.getJournalData() : JSON.parse(raw[1]);
      check(a?.version === 1 && journal?.version === 1 && date(a.firstVisit), "local");
      const score = raw[2] && JSON.parse(raw[2]);
      return { raw, a: sanitize(a, today(), ids), journal, score: validScore(score) ? score : null };
    }

    // The file contains only portable fields. Neither transient sequences nor receipts travel.
    function encode(local, wishes = true, includeScore = true) {
      const { a, journal, score } = local;
      const progress = {};
      for (const k of [...fields, ...flags]) progress[k] = a.progress[k];
      progress.memoryFragments = unique([...progress.memoryFragments, ...a.progress.archivedFragments]);
      const yearMap = (source, pick) => Object.fromEntries(entries(source || {}).map(([y, v]) => [y, pick(v)]));
      const alm = {
        firstVisitMoonCleared: journal.firstVisitMoonCleared === true,
        firstVisitMoon: journal.firstVisitMoonDate === a.firstVisit ? journal.firstVisitMoon : null,
        memories: journal.memories.map(({ year, date, eventId, moonPhase }) =>
          ({ year, date, eventId, moonPhase })),
        omikuji: yearMap(journal.omikuji, ({ fortuneId, drawnAt }) => ({ fortuneId, drawnAt }))
      };
      // Holiday notes duplicate the wishes. Rebuild them from structured records only.
      if (wishes) alm.tanzaku = yearMap(journal.tanzaku, ({ wish, writtenAt }) => ({ wish, writtenAt }));
      const payload = {
        achievements: { firstVisit: a.firstVisit, unlocked: a.unlocked, progress },
        almanac: alm
      };
      if (includeScore && score) payload.rhythm = { score: score.score, maxCombo: score.maxCombo };
      const file = { format: FORMAT, schemaVersion: 1, siteVersion: "2.4.0",
        exportedAt: new Date().toISOString(), data: payload };
      const text = JSON.stringify(file, null, 2);
      check(new TextEncoder().encode(text).length <= LIMIT, "large");
      decode(text);
      return text;
    }

    // Hash the parsed JSON without the checksum, ignoring whitespace in the file.
    async function checksum(file) {
      check(root.crypto?.subtle, "cryptoUnavailable");
      const bytes = new TextEncoder().encode(JSON.stringify(file));
      const hash = await root.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    }

    async function encodeFile(...args) {
      const text = encode(...args);
      if (!root.crypto?.subtle) return text;
      const file = JSON.parse(text);
      file.sha256 = await checksum(file);
      const result = JSON.stringify(file, null, 2);
      check(new TextEncoder().encode(result).length <= LIMIT, "large");
      return result;
    }

    async function decodeFile(text) {
      check(new TextEncoder().encode(text).length <= LIMIT, "large");
      let file;
      try { file = JSON.parse(text); } catch { throw new Error("invalid"); }
      if (object(file) && Object.hasOwn(file, "sha256")) {
        const { sha256, ...content } = file;
        check(typeof sha256 === "string" && sha256 === await checksum(content), "corrupt");
      }
      return decode(text);
    }

    function decode(text) {
      let file;
      try { file = JSON.parse(text); } catch { throw new Error("invalid"); }
      check(file?.format === FORMAT);
      check(file.schemaVersion === 1, "version");
      check(typeof file.exportedAt === "string" && file.exportedAt.length <= 32 &&
        Number.isFinite(Date.parse(file.exportedAt)));
      const { achievements: a, almanac: alm, rhythm } = file.data || {};
      check(date(a?.firstVisit) && object(a.unlocked) && object(a.progress));
      for (const [id, when] of entries(a.unlocked)) check(ids.has(id) && (when === null || date(when)));
      const progress = {};
      for (const k of fields) {
        if (k === "anomalyDays" && !Object.hasOwn(a.progress, k)) {
          progress[k] = sanitize(a, today(), ids).progress.anomalyDays;
          continue;
        }
        // Pre-kitchen backups have neither list.
        const optional = k === "recipes" || k === "summerRecipes";
        const list = optional && !Object.hasOwn(a.progress, k) ? [] : a.progress[k];
        check(Array.isArray(list) && list.length <= 10000);
        for (const item of list) {
          if (k === "prefectures" || k === "photoPrefectures") check(Number.isInteger(item));
          else check(typeof item === "string" && item.length <= 1024);
        }
        progress[k] = list;
      }
      for (const k of flags) {
        if (k === "kitchenVisited" && !Object.hasOwn(a.progress, k)) {
          progress[k] = progress.recipes.length > 0;
          continue;
        }
        check(typeof a.progress[k] === "boolean");
        progress[k] = a.progress[k];
      }
      const clean = sanitize({ firstVisit: a.firstVisit, unlocked: a.unlocked, progress }, today(), ids);
      for (const k of fields) check(clean.progress[k].length === progress[k].length);
      check(object(alm) && (alm.firstVisitMoon === null || phase(alm.firstVisitMoon)));
      check(Array.isArray(alm.memories) && alm.memories.length <= 2000);
      const seen = new Set();
      const memories = alm.memories.map(m => {
        check(object(m) && date(m.date) && m.year === Number(m.date.slice(0, 4)) &&
          festivals.has(m.eventId) && (m.moonPhase === null || phase(m.moonPhase)));
        const id = m.year + "/" + m.eventId;
        check(!seen.has(id));
        seen.add(id);
        return { year: m.year, eventId: m.eventId, date: m.date, moonPhase: m.moonPhase };
      });
      check(alm.firstVisitMoonCleared === undefined || typeof alm.firstVisitMoonCleared === "boolean");
      const journal = { firstVisitMoon: alm.firstVisitMoon, firstVisitMoonCleared: alm.firstVisitMoonCleared === true,
        memories, omikuji: {} };
      for (const field of ["omikuji", "tanzaku"]) {
        if (field === "tanzaku" && !Object.hasOwn(alm, field)) continue;
        check(object(alm[field]) && keys(alm[field]).length <= 200);
        journal[field] = {};
        for (const [year, v] of entries(alm[field])) {
          check(/^\d{4}$/.test(year) && object(v));
          if (field === "omikuji") {
            check(fortunes.has(v.fortuneId) && date(v.drawnAt) && v.drawnAt.startsWith(year));
            journal.omikuji[year] = { fortuneId: v.fortuneId, drawnAt: v.drawnAt };
          } else {
            check(typeof v.wish === "string" && v.wish.trim() && v.wish.length <= 160 &&
              date(v.writtenAt) && v.writtenAt.startsWith(year));
            journal.tanzaku[year] = { wish: v.wish, writtenAt: v.writtenAt };
          }
        }
      }
      check(rhythm === undefined || validScore(rhythm));
      return { a: clean, journal, score: rhythm && { score: rhythm.score, maxCombo: rhythm.maxCombo },
        exportedAt: file.exportedAt };
    }

    function plan(local, incoming, replace = false, choices = {}) {
      const old = local.a;
      const archived = incoming.a.progress.memoryFragments;
      const source = sanitize(incoming.a, today(), ids);
      // A transferred collection is a keepsake, never a request to mint new receipts.
      source.progress.memoryFragments = [];
      source.progress.archivedFragments = archived;
      source.resetEpoch = old.resetEpoch;
      const a = replace ? source : merge(old, source);
      const p = a.progress;
      if (replace) p.memoryFragments = old.progress.memoryFragments.filter(id => archived.includes(id));
      p.archivedFragments = p.archivedFragments.filter(id => !p.memoryFragments.includes(id));
      p.pageSeq = [];
      p.seasonSeq = [];
      a.resetEpoch = old.resetEpoch + 1;
      a.prefs = old.prefs;
      a.rhythmBackfilled = true;
      a.visitedPrefectureCount = visited() || old.visitedPrefectureCount;
      if (!replace) {
        for (const def of data.ACHIEVEMENTS) {
          const target = def.dynamicTarget ? a.visitedPrefectureCount : def.target;
          if (target && def.progressKey && p[def.progressKey].length >= target &&
              !Object.hasOwn(a.unlocked, def.id)) a.unlocked[def.id] = today();
        }
        for (const id of data.kitchenAwards(p)) {
          if (!Object.hasOwn(a.unlocked, id)) a.unlocked[id] = today();
        }
        if (!Object.hasOwn(a.unlocked, "uuz") && api.qualifiesForUltimate(a.unlocked)) {
          a.unlocked.uuz = today();
        }
      }
      a.seen = Object.fromEntries(keys(a.unlocked).map(id => [id, true]));
      const left = local.journal, right = incoming.journal;
      const first = a.firstVisit;
      const originalMoon = !replace && left.firstVisitMoonDate === first && left.firstVisitMoon;
      const fileMoon = incoming.a.firstVisit === first && right.firstVisitMoon;
      const noMoon = !originalMoon && !fileMoon && (right.firstVisitMoonCleared ||
        (!replace && left.firstVisitMoonCleared === true));
      const journal = { version: 1, firstVisit: first, firstVisitMoonDate: first,
        firstVisitMoonCleared: noMoon,
        firstVisitMoon: noMoon ? null : originalMoon || fileMoon ||
          almanac.computeMoonPhaseForJstDate(first)?.phaseKey,
        omikuji: {}, tanzaku: {}, memories: [] };
      const conflicts = [];
      for (const field of ["omikuji", "tanzaku"]) {
        const existing = left[field] || {};
        if (!replace || !right[field]) journal[field] = { ...existing };
        for (const [y, v] of entries(right[field] || {})) {
          const prior = existing[y];
          const key = field + "/" + y;
          const prop = field === "omikuji" ? "fortuneId" : "wish";
          if (!replace && prior && prior[prop] !== v[prop]) {
            conflicts.push({ key, field, y, before: prior[prop], after: v[prop] });
            if (choices[key] !== "file") continue;
          }
          journal[field][y] = v;
        }
      }
      const map = new Map();
      const retained = replace ? left.memories.filter(m => m.eventId === "tanabata" && !right.tanzaku) : left.memories;
      for (const m of [...retained, ...right.memories]) {
        const key = m.year + "/" + m.eventId;
        if (!map.has(key) || m.date < map.get(key).date) map.set(key, { ...m });
      }
      for (const m of map.values()) {
        if (m.eventId === "tanabata") m.note = journal.tanzaku[m.year]?.wish || null;
        if (m.eventId === "newyear") m.note = fortunes.get(journal.omikuji[m.year]?.fortuneId)?.rank.zh || null;
      }
      journal.memories = [...map.values()].sort((x, y) => y.date.localeCompare(x.date));
      let score = incoming.score || local.score;
      if (!replace && incoming.score && local.score) {
        score = { score: Math.max(local.score.score, incoming.score.score),
          maxCombo: Math.max(local.score.maxCombo, incoming.score.maxCombo) };
      }
      return { a, journal, score, conflicts };
    }

    function writeBatch(local, updates) {
      check(api.keys.every((k, i) => storage.getItem(k) === local.raw[i]), "stale");
      const changed = [];
      const write = (key, value) => {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
        check(storage.getItem(key) === value);
      };
      try {
        // Write the achievement epoch last so other tabs see the entire change.
        for (const [key, value] of updates) {
          const previous = storage.getItem(key);
          if (previous === value) continue;
          changed.push([key, previous]);
          write(key, value);
        }
      } catch {
        let ok = true;
        for (const [key, previous] of changed.reverse()) {
          try {
            if (storage.getItem(key) !== previous) write(key, previous);
          } catch { ok = false; }
        }
        throw new Error(ok ? "failed" : "rollback");
      }
    }

    function commit(local, result, choices) {
      check(result.conflicts.every(c => ["local", "file"].includes(choices[c.key])), "conflict");
      const [ach, alm, rhythm] = api.keys;
      writeBatch(local, [
        [alm, JSON.stringify(result.journal)],
        [rhythm, result.score ? JSON.stringify(result.score) : local.raw[2]],
        [ach, JSON.stringify(result.a)]
      ]);
    }

    function clear(local, { achievements, almanac, rhythm }) {
      check(!api.preview() && (achievements || almanac || rhythm), "stale");
      const updates = [];
      if (almanac) {
        // Explicitly cleared is different from a new visitor awaiting a moon calculation.
        updates.push([api.keys[1], JSON.stringify({
          version: 1, firstVisitMoonCleared: true, memories: [], tanzaku: {}, omikuji: {}
        })]);
      }
      if (rhythm) updates.push([api.keys[2], null]);
      if (achievements) {
        const fresh = sanitize({}, today(), ids);
        fresh.resetEpoch = local.a.resetEpoch + 1;
        fresh.rhythmBackfilled = true;
        fresh.prefs = local.a.prefs;
        fresh.visitedPrefectureCount = local.a.visitedPrefectureCount;
        if (!almanac) fresh.firstVisit = local.a.firstVisit;
        updates.push([api.credentialKey, null], [api.keys[0], JSON.stringify(fresh)]);
      }
      writeBatch(local, updates);
    }
    return { read, encode, decode, encodeFile, decodeFile, plan, commit, clear };
  }

  const copy = {
    zh: {
      title: "旅人手帐 · 存档管理", close: "返回手帐", wishes: "包含七夕愿望（私人文字）",
      score: "包含音游最佳成绩", save: "导出存档", load: "导入存档", choose: "选择 JSON 文件（最大 1 MB）",
      hint: "文件仅在本机处理。导出的 JSON 可直接阅读，请妥善保管。",
      story: "导入的碎片保留为纪念。新设备需重新收集并通过验证才能阅读来信。",
      labels: ["初次来访", "旅途成就", "秘藏", "记忆碎片", "节日记录", "七夕短册", "御神签", "最高分", "最大连击"],
      current: "当前", after: "导入后", file: "存档", preview: "导入预览", merge: "合并记录", replace: "覆盖恢复",
      confirm: "我已备份或确认可以替换当前记录", apply: "确认导入", success: "欢迎回来，旅人。手帐已恢复。",
      warning: "覆盖会替换成就和岁时记，可能丢失当前记录。未包含的愿望和成绩会保留。",
      corrupt: "存档校验失败，文件可能已损坏。请换一份备份。",
      cryptoUnavailable: "此环境无法校验存档，请在 HTTPS 站点导入。",
      invalid: "无法读取这份存档，请检查文件内容。", version: "暂不支持该存档版本。", large: "文件超过 1 MB。",
      stale: "本地记录有变化，请重新打开存档管理。", conflict: "请逐项选择要保留的记录。",
      failed: "保存失败，已恢复原记录。请检查可用空间。", rollback: "恢复未完成，请保留备份，检查本地存储后重试。",
      local: "无法读取本地记录，请检查浏览器存储设置。", last: "上次请求导出", none: "暂无"
    },
    en: {
      title: "Journal backup", close: "Back to journal", wishes: "Include private Tanabata wishes",
      score: "Include rhythm game records", save: "Export", load: "Import", choose: "Choose a JSON file (1 MB max)",
      hint: "Files stay on this device. The exported JSON is readable by anyone with the file.",
      story: "Imported fragments are keepsakes. Collect them again and verify on a new device to read the letter.",
      labels: ["First visit", "Achievements", "Secrets", "Fragments", "Events", "Wishes", "Fortunes", "Best score", "Max combo"],
      current: "Current", after: "After import", file: "File", preview: "Import preview", merge: "Merge", replace: "Replace",
      confirm: "I have a backup or accept losing current records", apply: "Confirm import", success: "Welcome back, traveler. Journal restored.",
      warning: "Replacing can erase current achievements and almanac records. Wishes and scores omitted from the file will be kept.",
      corrupt: "Checksum mismatch. Try a different backup.",
      cryptoUnavailable: "Cannot verify this backup here. Import it on the HTTPS site.",
      invalid: "Cannot read this backup. Check the file.", version: "Unsupported backup version.", large: "File exceeds 1 MB.",
      stale: "Local records changed. Reopen backup management.", conflict: "Choose which entry to keep for each year.",
      failed: "Save failed. Original records restored. Check available space.", rollback: "Recovery incomplete. Keep your backup and check browser storage.",
      local: "Cannot read local records. Check browser storage.", last: "Last export requested", none: "None"
    },
    ja: {
      title: "旅人手帳のデータ管理", close: "手帳に戻る", wishes: "七夕の願い事を含める（個人の文章）",
      score: "音楽ゲームの自己ベストを含める", save: "書き出す", load: "読み込む", choose: "JSON ファイルを選択（最大 1 MB）",
      hint: "処理は端末内で完結します。JSON の内容は誰でも読めるため、大切に保管してください。",
      story: "読み込んだかけらは記念に残ります。新しい端末で手紙を読むには、再度収集と認証が必要です。",
      labels: ["初訪問", "旅の実績", "秘蔵", "記憶のかけら", "行事", "七夕の短冊", "おみくじ", "ハイスコア", "最大コンボ"],
      current: "現在", after: "読込後", file: "ファイル", preview: "読み込みの確認", merge: "統合", replace: "上書き",
      confirm: "バックアップ済み、または上書きに同意します", apply: "読み込みを確定", success: "おかえりなさい。手帳を復元しました。",
      warning: "上書きすると現在の実績と歳時記が置き換わります。ファイルに含まれない願い事とスコアは残ります。",
      corrupt: "検証に失敗しました。別のバックアップをお試しください。",
      cryptoUnavailable: "ここでは検証できません。HTTPS サイトで読み込んでください。",
      invalid: "ファイルの内容を確認してください。", version: "未対応の形式です。", large: "1 MB を超えています。",
      stale: "記録が変わりました。データ管理を開き直してください。", conflict: "残す記録を選んでください。",
      failed: "保存に失敗し、元に戻しました。空き容量を確認してください。", rollback: "復元が完了しませんでした。バックアップを保管し、保存領域をご確認ください。",
      local: "記録を読めません。ブラウザの保存設定を確認してください。", last: "前回の書き出し操作", none: "なし"
    }
  };

  const resetCopy = {
    zh: {
      title: "清除旅途记录", intro: "请选择要从此浏览器清除的记录。",
      achievements: ["旅途成就与探索记录", "包括秘藏、记忆碎片、累计进度、来信缓存和剧情凭据。"],
      almanac: ["岁时记与个人愿望", "包括初遇之月、节日记录、七夕短册与御神签。"],
      rhythm: ["Moonlit Steps 最佳成绩", "清除最高分与最大连击，保留流速、音量和延迟校准。"],
      warning: "清除后无法撤销。建议先导出存档。", save: "先导出存档",
      hint: "沿用管理存档中的导出选项。来信和剧情凭据不随存档导出。",
      requested: "已请求下载，请确认文件已保存再清除。", cancel: "取消", confirm: "确认清除",
      done: "已清除所选记录。", failed: "清除失败，原记录已保留。请检查浏览器存储设置。"
    },
    en: {
      title: "Clear journal records", intro: "Choose what to remove from this browser.",
      achievements: ["Achievements and exploration", "Includes secrets, memory fragments, progress, cached letters and story credentials."],
      almanac: ["Almanac and wishes", "Includes your first moon, festivals, Tanabata wishes and fortunes."],
      rhythm: ["Moonlit Steps records", "Clears your best score and max combo. Speed, volume and calibration stay."],
      warning: "This cannot be undone. Consider exporting a backup first.", save: "Export first",
      hint: "Uses your current export options. Letters and story credentials are excluded.",
      requested: "Download requested. Check that the file was saved before clearing.", cancel: "Cancel", confirm: "Clear selected",
      done: "Selected records cleared.", failed: "Could not clear records. Original data retained. Check browser storage."
    },
    ja: {
      title: "旅の記録を消去", intro: "このブラウザから消去する記録を選んでください。",
      achievements: ["実績と探索記録", "秘蔵、記憶のかけら、進捗、保存済みの手紙と物語の認証情報を含みます。"],
      almanac: ["歳時記と願い事", "初訪問の月、行事、七夕の短冊、おみくじを含みます。"],
      rhythm: ["Moonlit Steps の自己ベスト", "ハイスコアと最大コンボを消去します。速度・音量・遅延補正は残ります。"],
      warning: "消去は取り消せません。先にバックアップをおすすめします。", save: "先に書き出す",
      hint: "データ管理の書き出し設定を使用します。手紙と認証情報は含まれません。",
      requested: "ダウンロードを開始しました。消去前に保存をご確認ください。", cancel: "キャンセル", confirm: "選択した記録を消去",
      done: "選択した記録を消去しました。", failed: "消去できませんでした。元の記録は残っています。保存設定をご確認ください。"
    }
  };

  function open(api) {
    const { lang, data, events } = api;
    const t = copy[lang] || copy.en;
    const store = createStore(api);
    const lastKey = "saigyouji-journal-export-date";
    const el = (tag, text, cls) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    };
    const button = (label, handle) => {
      const b = el("button", label, "ach-reset-btn");
      b.type = "button";
      b.addEventListener("click", handle);
      return b;
    };
    const toggle = (parent, text, checked) => {
      const wrap = el("label");
      const input = el("input");
      input.type = "checkbox";
      input.checked = checked;
      wrap.append(input, text);
      parent.append(wrap);
      return input;
    };
    const dialog = el("dialog", undefined, "journal-backup");
    dialog.setAttribute("aria-label", t.title);
    const head = el("header");
    const close = button(t.close, () => dialog.close());
    head.append(el("h2", t.title), close);
    const status = el("p");
    status.setAttribute("role", "status");
    const report = msg => {
      status.textContent = msg;
      status.scrollIntoView?.({ block: "nearest" });
    };
    const summary = el("div");
    const last = el("small");
    const updateLast = () => { last.textContent = t.last + " · " + (api.storage.getItem(lastKey) || t.none); };
    const counts = ({ a, journal, score }) => {
      const count = list => list.filter(d => Object.hasOwn(a.unlocked, d.id)).length;
      return [a.firstVisit, count(data.ACHIEVEMENTS) + " / " + data.ACHIEVEMENTS.length, count(data.SECRETS),
        unique([...a.progress.memoryFragments, ...a.progress.archivedFragments]).length, journal.memories.length,
        keys(journal.tanzaku || {}).length, keys(journal.omikuji || {}).length, score?.score ?? "—", score?.maxCombo ?? "—"];
    };
    const draw = (parent, before, after) => {
      const table = el("table");
      const add = (cells, header) => {
        const tr = el("tr");
        cells.forEach((v, i) => tr.append(el(header || !i ? "th" : "td", String(v))));
        table.append(tr);
      };
      const old = counts(before);
      const next = after && counts(after);
      add(after ? ["", t.current, t.after] : ["", t.current], true);
      old.forEach((v, i) => {
        if ((i === 2 || i === 3) && !v && !next?.[i]) return;
        add(after ? [t.labels[i], v, next[i]] : [t.labels[i], v]);
      });
      parent.replaceChildren(table);
    };
    let local = store.read();
    draw(summary, local);
    updateLast();
    dialog.append(head, status, summary, el("p", t.hint), last);
    const wishes = toggle(dialog, t.wishes, true);
    const includeScore = toggle(dialog, t.score, true);
    const actions = el("div", undefined, "backup-actions");
    const preview = el("section");
    async function downloadFile() {
      const text = await store.encodeFile(store.read(), wishes.checked, includeScore.checked);
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const link = el("a");
      link.download = "Hakugyokurou-Journal-" + api.today() + ".json";
      link.href = url;
      document.body.append(link);
      try { link.click(); } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
      try { api.storage.setItem(lastKey, api.today()); updateLast(); } catch { /* optional metadata */ }
    }
    const download = button(t.save, async () => {
      try { await downloadFile(); } catch (err) { report(t[err.message] || t.local); }
    });
    const picker = el("input");
    picker.type = "file";
    picker.accept = ".json,application/json";
    picker.hidden = true;
    picker.setAttribute("aria-label", t.choose);
    const load = button(t.load, () => picker.click());
    actions.append(download, load, picker);
    const footer = el("footer");
    const reset = button(api.clearLabel, openReset);
    reset.id = "ach-reset-btn";
    footer.append(reset);

    function openReset() {
      if (api.preview() || document.querySelector(".journal-clear[open]")) return;
      const c = resetCopy[lang] || resetCopy.en;
      const panel = el("dialog", undefined, "journal-backup journal-clear");
      panel.setAttribute("aria-labelledby", "journal-clear-title");
      const title = el("h2", c.title);
      title.id = "journal-clear-title";
      const cancel = () => panel.close();
      const dismiss = button("×", cancel);
      dismiss.setAttribute("aria-label", c.cancel);
      const heading = el("header");
      heading.append(title, dismiss);
      const notice = el("p");
      notice.setAttribute("role", "status");
      const fields = el("fieldset");
      fields.append(el("legend", c.intro));
      const inputs = {};
      const selection = () => Object.fromEntries(entries(inputs).map(([key, input]) => [key, input.checked]));
      const confirm = button(c.confirm, () => {
        const selected = selection();
        if (confirm.disabled || !Object.values(selected).some(Boolean)) return;
        try {
          store.clear(local, selected);
        } catch (err) {
          notice.textContent = err.message === "failed" ? c.failed : t[err.message] || t.local;
          return;
        }
        if (selected.achievements) {
          try { window.sessionStorage.removeItem("saigyouji-recollection-just-read"); } catch { /* optional greeting */ }
        }
        panel.close();
        preview.replaceChildren();
        local = store.read();
        draw(summary, local);
        api.onRestore();
        report(c.done);
      });
      confirm.id = "ach-reset-confirm";
      confirm.classList.add("ach-reset-danger");
      confirm.disabled = true;
      for (const key of ["achievements", "almanac", "rhythm"]) {
        const row = el("label");
        const input = el("input");
        input.type = "checkbox";
        input.id = "ach-clear-" + key;
        inputs[key] = input;
        input.addEventListener("change", () => {
          confirm.disabled = !Object.values(inputs).some(box => box.checked);
        });
        const details = el("span");
        details.append(el("strong", c[key][0]), el("small", c[key][1]));
        row.append(input, details);
        fields.append(row);
      }
      const save = button(c.save, async () => {
        try {
          await downloadFile();
          notice.textContent = c.requested;
        } catch (err) { notice.textContent = t[err.message] || t.local; }
      });
      save.id = "ach-export-before-clear";
      const back = button(c.cancel, cancel);
      back.id = "ach-reset-cancel";
      back.autofocus = true;
      const actions = el("div", undefined, "backup-actions");
      actions.append(back, confirm);
      panel.append(heading, fields, el("p", c.warning), save, el("small", c.hint), notice, actions);
      panel.addEventListener("keydown", e => {
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); cancel(); }
      });
      panel.addEventListener("close", () => {
        panel.remove();
        if (dialog.open) reset.focus({ preventScroll: true });
      }, { once: true });
      document.body.append(panel);
      panel.showModal();
      back.focus({ preventScroll: true });
    }
    dialog.append(actions, el("small", t.choose), preview, footer);
    function showPreview(file) {
      const choices = {};
      const title = el("h3", t.preview + " · " + new Date(file.exportedAt).toLocaleString(lang));
      title.tabIndex = -1;
      const mode = el("select");
      mode.setAttribute("aria-label", t.preview);
      for (const label of [t.merge, t.replace]) mode.append(el("option", label));
      const body = el("div");
      const render = () => {
        status.textContent = "";
        const replace = mode.selectedIndex === 1;
        const result = store.plan(local, file, replace, choices);
        draw(body, local, result);
        if (file.a.progress.memoryFragments.length) body.append(el("p", t.story));
        if (result.conflicts.length) body.append(el("p", t.conflict));
        for (const conflict of result.conflicts) {
          const { key, field, y, before, after } = conflict;
          const group = el("fieldset");
          group.append(el("legend", y + " · " + t.labels[field === "tanzaku" ? 5 : 6]));
          for (const [value, label, raw] of [["local", t.current, before], ["file", t.file, after]]) {
            const row = el("label");
            const input = el("input");
            input.type = "radio";
            input.name = key;
            input.checked = choices[key] === value;
            input.onchange = () => { choices[key] = value; };
            const text = field === "omikuji" ? events.OMIKUJI_FORTUNES.find(f => f.id === raw)?.rank[lang] : raw;
            row.append(input, label + " · " + text);
            group.append(row);
          }
          body.append(group);
        }
        let confirm;
        if (replace) {
          body.append(el("p", t.warning));
          confirm = toggle(body, t.confirm, false);
        }
        const apply = button(t.apply, () => {
          if (replace && !confirm.checked) return;
          try {
            check(!api.preview(), "stale");
            store.commit(local, store.plan(local, file, replace, choices), choices);
          } catch (err) { report(t[err.message] || t.local); return; }
          preview.replaceChildren();
          local = store.read();
          draw(summary, local);
          api.onRestore();
          report(t.success);
        });
        if (replace) {
          apply.disabled = true;
          confirm.onchange = () => { apply.disabled = !confirm.checked; };
        }
        body.append(apply);
      };
      mode.onchange = render;
      preview.replaceChildren(title, mode, body);
      render();
      title.focus();
    }
    picker.addEventListener("change", async () => {
      const file = picker.files?.[0];
      picker.value = "";
      if (!file) return;
      preview.replaceChildren();
      status.textContent = "";
      load.disabled = true;
      try {
        check(file.size <= LIMIT, "large");
        const incoming = await store.decodeFile(await file.text());
        if (dialog.open) showPreview(incoming);
      } catch (err) { report(t[err.message] || t.invalid); }
      finally { load.disabled = false; }
    });
    dialog.addEventListener("keydown", e => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); dialog.close(); }
    });
    dialog.addEventListener("close", () => { dialog.remove(); api.onClose(); }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { createStore };
  else root.JournalBackup = { open };
})(typeof window === "undefined" ? globalThis : window);
