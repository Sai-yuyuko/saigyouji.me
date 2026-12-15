// ============================================================================
// Hakugyokurou Traveler's Journal — Engine, Persistence, Toasts & Modal UI
// ============================================================================

(function (rootScope) {
  "use strict";

  const STORAGE_KEY = "saigyouji-achievements-v1";
  const RHYTHM_RECORD_KEY = "saigyouji-rhythm-best";
  const VALID_PAGES = ["home", "works", "play", "angya", "colophon"];
  const VALID_LANGS = ["en", "zh", "ja"];
  const VALID_SEASONS = ["spring", "summer", "autumn", "winter"];
  const VALID_SHARDS = ["home", "works", "angya"];
  const CYCLE_TARGET = ["summer", "autumn", "spring", "winter"];
  const BUS_ROUTE_B_TARGET = ["colophon", "angya", "play", "works", "home"];
  const MIRROR_DWELLER_MS = 5 * 60 * 1000;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function getData(customData) {
    if (customData) return customData;
    if (rootScope && rootScope.ACHIEVEMENTS_DATA) return rootScope.ACHIEVEMENTS_DATA;
    if (typeof require === "function") {
      try {
        return require("./achievements-data.js");
      } catch {
        return null;
      }
    }
    return null;
  }

  function formatLocalDate(ms) {
    const d = new Date(ms);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate || typeof isoDate !== "string") return "";
    return isoDate.replace(/-/g, ".");
  }

  function daysBetweenDates(dateA, dateB) {
    if (!DATE_RE.test(String(dateA || "")) || !DATE_RE.test(String(dateB || ""))) return 0;
    const [ya, ma, da] = dateA.split("-").map(Number);
    const [yb, mb, db] = dateB.split("-").map(Number);
    const msA = Date.UTC(ya, ma - 1, da);
    const msB = Date.UTC(yb, mb - 1, db);
    return Math.floor((msB - msA) / 86400000);
  }

  function createMemoryStorage() {
    const map = new Map();
    return {
      getItem(k) { return map.has(k) ? map.get(k) : null; },
      setItem(k, v) { map.set(k, String(v)); },
      removeItem(k) { map.delete(k); }
    };
  }

  function safeGetItem(storage, key) {
    try {
      return storage ? storage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  function safeSetItem(storage, key, val) {
    try {
      if (storage) storage.setItem(key, val);
      return true;
    } catch {
      return false;
    }
  }

  function uniqStrings(arr, allowFn) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const s = String(item);
      if (allowFn && !allowFn(s)) continue;
      if (!seen.has(s)) {
        seen.add(s);
        out.push(s);
      }
    }
    return out;
  }

  function uniqNumbers(arr) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const n = Number(item);
      if (!Number.isInteger(n) || n < 1 || n > 47) continue;
      if (!seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    return out;
  }

  function createEmptyState(today) {
    return {
      version: 1,
      resetEpoch: 0,
      rhythmBackfilled: false,
      visitedPrefectureCount: null,
      firstVisit: today,
      unlocked: {},
      seen: {},
      prefs: { toasts: true },
      progress: {
        pages: [],
        languages: [],
        seasons: [],
        naturalSeasons: [],
        prefectures: [],
        photos: [],
        shards: [],
        pageSeq: [],
        seasonSeq: []
      }
    };
  }

  function sanitizeSeq(arr, allowFn, maxLen) {
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const item of arr) {
      const s = String(item);
      if (allowFn && !allowFn(s)) continue;
      out.push(s);
    }
    return out.slice(-maxLen);
  }

  function sanitizeState(raw, today, validIds) {
    const base = createEmptyState(today);
    if (!raw || typeof raw !== "object") return base;

    if (Number.isInteger(raw.resetEpoch) && raw.resetEpoch >= 0) {
      base.resetEpoch = raw.resetEpoch;
    }

    if (typeof raw.rhythmBackfilled === "boolean") {
      base.rhythmBackfilled = raw.rhythmBackfilled;
    }

    if (Number.isInteger(raw.visitedPrefectureCount) && raw.visitedPrefectureCount > 0) {
      base.visitedPrefectureCount = raw.visitedPrefectureCount;
    }

    if (typeof raw.firstVisit === "string" && DATE_RE.test(raw.firstVisit)) {
      base.firstVisit = raw.firstVisit;
    }

    if (raw.unlocked && typeof raw.unlocked === "object") {
      for (const [id, dateVal] of Object.entries(raw.unlocked)) {
        if (validIds && !validIds.has(id)) continue;
        if (dateVal === null) {
          base.unlocked[id] = null;
        } else if (typeof dateVal === "string" && DATE_RE.test(dateVal)) {
          base.unlocked[id] = dateVal;
        }
      }
    }

    if (raw.seen && typeof raw.seen === "object") {
      for (const [id, flag] of Object.entries(raw.seen)) {
        if (flag === true && Object.prototype.hasOwnProperty.call(base.unlocked, id)) {
          base.seen[id] = true;
        }
      }
    }

    if (raw.prefs && typeof raw.prefs === "object" && typeof raw.prefs.toasts === "boolean") {
      base.prefs.toasts = raw.prefs.toasts;
    }

    if (raw.progress && typeof raw.progress === "object") {
      base.progress.pages = uniqStrings(raw.progress.pages, (p) => VALID_PAGES.includes(p));
      base.progress.languages = uniqStrings(raw.progress.languages, (l) => VALID_LANGS.includes(l));
      base.progress.seasons = uniqStrings(raw.progress.seasons, (s) => VALID_SEASONS.includes(s));
      base.progress.naturalSeasons = uniqStrings(raw.progress.naturalSeasons, (s) => VALID_SEASONS.includes(s));
      base.progress.prefectures = uniqNumbers(raw.progress.prefectures);
      base.progress.photos = uniqStrings(raw.progress.photos, (p) => p.length > 0);
      base.progress.shards = uniqStrings(raw.progress.shards, (p) => VALID_SHARDS.includes(p));
      base.progress.pageSeq = sanitizeSeq(raw.progress.pageSeq, (p) => VALID_PAGES.includes(p), 5);
      base.progress.seasonSeq = sanitizeSeq(raw.progress.seasonSeq, (s) => VALID_SEASONS.includes(s), 4);
    }

    return base;
  }

  function mergeStates(localState, remoteState, { preferRemotePrefs = false } = {}) {
    if (!remoteState) return JSON.parse(JSON.stringify(localState));
    if (!localState) return JSON.parse(JSON.stringify(remoteState));

    if ((remoteState.resetEpoch || 0) > (localState.resetEpoch || 0)) {
      return JSON.parse(JSON.stringify(remoteState));
    }
    if ((localState.resetEpoch || 0) > (remoteState.resetEpoch || 0)) {
      return JSON.parse(JSON.stringify(localState));
    }

    const firstVisit = (remoteState.firstVisit && localState.firstVisit)
      ? (remoteState.firstVisit < localState.firstVisit ? remoteState.firstVisit : localState.firstVisit)
      : (localState.firstVisit || remoteState.firstVisit);

    const unlocked = { ...remoteState.unlocked };
    for (const [id, dt] of Object.entries(localState.unlocked || {})) {
      if (!Object.prototype.hasOwnProperty.call(unlocked, id)) {
        unlocked[id] = dt;
      } else if (dt && (!unlocked[id] || dt < unlocked[id])) {
        unlocked[id] = dt;
      }
    }

    const seen = {};
    for (const id of Object.keys(unlocked)) {
      if ((localState.seen && localState.seen[id]) || (remoteState.seen && remoteState.seen[id])) {
        seen[id] = true;
      }
    }

    const mergeUnique = (a, b) => {
      const out = Array.isArray(a) ? [...a] : [];
      const set = new Set(out);
      for (const item of Array.isArray(b) ? b : []) {
        if (!set.has(item)) {
          set.add(item);
          out.push(item);
        }
      }
      return out;
    };

    const localVisited = Number.isInteger(localState.visitedPrefectureCount) ? localState.visitedPrefectureCount : 0;
    const remoteVisited = Number.isInteger(remoteState.visitedPrefectureCount) ? remoteState.visitedPrefectureCount : 0;
    const maxVisited = Math.max(localVisited, remoteVisited);

    return {
      version: 1,
      resetEpoch: localState.resetEpoch || 0,
      rhythmBackfilled: Boolean(localState.rhythmBackfilled || remoteState.rhythmBackfilled),
      visitedPrefectureCount: maxVisited > 0 ? maxVisited : null,
      firstVisit,
      unlocked,
      seen,
      prefs: preferRemotePrefs
        ? { toasts: remoteState.prefs ? Boolean(remoteState.prefs.toasts) : true }
        : { toasts: localState.prefs ? Boolean(localState.prefs.toasts) : true },
      progress: {
        pages: mergeUnique(localState.progress?.pages, remoteState.progress?.pages),
        languages: mergeUnique(localState.progress?.languages, remoteState.progress?.languages),
        seasons: mergeUnique(localState.progress?.seasons, remoteState.progress?.seasons),
        naturalSeasons: mergeUnique(localState.progress?.naturalSeasons, remoteState.progress?.naturalSeasons),
        prefectures: mergeUnique(localState.progress?.prefectures, remoteState.progress?.prefectures),
        photos: mergeUnique(localState.progress?.photos, remoteState.progress?.photos),
        shards: mergeUnique(localState.progress?.shards, remoteState.progress?.shards),
        pageSeq: preferRemotePrefs
          ? (Array.isArray(remoteState.progress?.pageSeq) && remoteState.progress.pageSeq.length ? [...remoteState.progress.pageSeq] : [...(localState.progress?.pageSeq || [])])
          : (Array.isArray(localState.progress?.pageSeq) && localState.progress.pageSeq.length ? [...localState.progress.pageSeq] : [...(remoteState.progress?.pageSeq || [])]),
        seasonSeq: preferRemotePrefs
          ? (Array.isArray(remoteState.progress?.seasonSeq) && remoteState.progress.seasonSeq.length ? [...remoteState.progress.seasonSeq] : [...(localState.progress?.seasonSeq || [])])
          : (Array.isArray(localState.progress?.seasonSeq) && localState.progress.seasonSeq.length ? [...localState.progress.seasonSeq] : [...(remoteState.progress?.seasonSeq || [])])
      }
    };
  }

  function isValidRhythmRecord(rec) {
    if (!rec || typeof rec !== "object") return false;
    return Number.isInteger(rec.score) &&
      Number.isInteger(rec.maxCombo) &&
      rec.score >= 0 &&
      rec.score <= 71000 &&
      rec.score % 500 === 0 &&
      rec.maxCombo >= 0 &&
      rec.maxCombo <= 71;
  }

  function createEngine(options = {}) {
    const data = getData(options.data);
    if (!data) {
      throw new Error("Achievements data not loaded");
    }

    const storage = options.storage || createMemoryStorage();
    const nowFn = typeof options.now === "function" ? options.now : () => Date.now();
    const getNaturalSeason = typeof options.getNaturalSeason === "function"
      ? options.getNaturalSeason
      : null;
    const getVisitedCount = typeof options.getVisitedCount === "function"
      ? options.getVisitedCount
      : () => 0;
    const onQueueReady = typeof options.onQueueReady === "function"
      ? options.onQueueReady
      : null;
    const onReset = typeof options.onReset === "function"
      ? options.onReset
      : null;

    const secrets = data.SECRETS || [];
    const byId = new Map([...data.ACHIEVEMENTS, ...secrets].map((a) => [a.id, a]));
    const validIds = new Set(byId.keys());

    let state = null;
    let deferring = false;
    const toastQueue = [];

    function todayStr() {
      return formatLocalDate(nowFn());
    }

    function parseRemoteState(rawText) {
      if (!rawText) return null;
      try {
        const parsed = JSON.parse(rawText);
        return sanitizeState(parsed, todayStr(), validIds);
      } catch {
        return null;
      }
    }

    function readRemoteState() {
      return parseRemoteState(safeGetItem(storage, STORAGE_KEY));
    }

    function load() {
      const remote = readRemoteState();
      state = remote || createEmptyState(todayStr());
    }

    function save() {
      const rawRemote = safeGetItem(storage, STORAGE_KEY);
      const remote = parseRemoteState(rawRemote);
      if (remote) {
        const prevEpoch = state.resetEpoch || 0;
        state = mergeStates(state, remote, { preferRemotePrefs: false });
        if ((remote.resetEpoch || 0) > prevEpoch) {
          toastQueue.length = 0;
          deferring = false;
          if (onReset) onReset();
        }
      }
      const nextJson = JSON.stringify(state);
      if (nextJson === rawRemote) return false;
      safeSetItem(storage, STORAGE_KEY, nextJson);
      return true;
    }

    function syncFromStorage() {
      const remote = readRemoteState();
      if (!remote) return false;
      const prevEpoch = state.resetEpoch || 0;
      state = mergeStates(state, remote, { preferRemotePrefs: true });
      if ((remote.resetEpoch || 0) > prevEpoch) {
        toastQueue.length = 0;
        deferring = false;
        if (onReset) onReset();
      }
      return true;
    }

    function isUnlocked(id) {
      return Object.prototype.hasOwnProperty.call(state.unlocked, id);
    }

    function unlock(id, { silentOverride = false, dateOverride } = {}) {
      const def = byId.get(id);
      if (!def || isUnlocked(id)) return null;

      const dateValue = dateOverride !== undefined ? dateOverride : todayStr();
      state.unlocked[id] = dateValue;
      const isSilent = Boolean(def.silent || silentOverride);
      if (isSilent) {
        state.seen[id] = true;
      }
      return { ...def, unlockedAt: dateValue, silent: isSilent };
    }

    function pushUniqueString(arr, val, allowFn) {
      const s = String(val || "").trim();
      if (!s || (allowFn && !allowFn(s))) return false;
      if (arr.includes(s)) return false;
      arr.push(s);
      return true;
    }

    function pushSeq(arr, val, allowFn, maxLen) {
      const s = String(val || "").trim();
      if (!s || (allowFn && !allowFn(s))) return false;
      if (arr.length > 0 && arr[arr.length - 1] === s) return false;
      arr.push(s);
      if (arr.length > maxLen) arr.splice(0, arr.length - maxLen);
      return true;
    }

    function seqMatches(arr, target) {
      if (!Array.isArray(arr) || arr.length < target.length) return false;
      const offset = arr.length - target.length;
      for (let i = 0; i < target.length; i += 1) {
        if (arr[offset + i] !== target[i]) return false;
      }
      return true;
    }

    function qualifiesForUltimate() {
      const requiredSeries = Array.isArray(data.SECRET_SERIES) && data.SECRET_SERIES.length
        ? data.SECRET_SERIES
        : ["rhythm", "vrchat", "touhou", "zombies"];
      const counts = {};
      for (const s of requiredSeries) counts[s] = 0;
      for (const def of secrets) {
        if (def.ultimate || !def.secretSeries) continue;
        if (isUnlocked(def.id) && Object.prototype.hasOwnProperty.call(counts, def.secretSeries)) {
          counts[def.secretSeries] += 1;
        }
      }
      return requiredSeries.every((s) => counts[s] >= 3);
    }

    function enqueueToast(item) {
      if (!item || item.silent || !state.prefs.toasts) return;
      toastQueue.push(item);
      if (!deferring && onQueueReady) {
        onQueueReady();
      }
    }

    function flushDeferred() {
      deferring = false;
      if (toastQueue.length > 0 && state.prefs.toasts && onQueueReady) {
        onQueueReady();
      }
    }

    function backfillRhythmRecord() {
      const raw = safeGetItem(storage, RHYTHM_RECORD_KEY);
      if (!raw) return [];
      let rec = null;
      try {
        rec = JSON.parse(raw);
      } catch {
        return [];
      }
      if (!isValidRhythmRecord(rec)) return [];

      const backfilled = [];
      const u1 = unlock("first_moonlit_dance", { silentOverride: true, dateOverride: null });
      if (u1) backfilled.push(u1);
      if (rec.maxCombo === 71) {
        const u2 = unlock("full_combo", { silentOverride: true, dateOverride: null });
        if (u2) backfilled.push(u2);
      }
      if (rec.score === 71000) {
        const u3 = unlock("all_perfect", { silentOverride: true, dateOverride: null });
        if (u3) backfilled.push(u3);
      }
      if (backfilled.length > 0) save();
      return backfilled;
    }

    load();
    const initialVisited = getVisitedCount();
    if (Number.isInteger(initialVisited) && initialVisited > 0) {
      state.visitedPrefectureCount = initialVisited;
    }
    if (!state.rhythmBackfilled) {
      backfillRhythmRecord();
      state.rhythmBackfilled = true;
    }
    save();

    function track(eventName, payload = {}) {
      syncFromStorage();
      let dirty = false;
      const newlyUnlocked = [];
      const addUnlock = (id, opts) => {
        const item = unlock(id, opts);
        if (item) {
          newlyUnlocked.push(item);
          dirty = true;
          if (item.series === "secret" && !item.ultimate && !isUnlocked("uuz") && qualifiesForUltimate()) {
            const ult = unlock("uuz");
            if (ult) newlyUnlocked.push(ult);
          }
        }
      };

      const dataObj = payload && typeof payload === "object" ? payload : {};

      if (eventName === "page_visit") {
        addUnlock("first_visit", { silentOverride: true });

        if (pushUniqueString(state.progress.pages, dataObj.page, (p) => VALID_PAGES.includes(p))) {
          dirty = true;
          if (state.progress.pages.length >= 5) addUnlock("courtyard_stroll");
        } else if (state.progress.pages.length >= 5) {
          addUnlock("courtyard_stroll");
        }

        if (pushSeq(state.progress.pageSeq, dataObj.page, (p) => VALID_PAGES.includes(p), 5)) {
          dirty = true;
          if (seqMatches(state.progress.pageSeq, BUS_ROUTE_B_TARGET)) {
            addUnlock("bus_route_b");
          }
        }

        if (pushUniqueString(state.progress.languages, dataObj.lang, (l) => VALID_LANGS.includes(l))) {
          dirty = true;
          if (state.progress.languages.length >= 3) addUnlock("trilingual_traveler");
        }

        if (pushUniqueString(state.progress.seasons, dataObj.season, (s) => VALID_SEASONS.includes(s))) {
          dirty = true;
          if (state.progress.seasons.length >= 4) addUnlock("four_seasons_tour");
        }
        if (state.progress.seasonSeq.length === 0 && pushSeq(state.progress.seasonSeq, dataObj.season, (s) => VALID_SEASONS.includes(s), 4)) {
          dirty = true;
        }

        const natSeason = dataObj.naturalSeason || (getNaturalSeason ? getNaturalSeason(nowFn()) : null);
        if (pushUniqueString(state.progress.naturalSeasons, natSeason, (s) => VALID_SEASONS.includes(s))) {
          dirty = true;
          if (state.progress.naturalSeasons.length >= 4) addUnlock("through_the_seasons");
        }

        const hour = Number.isInteger(dataObj.localHour) ? dataObj.localHour : new Date(nowFn()).getHours();
        if (hour >= 0 && hour < 5) {
          addUnlock("dead_of_night");
        }

        if (daysBetweenDates(state.firstVisit, todayStr()) >= 7) {
          addUnlock("long_awaited_reunion");
        }
      } else if (eventName === "theme_change") {
        addUnlock("day_and_night");
        const hour = Number.isInteger(dataObj.localHour) ? dataObj.localHour : new Date(nowFn()).getHours();
        if (dataObj.theme === "dark" && dataObj.bgmPlaying === true && hour >= 0 && hour < 5) {
          addUnlock("imperishable_night");
        }
      } else if (eventName === "lang_change") {
        if (pushUniqueString(state.progress.languages, dataObj.lang, (l) => VALID_LANGS.includes(l))) {
          dirty = true;
        }
        if (state.progress.languages.length >= 3) addUnlock("trilingual_traveler");
      } else if (eventName === "season_change") {
        const nextSeason = String(dataObj.season || "").trim();
        const prevSeason = String(dataObj.prevSeason || state.progress.seasonSeq[state.progress.seasonSeq.length - 1] || "").trim();
        if (prevSeason === "winter" && nextSeason === "spring") {
          addUnlock("spring_snow_incident");
        }
        if (pushUniqueString(state.progress.seasons, nextSeason, (s) => VALID_SEASONS.includes(s))) {
          dirty = true;
        }
        if (pushSeq(state.progress.seasonSeq, nextSeason, (s) => VALID_SEASONS.includes(s), 4)) {
          dirty = true;
          if (seqMatches(state.progress.seasonSeq, CYCLE_TARGET)) {
            addUnlock("cycle_continues");
          }
        }
        if (state.progress.seasons.length >= 4) addUnlock("four_seasons_tour");
      } else if (eventName === "prefecture_view") {
        if (dataObj.visited) {
          const code = Number(dataObj.code);
          if (Number.isInteger(code) && code >= 1 && code <= 47 && !state.progress.prefectures.includes(code)) {
            state.progress.prefectures.push(code);
            dirty = true;
          }
          if (state.progress.prefectures.length >= 1) {
            addUnlock("journey_begins");
          }
          const targetTotal = Number.isInteger(dataObj.totalVisited) && dataObj.totalVisited > 0
            ? dataObj.totalVisited
            : getVisitedCount();
          if (Number.isInteger(targetTotal) && targetTotal > 0 && state.visitedPrefectureCount !== targetTotal) {
            state.visitedPrefectureCount = targetTotal;
            dirty = true;
          }
          if (targetTotal > 0 && state.progress.prefectures.length >= targetTotal) {
            addUnlock("across_the_land");
          }
        }
      } else if (eventName === "photo_view") {
        if (pushUniqueString(state.progress.photos, dataObj.id, (p) => p.length > 0)) {
          dirty = true;
        }
        if (state.progress.photos.length >= 10) {
          addUnlock("scenery_collector");
        }
      } else if (eventName === "random_prefecture") {
        addUnlock("with_the_wind");
        if (Number(dataObj.streak) >= 10) {
          addUnlock("just_one_more_world");
        }
      } else if (eventName === "bgm_play") {
        addUnlock("courtyard_echo");
        const hour = Number.isInteger(dataObj.localHour) ? dataObj.localHour : new Date(nowFn()).getHours();
        if (dataObj.theme === "dark" && hour >= 0 && hour < 5) {
          addUnlock("imperishable_night");
        }
      } else if (eventName === "bgm_muted_play") {
        if (Number(dataObj.count) >= 3) {
          addUnlock("youre_on_mute");
        }
      } else if (eventName === "mirror_dweller") {
        addUnlock("mirror_dweller");
      } else if (eventName === "element_115_shard") {
        if (pushUniqueString(state.progress.shards, dataObj.page, (p) => VALID_SHARDS.includes(p))) {
          dirty = true;
        }
        if (state.progress.shards.length >= VALID_SHARDS.length) {
          addUnlock("element_115");
        }
      } else if (eventName === "game_start") {
        deferring = true;
      } else if (eventName === "game_complete") {
        const total = Number(dataObj.total) || 0;
        const perfect = Number(dataObj.perfect) || 0;
        const miss = Number(dataObj.miss) || 0;
        const good = Number(dataObj.good) || 0;
        addUnlock("first_moonlit_dance");
        if (total === 71 && perfect === 70 && good === 1 && miss === 0) {
          addUnlock("one_good");
        }
        if (total === 71 && perfect === 70 && good === 0 && miss === 1 && dataObj.lastNoteGrade === "Miss") {
          addUnlock("max_minus_one");
        }
        if (total > 0 && miss === 0) {
          addUnlock("full_combo");
          if (good === 0) {
            addUnlock("all_perfect");
            if (dataObj.season === "spring") {
              addUnlock("perfect_cherry_blossom");
            }
          }
        }
        deferring = false;
      } else if (eventName === "game_exit") {
        deferring = false;
      } else if (eventName === "refuse_fate") {
        if (isUnlocked("grievous_lady") && isUnlocked("fracture_ray")) {
          addUnlock("last_moment");
        }
      } else if (eventName === "accept_arcaea") {
        if (isUnlocked("last_moment")) {
          addUnlock("last_eternity");
        }
      } else if (eventName === "avatar_rhythm") {
        addUnlock("xterfusion");
      } else if (eventName === "dev_unlock") {
        addUnlock("behind_the_gate");
      } else if (eventName === "terminal_command") {
        const cmd = String(dataObj.command || "").toLowerCase();
        addUnlock("netherworld_terminal");
        if (cmd === "727") addUnlock("wysi");
        if (cmd === "anomaly") {
          if (dataObj.theme === "light") addUnlock("fracture_ray");
          else addUnlock("grievous_lady");
        }
        if (cmd === "testify" && isUnlocked("grievous_lady") && isUnlocked("fracture_ray")) {
          addUnlock("testify");
        }
        if (cmd === "performance") addUnlock("very_poor");
        if (cmd === "kronorium") addUnlock("the_kronorium");
        if (cmd === "sudo") {
          addUnlock("no_root_here");
        }
      } else if (eventName === "sakura_storm") {
        addUnlock("sakura_storm");
        if (dataObj.season === "spring" && dataObj.theme === "dark" && dataObj.bgmPlaying === true) {
          addUnlock("saigyou_ayakashi");
        }
      }

      if (dirty) {
        save();
      }

      for (const item of newlyUnlocked) {
        enqueueToast(item);
      }

      if ((eventName === "game_complete" || eventName === "game_exit") && newlyUnlocked.length === 0) {
        flushDeferred();
      }

      return newlyUnlocked;
    }

    function shiftToast() {
      if (deferring || toastQueue.length === 0) return null;
      return toastQueue.shift();
    }

    function markAllSeen() {
      let changed = false;
      for (const id of Object.keys(state.unlocked)) {
        if (!state.seen[id]) {
          state.seen[id] = true;
          changed = true;
        }
      }
      if (changed) save();
    }

    function hasUnseen() {
      return Object.keys(state.unlocked).some((id) => !state.seen[id]);
    }

    function setToastsEnabled(flag) {
      state.prefs.toasts = Boolean(flag);
      if (!state.prefs.toasts) {
        toastQueue.length = 0;
      }
      save();
    }

    function reset() {
      const nextEpoch = (state.resetEpoch || 0) + 1;
      const prevToasts = state.prefs ? Boolean(state.prefs.toasts) : true;
      const prevVisitedCount = state.visitedPrefectureCount || null;
      state = createEmptyState(todayStr());
      state.resetEpoch = nextEpoch;
      state.rhythmBackfilled = true;
      state.prefs.toasts = prevToasts;
      state.visitedPrefectureCount = prevVisitedCount;
      toastQueue.length = 0;
      deferring = false;
      safeSetItem(storage, STORAGE_KEY, JSON.stringify(state));
    }

    function getProgressFor(def) {
      if (!def.progressKey) return null;
      const list = state.progress[def.progressKey];
      const current = Array.isArray(list) ? list.length : 0;
      let target = def.target || 0;
      if (def.dynamicTarget === "visitedPrefectures") {
        const dynamic = getVisitedCount() || state.visitedPrefectureCount || 0;
        target = dynamic > 0 ? dynamic : null;
      }
      if (target === null) {
        return isUnlocked(def.id) ? { current: Math.max(current, 1), target: null } : { current, target: null };
      }
      if (isUnlocked(def.id)) {
        return { current: Math.max(current, target), target };
      }
      return { current: Math.min(current, target), target };
    }

    function getSummary() {
      const counts = { common: 0, rare: 0, epic: 0, legendary: 0 };
      let unlockedCount = 0;
      let latest = null;
      let latestDate = "";

      for (const def of data.ACHIEVEMENTS) {
        if (!isUnlocked(def.id)) continue;
        unlockedCount += 1;
        if (Object.prototype.hasOwnProperty.call(counts, def.rarity)) {
          counts[def.rarity] += 1;
        }
        const dt = state.unlocked[def.id];
        if (dt && (!latestDate || dt >= latestDate)) {
          latestDate = dt;
          latest = { ...def, unlockedAt: dt };
        } else if (!latest) {
          latest = { ...def, unlockedAt: dt };
        }
      }

      const total = data.ACHIEVEMENTS.length;
      const percent = total > 0 ? Math.round((unlockedCount / total) * 100) : 0;
      return {
        unlockedCount,
        unlockedSecrets: secrets.filter((def) => isUnlocked(def.id)),
        total,
        percent,
        counts,
        latest
      };
    }

    function formatTerminalSummary(lang = "en") {
      const copy = data.UI_COPY[lang] || data.UI_COPY.en;
      const summary = getSummary();
      const filled = Math.round((summary.percent / 100) * 20);
      const bar = "█".repeat(filled) + "░".repeat(20 - filled);

      const lines = [
        `  ${copy.termHeader}`,
        "",
        `  ${copy.termCollection.padEnd(13, " ")}${summary.unlockedCount} / ${summary.total}`,
        `  ${copy.termProgress.padEnd(13, " ")}${bar} ${summary.percent}%`,
        "",
        `  ${(data.RARITIES.common.label[lang] || "Common").padEnd(13, " ")}${summary.counts.common}`,
        `  ${(data.RARITIES.rare.label[lang] || "Rare").padEnd(13, " ")}${summary.counts.rare}`,
        `  ${(data.RARITIES.epic.label[lang] || "Epic").padEnd(13, " ")}${summary.counts.epic}`,
        `  ${(data.RARITIES.legendary.label[lang] || "Legendary").padEnd(13, " ")}${summary.counts.legendary}`
      ];

      if (summary.unlockedSecrets.length) {
        lines.push(`  ✦ ${data.SECRET_LABEL[lang] || data.SECRET_LABEL.en} +${summary.unlockedSecrets.length}`);
      }
      if (summary.latest) {
        const title = summary.latest.title[lang] || summary.latest.title.en;
        const dateLabel = summary.latest.unlockedAt
          ? formatDisplayDate(summary.latest.unlockedAt)
          : copy.earlierRecord;
        lines.push("", `  ${copy.termLatest}`, `  ✦ ${title} · ${dateLabel}`);
      } else {
        lines.push("", `  ${copy.termNone}`);
      }
      return lines;
    }

    function formatTerminalList(lang = "en") {
      const copy = data.UI_COPY[lang] || data.UI_COPY.en;
      const lines = [`  ${copy.termHeader}`, ""];
      const { unlockedSecrets } = getSummary();
      for (const def of [...data.ACHIEVEMENTS, ...unlockedSecrets]) {
        const unlocked = isUnlocked(def.id);
        if (unlocked) {
          const dt = state.unlocked[def.id];
          const dateLabel = dt ? formatDisplayDate(dt) : copy.earlierRecord;
          const title = def.title[lang] || def.title.en;
          const rarityLabel = def.series === "secret" ? data.SECRET_LABEL[lang] || data.SECRET_LABEL.en
            : (data.RARITIES[def.rarity] && data.RARITIES[def.rarity].label[lang]) || def.rarity;
          lines.push(`  ✦ [${rarityLabel}] ${title} · ${dateLabel}`);
        } else if (def.hidden) {
          lines.push(`  · ${copy.termHidden}`);
        } else {
          const title = def.title[lang] || def.title.en;
          const prog = getProgressFor(def);
          const suffix = prog
            ? (prog.target !== null
              ? ` (${prog.current}/${prog.target})`
              : ` (${copy.visitedRegionsOnly ? copy.visitedRegionsOnly(prog.current) : prog.current})`)
            : "";
          lines.push(`  · ${title}${suffix} — ${copy.termLocked}`);
        }
      }
      return lines;
    }

    return {
      getState: () => JSON.parse(JSON.stringify(state)),
      isUnlocked,
      track,
      backfillRhythmRecord,
      shiftToast,
      isDeferring: () => deferring,
      getQueueLength: () => toastQueue.length,
      markAllSeen,
      hasUnseen,
      setToastsEnabled,
      reset,
      syncFromStorage,
      getProgressFor,
      getSummary,
      formatTerminalSummary,
      formatTerminalList
    };
  }

  // --------------------------------------------------------------------------
  // Browser Runtime (Toast Queue, Journal Modal, Event Listeners)
  // --------------------------------------------------------------------------
  function detectPageId() {
    if (typeof window === "undefined" || !window.location) return null;
    const path = String(window.location.pathname || "/").toLowerCase();
    if (path === "/" || path.endsWith("/index.html")) return "home";
    if (path.endsWith("/projects.html") || path.endsWith("/projects")) return "works";
    if (path.endsWith("/arcade.html") || path.endsWith("/arcade")) return "play";
    if (path.endsWith("/travel.html") || path.endsWith("/travel")) return "angya";
    if (path.endsWith("/colophon.html") || path.endsWith("/colophon")) return "colophon";
    return null;
  }

  function getDocLang() {
    if (typeof document === "undefined" || !document.documentElement) return "en";
    const lang = String(document.documentElement.lang || "").toLowerCase();
    if (lang.startsWith("zh")) return "zh";
    if (lang.startsWith("ja")) return "ja";
    return "en";
  }

  function createSvgIcon(data, iconKey, size = 16) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.75");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = (data.ICONS && data.ICONS[iconKey]) || data.ICONS.lock || "";
    return svg;
  }

  function initBrowserRuntime() {
    const data = getData();
    if (!data || typeof document === "undefined" || typeof window === "undefined") return null;

    const getVisitedCount = () => {
      if (window.TRAVEL_DATA && window.TRAVEL_DATA.visited) {
        return Object.keys(window.TRAVEL_DATA.visited).length;
      }
      return data.DEFAULT_VISITED_PREFECTURES || 0;
    };

    const getNaturalSeason = (ms) => {
      if (window.SiteCore && typeof window.SiteCore.getAutoSeason === "function") {
        return window.SiteCore.getAutoSeason(ms);
      }
      const jstMonth = new Date(ms + 9 * 3600000).getUTCMonth() + 1;
      if (jstMonth >= 3 && jstMonth <= 5) return "spring";
      if (jstMonth >= 6 && jstMonth <= 8) return "summer";
      if (jstMonth >= 9 && jstMonth <= 11) return "autumn";
      return "winter";
    };

    let activeToastTimer = null;
    let fadeToastTimer = null;
    let toastShowing = false;
    let toastHost = null;

    function clearActiveToast() {
      clearTimeout(activeToastTimer);
      clearTimeout(fadeToastTimer);
      activeToastTimer = null;
      fadeToastTimer = null;
      toastShowing = false;
      if (toastHost) {
        toastHost.textContent = "";
        if (typeof toastHost.hidePopover === "function") {
          try { toastHost.hidePopover(); } catch {}
        }
      }
    }

    function ensureToastHost() {
      if (toastHost && document.body.contains(toastHost)) return toastHost;
      toastHost = document.getElementById("achievement-toast-host");
      if (!toastHost) {
        toastHost = document.createElement("div");
        toastHost.id = "achievement-toast-host";
        toastHost.setAttribute("role", "status");
        toastHost.setAttribute("aria-live", "polite");
        if (typeof toastHost.showPopover === "function") {
          toastHost.setAttribute("popover", "manual");
        }
        document.body.appendChild(toastHost);
      }
      return toastHost;
    }

    function showNextToast() {
      if (toastShowing) return;
      const item = engine.shiftToast();
      if (!item) return;

      toastShowing = true;
      const host = ensureToastHost();
      if (typeof host.showPopover === "function") {
        try {
          if (!host.matches(":popover-open")) host.showPopover();
        } catch {}
      }

      const lang = getDocLang();
      const copy = data.UI_COPY[lang] || data.UI_COPY.en;
      const rarity = data.RARITIES[item.rarity] || data.RARITIES.common;

      const card = document.createElement("div");
      card.className = `ach-toast${item.rarity === "legendary" ? " ach-toast--legendary" : ""}`;
      if (item.series === "secret") card.dataset.secret = item.id;
      else card.style.setProperty("--ach-accent", rarity.color);

      const eyebrow = document.createElement("div");
      eyebrow.className = "ach-toast-eyebrow";
      eyebrow.textContent = item.series === "secret" ? `✦ ${data.SECRET_LABEL[lang]}`
        : item.rarity === "legendary"
        ? `✦ ${copy.toastLegendary}`
        : `✦ ${copy.toastTitle}`;

      const body = document.createElement("div");
      body.className = "ach-toast-body";

      const iconWrap = document.createElement("span");
      iconWrap.className = "ach-toast-icon";
      iconWrap.appendChild(createSvgIcon(data, item.icon, 16));

      const textWrap = document.createElement("div");
      const titleEl = document.createElement("div");
      titleEl.className = "ach-toast-title";
      titleEl.textContent = item.title[lang] || item.title.en;

      const flavorEl = document.createElement("div");
      flavorEl.className = "ach-toast-flavor";
      flavorEl.textContent = (item.flavor && (item.flavor[lang] || item.flavor.en)) || "";

      textWrap.append(titleEl, flavorEl);
      body.append(iconWrap, textWrap);
      card.append(eyebrow, body);

      host.textContent = "";
      host.appendChild(card);

      requestAnimationFrame(() => {
        card.classList.add("is-visible");
      });

      clearTimeout(activeToastTimer);
      clearTimeout(fadeToastTimer);
      activeToastTimer = setTimeout(() => {
        card.classList.remove("is-visible");
        fadeToastTimer = setTimeout(() => {
          if (card.parentNode === host) host.removeChild(card);
          if (host.childElementCount === 0 && typeof host.hidePopover === "function") {
            try { host.hidePopover(); } catch {}
          }
          toastShowing = false;
          showNextToast();
        }, 280);
      }, 3200);
    }

    const engine = createEngine({
      storage: (() => {
        try { return window.localStorage; } catch { return createMemoryStorage(); }
      })(),
      getNaturalSeason,
      getVisitedCount,
      data,
      onQueueReady: showNextToast,
      onReset: clearActiveToast
    });

    function syncUnreadDot() {
      const btn = document.getElementById("journal-open");
      if (!btn) return;
      btn.classList.add("journal-footer-btn");
      let dot = btn.querySelector(".journal-unread-dot");
      const unseen = engine.hasUnseen();
      if (!dot && unseen) {
        dot = document.createElement("span");
        dot.className = "journal-unread-dot";
        dot.setAttribute("aria-hidden", "true");
        btn.appendChild(dot);
      }
      if (dot) {
        dot.hidden = !unseen;
      }
    }

    function syncJournalButtonLabel() {
      const btn = document.getElementById("journal-open");
      if (!btn) return;
      const lang = getDocLang();
      const copy = data.UI_COPY[lang] || data.UI_COPY.en;
      const label = copy.footerBtn || "Traveler's Journal";
      const dot = btn.querySelector(".journal-unread-dot");
      btn.textContent = label;
      if (dot) btn.appendChild(dot);
    }

    // Modal state
    let modalBackdrop = null;
    let activeSeries = "all";
    // Document-local rendering override only. Never unlock or save synthetic records.
    let previewAll = false;
    let confirmReset = false;
    let prevFocusEl = null;

    function buildModal() {
      if (modalBackdrop && document.body.contains(modalBackdrop)) return modalBackdrop;
      modalBackdrop = document.createElement("div");
      modalBackdrop.id = "achievements-modal";
      modalBackdrop.className = "ach-modal-backdrop";
      modalBackdrop.hidden = true;
      modalBackdrop.setAttribute("role", "dialog");
      modalBackdrop.setAttribute("aria-modal", "true");
      modalBackdrop.setAttribute("aria-labelledby", "ach-modal-title");

      const card = document.createElement("div");
      card.className = "ach-modal-card";
      modalBackdrop.appendChild(card);

      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeModal();
      });

      document.body.appendChild(modalBackdrop);
      return modalBackdrop;
    }

    function getFocusSelectorInModal() {
      if (!modalBackdrop || modalBackdrop.hidden) return null;
      const active = document.activeElement;
      if (!active || !modalBackdrop.contains(active)) return null;
      if (active.id) return `#${active.id}`;
      if (active.classList && active.classList.contains("ach-tab") && active.dataset.series) {
        return `.ach-tab[data-series="${active.dataset.series}"]`;
      }
      return null;
    }

    function renderModal({ focusSelector = null, preserveScroll = false } = {}) {
      if (!modalBackdrop) return;
      const card = modalBackdrop.querySelector(".ach-modal-card");
      if (!card) return;

      const prevBody = modalBackdrop.querySelector(".ach-body");
      const prevScroll = preserveScroll && prevBody ? prevBody.scrollTop : 0;
      const effectiveFocus = focusSelector || (preserveScroll ? getFocusSelectorInModal() : null);

      const lang = getDocLang();
      const copy = data.UI_COPY[lang] || data.UI_COPY.en;
      const summary = previewAll ? {
        unlockedCount: data.ACHIEVEMENTS.length,
        total: data.ACHIEVEMENTS.length,
        percent: 100,
        unlockedSecrets: data.SECRETS
      } : engine.getSummary();
      const state = engine.getState();

      card.textContent = "";

      // Header
      const head = document.createElement("div");
      head.className = "ach-modal-head";

      const headText = document.createElement("div");
      const eyebrow = document.createElement("div");
      eyebrow.className = "ach-eyebrow";
      eyebrow.textContent = previewAll ? `[DEV] ${copy.previewLabel}` : copy.eyebrow;

      const title = document.createElement("h2");
      title.id = "ach-modal-title";
      title.className = "ach-modal-title";
      title.textContent = copy.title;

      const intro = document.createElement("p");
      intro.className = "ach-intro";
      intro.textContent = copy.intro;

      headText.append(eyebrow, title, intro);

      const closeBtn = document.createElement("button");
      closeBtn.id = "achievements-close";
      closeBtn.type = "button";
      closeBtn.className = "icon-btn modal-close";
      closeBtn.setAttribute("aria-label", copy.closeLabel);
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", closeModal);

      head.append(headText, closeBtn);
      card.appendChild(head);

      // Progress bar
      const progWrap = document.createElement("div");
      progWrap.className = "ach-progress-wrap";

      const progMeta = document.createElement("div");
      progMeta.className = "ach-progress-meta";

      const countSpan = document.createElement("span");
      countSpan.className = "ach-progress-count";
      countSpan.textContent = `${copy.collected} ${summary.unlockedCount} / ${summary.total}`;
      const extras = summary.unlockedSecrets;
      if (extras.length) countSpan.textContent += ` · ✦ ${data.SECRET_LABEL[lang]} +${extras.length}`;

      const pctSpan = document.createElement("span");
      pctSpan.className = "ach-progress-pct";
      pctSpan.textContent = `${summary.percent}%`;

      progMeta.append(countSpan, pctSpan);

      const track = document.createElement("div");
      track.className = "ach-progress-track";
      const fill = document.createElement("div");
      fill.className = "ach-progress-fill";
      fill.style.width = `${summary.percent}%`;
      track.appendChild(fill);

      progWrap.append(progMeta, track);
      card.appendChild(progWrap);

      // Tabs
      const tabs = document.createElement("div");
      tabs.className = "ach-tabs";
      tabs.setAttribute("role", "tablist");

      const tabItems = [{ id: "all", label: copy.allTab }, ...data.SERIES.map((s) => ({
        id: s.id,
        label: s.label[lang] || s.label.en
      }))];

      if (extras.length) tabItems.push({ id: "secret", label: `✦ ${data.SECRET_LABEL[lang]}` });
      else if (activeSeries === "secret") activeSeries = "all";
      for (const t of tabItems) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `ach-tab${activeSeries === t.id ? " is-active" : ""}`;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(activeSeries === t.id));
        btn.dataset.series = t.id;
        btn.textContent = t.label;
        btn.addEventListener("click", () => {
          activeSeries = t.id;
          renderModal({ focusSelector: `.ach-tab[data-series="${t.id}"]` });
        });
        btn.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const list = [...tabs.querySelectorAll(".ach-tab")];
          const idx = list.indexOf(btn);
          if (idx === -1) return;
          const nextIdx = e.key === "ArrowRight"
            ? (idx + 1) % list.length
            : (idx - 1 + list.length) % list.length;
          const targetTab = list[nextIdx];
          if (targetTab) {
            activeSeries = targetTab.dataset.series || "all";
            renderModal({ focusSelector: `.ach-tab[data-series="${activeSeries}"]` });
          }
        });
        tabs.appendChild(btn);
      }
      card.appendChild(tabs);

      // Grid
      const body = document.createElement("div");
      body.className = "ach-body";

      function buildCard(def) {
        const earned = engine.isUnlocked(def.id);
        const unlocked = previewAll || earned;
        const isSecretLocked = Boolean(def.hidden && !unlocked);
        const rarity = data.RARITIES[def.rarity] || data.RARITIES.common;

        const item = document.createElement("article");
        item.className = `ach-card${unlocked ? " is-unlocked" : " is-locked"}${isSecretLocked ? " is-secret-locked" : ""}${unlocked && def.rarity === "legendary" ? " ach-card--legendary" : ""}${def.ultimate ? " ach-card--ultimate" : ""}`;
        item.dataset.achievementId = def.id;
        if (def.series === "secret") {
          item.dataset.secret = def.id;
          if (def.secretSeries) item.dataset.secretSeries = def.secretSeries;
        } else if (!isSecretLocked) {
          item.style.setProperty("--ach-accent", rarity.color);
        }

        const top = document.createElement("div");
        top.className = "ach-card-top";

        const headLeft = document.createElement("div");
        headLeft.className = "ach-card-head";

        const iconBox = document.createElement("span");
        iconBox.className = "ach-icon";
        iconBox.appendChild(createSvgIcon(data, isSecretLocked ? "lock" : def.icon, 16));

        const cardTitle = document.createElement("h3");
        cardTitle.className = "ach-card-title";
        cardTitle.textContent = isSecretLocked ? copy.hiddenTitle : (def.title[lang] || def.title.en);

        headLeft.append(iconBox, cardTitle);
        top.appendChild(headLeft);

        if (!isSecretLocked) {
          const pill = document.createElement("span");
          pill.className = "ach-rarity-pill";
          pill.textContent = def.series === "secret" ? data.SECRET_LABEL[lang] : rarity.label[lang] || rarity.label.en;
          top.appendChild(pill);
        }

        item.appendChild(top);

        const desc = document.createElement("p");
        desc.className = "ach-card-desc";
        desc.textContent = isSecretLocked ? copy.hiddenDesc : (def.desc[lang] || def.desc.en);
        item.appendChild(desc);

        if (unlocked && def.flavor) {
          const flavorEl = document.createElement("p");
          flavorEl.className = "ach-card-flavor";
          flavorEl.textContent = def.flavor[lang] || def.flavor.en;
          item.appendChild(flavorEl);
        }

        const foot = document.createElement("div");
        foot.className = "ach-card-foot";

        if (unlocked) {
          const dt = state.unlocked[def.id];
          const dateSpan = document.createElement("span");
          dateSpan.className = "ach-card-date";
          dateSpan.textContent = !earned ? copy.previewLabel : dt ? formatDisplayDate(dt) : copy.earlierRecord;

          const checkSpan = document.createElement("span");
          checkSpan.className = "ach-card-check";
          checkSpan.setAttribute("aria-hidden", "true");
          checkSpan.textContent = "✓";
          foot.append(dateSpan, checkSpan);
        } else if (isSecretLocked) {
          const waitSpan = document.createElement("span");
          waitSpan.textContent = copy.hiddenStatus;
          foot.appendChild(waitSpan);
        } else {
          const prog = engine.getProgressFor(def);
          if (prog && prog.target !== null && prog.target > 0) {
            const meter = document.createElement("div");
            meter.className = "ach-card-meter";
            const meterFill = document.createElement("div");
            meterFill.className = "ach-card-meter-fill";
            const pct = Math.max(0, Math.min(100, (prog.current / prog.target) * 100));
            meterFill.style.width = `${pct}%`;
            meter.appendChild(meterFill);
            item.appendChild(meter);
          }

          const lockSpan = document.createElement("span");
          lockSpan.textContent = copy.lockedLabel;
          foot.appendChild(lockSpan);

          if (prog) {
            const progSpan = document.createElement("span");
            progSpan.className = "ach-card-progress";
            progSpan.textContent = prog.target !== null
              ? `${prog.current} / ${prog.target}`
              : (copy.visitedRegionsOnly ? copy.visitedRegionsOnly(prog.current) : String(prog.current));
            foot.appendChild(progSpan);
          }
        }

        item.appendChild(foot);
        return item;
      }

      if (activeSeries === "secret") {
        const secWrap = document.createElement("section");
        secWrap.className = "ach-secrets-section ach-secrets-section--solo";
        const secHead = document.createElement("div");
        secHead.className = "ach-secrets-head";
        const secTitle = document.createElement("span");
        secTitle.className = "ach-secrets-title";
        secTitle.textContent = `✦ ${copy.secretsSection || data.SECRET_LABEL[lang]}`;
        const secCount = document.createElement("span");
        secCount.className = "ach-secrets-count";
        secCount.textContent = String(extras.length);
        secHead.append(secTitle, secCount);
        const secGrid = document.createElement("div");
        secGrid.className = "ach-grid ach-grid--secrets";
        for (const def of extras) secGrid.appendChild(buildCard(def));
        secWrap.append(secHead, secGrid);
        body.appendChild(secWrap);
      } else {
        const regularList = activeSeries === "all"
          ? data.ACHIEVEMENTS
          : data.ACHIEVEMENTS.filter((a) => a.series === activeSeries);
        const grid = document.createElement("div");
        grid.className = "ach-grid";
        for (const def of regularList) grid.appendChild(buildCard(def));
        body.appendChild(grid);

        if (activeSeries === "all" && extras.length > 0) {
          const secWrap = document.createElement("section");
          secWrap.className = "ach-secrets-section";
          const secHead = document.createElement("div");
          secHead.className = "ach-secrets-head";
          const secTitle = document.createElement("span");
          secTitle.className = "ach-secrets-title";
          secTitle.textContent = `✦ ${copy.secretsSection || data.SECRET_LABEL[lang]}`;
          const secCount = document.createElement("span");
          secCount.className = "ach-secrets-count";
          secCount.textContent = String(extras.length);
          secHead.append(secTitle, secCount);
          const secGrid = document.createElement("div");
          secGrid.className = "ach-grid ach-grid--secrets";
          for (const def of extras) secGrid.appendChild(buildCard(def));
          secWrap.append(secHead, secGrid);
          body.appendChild(secWrap);
        }
      }

      card.appendChild(body);

      // Footer
      const modalFoot = document.createElement("div");
      modalFoot.className = "ach-modal-foot";

      const note = document.createElement("p");
      note.className = "ach-foot-note";
      note.textContent = previewAll ? copy.previewNote : copy.privacyNote;

      const controls = document.createElement("div");
      controls.className = "ach-foot-controls";

      const toastPref = document.createElement("label");
      toastPref.className = "ach-toast-pref";
      const prefLabel = document.createElement("span");
      prefLabel.textContent = copy.toastsToggle;
      const switchBtn = document.createElement("button");
      switchBtn.type = "button";
      switchBtn.id = "ach-toast-switch";
      switchBtn.disabled = previewAll;
      switchBtn.className = "ach-switch-btn";
      switchBtn.setAttribute("role", "switch");
      switchBtn.setAttribute("aria-checked", String(state.prefs.toasts));
      switchBtn.setAttribute("aria-label", copy.toastsToggle);
      const thumb = document.createElement("span");
      thumb.className = "ach-switch-thumb";
      thumb.setAttribute("aria-hidden", "true");
      switchBtn.appendChild(thumb);
      switchBtn.addEventListener("click", () => {
        engine.setToastsEnabled(!engine.getState().prefs.toasts);
        renderModal({ focusSelector: "#ach-toast-switch" });
      });
      toastPref.append(prefLabel, switchBtn);
      controls.appendChild(toastPref);

      if (!confirmReset) {
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.id = "ach-reset-btn";
        resetBtn.disabled = previewAll;
        resetBtn.className = "ach-reset-btn";
        resetBtn.textContent = copy.clearBtn;
        resetBtn.addEventListener("click", () => {
          confirmReset = true;
          renderModal({ focusSelector: "#ach-reset-confirm" });
        });
        controls.appendChild(resetBtn);
      } else {
        const confirmWrap = document.createElement("span");
        confirmWrap.className = "ach-reset-confirm";

        const promptSpan = document.createElement("span");
        promptSpan.textContent = copy.clearConfirmPrompt;

        const yesBtn = document.createElement("button");
        yesBtn.type = "button";
        yesBtn.id = "ach-reset-confirm";
        yesBtn.className = "ach-reset-btn ach-reset-danger";
        yesBtn.textContent = copy.clearConfirmYes;
        yesBtn.addEventListener("click", () => {
          engine.reset();
          clearActiveToast();
          confirmReset = false;
          syncUnreadDot();
          renderModal({ focusSelector: "#ach-reset-btn" });
          if (window.SaiUtil && typeof window.SaiUtil.showToast === "function") {
            window.SaiUtil.showToast(copy.clearedToast);
          }
        });

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.id = "ach-reset-cancel";
        cancelBtn.className = "ach-reset-btn";
        cancelBtn.textContent = copy.clearCancel;
        cancelBtn.addEventListener("click", () => {
          confirmReset = false;
          renderModal({ focusSelector: "#ach-reset-btn" });
        });

        confirmWrap.append(promptSpan, yesBtn, cancelBtn);
        controls.appendChild(confirmWrap);
      }

      modalFoot.append(note, controls);
      card.appendChild(modalFoot);

      if (preserveScroll) {
        const nextBody = modalBackdrop.querySelector(".ach-body");
        if (nextBody) nextBody.scrollTop = prevScroll;
      }

      if (effectiveFocus) {
        const target = modalBackdrop.querySelector(effectiveFocus);
        if (target && typeof target.focus === "function") {
          target.focus();
        }
      }
    }

    function openModal(triggerEl) {
      buildModal();
      prevFocusEl = triggerEl || document.activeElement;
      confirmReset = false;
      if (!previewAll) engine.markAllSeen();
      syncUnreadDot();
      renderModal();
      modalBackdrop.hidden = false;
      document.documentElement.classList.add("modal-open");
      document.body.classList.add("modal-open");
      const closeBtn = document.getElementById("achievements-close");
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (!modalBackdrop || modalBackdrop.hidden) return;
      modalBackdrop.hidden = true;
      confirmReset = false;
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
      if (prevFocusEl && typeof prevFocusEl.focus === "function") {
        prevFocusEl.focus();
      }
      prevFocusEl = null;
    }

    document.addEventListener("keydown", (e) => {
      if (!modalBackdrop || modalBackdrop.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        const card = modalBackdrop.querySelector(".ach-modal-card");
        if (!card) return;
        const focusables = [...card.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')]
          .filter((el) => !el.hidden && el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener("storage", (e) => {
      if (e && e.key !== null && e.key !== STORAGE_KEY) return;
      if (engine.syncFromStorage()) {
        syncUnreadDot();
        if (modalBackdrop && !modalBackdrop.hidden) {
          renderModal({ preserveScroll: true });
        }
      }
    });

    // Bind footer trigger if present
    const journalBtn = document.getElementById("journal-open");
    if (journalBtn) {
      syncJournalButtonLabel();
      journalBtn.addEventListener("click", () => openModal(journalBtn));
    }

    // Re-render modal and footer label when language attribute changes
    if (typeof MutationObserver === "function" && document.documentElement) {
      const obs = new MutationObserver(() => {
        syncJournalButtonLabel();
        if (modalBackdrop && !modalBackdrop.hidden) {
          renderModal({ preserveScroll: true });
        }
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }

    // Track site events
    let lastKnownSeason = document.documentElement
      ? document.documentElement.getAttribute("data-season")
      : null;

    function getLiveStormContext() {
      const season = document.documentElement ? document.documentElement.getAttribute("data-season") : null;
      const theme = document.documentElement ? document.documentElement.getAttribute("data-theme") : null;
      const bgmToggleEl = document.getElementById("bgm-toggle");
      const bgmPlaying = Boolean(bgmToggleEl && bgmToggleEl.classList.contains("is-playing"));
      return { season, theme, bgmPlaying };
    }

    window.addEventListener("saigyouji:season-change", (e) => {
      const season = e && e.detail && e.detail.season;
      if (season) {
        const prevSeason = lastKnownSeason;
        lastKnownSeason = season;
        engine.track("season_change", { season, prevSeason });
        syncUnreadDot();
      }
    });

    window.addEventListener("saigyouji:sakura-storm", () => {
      engine.track("sakura_storm", getLiveStormContext());
      syncUnreadDot();
    });

    window.addEventListener("saigyouji:achievement", (e) => {
      const detail = e && e.detail;
      if (!detail || !detail.event) return;
      engine.track(detail.event, detail.payload || {});
      syncUnreadDot();
    });

    // Initial page visit tracking
    const currentPageId = detectPageId();
    const currentSeason = lastKnownSeason;

    engine.track("page_visit", {
      page: currentPageId,
      lang: getDocLang(),
      season: currentSeason,
      naturalSeason: getNaturalSeason(Date.now()),
      localHour: new Date().getHours()
    });
    syncUnreadDot();

    // Mirror Dweller: Home avatar visible and idle for 5 minutes
    const avatarTarget = document.querySelector(".avatar-ring") || document.getElementById("profile-avatar");
    if (currentPageId === "home" && avatarTarget && !engine.isUnlocked("mirror_dweller")) {
      let avatarVisible = true;
      let mirrorTimer = null;

      const clearMirrorTimer = () => {
        if (mirrorTimer) {
          clearTimeout(mirrorTimer);
          mirrorTimer = null;
        }
      };

      const armMirrorTimer = () => {
        clearMirrorTimer();
        if (engine.isUnlocked("mirror_dweller")) return;
        if (!avatarVisible || document.visibilityState === "hidden") return;
        mirrorTimer = setTimeout(() => {
          if (!avatarVisible || document.visibilityState === "hidden") return;
          engine.track("mirror_dweller");
          syncUnreadDot();
          cleanupMirrorObserver();
        }, MIRROR_DWELLER_MS);
        if (mirrorTimer && typeof mirrorTimer.unref === "function") {
          mirrorTimer.unref();
        }
      };

      const onMirrorActivity = () => {
        if (engine.isUnlocked("mirror_dweller")) {
          cleanupMirrorObserver();
          return;
        }
        armMirrorTimer();
      };

      let io = null;
      if (typeof IntersectionObserver === "function") {
        io = new IntersectionObserver((entries) => {
          avatarVisible = entries.some((entry) => entry.isIntersecting);
          if (avatarVisible) armMirrorTimer();
          else clearMirrorTimer();
        }, { threshold: 0.25 });
        io.observe(avatarTarget);
      }

      const activityEvents = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"];
      for (const evt of activityEvents) {
        window.addEventListener(evt, onMirrorActivity, { passive: true });
      }
      document.addEventListener("visibilitychange", onMirrorActivity);
      window.addEventListener("pagehide", cleanupMirrorObserver);

      function cleanupMirrorObserver() {
        clearMirrorTimer();
        if (io) io.disconnect();
        for (const evt of activityEvents) {
          window.removeEventListener(evt, onMirrorActivity);
        }
        document.removeEventListener("visibilitychange", onMirrorActivity);
        window.removeEventListener("pagehide", cleanupMirrorObserver);
      }

      armMirrorTimer();
    }

    // Element 115: Hidden glowing meteorite shards on home, works, and angya
    if (VALID_SHARDS.includes(currentPageId) && !engine.isUnlocked("element_115")) {
      const shards = engine.getState().progress.shards || [];
      if (!shards.includes(currentPageId)) {
        const footer = document.querySelector("footer");
        if (footer && !footer.querySelector(".e115-shard")) {
          const shardBtn = document.createElement("button");
          shardBtn.type = "button";
          shardBtn.className = "e115-shard";
          shardBtn.dataset.shardPage = currentPageId;
          const lang = getDocLang();
          const copy = data.UI_COPY[lang] || data.UI_COPY.en;
          shardBtn.setAttribute("aria-label", copy.shardLabel || "Glowing meteorite shard");
          shardBtn.appendChild(createSvgIcon(data, "meteor", 13));
          shardBtn.addEventListener("click", () => {
            const unlockedList = engine.track("element_115_shard", { page: currentPageId });
            syncUnreadDot();
            shardBtn.classList.add("is-collected");
            setTimeout(() => shardBtn.remove(), 260);
            if (!unlockedList.some((u) => u.id === "element_115")) {
              const count = (engine.getState().progress.shards || []).length;
              const liveCopy = data.UI_COPY[getDocLang()] || data.UI_COPY.en;
              if (window.SaiUtil && typeof window.SaiUtil.showToast === "function" && liveCopy.shardFound) {
                window.SaiUtil.showToast(liveCopy.shardFound(count));
              }
            }
          }, { once: true });
          footer.appendChild(shardBtn);
        }
      }
    }

    const api = {
      STORAGE_KEY,
      RHYTHM_RECORD_KEY,
      track: (eventName, payload) => {
        const enriched = eventName === "sakura_storm"
          ? { ...getLiveStormContext(), ...(payload && typeof payload === "object" ? payload : {}) }
          : payload;
        const res = engine.track(eventName, enriched);
        syncUnreadDot();
        return res;
      },
      openModal,
      closeModal,
      getSummary: () => engine.getSummary(),
      getState: () => engine.getState(),
      isUnlocked: (id) => engine.isUnlocked(id),
      hasUnseen: () => engine.hasUnseen(),
      reset: () => {
        engine.reset();
        clearActiveToast();
        syncUnreadDot();
      },
      formatTerminalSummary: (lang) => engine.formatTerminalSummary(lang),
      formatTerminalList: (lang) => engine.formatTerminalList(lang),
      _engine: engine
    };

    const { protocol, hostname } = window.location;
    if (protocol === "file:" || (["http:", "https:"].includes(protocol) &&
        ["localhost", "127.0.0.1", "[::1]"].includes(hostname))) {
      api.enablePreview = () => {
        previewAll = true;
        activeSeries = "all";
      };
    }

    rootScope.SaigyoujiAchievements = api;
    rootScope.Achievements = api;
    return api;
  }

  if (typeof window !== "undefined" && typeof document !== "undefined" && !rootScope.__SKIP_ACHIEVEMENTS_AUTO_INIT) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowserRuntime, { once: true });
    } else {
      initBrowserRuntime();
    }
  }

  const exportsObj = {
    STORAGE_KEY,
    RHYTHM_RECORD_KEY,
    daysBetweenDates,
    isValidRhythmRecord,
    mergeStates,
    createMemoryStorage,
    createEngine,
    initBrowserRuntime
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportsObj;
  }
})(typeof window !== "undefined" ? window : globalThis);
