// ============================================================================
// Hakugyokurou Traveler's Journal — Engine, Persistence, Toasts & Modal UI
// ============================================================================

(function (rootScope) {
  "use strict";

  const STORAGE_KEY = "saigyouji-achievements-v1";
  const RECOLLECTION_CRED_KEY = "saigyouji-recollection-cred-v1";
  const RECOLLECTION_API_BASE = "https://saigyouji-status.saigyouji.workers.dev";
  const RHYTHM_RECORD_KEY = "saigyouji-rhythm-best";
  const VALID_PAGES = ["home", "works", "play", "angya", "colophon"];
  const VALID_LANGS = ["en", "zh", "ja"];
  const VALID_SEASONS = ["spring", "summer", "autumn", "winter"];
  const VALID_SHARDS = ["home", "works", "angya"];
  const VALID_MEMORIES = ["origin", "creation", "melody", "journey", "time"];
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

  function anomalyProgress(state) {
    const p = state.progress;
    const days = p.anomalyDays.length;
    const pages = ["works", "play", "angya"].filter(k => p.pages.includes(k)).length + Number(p.kitchenVisited);
    const earned = Object.hasOwn(state.unlocked, "yesterday_hakugyokurou");
    const ready = days >= 3 && pages === 4;
    const percent = earned ? 100 : ready ? 75 : days >= 3 ? 50 : days >= 2 ? 25 : 0;
    return { days, pages, ready, earned, percent, epoch: state.resetEpoch };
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
        anomalyDays: [],
        kitchenVisited: false,
        languages: [],
        seasons: [],
        naturalSeasons: [],
        prefectures: [],
        recipes: [],
        summerRecipes: [],
        photos: [],
        shards: [],
        pageSeq: [],
        seasonSeq: [],
        memoryFragments: [],
        archivedFragments: [],
        memoryReady: [],
        moonTodayObserved: false,
        moonFarSideRevealed: false,
        worksViewed: [],
        photoPrefectures: []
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
      // Old journals provide evidence of visits only on dated entries, not intervening days.
      // Allow +1 calendar day tolerance so a backup exported in UTC+9 imports cleanly in UTC-8.
      const todayTs = Date.parse(`${today}T00:00:00Z`);
      const maxAnomalyDay = Number.isFinite(todayTs)
        ? new Date(todayTs + 86400000).toISOString().slice(0, 10)
        : today;
      const days = Array.isArray(raw.progress.anomalyDays) ? raw.progress.anomalyDays :
        [base.firstVisit, ...Object.values(base.unlocked)];
      base.progress.anomalyDays = uniqStrings(days, d => DATE_RE.test(d) && d <= maxAnomalyDay &&
        Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d).sort().slice(0, 3);
      base.progress.kitchenVisited = raw.progress.kitchenVisited === true;
      base.progress.languages = uniqStrings(raw.progress.languages, (l) => VALID_LANGS.includes(l));
      base.progress.seasons = uniqStrings(raw.progress.seasons, (s) => VALID_SEASONS.includes(s));
      base.progress.naturalSeasons = uniqStrings(raw.progress.naturalSeasons, (s) => VALID_SEASONS.includes(s));
      base.progress.prefectures = uniqNumbers(raw.progress.prefectures);
      const menu = getData();
      base.progress.recipes = uniqStrings(raw.progress.recipes, id => menu.KITCHEN_MENU.some(item => item.id === id));
      if (base.progress.recipes.length) base.progress.kitchenVisited = true;
      base.progress.summerRecipes = uniqStrings(raw.progress.summerRecipes, id => menu.FESTIVAL_MENU.includes(id));
      base.progress.photos = uniqStrings(raw.progress.photos, (p) => p.length > 0);
      base.progress.shards = uniqStrings(raw.progress.shards, (p) => VALID_SHARDS.includes(p));
      base.progress.pageSeq = sanitizeSeq(raw.progress.pageSeq, (p) => VALID_PAGES.includes(p), 5);
      base.progress.seasonSeq = sanitizeSeq(raw.progress.seasonSeq, (s) => VALID_SEASONS.includes(s), 4);
      base.progress.memoryFragments = uniqStrings(raw.progress.memoryFragments, (m) => VALID_MEMORIES.includes(m));
      base.progress.archivedFragments = uniqStrings(raw.progress.archivedFragments,
        m => VALID_MEMORIES.includes(m) && !base.progress.memoryFragments.includes(m));
      base.progress.memoryReady = uniqStrings(raw.progress.memoryReady, (m) => VALID_MEMORIES.includes(m) && !base.progress.memoryFragments.includes(m));
      base.progress.moonTodayObserved = Boolean(raw.progress.moonTodayObserved);
      base.progress.moonFarSideRevealed = Boolean(raw.progress.moonFarSideRevealed);
      base.progress.worksViewed = uniqStrings(raw.progress.worksViewed, (w) => w.length > 0);
      base.progress.photoPrefectures = uniqNumbers(raw.progress.photoPrefectures);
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
        anomalyDays: mergeUnique(localState.progress?.anomalyDays, remoteState.progress?.anomalyDays).sort().slice(0, 3),
        kitchenVisited: Boolean(localState.progress?.kitchenVisited || remoteState.progress?.kitchenVisited),
        languages: mergeUnique(localState.progress?.languages, remoteState.progress?.languages),
        seasons: mergeUnique(localState.progress?.seasons, remoteState.progress?.seasons),
        naturalSeasons: mergeUnique(localState.progress?.naturalSeasons, remoteState.progress?.naturalSeasons),
        prefectures: mergeUnique(localState.progress?.prefectures, remoteState.progress?.prefectures),
        recipes: mergeUnique(localState.progress?.recipes, remoteState.progress?.recipes),
        summerRecipes: mergeUnique(localState.progress?.summerRecipes, remoteState.progress?.summerRecipes),
        photos: mergeUnique(localState.progress?.photos, remoteState.progress?.photos),
        shards: mergeUnique(localState.progress?.shards, remoteState.progress?.shards),
        pageSeq: preferRemotePrefs
          ? (Array.isArray(remoteState.progress?.pageSeq) && remoteState.progress.pageSeq.length ? [...remoteState.progress.pageSeq] : [...(localState.progress?.pageSeq || [])])
          : (Array.isArray(localState.progress?.pageSeq) && localState.progress.pageSeq.length ? [...localState.progress.pageSeq] : [...(remoteState.progress?.pageSeq || [])]),
        seasonSeq: preferRemotePrefs
          ? (Array.isArray(remoteState.progress?.seasonSeq) && remoteState.progress.seasonSeq.length ? [...remoteState.progress.seasonSeq] : [...(localState.progress?.seasonSeq || [])])
          : (Array.isArray(localState.progress?.seasonSeq) && localState.progress.seasonSeq.length ? [...localState.progress.seasonSeq] : [...(remoteState.progress?.seasonSeq || [])]),
        memoryFragments: mergeUnique(localState.progress?.memoryFragments, remoteState.progress?.memoryFragments),
        archivedFragments: mergeUnique(localState.progress?.archivedFragments, remoteState.progress?.archivedFragments)
          .filter(m => !localState.progress?.memoryFragments?.includes(m) && !remoteState.progress?.memoryFragments?.includes(m)),
        memoryReady: mergeUnique(localState.progress?.memoryReady, remoteState.progress?.memoryReady)
          .filter((m) => !mergeUnique(localState.progress?.memoryFragments, remoteState.progress?.memoryFragments).includes(m)),
        moonTodayObserved: Boolean(localState.progress?.moonTodayObserved || remoteState.progress?.moonTodayObserved),
        moonFarSideRevealed: Boolean(localState.progress?.moonFarSideRevealed || remoteState.progress?.moonFarSideRevealed),
        worksViewed: mergeUnique(localState.progress?.worksViewed, remoteState.progress?.worksViewed),
        photoPrefectures: mergeUnique(localState.progress?.photoPrefectures, remoteState.progress?.photoPrefectures)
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
    let suggestions = 0;
    let suggestionEpoch;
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

    function qualifiesForUltimate(unlocked = state.unlocked) {
      const requiredSeries = data.ULTIMATE_SERIES;
      const counts = {};
      for (const s of requiredSeries) counts[s] = 0;
      for (const def of secrets) {
        if (def.ultimate || def.ultimateExcluded || !def.secretSeries) continue;
        if (Object.hasOwn(unlocked, def.id) && Object.prototype.hasOwnProperty.call(counts, def.secretSeries)) {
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
        const p = state.progress;
        if (p.anomalyDays.length < 3 && !p.anomalyDays.includes(todayStr())) {
          p.anomalyDays.push(todayStr());
          dirty = true;
        }
        if (dataObj.page === "kitchen" && !p.kitchenVisited) {
          p.kitchenVisited = true;
          dirty = true;
        }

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
        const prefRaw = dataObj.prefecture !== undefined ? dataObj.prefecture : String(dataObj.id || "").split(":")[0];
        const prefCode = Number(prefRaw);
        if (Number.isInteger(prefCode) && prefCode >= 1 && prefCode <= 47 && !state.progress.photoPrefectures.includes(prefCode)) {
          state.progress.photoPrefectures.push(prefCode);
          dirty = true;
        }
        if (state.progress.photoPrefectures.length >= 3 && !state.progress.memoryFragments.includes("journey")) {
          if (pushUniqueString(state.progress.memoryReady, "journey", (m) => VALID_MEMORIES.includes(m))) {
            dirty = true;
          }
        }
      } else if (eventName === "work_dwell") {
        if (pushUniqueString(state.progress.worksViewed, dataObj.id, (w) => w.length > 0)) {
          dirty = true;
        }
        if (state.progress.worksViewed.length >= 3 && !state.progress.memoryFragments.includes("creation")) {
          if (pushUniqueString(state.progress.memoryReady, "creation", (m) => VALID_MEMORIES.includes(m))) {
            dirty = true;
          }
        }
      } else if (eventName === "memory_ready") {
        const fid = String(dataObj.id || "").trim();
        if (VALID_MEMORIES.includes(fid) && !state.progress.memoryFragments.includes(fid)) {
          if (pushUniqueString(state.progress.memoryReady, fid, (m) => VALID_MEMORIES.includes(m))) {
            dirty = true;
          }
        }
      } else if (eventName === "memory_collect") {
        const fid = String(dataObj.id || "").trim();
        if (VALID_MEMORIES.includes(fid)) {
          if (pushUniqueString(state.progress.memoryFragments, fid, (m) => VALID_MEMORIES.includes(m))) {
            dirty = true;
          }
          const rIdx = state.progress.memoryReady.indexOf(fid);
          if (rIdx !== -1) {
            state.progress.memoryReady.splice(rIdx, 1);
            dirty = true;
          }
        }
      } else if (eventName === "recollection_complete") {
        if (state.progress.memoryFragments.length >= VALID_MEMORIES.length) {
          addUnlock("recollection_hakugyokurou");
        }
      } else if (eventName === "kaleidoscope_complete") {
        addUnlock("prism_kaleidoscope");
      } else if (eventName === "random_prefecture") {
        addUnlock("with_the_wind");
        if (Number(dataObj.streak) >= 10) {
          addUnlock("just_one_more_world");
        }
      } else if (eventName === "anomaly_arrive" && dataObj.epoch === state.resetEpoch && anomalyProgress(state).ready) {
        addUnlock("yesterday_hakugyokurou");
      } else if (eventName === "anomaly_return" && dataObj.epoch === state.resetEpoch && isUnlocked("yesterday_hakugyokurou")) {
        addUnlock("tadaima");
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
      } else if (eventName === "moon_today_observed") {
        if (!state.progress.moonTodayObserved) {
          state.progress.moonTodayObserved = true;
          dirty = true;
        }
        if (state.progress.moonFarSideRevealed) {
          addUnlock("other_side_moon");
        }
      } else if (eventName === "moon_farside_revealed") {
        if (!state.progress.moonFarSideRevealed) {
          state.progress.moonFarSideRevealed = true;
          dirty = true;
        }
        if (state.progress.moonTodayObserved) {
          addUnlock("other_side_moon");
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
        if (isUnlocked("testify")) {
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
      } else if (eventName === "recipe_suggest") {
        if (suggestionEpoch !== state.resetEpoch) suggestions = 0;
        suggestionEpoch = state.resetEpoch;
        if (++suggestions >= 10) addUnlock("indecisive");
      } else if (eventName === "recipe_view" && data.KITCHEN_MENU.some(item => item.id === dataObj.id)) {
        suggestions = 0;
        const { id, season } = dataObj;
        const hour = Number.isInteger(dataObj.localHour) ? dataObj.localHour : new Date(nowFn()).getHours();
        if (!state.progress.recipes.includes(id)) {
          state.progress.recipes.push(id);
          dirty = true;
        }
        if (season === "summer" && data.FESTIVAL_MENU.includes(id) && !state.progress.summerRecipes.includes(id)) {
          state.progress.summerRecipes.push(id);
          dirty = true;
        }
        for (const award of data.kitchenAwards(state.progress)) addUnlock(award);
        if (id === "oshiruko" && season === "winter") addUnlock("snow_zenzai");
        if (id === "verona-mocha" && hour === 15) addUnlock("coffee_break");
        if (hour >= 0 && hour < 4) addUnlock("midnight_diner");
      } else if (eventName === "terminal_command") {
        const cmd = String(dataObj.command || "").toLowerCase();
        addUnlock("netherworld_terminal");
        if (cmd === "neweye") addUnlock(isUnlocked("nullified") ? "no_rewind" : "nullified");
        if (cmd === "hungry") addUnlock("empty_fridge");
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
      const previous = state;
      const nextEpoch = (state.resetEpoch || 0) + 1;
      const prevToasts = state.prefs ? Boolean(state.prefs.toasts) : true;
      const prevVisitedCount = state.visitedPrefectureCount || null;
      state = createEmptyState(todayStr());
      state.resetEpoch = nextEpoch;
      state.rhythmBackfilled = true;
      state.prefs.toasts = prevToasts;
      state.visitedPrefectureCount = prevVisitedCount;
      if (!safeSetItem(storage, STORAGE_KEY, JSON.stringify(state))) {
        state = previous;
        return false;
      }
      toastQueue.length = 0;
      deferring = false;
      return true;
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
        unlockedSecrets: secrets
          .filter((def) => isUnlocked(def.id))
          .sort((a, b) => (b.memorySpecial ? 1 : 0) - (a.memorySpecial ? 1 : 0)),
        total,
        percent,
        counts,
        latest
      };
    }

    function getMemoryState() {
      const collected = Array.isArray(state.progress.memoryFragments) ? [...state.progress.memoryFragments] : [];
      const ready = Array.isArray(state.progress.memoryReady) ? [...state.progress.memoryReady] : [];
      return {
        collected,
        ready,
        total: VALID_MEMORIES.length,
        complete: collected.length >= VALID_MEMORIES.length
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
      getAnomalyProgress: () => anomalyProgress(state),
      isUnlocked,
      track,
      backfillRhythmRecord,
      shiftToast,
      isDeferring: () => deferring,
      getQueueLength: () => toastQueue.length,
      qualifiesForUltimate,
      markAllSeen,
      hasUnseen,
      setToastsEnabled,
      reset,
      syncFromStorage,
      getProgressFor,
      getSummary,
      getMemoryState,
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
    if (path.endsWith("/kitchen.html") || path.endsWith("/kitchen")) return "kitchen";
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
    let activePage = "achievements";
    let activeSeries = "all";
    const pageScrollTop = { achievements: 0, secret: 0, memories: 0, almanac: 0 };
    // Document-local rendering override only. Never unlock or save synthetic records.
    let previewAll = false;
    // Scripts and styles have no native timeout. Remove failed nodes so retry
    // always starts a fresh request and ignore any late events from that attempt.
    function loadJournalAsset(node, ready = () => true, signal) {
      return new Promise((resolve, reject) => {
        const fail = () => finish(false);
        function finish(ok) {
          window.clearTimeout(timer);
          signal?.removeEventListener("abort", fail);
          node.onload = node.onerror = null;
          if (ok) resolve();
          else {
            node.remove();
            reject(new Error("Journal resource unavailable"));
          }
        }
        const timer = window.setTimeout(fail, 10000);
        node.onload = () => finish(ready());
        node.onerror = fail;
        signal?.addEventListener("abort", fail, { once: true });
        document.head.appendChild(node);
      });
    }

    let backupLoading;
    function loadBackup() {
      if (typeof window.JournalBackup?.open === "function") return Promise.resolve(window.JournalBackup);
      if (!backupLoading) {
        const script = document.createElement("script");
        script.src = assetPrefix() + "journal-backup.js?v=e44c2bf35562b1b7";
        backupLoading = loadJournalAsset(script, () => typeof window.JournalBackup?.open === "function")
          .then(() => window.JournalBackup)
          .finally(() => { backupLoading = null; });
      }
      return backupLoading;
    }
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
      if (active.classList && active.classList.contains("ach-primary-tab") && active.dataset.page) {
        return `.ach-primary-tab[data-page="${active.dataset.page}"]`;
      }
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
      if (prevBody && preserveScroll) {
        pageScrollTop[activePage] = prevBody.scrollTop;
      }
      const prevScroll = preserveScroll && prevBody ? prevBody.scrollTop : (pageScrollTop[activePage] || 0);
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

      const extras = summary.unlockedSecrets;
      const memState = previewAll
        ? { collected: [...VALID_MEMORIES], ready: [], total: VALID_MEMORIES.length, complete: true }
        : engine.getMemoryState();
      // Display archived diamonds without adding them to the receipt flow.
      const archived = previewAll ? [] : state.progress.archivedFragments;
      memState.collected = [...new Set([...memState.collected, ...archived])];
      const hasAlmanacTab = Boolean(window.Almanac && typeof window.Almanac.getJournalData === "function");

      const pageLabels = {
        en: { achievements: "Achievements", secret: `✦ ${data.SECRET_LABEL.en} ${extras.length}`, memories: "Memories", almanac: "Almanac" },
        zh: { achievements: "旅途成就", secret: `✦ ${data.SECRET_LABEL.zh} ${extras.length}`, memories: "记忆碎片", almanac: "岁时记" },
        ja: { achievements: "旅の実績", secret: `✦ ${data.SECRET_LABEL.ja} ${extras.length}`, memories: "記憶のかけら", almanac: "歳時記" }
      }[lang] || { achievements: "Achievements", secret: `✦ Secrets ${extras.length}`, memories: "Memories", almanac: "Almanac" };

      const primaryPages = [{ id: "achievements", label: pageLabels.achievements }];
      if (extras.length > 0) primaryPages.push({ id: "secret", label: pageLabels.secret, series: "secret" });
      if (memState.collected.length > 0) primaryPages.push({ id: "memories", label: pageLabels.memories });
      if (hasAlmanacTab) primaryPages.push({ id: "almanac", label: pageLabels.almanac });

      if (!primaryPages.some((p) => p.id === activePage)) {
        activePage = "achievements";
      }

      // Primary 4-Page Navigation Tabs
      const primaryNav = document.createElement("div");
      primaryNav.className = "ach-primary-tabs";
      primaryNav.setAttribute("role", "tablist");
      for (const p of primaryPages) {
        const pBtn = document.createElement("button");
        pBtn.type = "button";
        pBtn.className = `ach-primary-tab${p.series ? " ach-tab" : ""}${activePage === p.id ? " is-active" : ""}`;
        pBtn.setAttribute("role", "tab");
        pBtn.setAttribute("aria-selected", String(activePage === p.id));
        pBtn.dataset.page = p.id;
        if (p.series) pBtn.dataset.series = p.series;
        pBtn.textContent = p.label;
        pBtn.addEventListener("click", () => {
          const curBody = modalBackdrop.querySelector(".ach-body");
          if (curBody) pageScrollTop[activePage] = curBody.scrollTop;
          activePage = p.id;
          renderModal({ focusSelector: `.ach-primary-tab[data-page="${p.id}"]` });
        });
        pBtn.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const list = [...primaryNav.querySelectorAll(".ach-primary-tab")];
          const idx = list.indexOf(pBtn);
          if (idx === -1) return;
          const nextIdx = e.key === "ArrowRight" ? (idx + 1) % list.length : (idx - 1 + list.length) % list.length;
          const targetTab = list[nextIdx];
          if (targetTab) {
            const curBody = modalBackdrop.querySelector(".ach-body");
            if (curBody) pageScrollTop[activePage] = curBody.scrollTop;
            activePage = targetTab.dataset.page || "achievements";
            renderModal({ focusSelector: `.ach-primary-tab[data-page="${activePage}"]` });
          }
        });
        primaryNav.appendChild(pBtn);
      }
      card.appendChild(primaryNav);

      // Progress bar & secondary series filter appear ONLY on the Achievements page
      if (activePage === "achievements") {
        const progWrap = document.createElement("div");
        progWrap.className = "ach-progress-wrap";

        const progMeta = document.createElement("div");
        progMeta.className = "ach-progress-meta";

        const countSpan = document.createElement("span");
        countSpan.className = "ach-progress-count";
        countSpan.textContent = `${copy.collected} ${summary.unlockedCount} / ${summary.total}`;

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

        // Secondary Series Filter Tabs
        const tabs = document.createElement("div");
        tabs.className = "ach-tabs";
        tabs.setAttribute("role", "tablist");

        const tabItems = [{ id: "all", label: copy.allTab }, ...data.SERIES.map((s) => ({
          id: s.id,
          label: s.label[lang] || s.label.en
        }))];

        if (activeSeries === "secret") activeSeries = "all";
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
            pageScrollTop.achievements = 0;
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
              pageScrollTop.achievements = 0;
              renderModal({ focusSelector: `.ach-tab[data-series="${activeSeries}"]` });
            }
          });
          tabs.appendChild(btn);
        }
        card.appendChild(tabs);
      }

      // Grid
      const body = document.createElement("div");
      body.className = "ach-body";

      if ((activePage === "achievements" && activeSeries === "all") || activePage === "secret") {
        const trace = anomalyProgress(state);
        const [unknown, clock, date, melody, name, replay, days, rooms] = {
          zh: ["???", "钟影渐渐清晰", "2026.12.??", "让旋律陪你回到首页的那一天", "昨日的白玉楼", "重播异象", "来访", "足迹"],
          en: ["???", "A clock takes shape", "2026.12.??", "Follow the music to the date on the homepage", "Yesterday’s Hakugyokurou", "Replay", "Days", "Places"],
          ja: ["???", "時計の影が浮かぶ", "2026.12.??", "旋律とともにホームの日付へ", "昨日の白玉楼", "異象を再生", "訪問日", "足跡"]
        }[lang];
        const entry = document.createElement("section");
        entry.className = "ach-anomaly";
        const label = document.createElement("span");
        label.textContent = [unknown, clock, date, melody, name][trace.percent / 25];
        const meter = document.createElement("progress");
        meter.max = 100;
        meter.value = trace.percent;
        meter.setAttribute("aria-label", label.textContent);
        const info = document.createElement("small");
        info.textContent = trace.percent + "% · " + days + " " + trace.days + "/3 · " + rooms + " " + trace.pages + "/4";
        const text = document.createElement("div");
        text.append(label, meter, info);
        entry.append(createSvgIcon(data, trace.percent ? "rewind_bloom" : "lock", 24), text);
        if (previewAll ? document.getElementById("classic-home") : trace.earned) {
          const link = document.createElement("a");
          link.className = "ach-reread-btn";
          link.href = assetPrefix() + "index.html#anomaly-replay";
          link.textContent = previewAll ? ({ zh: "预览异象", ja: "演出を確認", en: "Preview" })[lang] : replay;
          link.addEventListener("click", e => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            closeModal();
            if (document.getElementById("classic-home")) {
              e.preventDefault();
              window.dispatchEvent(new window.Event("saigyouji:anomaly-replay"));
            }
          });
          entry.append(link);
        }
        body.appendChild(entry);
      }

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
          pill.textContent = def.memorySpecial
            ? ((data.MEMORY_LABEL && data.MEMORY_LABEL[lang]) || "Memory")
            : def.series === "secret"
              ? data.SECRET_LABEL[lang]
              : rarity.label[lang] || rarity.label.en;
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

          if (def.memorySpecial && memState.complete) {
            const rereadBtn = document.createElement("button");
            rereadBtn.type = "button";
            rereadBtn.className = "ach-reread-btn";
            rereadBtn.textContent = copy.memoryReadAgain || "Read letter again →";
            rereadBtn.addEventListener("click", () => {
              closeModal();
              openRecollection({ preview: previewAll });
            });
            foot.append(dateSpan, rereadBtn);
          } else {
            const checkSpan = document.createElement("span");
            checkSpan.className = "ach-card-check";
            checkSpan.setAttribute("aria-hidden", "true");
            checkSpan.textContent = "✓";
            foot.append(dateSpan, checkSpan);
          }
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

      if (activePage === "secret") {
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
      } else if (activePage === "achievements") {
        const regularList = activeSeries === "all"
          ? data.ACHIEVEMENTS
          : data.ACHIEVEMENTS.filter((a) => a.series === activeSeries);
        const grid = document.createElement("div");
        grid.className = "ach-grid";
        for (const def of regularList) grid.appendChild(buildCard(def));
        body.appendChild(grid);
      }

      // Memory Fragments page (hidden tab when 0 collected and not in previewAll)
      if (activePage === "memories" && memState.collected.length > 0) {
        const memWrap = document.createElement("section");
        memWrap.className = "ach-memory-section";

        const memHead = document.createElement("div");
        memHead.className = "ach-secrets-head";
        const memTitle = document.createElement("span");
        memTitle.className = "ach-secrets-title ach-memory-title";
        memTitle.textContent = `✦ ${copy.memorySection || "Fragments of Memory"}`;
        const memUnlocked = previewAll || (memState.complete && engine.isUnlocked("recollection_hakugyokurou"));
        const memCount = document.createElement("span");
        memCount.className = "ach-secrets-count";
        memCount.textContent = memUnlocked
          ? (copy.memoryBadgeComplete || "Complete")
          : `${memState.collected.length} / ${memState.total}`;
        memHead.append(memTitle, memCount);

        const diamondsRow = document.createElement("div");
        diamondsRow.className = "ach-memory-diamonds";
        const quoteBox = document.createElement("p");
        quoteBox.className = "ach-memory-quote";
        quoteBox.hidden = true;

        const fragments = data.MEMORY_FRAGMENTS || [];
        let activeQuoteId = null;
        for (const frag of fragments) {
          const has = memState.collected.includes(frag.id);
          const dBtn = document.createElement("button");
          dBtn.type = "button";
          dBtn.className = `ach-memory-gem${has ? " is-collected" : " is-missing"}`;
          dBtn.dataset.fragmentId = frag.id;
          dBtn.style.setProperty("--mem-color", frag.color);
          dBtn.textContent = has ? "◆" : "◇";
          if (has) {
            const label = (frag.label && (frag.label[lang] || frag.label.en)) || frag.id;
            const quote = (frag.quote && (frag.quote[lang] || frag.quote.en)) || "";
            const archivedLabel = archived.includes(frag.id)
              ? " · " + ({ zh: "纪念碎片", en: "Archived fragment", ja: "記念のかけら" })[lang] : "";
            if (archivedLabel) dBtn.classList.add("is-archived");
            dBtn.setAttribute("aria-label", label + archivedLabel);
            dBtn.title = label + archivedLabel;
            dBtn.addEventListener("click", () => {
              if (activeQuoteId === frag.id) {
                activeQuoteId = null;
                quoteBox.hidden = true;
                quoteBox.textContent = "";
                dBtn.classList.remove("is-selected");
              } else {
                activeQuoteId = frag.id;
                diamondsRow.querySelectorAll(".ach-memory-gem").forEach((el) => el.classList.remove("is-selected"));
                dBtn.classList.add("is-selected");
                quoteBox.textContent = `${label} — 「${quote}」`;
                quoteBox.hidden = false;
              }
            });
          } else {
            dBtn.disabled = true;
            dBtn.setAttribute("aria-hidden", "true");
          }
          diamondsRow.appendChild(dBtn);
        }

        if (memUnlocked) {
          const sixthBtn = document.createElement("button");
          sixthBtn.type = "button";
          sixthBtn.className = "ach-memory-gem is-collected is-sixth";
          sixthBtn.dataset.fragmentId = "encounter";
          sixthBtn.textContent = "✧";
          const sixthLabel = copy.memorySixthLabel || "Encounter";
          const sixthQuote = copy.memorySixthQuote || "It is the day you arrived here.";
          sixthBtn.setAttribute("aria-label", sixthLabel);
          sixthBtn.title = sixthLabel;
          sixthBtn.addEventListener("click", () => {
            if (activeQuoteId === "encounter") {
              activeQuoteId = null;
              quoteBox.hidden = true;
              quoteBox.textContent = "";
              sixthBtn.classList.remove("is-selected");
            } else {
              activeQuoteId = "encounter";
              diamondsRow.querySelectorAll(".ach-memory-gem").forEach((el) => el.classList.remove("is-selected"));
              sixthBtn.classList.add("is-selected");
              quoteBox.textContent = `${sixthLabel} — 「${sixthQuote}」`;
              quoteBox.hidden = false;
            }
          });
          diamondsRow.appendChild(sixthBtn);
        }

        const memStatus = document.createElement("p");
        memStatus.className = "ach-memory-status";
        memStatus.textContent = memState.complete
          ? (copy.memoryComplete || "All memories have been restored.")
          : (copy.memoryScattered || "Some memories still lie scattered somewhere in the courtyard.");

        memWrap.append(memHead, diamondsRow, quoteBox, memStatus);
        if (archived.length) {
          memStatus.textContent = ({
            zh: "存档中有 " + archived.length + " 枚纪念碎片。请在此设备重新收集对应碎片，验证后即可阅读来信。",
            ja: "記念のかけらが " + archived.length + " 個あります。手紙を読むにはこの端末で再収集し、認証してください。",
            en: archived.length + " archived fragment(s). Collect them again on this device and verify to read the letter."
          })[lang];
        }

        if (memState.complete) {
          const launchBtn = document.createElement("button");
          launchBtn.type = "button";
          launchBtn.className = "ach-memory-launch";
          launchBtn.textContent = "> recollection";
          launchBtn.addEventListener("click", () => {
            closeModal();
            openRecollection({ preview: previewAll });
          });
          memWrap.appendChild(launchBtn);
        }

        body.appendChild(memWrap);
      }

      // Independent 4th Page: Hakugyokurou Almanac (Seasonal Memories — no rarity, no completion rate)
      if (activePage === "almanac" && hasAlmanacTab) {
        const almData = window.Almanac.getJournalData();
        const almMeta = window.ALMANAC_DATA || null;
        const almCopy = {
          en: {
            title: "✦ Almanac",
            firstMoonTitle: "Moon of First Encounter",
            firstMoonDesc: "The day you first stepped into Hakugyokurou.",
            firstMoonAria: "Moon of First Encounter. Drag horizontally or press Left/Right arrow keys to turn the moon.",
            farSideWhisper: "You beheld a view never seen directly from Earth.",
            emptyLead: "The seasons are still young, and your story here has just begun.",
            emptySub: "Festivals and special dates you spend in this courtyard will quietly gather here."
          },
          zh: {
            title: "✦ 岁时记 · ALMANAC",
            firstMoonTitle: "初遇之月",
            firstMoonDesc: "那一天，你初次来到白玉楼。",
            firstMoonAria: "初遇之月。按住水平拖动或按左右方向键可转动月球。",
            farSideWhisper: "你看见了从地球上无法直接看见的风景。",
            emptyLead: "岁月尚浅，故事才刚刚开始。",
            emptySub: "你在这里经历过的节庆与特别日期，都会静静留在这里。"
          },
          ja: {
            title: "✦ 歳時記 · ALMANAC",
            firstMoonTitle: "初訪問の月",
            firstMoonDesc: "あの日、あなたは初めて白玉楼を訪れた。",
            firstMoonAria: "初訪問の月。左右にドラッグするか矢印キーで月を回せます。",
            farSideWhisper: "地球からは直接見ることのできない景色を目にした。",
            emptyLead: "まだ時は浅く、物語は始まったばかり。",
            emptySub: "ここで過ごした季節の催しや特別な日付が、静かに刻まれていきます。"
          }
        }[lang] || {
          title: "✦ Almanac",
          firstMoonTitle: "Moon of First Encounter",
          firstMoonDesc: "The day you first stepped into Hakugyokurou.",
          firstMoonAria: "Moon of First Encounter. Drag horizontally or press Left/Right arrow keys to turn the moon.",
          farSideWhisper: "You beheld a view never seen directly from Earth.",
          emptyLead: "The seasons are still young, and your story here has just begun.",
          emptySub: "Festivals and special dates you spend in this courtyard will quietly gather here."
        };

        const almWrap = document.createElement("section");
        almWrap.className = "ach-almanac-section";
        almWrap.dataset.section = "almanac";

        const almHead = document.createElement("div");
        almHead.className = "ach-secrets-head";
        const almTitle = document.createElement("h3");
        almTitle.className = "ach-secrets-title ach-almanac-title";
        almTitle.textContent = almCopy.title;
        almHead.appendChild(almTitle);
        almWrap.appendChild(almHead);

        // Moon of First Encounter Keepsake Card
        if (almData && almData.firstVisitMoon && almData.firstVisit) {
          const moonMeta = almMeta && almMeta.MOON_PHASES && almMeta.MOON_PHASES[almData.firstVisitMoon];
          const moonLabel = (moonMeta && moonMeta.name && (moonMeta.name[lang] || moonMeta.name.en)) || almData.firstVisitMoon;
          const moonObj =
            (typeof window.Almanac.computeMoonPhaseForJstDate === "function" && window.Almanac.computeMoonPhaseForJstDate(almData.firstVisit)) ||
            (typeof window.Almanac.makePreviewMoon === "function" && window.Almanac.makePreviewMoon(almData.firstVisitMoon)) ||
            { phaseKey: almData.firstVisitMoon, elongation: 180 };

          const firstCard = document.createElement("div");
          firstCard.className = "ach-almanac-firstcard";

          const moonVisual = document.createElement("button");
          moonVisual.type = "button";
          moonVisual.id = "almanac-firstmoon-btn";
          moonVisual.className = "ach-almanac-firstmoon-visual";
          moonVisual.setAttribute("aria-label", almCopy.firstMoonAria);
          moonVisual.setAttribute("aria-pressed", "false");
          const starsOverlay = document.createElement("span");
          starsOverlay.className = "ach-almanac-firstmoon-stars";
          starsOverlay.setAttribute("aria-hidden", "true");
          moonVisual.appendChild(starsOverlay);
          if (typeof window.Almanac.createAmbientMoonSvg === "function") {
            moonVisual.appendChild(window.Almanac.createAmbientMoonSvg(moonObj, 68, "almanac-firstmoon"));
          }

          const firstText = document.createElement("div");
          firstText.className = "ach-almanac-firstmoon-text";
          const firstHeading = document.createElement("div");
          firstHeading.className = "ach-almanac-firstmoon-title";
          firstHeading.textContent = almCopy.firstMoonTitle;

          const firstMeta = document.createElement("div");
          firstMeta.className = "ach-almanac-firstmoon-meta";
          firstMeta.textContent = `${moonLabel} · ${String(almData.firstVisit).replace(/-/g, ".")}`;

          const firstDesc = document.createElement("p");
          firstDesc.className = "ach-almanac-firstmoon-desc";
          firstDesc.textContent = almCopy.firstMoonDesc;

          const whisperEl = document.createElement("p");
          whisperEl.className = "ach-almanac-farside-whisper";
          whisperEl.hidden = true;
          whisperEl.textContent = almCopy.farSideWhisper;

          let farSideRevealed = false;
          const revealFarSide = () => {
            farSideRevealed = !farSideRevealed;
            moonVisual.classList.toggle("is-farside", farSideRevealed);
            moonVisual.setAttribute("aria-pressed", String(farSideRevealed));
            whisperEl.hidden = !farSideRevealed;
            const imgEl = moonVisual.querySelector("image.almanac-moon-texture");
            if (imgEl) {
              const base = document.querySelector('link[href^="/almanac.css"]') ? "/" : "./";
              imgEl.setAttribute("href", farSideRevealed ? `${base}assets/moon-farside.webp` : `${base}assets/moon-full.webp`);
            }
            if (farSideRevealed && !previewAll) {
              engine.track("moon_farside_revealed");
              syncUnreadDot();
            }
          };

          let dragStartX = null;
          let dragTriggered = false;
          moonVisual.addEventListener("pointerdown", (e) => {
            dragStartX = e.clientX;
            dragTriggered = false;
            if (typeof moonVisual.setPointerCapture === "function" && e.pointerId !== undefined) {
              try { moonVisual.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            }
          });
          moonVisual.addEventListener("pointermove", (e) => {
            if (dragStartX === null || dragTriggered) return;
            if (Math.abs(e.clientX - dragStartX) >= 34) {
              dragTriggered = true;
              revealFarSide();
            }
          });
          moonVisual.addEventListener("pointerup", () => {
            dragStartX = null;
            dragTriggered = false;
          });
          moonVisual.addEventListener("pointercancel", () => {
            dragStartX = null;
            dragTriggered = false;
          });
          moonVisual.addEventListener("keydown", (e) => {
            if (e.repeat) return;
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              revealFarSide();
            }
          });

          firstText.append(firstHeading, firstMeta, firstDesc, whisperEl);
          firstCard.append(moonVisual, firstText);
          almWrap.appendChild(firstCard);
        }

        const memories = (almData && Array.isArray(almData.memories)) ? almData.memories : [];
        if (memories.length > 0) {
          const allEvents = almMeta ? [...(almMeta.EVENTS || []), ...(almMeta.PERSONAL_EVENTS || [])] : [];
          const byYear = new Map();
          for (const item of memories) {
            const y = item.year || String(item.date || "").slice(0, 4);
            if (!byYear.has(y)) byYear.set(y, []);
            byYear.get(y).push(item);
          }
          const years = Array.from(byYear.keys()).sort((a, b) => Number(b) - Number(a));
          for (const y of years) {
            const yearHead = document.createElement("div");
            yearHead.className = "ach-almanac-year";
            yearHead.textContent = String(y);
            almWrap.appendChild(yearHead);

            const list = document.createElement("ul");
            list.className = "ach-almanac-list";
            for (const entry of byYear.get(y)) {
              const li = document.createElement("li");
              li.className = "ach-almanac-item";
              const evDef = allEvents.find((e) => e.id === entry.eventId);
              const evTitle =
                (evDef && evDef.journal && evDef.journal.title && (evDef.journal.title[lang] || evDef.journal.title.en)) ||
                (evDef && evDef.name && (evDef.name[lang] || evDef.name.en)) ||
                entry.eventId;

              const row = document.createElement("div");
              row.className = "ach-almanac-row";
              const dateSpan = document.createElement("span");
              dateSpan.className = "ach-almanac-date";
              dateSpan.textContent = String(entry.date || "").replace(/-/g, ".");
              const nameSpan = document.createElement("span");
              nameSpan.className = "ach-almanac-name";
              nameSpan.textContent = evTitle;
              row.append(dateSpan, nameSpan);
              li.appendChild(row);

              if (entry.note) {
                const noteEl = document.createElement("div");
                noteEl.className = "ach-almanac-note";
                noteEl.textContent = entry.note;
                li.appendChild(noteEl);
              }
              list.appendChild(li);
            }
            almWrap.appendChild(list);
          }
        } else {
          const curYear = window.Almanac.getState ? window.Almanac.getState().jst.year : new Date().getFullYear();
          const yearHead = document.createElement("div");
          yearHead.className = "ach-almanac-year";
          yearHead.textContent = String(curYear);
          almWrap.appendChild(yearHead);

          const emptyBox = document.createElement("div");
          emptyBox.className = "ach-almanac-empty-box";
          const star = document.createElement("div");
          star.className = "ach-almanac-empty-star";
          star.setAttribute("aria-hidden", "true");
          star.textContent = "✧";
          const lead = document.createElement("p");
          lead.className = "ach-almanac-empty-lead";
          lead.textContent = almCopy.emptyLead;
          const sub = document.createElement("p");
          sub.className = "ach-almanac-empty";
          sub.textContent = almCopy.emptySub;
          emptyBox.append(star, lead, sub);
          almWrap.appendChild(emptyBox);
        }

        body.appendChild(almWrap);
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

      const backup = document.createElement("button");
      backup.type = "button";
      backup.id = "ach-backup-btn";
      backup.className = "ach-reset-btn";
      const backupLabel = { en: "Manage backups", zh: "管理存档", ja: "データ管理" }[lang];
      backup.textContent = backupLabel;
      backup.disabled = previewAll;
      backup.addEventListener("click", async () => {
        if (previewAll || backup.disabled) return;
        backup.disabled = true;
        backup.textContent = { en: "Loading…", zh: "加载中…", ja: "読み込み中…" }[lang];
        try {
          const manager = await loadBackup();
          backup.textContent = backupLabel;
          if (previewAll || !backup.isConnected || modalBackdrop.hidden) return;
          manager.open({
            clearLabel: copy.clearBtn, credentialKey: RECOLLECTION_CRED_KEY,
            lang, data, almanac: window.Almanac, events: window.ALMANAC_DATA,
            storage: window.localStorage, state: engine.getState, visited: getVisitedCount,
            keys: [STORAGE_KEY, window.Almanac.ALMANAC_STORAGE_KEY, RHYTHM_RECORD_KEY],
            sanitize: sanitizeState, merge: mergeStates, validScore: isValidRhythmRecord,
            qualifiesForUltimate: engine.qualifiesForUltimate,
            today: () => formatLocalDate(Date.now()), preview: () => previewAll,
            onRestore() {
              engine.syncFromStorage();
              syncUnreadDot();
              document.querySelectorAll(".mem-crystal-float").forEach(btn => btn.remove());
              if (pageFragment) maybeShowMemoryCrystal(pageFragment.id);
              renderModal({ preserveScroll: true });
            },
            onClose() { document.getElementById("ach-backup-btn")?.focus(); }
          });
        } catch {
          backup.textContent = { en: "Backup unavailable · Retry", zh: "存档暂不可用 · 重试", ja: "データ管理を再試行" }[lang];
        } finally { backup.disabled = previewAll; }
      });
      controls.appendChild(backup);

      modalFoot.append(note, controls);
      card.appendChild(modalFoot);

      const nextBody = modalBackdrop.querySelector(".ach-body");
      if (nextBody) {
        nextBody.scrollTop = prevScroll;
        nextBody.addEventListener("scroll", () => {
          pageScrollTop[activePage] = nextBody.scrollTop;
        }, { passive: true });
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
      const body = modalBackdrop.querySelector(".ach-body");
      if (body) pageScrollTop[activePage] = body.scrollTop;
      modalBackdrop.hidden = true;
      // Each open builds a fresh localized view. Only retain the dialog shell.
      modalBackdrop.querySelector(".ach-modal-card")?.replaceChildren();
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
      if (prevFocusEl && typeof prevFocusEl.focus === "function") {
        prevFocusEl.focus();
      }
      prevFocusEl = null;
    }

    document.addEventListener("keydown", (e) => {
      if (!modalBackdrop || modalBackdrop.hidden || document.querySelector(".journal-backup[open]")) return;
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

    function refreshJournal() {
      if (engine.syncFromStorage()) {
        window.dispatchEvent(new window.Event("saigyouji:journal-sync"));
        syncUnreadDot();
        if (modalBackdrop && !modalBackdrop.hidden) {
          renderModal({ preserveScroll: true });
        }
      }
    }
    window.addEventListener("storage", e => {
      if (e.key === null || e.key === STORAGE_KEY) refreshJournal();
    });
    window.addEventListener("pageshow", e => { if (e.persisted) refreshJournal(); });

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

    window.addEventListener("saigyouji:sakura-storm", (e) => {
      if (e && e.detail && e.detail.visualOnly) return;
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
          const actions = footer.querySelector("#cmd-trigger")?.closest(".footer-row");
          (actions || footer).appendChild(shardBtn);
        }
      }
    }

    // Lazy loader for Recollection of Hakugyokurou night sakura ending
    let recollectionLoading = null;

    function assetPrefix() {
      const p = (window.location && window.location.pathname) || "";
      return p.endsWith("/404.html") || detectPageId() === "404" ? "/" : "./";
    }

    async function loadRecollectionAssets() {
      const base = assetPrefix();
      const controller = new window.AbortController();
      const tasks = [];
      const moduleReady = () => typeof window.SaigyoujiRecollection?.open === "function";
      if (!document.querySelector('link[data-recollection-css]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = `${base}recollection.css?v=e44c2bf35562b1b7`;
        link.setAttribute("data-recollection-css", "1");
        tasks.push(loadJournalAsset(link, undefined, controller.signal));
      }
      if (!moduleReady()) {
        const script = document.createElement("script");
        script.src = `${base}recollection.js?v=e44c2bf35562b1b7`;
        tasks.push(loadJournalAsset(script, moduleReady, controller.signal));
      }
      try {
        await Promise.all(tasks);
        return window.SaigyoujiRecollection;
      } catch (error) {
        controller.abort();
        throw error;
      }
    }

    function showLetterLoadError(lang, preview) {
      const [message, retry, close] = {
        zh: ["来信页面加载失败，请检查网络后重试。", "重试", "返回庭院"],
        en: ["The letter could not load. Check your connection and try again.", "Retry", "Return to the garden"],
        ja: ["手紙を読み込めませんでした。接続を確認して再試行してください。", "再試行", "庭に戻る"]
      }[lang];
      const dialog = document.createElement("dialog");
      dialog.className = "ach-letter-error";
      dialog.setAttribute("aria-labelledby", "ach-letter-message");
      const text = document.createElement("p");
      text.id = "ach-letter-message";
      text.textContent = message;
      dialog.append(text);
      for (const label of [retry, close]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ach-reset-btn";
        button.textContent = label;
        button.onclick = () => {
          dialog.close();
          if (label === retry) openRecollection({ preview });
        };
        dialog.append(button);
      }
      dialog.addEventListener("close", () => dialog.remove(), { once: true });
      document.body.append(dialog);
      dialog.showModal();
    }

    // Signed Recollection credentials (visitorId + HMAC receipts + cached letter after legitimate unlock)
    function loadRecollectionCreds() {
      let parsed = null;
      try {
        const raw = window.localStorage.getItem(RECOLLECTION_CRED_KEY);
        if (raw) parsed = JSON.parse(raw);
      } catch { /* ignore */ }
      if (!parsed || typeof parsed !== "object") parsed = {};
      if (typeof parsed.visitorId !== "string" || !/^[a-zA-Z0-9_-]{8,64}$/.test(parsed.visitorId)) {
        const bytes = new Uint8Array(12);
        if (window.crypto && typeof window.crypto.getRandomValues === "function") {
          window.crypto.getRandomValues(bytes);
        } else {
          for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
        }
        parsed.visitorId = "v_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
      if (!parsed.receipts || typeof parsed.receipts !== "object") parsed.receipts = {};
      if (!parsed.cachedLetters || typeof parsed.cachedLetters !== "object") parsed.cachedLetters = {};
      try {
        window.localStorage.setItem(RECOLLECTION_CRED_KEY, JSON.stringify(parsed));
      } catch { /* ignore */ }
      return parsed;
    }

    // Ignore responses that arrive after the visitor cleared their journal.
    function isCurrentVisitor(creds) {
      try {
        return JSON.parse(window.localStorage.getItem(RECOLLECTION_CRED_KEY))?.visitorId === creds.visitorId;
      } catch { return false; }
    }

    function saveRecollectionCreds(creds) {
      if (!isCurrentVisitor(creds)) return;
      try {
        window.localStorage.setItem(RECOLLECTION_CRED_KEY, JSON.stringify(creds));
      } catch { /* ignore */ }
    }

    async function mintFragmentReceipt(fragmentId, signal) {
      if (typeof fetch !== "function" || !VALID_MEMORIES.includes(fragmentId)) return null;
      const creds = loadRecollectionCreds();
      if (creds.receipts[fragmentId]) return creds.receipts[fragmentId];
      if (signal?.aborted) return null;
      const controller = new window.AbortController();
      const cancel = () => controller.abort();
      const timer = window.setTimeout(cancel, 5000);
      signal?.addEventListener("abort", cancel, { once: true });
      try {
        const res = await fetch(`${RECOLLECTION_API_BASE}/recollection/fragment`, {
          signal: controller.signal,
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visitorId: creds.visitorId, fragment: fragmentId })
        });
        if (!res.ok) return null;
        const payload = await res.json();
        if (!controller.signal.aborted && payload && payload.ok && payload.receipt && isCurrentVisitor(creds)) {
          const latest = loadRecollectionCreds();
          latest.receipts[fragmentId] = payload.receipt;
          saveRecollectionCreds(latest);
          return payload.receipt;
        }
      } catch { /* offline; will retry when opening recollection */ }
      finally {
        window.clearTimeout(timer);
        signal?.removeEventListener("abort", cancel);
      }
      return null;
    }

    async function ensureAllFragmentReceipts(signal) {
      const collected = engine.getMemoryState().collected;
      const creds = loadRecollectionCreds();
      for (const id of collected) {
        if (!isCurrentVisitor(creds)) return null;
        if (!creds.receipts[id]) {
          const receipt = await mintFragmentReceipt(id, signal);
          if (!receipt) return null;
          creds.receipts[id] = receipt;
        }
      }
      if (!isCurrentVisitor(creds)) return null;
      saveRecollectionCreds(creds);
      return {
        visitorId: creds.visitorId,
        receipts: Object.values(creds.receipts)
      };
    }

    function openRecollection({ preview = false } = {}) {
      if (recollectionLoading) return recollectionLoading;
      const isPreview = Boolean(preview || previewAll);
      const lang = getDocLang();
      const creds = loadRecollectionCreds();
      recollectionLoading = loadRecollectionAssets().then((mod) => {
        mod.open({
          lang,
          preview: isPreview,
          apiBase: RECOLLECTION_API_BASE,
          assetBase: assetPrefix(),
          cachedLetter: !isPreview ? (creds.cachedLetters[lang] || null) : null,
          onEnsureReceipts: signal => isCurrentVisitor(creds) ? ensureAllFragmentReceipts(signal) : Promise.resolve(null),
          onCacheLetter: (l, letterObj) => {
            if (isPreview || !letterObj || !isCurrentVisitor(creds)) return;
            const latest = loadRecollectionCreds();
            latest.cachedLetters[l] = letterObj;
            saveRecollectionCreds(latest);
          },
          onKaleidoscopeComplete: () => {
            if (!isPreview && isCurrentVisitor(creds)) {
              engine.track("kaleidoscope_complete");
              syncUnreadDot();
            }
          },
          onComplete: () => {
            if (!isPreview && isCurrentVisitor(creds)) {
              engine.track("recollection_complete");
              syncUnreadDot();
              try {
                window.sessionStorage.setItem("saigyouji-recollection-just-read", "1");
              } catch { /* ignore */ }
            }
          },
          onClose: () => {
            window.dispatchEvent(new CustomEvent("saigyouji:recollection-closed"));
          }
        });
      }).catch(() => showLetterLoadError(lang, preview))
        .finally(() => { recollectionLoading = null; });
      return recollectionLoading;
    }

    // Floating Memory Crystal helper & 5-page watchers
    const memoryByPage = new Map((data.MEMORY_FRAGMENTS || []).map((f) => [f.page, f]));
    const memoryById = new Map((data.MEMORY_FRAGMENTS || []).map((f) => [f.id, f]));

    function maybeShowMemoryCrystal(fragmentId) {
      const frag = memoryById.get(fragmentId);
      if (!frag) return;
      const ms = engine.getMemoryState();
      if (ms.collected.includes(fragmentId) || !ms.ready.includes(fragmentId)) return;
      if (document.querySelector(`.mem-crystal-float[data-fragment="${fragmentId}"]`)) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mem-crystal-float";
      btn.dataset.fragment = fragmentId;
      btn.style.setProperty("--mem-color", frag.color);
      const lang = getDocLang();
      const copy = data.UI_COPY[lang] || data.UI_COPY.en;
      const label = (frag.label && (frag.label[lang] || frag.label.en)) || fragmentId;
      btn.setAttribute("aria-label", `${copy.memoryCrystalLabel || "Memory fragment"}: ${label}`);
      btn.title = label;
      btn.textContent = "◆";
      btn.addEventListener("click", () => {
        engine.track("memory_collect", { id: fragmentId });
        mintFragmentReceipt(fragmentId);
        syncUnreadDot();
        btn.classList.add("is-collected");
        const removeTimer = setTimeout(() => btn.remove(), 340);
        if (removeTimer && typeof removeTimer.unref === "function") removeTimer.unref();
        const liveLang = getDocLang();
        const liveLabel = (frag.label && (frag.label[liveLang] || frag.label.en)) || fragmentId;
        const liveQuote = (frag.quote && (frag.quote[liveLang] || frag.quote.en)) || "";
        if (window.SaiUtil && typeof window.SaiUtil.showToast === "function") {
          window.SaiUtil.showToast(`◆ ${liveLabel} — ${liveQuote}`);
        }
        if (modalBackdrop && !modalBackdrop.hidden) {
          renderModal({ preserveScroll: true });
        }
      }, { once: true });
      document.body.appendChild(btn);
    }

    const pageFragment = memoryByPage.get(currentPageId);
    if (pageFragment) {
      const initialMem = engine.getMemoryState();
      if (initialMem.ready.includes(pageFragment.id) && !initialMem.collected.includes(pageFragment.id)) {
        maybeShowMemoryCrystal(pageFragment.id);
      } else if (!initialMem.collected.includes(pageFragment.id)) {
        if (pageFragment.id === "origin") {
          // Home: foreground 15s AND scrolled near page bottom
          let dwellDone = false;
          let scrollDone = false;
          let dwellTimer = null;

          const checkOriginReady = () => {
            if (!dwellDone || !scrollDone) return;
            engine.track("memory_ready", { id: "origin" });
            maybeShowMemoryCrystal("origin");
            cleanupOrigin();
          };

          const checkScroll = () => {
            const docEl = document.documentElement;
            const scrollable = docEl.scrollHeight - window.innerHeight;
            if (scrollable <= 80 || window.scrollY >= scrollable - 140) {
              scrollDone = true;
              checkOriginReady();
            }
          };

          const armOriginDwell = () => {
            if (dwellDone || dwellTimer || document.visibilityState === "hidden") return;
            dwellTimer = setTimeout(() => {
              dwellTimer = null;
              dwellDone = true;
              checkScroll();
              checkOriginReady();
            }, 15000);
            if (dwellTimer && typeof dwellTimer.unref === "function") dwellTimer.unref();
          };

          const onVis = () => {
            if (document.visibilityState === "hidden") {
              if (dwellTimer) { clearTimeout(dwellTimer); dwellTimer = null; }
            } else {
              armOriginDwell();
            }
          };

          function cleanupOrigin() {
            if (dwellTimer) { clearTimeout(dwellTimer); dwellTimer = null; }
            window.removeEventListener("scroll", checkScroll);
            document.removeEventListener("visibilitychange", onVis);
            window.removeEventListener("pagehide", cleanupOrigin);
          }

          window.addEventListener("scroll", checkScroll, { passive: true });
          document.addEventListener("visibilitychange", onVis);
          window.addEventListener("pagehide", cleanupOrigin);
          armOriginDwell();
        } else if (pageFragment.id === "creation") {
          // Works: 3 distinct project cards visible for >= 3s each
          const cardTimers = new Map();
          let cardIO = null;
          let cardMO = null;

          const cleanupWorks = () => {
            for (const t of cardTimers.values()) clearTimeout(t);
            cardTimers.clear();
            if (cardIO) cardIO.disconnect();
            if (cardMO) cardMO.disconnect();
            window.removeEventListener("pagehide", cleanupWorks);
          };

          if (typeof IntersectionObserver === "function") {
            cardIO = new IntersectionObserver((entries) => {
              for (const entry of entries) {
                const el = entry.target;
                const key = el.dataset.projectId || el.querySelector("h2, h3, .project-title")?.textContent?.trim() || "";
                if (!key) continue;
                if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
                  if (!cardTimers.has(key)) {
                    const t = setTimeout(() => {
                      cardTimers.delete(key);
                      engine.track("work_dwell", { id: key });
                      if (engine.getMemoryState().ready.includes("creation")) {
                        maybeShowMemoryCrystal("creation");
                        cleanupWorks();
                      }
                    }, 3000);
                    if (t && typeof t.unref === "function") t.unref();
                    cardTimers.set(key, t);
                  }
                } else if (cardTimers.has(key)) {
                  clearTimeout(cardTimers.get(key));
                  cardTimers.delete(key);
                }
              }
            }, { threshold: [0.35] });

            const observeCards = () => {
              document.querySelectorAll(".project-card").forEach((el) => cardIO.observe(el));
            };
            observeCards();
            if (typeof MutationObserver === "function") {
              cardMO = new MutationObserver(observeCards);
              const grid = document.getElementById("projects-grid") || document.body;
              cardMO.observe(grid, { childList: true, subtree: true });
            }
            window.addEventListener("pagehide", cleanupWorks);
          }
        } else if (pageFragment.id === "melody" || pageFragment.id === "time") {
          // Play & Colophon: reach footer / bottom of page
          const targetId = pageFragment.id;
          const footerEl = document.querySelector("footer");
          if (footerEl && typeof IntersectionObserver === "function") {
            const endIO = new IntersectionObserver((entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                engine.track("memory_ready", { id: targetId });
                maybeShowMemoryCrystal(targetId);
                endIO.disconnect();
              }
            }, { threshold: 0.1 });
            endIO.observe(footerEl);
          }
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
        if (eventName === "photo_view" && engine.getMemoryState().ready.includes("journey")) {
          maybeShowMemoryCrystal("journey");
        }
        syncUnreadDot();
        return res;
      },
      openModal,
      closeModal,
      openRecollection,
      getSummary: () => engine.getSummary(),
      getMemoryState: () => (previewAll
        ? { collected: [...VALID_MEMORIES], ready: [], total: VALID_MEMORIES.length, complete: true }
        : engine.getMemoryState()),
      isPreview: () => previewAll,
      getState: () => engine.getState(),
      anomaly: engine.getAnomalyProgress,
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
    sanitizeState, anomalyProgress,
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
