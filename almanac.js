// ============================================================================
// Hakugyokurou Almanac — Core Engine (Moon Phase, JST Time, Event Matcher)
// - 100% local & offline-ready astronomical calculations
// - Configuration-driven event resolution (reads window.ALMANAC_DATA)
// - In-memory owner preview overrides (never persisted to localStorage)
// - Ambient SVG Moon + clickable Moon Info Card + dynamic effects loader
// ============================================================================

(function (rootScope) {
  const JST_OFFSET_MS = 9 * 3600000;
  const SYNODIC_MONTH = 29.530588853;
  const DEG2RAD = Math.PI / 180;
  const ALMANAC_STORAGE_KEY = "saigyouji-almanac-v1";
  const ACHIEVEMENTS_STORAGE_KEY = "saigyouji-achievements-v1";
  const VALID_MOON_PHASES = [
    "new",
    "waxing-crescent",
    "first-quarter",
    "waxing-gibbous",
    "full",
    "waning-gibbous",
    "last-quarter",
    "waning-crescent"
  ];
  const VALID_TIME_PERIODS = ["dawn", "day", "dusk", "night", "midnight"];

  function getData() {
    if (rootScope && rootScope.ALMANAC_DATA) return rootScope.ALMANAC_DATA;
    if (typeof require === "function") {
      try {
        return require("./almanac-data.js");
      } catch {
        return null;
      }
    }
    return null;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function normalizeDeg(deg) {
    const r = deg % 360;
    return r < 0 ? r + 360 : r;
  }

  function getJstParts(nowMs) {
    const ts = typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();
    const d = new Date(ts + JST_OFFSET_MS);
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    const hour = d.getUTCHours();
    const minute = d.getUTCMinutes();
    const second = d.getUTCSeconds();
    return {
      ms: ts,
      year,
      month,
      day,
      hour,
      minute,
      second,
      dateStr: `${year}-${pad2(month)}-${pad2(day)}`,
      mmdd: `${pad2(month)}-${pad2(day)}`,
      timeStr: `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
      hmStr: `${pad2(hour)}:${pad2(minute)}`
    };
  }

  function parseYmdToUtcDay(dateStr) {
    if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const [y, m, d] = dateStr.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }

  function getSiteAgeDays(nowMs, launchDateStr) {
    const data = getData();
    const launch = launchDateStr || (data && data.SITE_LAUNCH_DATE) || "2026-12-11";
    const jst = getJstParts(nowMs);
    const startDay = parseYmdToUtcDay(launch);
    const curDay = parseYmdToUtcDay(jst.dateStr);
    if (startDay === null || curDay === null) return 0;
    return Math.max(0, curDay - startDay);
  }

  // Astronomical lunar elongation (Jean Meeus Ch. 48 simplified ecliptic model)
  // Accurate to < 0.3 deg (~30 min) across the 21st century.
  function computeMoonPhase(nowMs) {
    const ts = typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();
    const jd = ts / 86400000 + 2440587.5;
    const T = (jd - 2451545.0) / 36525.0;
    const T2 = T * T;

    const D = normalizeDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T2);
    const M = normalizeDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T2);
    const Mp = normalizeDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T2);

    const Dr = D * DEG2RAD;
    const Mr = M * DEG2RAD;
    const Mpr = Mp * DEG2RAD;

    const elongation = normalizeDeg(
      D +
        6.289 * Math.sin(Mpr) -
        2.1 * Math.sin(Mr) +
        1.274 * Math.sin(2 * Dr - Mpr) +
        0.658 * Math.sin(2 * Dr) -
        0.214 * Math.sin(2 * Mpr) -
        0.11 * Math.sin(Dr)
    );

    const illuminationFraction = (1 - Math.cos(elongation * DEG2RAD)) / 2;
    const illumination = Math.round(illuminationFraction * 1000) / 10;
    const lunarAgeDays = Math.round(((elongation / 360) * SYNODIC_MONTH) * 10) / 10;

    let phaseKey = "new";
    if (elongation >= 348.75 || elongation < 11.25) phaseKey = "new";
    else if (elongation < 78.75) phaseKey = "waxing-crescent";
    else if (elongation < 101.25) phaseKey = "first-quarter";
    else if (elongation < 168.75) phaseKey = "waxing-gibbous";
    else if (elongation < 191.25) phaseKey = "full";
    else if (elongation < 258.75) phaseKey = "waning-gibbous";
    else if (elongation < 281.25) phaseKey = "last-quarter";
    else phaseKey = "waning-crescent";

    let daysToNextFullMoon = 0;
    if (phaseKey !== "full") {
      const degToFull = normalizeDeg(180 - elongation);
      daysToNextFullMoon = Math.max(1, Math.round((degToFull / 360) * SYNODIC_MONTH));
    }

    return {
      phaseKey,
      elongation: Math.round(elongation * 100) / 100,
      illumination,
      lunarAgeDays,
      daysToNextFullMoon,
      isFullMoon: phaseKey === "full",
      isWaxing: elongation < 180
    };
  }

  function makePreviewMoon(phaseKey) {
    const presetAngles = {
      new: 0,
      "waxing-crescent": 45,
      "first-quarter": 90,
      "waxing-gibbous": 135,
      full: 180,
      "waning-gibbous": 225,
      "last-quarter": 270,
      "waning-crescent": 315
    };
    const key = VALID_MOON_PHASES.includes(phaseKey) ? phaseKey : "full";
    const elongation = presetAngles[key];
    const illumination = Math.round(((1 - Math.cos(elongation * DEG2RAD)) / 2) * 1000) / 10;
    const lunarAgeDays = Math.round(((elongation / 360) * SYNODIC_MONTH) * 10) / 10;
    const daysToNextFullMoon =
      key === "full" ? 0 : Math.max(1, Math.round((normalizeDeg(180 - elongation) / 360) * SYNODIC_MONTH));
    return {
      phaseKey: key,
      elongation,
      illumination,
      lunarAgeDays,
      daysToNextFullMoon,
      isFullMoon: key === "full",
      isWaxing: elongation < 180
    };
  }

  function getTimePeriod(nowMs) {
    const jst = getJstParts(nowMs);
    const h = jst.hour;
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 16) return "day";
    if (h >= 16 && h < 18) return "dusk";
    if (h >= 18 && h < 23) return "night";
    return "midnight";
  }

  function matchesTimeWindow(timeWindow, jst) {
    if (!timeWindow) return true;
    const windows = Array.isArray(timeWindow) ? timeWindow : [timeWindow];
    const curMin = jst.hour * 60 + jst.minute;
    return windows.some((w) => {
      if (typeof w.hour === "number" && typeof w.minute === "number") {
        return jst.hour === w.hour && jst.minute === w.minute;
      }
      const start = (w.startHour || 0) * 60 + (w.startMinute || 0);
      const end = (w.endHour === 24 ? 1440 : (w.endHour || 24) * 60) + (w.endMinute || 0);
      return curMin >= start && curMin < end;
    });
  }

  function matchEvent(event, ctx) {
    if (!event || event.enabled === false) return null;
    const jst = ctx.jst;
    const matcher = event.matcher;
    if (!matcher || !matcher.type) return null;

    if (!matchesTimeWindow(event.timeWindow, jst)) return null;

    if (matcher.type === "fixed") {
      if (jst.month === matcher.month && jst.day === matcher.day) {
        return { matched: true, meta: {} };
      }
      return null;
    }

    if (matcher.type === "range") {
      const start = matcher.start;
      const end = matcher.end;
      if (typeof start !== "string" || typeof end !== "string") return null;
      const inRange =
        start <= end
          ? jst.mmdd >= start && jst.mmdd <= end
          : jst.mmdd >= start || jst.mmdd <= end;
      return inRange ? { matched: true, meta: {} } : null;
    }

    if (matcher.type === "lunar_table") {
      const target = matcher.dates && matcher.dates[jst.year];
      return target && jst.mmdd === target ? { matched: true, meta: {} } : null;
    }

    if (matcher.type === "site_anniversary") {
      const since = matcher.since || "2026-12-11";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) return null;
      const [sy, sm, sd] = since.split("-").map(Number);
      const years = jst.year - sy;
      if (years >= 1 && jst.month === sm && jst.day === sd) {
        return { matched: true, meta: { years } };
      }
      return null;
    }

    if (matcher.type === "visitor_anniversary") {
      const fv = ctx.firstVisit;
      if (typeof fv !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fv)) return null;
      const [fy, fm, fd] = fv.split("-").map(Number);
      const years = jst.year - fy;
      if (years >= 1 && jst.month === fm && jst.day === fd) {
        return { matched: true, meta: { years } };
      }
      return null;
    }

    return null;
  }

  function getAllConfiguredEvents(customEvents) {
    const data = getData();
    const base = Array.isArray(customEvents)
      ? customEvents
      : [
          ...((data && Array.isArray(data.EVENTS) && data.EVENTS) || []),
          ...((data && Array.isArray(data.PERSONAL_EVENTS) && data.PERSONAL_EVENTS) || [])
        ];
    return base.filter((e) => e && e.enabled !== false);
  }

  function findNextUpcomingEvent(nowMs, eventsList) {
    const jst = getJstParts(nowMs);
    const list = getAllConfiguredEvents(eventsList);
    const candidates = [];

    for (const ev of list) {
      const m = ev.matcher;
      if (!m) continue;
      let targetMonth = null;
      let targetDay = null;
      let targetYear = jst.year;

      if (m.type === "fixed") {
        targetMonth = m.month;
        targetDay = m.day;
      } else if (m.type === "range" && typeof m.start === "string") {
        const parts = m.start.split("-").map(Number);
        targetMonth = parts[0];
        targetDay = parts[1];
      } else if (m.type === "site_anniversary" && typeof m.since === "string") {
        const parts = m.since.split("-").map(Number);
        targetMonth = parts[1];
        targetDay = parts[2];
        if (targetYear <= parts[0]) targetYear = parts[0] + 1;
      } else if (m.type === "lunar_table" && m.dates) {
        const curStr = m.dates[jst.year];
        const nextStr = m.dates[jst.year + 1];
        if (curStr && curStr > jst.mmdd) {
          const p = curStr.split("-").map(Number);
          targetMonth = p[0];
          targetDay = p[1];
        } else if (nextStr) {
          const p = nextStr.split("-").map(Number);
          targetYear = jst.year + 1;
          targetMonth = p[0];
          targetDay = p[1];
        }
      }

      if (!targetMonth || !targetDay) continue;
      const curDay = parseYmdToUtcDay(jst.dateStr);
      let candStr = `${targetYear}-${pad2(targetMonth)}-${pad2(targetDay)}`;
      let candDay = parseYmdToUtcDay(candStr);
      if (candDay !== null && candDay <= curDay) {
        targetYear += 1;
        candStr = `${targetYear}-${pad2(targetMonth)}-${pad2(targetDay)}`;
        candDay = parseYmdToUtcDay(candStr);
      }
      if (candDay !== null && curDay !== null) {
        candidates.push({ event: ev, daysUntil: candDay - curDay, dateStr: candStr });
      }
    }

    candidates.sort((a, b) => a.daysUntil - b.daysUntil || (b.event.priority || 0) - (a.event.priority || 0));
    return candidates.length ? candidates[0] : null;
  }

  function formatTemplate(str, vars) {
    if (typeof str !== "string") return "";
    return str.replace(/\{(\w+)\}/g, (_, key) =>
      vars && vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : ""
    );
  }

  function readFirstVisitDate() {
    if (typeof localStorage === "undefined") return null;
    try {
      const rawAch = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
      if (rawAch) {
        const parsed = JSON.parse(rawAch);
        if (parsed && typeof parsed.firstVisit === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.firstVisit)) {
          return parsed.firstVisit;
        }
      }
    } catch {
      /* ignore */
    }
    try {
      const rawAlm = localStorage.getItem(ALMANAC_STORAGE_KEY);
      if (rawAlm) {
        const parsed = JSON.parse(rawAlm);
        if (parsed && typeof parsed.firstVisit === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.firstVisit)) {
          return parsed.firstVisit;
        }
      }
    } catch {
      /* ignore */
    }
    return null;
  }

  function computeMoonPhaseForJstDate(dateStr) {
    if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const noonJstMs = Date.parse(`${dateStr}T12:00:00+09:00`);
    if (!isFinite(noonJstMs)) return null;
    return computeMoonPhase(noonJstMs);
  }

  function readAlmanacStore() {
    if (typeof localStorage === "undefined") {
      return { version: 1, firstVisit: null, firstVisitMoon: null, omikuji: {}, tanzaku: {}, memories: [] };
    }
    try {
      const raw = localStorage.getItem(ALMANAC_STORAGE_KEY);
      if (!raw) return { version: 1, firstVisit: null, firstVisitMoon: null, omikuji: {}, tanzaku: {}, memories: [] };
      const parsed = JSON.parse(raw);
      return {
        version: 1,
        firstVisit: parsed.firstVisit || null,
        firstVisitMoon: parsed.firstVisitMoon || null,
        firstVisitMoonDate: parsed.firstVisitMoonDate || null,
        firstVisitMoonCleared: parsed.firstVisitMoonCleared === true,
        omikuji: parsed.omikuji && typeof parsed.omikuji === "object" ? parsed.omikuji : {},
        tanzaku: parsed.tanzaku && typeof parsed.tanzaku === "object" ? parsed.tanzaku : {},
        memories: Array.isArray(parsed.memories) ? parsed.memories : []
      };
    } catch {
      return { version: 1, firstVisit: null, firstVisitMoon: null, omikuji: {}, tanzaku: {}, memories: [] };
    }
  }

  function writeAlmanacStore(next) {
    if (typeof localStorage === "undefined") return false;
    try {
      localStorage.setItem(ALMANAC_STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }

  // Record a visited holiday in the independent Almanac journal (never writes in preview mode)
  function recordMemory(entry, isPreview) {
    if (isPreview || !entry || !entry.eventId || !entry.date) return false;
    const store = readAlmanacStore();
    const year = Number(entry.year) || Number(String(entry.date).slice(0, 4));
    if (!year) return false;
    const idx = store.memories.findIndex((m) => m.year === year && m.eventId === entry.eventId);
    const nextItem = {
      year,
      date: entry.date,
      eventId: entry.eventId,
      moonPhase: entry.moonPhase || null,
      note: entry.note !== undefined ? entry.note : (idx >= 0 ? store.memories[idx].note : null)
    };
    if (idx >= 0) {
      if (store.memories[idx].note === nextItem.note && store.memories[idx].date === nextItem.date) {
        return false;
      }
      store.memories[idx] = nextItem;
    } else {
      store.memories.push(nextItem);
      store.memories.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
    }
    return writeAlmanacStore(store);
  }

  function getJournalData() {
    return readAlmanacStore();
  }

  function clearJournalData() {
    if (typeof localStorage === "undefined") return false;
    try {
      localStorage.removeItem(ALMANAC_STORAGE_KEY);
      if (isBrowser) {
        try {
          window.dispatchEvent(new CustomEvent("saigyouji:almanac-change", { detail: getState() }));
        } catch {
          /* ignore */
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  function exportData() {
    return JSON.stringify(readAlmanacStore(), null, 2);
  }

  function importData(jsonStr) {
    try {
      const parsed = typeof jsonStr === "string" ? JSON.parse(jsonStr) : jsonStr;
      if (!parsed || typeof parsed !== "object") return false;
      const cur = readAlmanacStore();
      const mergedMemories = [...cur.memories];
      if (Array.isArray(parsed.memories)) {
        for (const m of parsed.memories) {
          if (!m || !m.eventId || !m.date || !m.year) continue;
          const idx = mergedMemories.findIndex((x) => x.year === m.year && x.eventId === m.eventId);
          if (idx === -1) mergedMemories.push(m);
        }
      }
      mergedMemories.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
      const next = {
        version: 1,
        firstVisit: cur.firstVisit && parsed.firstVisit ? (cur.firstVisit < parsed.firstVisit ? cur.firstVisit : parsed.firstVisit) : (cur.firstVisit || parsed.firstVisit || null),
        firstVisitMoon: cur.firstVisitMoon || parsed.firstVisitMoon || null,
        firstVisitMoonDate: cur.firstVisitMoonDate || parsed.firstVisitMoonDate || null,
        omikuji: { ...(parsed.omikuji || {}), ...(cur.omikuji || {}) },
        tanzaku: { ...(parsed.tanzaku || {}), ...(cur.tanzaku || {}) },
        memories: mergedMemories
      };
      return writeAlmanacStore(next);
    } catch {
      return false;
    }
  }

  function ensureFirstVisitMoonStored(nowMs, isPreview) {
    if (isPreview || typeof localStorage === "undefined") return;
    try {
      const parsed = readAlmanacStore();
      if (parsed.firstVisitMoonCleared) return;
      const jst = getJstParts(nowMs);
      const existingFirstVisit = readFirstVisitDate();
      const firstVisit = existingFirstVisit || parsed.firstVisit || jst.dateStr;
      if (parsed && parsed.firstVisit === firstVisit && parsed.firstVisitMoon && parsed.firstVisitMoonDate === firstVisit) {
        return;
      }
      const historicMoon =
        firstVisit === jst.dateStr
          ? computeMoonPhase(nowMs)
          : computeMoonPhaseForJstDate(firstVisit) || computeMoonPhase(nowMs);
      const next = {
        ...parsed,
        version: 1,
        firstVisit,
        firstVisitMoon: historicMoon.phaseKey,
        firstVisitMoonDate: firstVisit
      };
      writeAlmanacStore(next);
    } catch {
      /* ignore storage errors */
    }
  }

  function resolveState(options = {}) {
    const nowMs = typeof options.nowMs === "number" && isFinite(options.nowMs) ? options.nowMs : Date.now();
    const preview = options.preview || {};
    const jst = getJstParts(nowMs);
    const eventsList = getAllConfiguredEvents(options.events);
    const firstVisit = options.firstVisit !== undefined ? options.firstVisit : readFirstVisitDate();

    const moon =
      preview.moon && VALID_MOON_PHASES.includes(preview.moon)
        ? makePreviewMoon(preview.moon)
        : computeMoonPhase(nowMs);

    const timePeriod =
      preview.time && VALID_TIME_PERIODS.includes(preview.time) ? preview.time : getTimePeriod(nowMs);

    const matched = [];
    if (preview.event) {
      const targetEv = eventsList.find((e) => e.id === preview.event);
      if (targetEv) {
        const meta =
          targetEv.matcher && (targetEv.matcher.type === "site_anniversary" || targetEv.matcher.type === "visitor_anniversary")
            ? { years: Math.max(1, jst.year - 2026 || 1) }
            : {};
        matched.push({ event: targetEv, meta });
      }
    } else {
      for (const ev of eventsList) {
        const res = matchEvent(ev, { jst, firstVisit, moon });
        if (res && res.matched) {
          matched.push({ event: ev, meta: res.meta || {} });
        }
      }
      matched.sort((a, b) => (b.event.priority || 0) - (a.event.priority || 0));
    }

    const primaryEntry = matched.length ? matched[0] : null;
    const isPreview = Boolean(preview.event || preview.moon || preview.time);

    return {
      nowMs,
      jst,
      moon,
      timePeriod,
      events: matched.map((m) => ({ ...m.event, _meta: m.meta })),
      primaryEvent: primaryEntry ? { ...primaryEntry.event, _meta: primaryEntry.meta } : null,
      nextEvent: findNextUpcomingEvent(nowMs, eventsList),
      siteAgeDays: getSiteAgeDays(nowMs),
      isPreview,
      preview: {
        event: preview.event || null,
        moon: preview.moon || null,
        time: preview.time || null
      }
    };
  }

  // ---- Pure SVG Moon Generator (CSP-safe, zero external images) ----
  function createMoonSvg(moonInfo, size = 120) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("almanac-moon-svg");

    const r = 44;
    const cx = 50;
    const cy = 50;

    // Shadow disc (subtle dark side)
    const baseCircle = document.createElementNS(ns, "circle");
    baseCircle.setAttribute("cx", String(cx));
    baseCircle.setAttribute("cy", String(cy));
    baseCircle.setAttribute("r", String(r));
    baseCircle.setAttribute("class", "almanac-moon-shadow");
    svg.appendChild(baseCircle);

    const angle = typeof moonInfo.elongation === "number" ? moonInfo.elongation : 180;
    const phaseKey = moonInfo.phaseKey || "full";

    if (phaseKey === "full" || (angle >= 176 && angle <= 184)) {
      const lit = document.createElementNS(ns, "circle");
      lit.setAttribute("cx", String(cx));
      lit.setAttribute("cy", String(cy));
      lit.setAttribute("r", String(r));
      lit.setAttribute("class", "almanac-moon-lit");
      svg.appendChild(lit);
    } else if (phaseKey !== "new" && angle > 4 && angle < 356) {
      // Terminator rx = r * |cos(elongation)|
      const cosA = Math.cos(angle * DEG2RAD);
      const rx = Math.max(0.5, Math.abs(r * cosA));
      const waxing = angle < 180;
      // Outer limb arc: right side for waxing, left side for waning
      const outerSweep = waxing ? 1 : 0;
      // Inner terminator sweep: convex (gibbous) vs concave (crescent)
      const isGibbous = angle > 90 && angle < 270;
      const innerSweep = waxing ? (isGibbous ? 1 : 0) : isGibbous ? 0 : 1;

      const d = [
        `M ${cx} ${cy - r}`,
        `A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r}`,
        `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r}`,
        "Z"
      ].join(" ");

      const litPath = document.createElementNS(ns, "path");
      litPath.setAttribute("d", d);
      litPath.setAttribute("class", "almanac-moon-lit");
      svg.appendChild(litPath);
    }

    // Subtle rim ring so new moon & light mode daytime moon stay legible
    const rim = document.createElementNS(ns, "circle");
    rim.setAttribute("cx", String(cx));
    rim.setAttribute("cy", String(cy));
    rim.setAttribute("r", String(r));
    rim.setAttribute("fill", "none");
    rim.setAttribute("class", "almanac-moon-rim");
    svg.appendChild(rim);

    return svg;
  }

  function getAssetBase() {
    if (!isBrowser) return "./";
    return document.querySelector('link[href^="/almanac.css"]') ? "/" : "./";
  }

  function buildPhaseLitPath(elongation, cx, cy, r) {
    const cosA = Math.cos(elongation * DEG2RAD);
    const rx = Math.max(0.5, Math.abs(r * cosA));
    const waxing = elongation < 180;
    const outerSweep = waxing ? 1 : 0;
    const isGibbous = elongation > 90 && elongation < 270;
    const innerSweep = waxing ? (isGibbous ? 1 : 0) : isGibbous ? 0 : 1;
    return [
      `M ${cx} ${cy - r}`,
      `A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r}`,
      `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r}`,
      "Z"
    ].join(" ");
  }

  // Japanese fantasy-style textured moon (transparent WebP + SVG phase mask + soft earthshine)
  function createAmbientMoonSvg(moonInfo, size = 112, idPrefix = "almanac-ambient-moon") {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("almanac-ambient-moon-svg");

    const r = 47;
    const cx = 50;
    const cy = 50;
    const angle = typeof moonInfo.elongation === "number" ? moonInfo.elongation : 180;
    const phaseKey = moonInfo.phaseKey || "full";

    const blurId = `${idPrefix}-blur`;
    const clipId = `${idPrefix}-clip`;
    const maskId = `${idPrefix}-mask`;
    const gradId = `${idPrefix}-occluder-grad`;

    const defs = document.createElementNS(ns, "defs");

    const blurFilter = document.createElementNS(ns, "filter");
    blurFilter.setAttribute("id", blurId);
    blurFilter.setAttribute("x", "-15%");
    blurFilter.setAttribute("y", "-15%");
    blurFilter.setAttribute("width", "130%");
    blurFilter.setAttribute("height", "130%");
    const feBlur = document.createElementNS(ns, "feGaussianBlur");
    feBlur.setAttribute("stdDeviation", "1.4");
    blurFilter.appendChild(feBlur);
    defs.appendChild(blurFilter);

    const clip = document.createElementNS(ns, "clipPath");
    clip.setAttribute("id", clipId);
    const clipCircle = document.createElementNS(ns, "circle");
    clipCircle.setAttribute("cx", String(cx));
    clipCircle.setAttribute("cy", String(cy));
    clipCircle.setAttribute("r", String(r));
    clip.appendChild(clipCircle);
    defs.appendChild(clip);

    const mask = document.createElementNS(ns, "mask");
    mask.setAttribute("id", maskId);
    // Subtle 7% earthshine on the unlit hemisphere (no hard rim stroke)
    const earthshine = document.createElementNS(ns, "circle");
    earthshine.setAttribute("cx", String(cx));
    earthshine.setAttribute("cy", String(cy));
    earthshine.setAttribute("r", String(r));
    earthshine.setAttribute("fill", "rgba(255, 255, 255, 0.07)");
    mask.appendChild(earthshine);

    if (phaseKey === "full" || (angle >= 176 && angle <= 184)) {
      const lit = document.createElementNS(ns, "circle");
      lit.setAttribute("cx", String(cx));
      lit.setAttribute("cy", String(cy));
      lit.setAttribute("r", String(r));
      lit.setAttribute("fill", "#ffffff");
      mask.appendChild(lit);
    } else if (phaseKey !== "new" && angle > 4 && angle < 356) {
      const litPath = document.createElementNS(ns, "path");
      litPath.setAttribute("d", buildPhaseLitPath(angle, cx, cy, r + 1));
      litPath.setAttribute("fill", "#ffffff");
      litPath.setAttribute("filter", `url(#${blurId})`);
      mask.appendChild(litPath);
    }
    const occGrad = document.createElementNS(ns, "radialGradient");
    occGrad.setAttribute("id", gradId);
    occGrad.setAttribute("cx", "42%");
    occGrad.setAttribute("cy", "38%");
    occGrad.setAttribute("r", "68%");
    const stop1 = document.createElementNS(ns, "stop");
    stop1.setAttribute("offset", "0%");
    stop1.setAttribute("class", "almanac-occluder-stop-inner");
    const stop2 = document.createElementNS(ns, "stop");
    stop2.setAttribute("offset", "100%");
    stop2.setAttribute("class", "almanac-occluder-stop-outer");
    occGrad.append(stop1, stop2);
    defs.appendChild(occGrad);

    defs.appendChild(mask);
    svg.appendChild(defs);

    const occluder = document.createElementNS(ns, "circle");
    occluder.setAttribute("cx", String(cx));
    occluder.setAttribute("cy", String(cy));
    occluder.setAttribute("r", String(r - 0.5));
    occluder.setAttribute("fill", `url(#${gradId})`);
    occluder.setAttribute("class", "almanac-moon-occluder");
    svg.appendChild(occluder);

    const group = document.createElementNS(ns, "g");
    group.setAttribute("clip-path", `url(#${clipId})`);
    group.setAttribute("mask", `url(#${maskId})`);

    const img = document.createElementNS(ns, "image");
    img.setAttribute("href", `${getAssetBase()}assets/moon-full.webp`);
    img.setAttribute("x", "3");
    img.setAttribute("y", "3");
    img.setAttribute("width", "94");
    img.setAttribute("height", "94");
    img.setAttribute("preserveAspectRatio", "xMidYMid slice");
    img.setAttribute("class", "almanac-moon-texture");
    group.appendChild(img);

    // Subtle seasonal color-temperature wash inside the lunar disc
    const tint = document.createElementNS(ns, "rect");
    tint.setAttribute("x", "0");
    tint.setAttribute("y", "0");
    tint.setAttribute("width", "100");
    tint.setAttribute("height", "100");
    tint.setAttribute("class", "almanac-moon-tint");
    group.appendChild(tint);

    svg.appendChild(group);
    return svg;
  }

  // ---- Browser Runtime Controller ----
  const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
  let previewState = { event: null, moon: null, time: null };
  let currentState = null;
  let effectsLoading = null;
  let mountedEffectSig = null;
  let moonCardOpen = false;
  let tickTimer = null;

  function getLang() {
    if (!isBrowser) return "en";
    const langAttr = (document.documentElement.lang || "en").toLowerCase();
    if (langAttr.startsWith("zh")) return "zh";
    if (langAttr.startsWith("ja")) return "ja";
    return "en";
  }

  function getTheme() {
    if (!isBrowser) return "dark";
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function getSeason() {
    if (!isBrowser) return "spring";
    return document.documentElement.getAttribute("data-season") || "spring";
  }

  function getLocalized(obj, lang) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.en || obj.zh || "";
  }

  function loadEffectsModule(state) {
    if (!isBrowser || !state || !state.primaryEvent || !state.primaryEvent.effectModule) return;
    if (window.AlmanacEffects && typeof window.AlmanacEffects.mount === "function") {
      window.AlmanacEffects.mount(state);
      return;
    }
    if (effectsLoading) {
      effectsLoading.then(() => {
        if (window.AlmanacEffects && typeof window.AlmanacEffects.mount === "function") {
          window.AlmanacEffects.mount(currentState || state);
        }
      });
      return;
    }
    effectsLoading = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = `${getAssetBase()}almanac-effects.js?v=3`;
      script.defer = true;
      script.onload = () => {
        effectsLoading = null;
        resolve();
        if (window.AlmanacEffects && typeof window.AlmanacEffects.mount === "function") {
          window.AlmanacEffects.mount(currentState || state);
        }
      };
      script.onerror = () => {
        effectsLoading = null;
        mountedEffectSig = null;
        if (script.parentNode) script.remove();
        resolve();
      };
      document.head.appendChild(script);
    });
  }

  function applyDomAttributes(state) {
    if (!isBrowser || !document.documentElement) return;
    const root = document.documentElement;
    root.setAttribute("data-time", state.timePeriod);
    root.setAttribute("data-moon", state.moon.phaseKey);
    root.style.setProperty("--almanac-illum", (state.moon.illumination / 100).toFixed(3));

    if (state.primaryEvent) {
      root.setAttribute("data-event", state.primaryEvent.id);
      const pal = state.primaryEvent.palette && state.primaryEvent.palette[getTheme()];
      if (pal && pal.accent) root.style.setProperty("--almanac-event-accent", pal.accent);
      else root.style.removeProperty("--almanac-event-accent");
      if (pal && pal.glow) root.style.setProperty("--almanac-event-glow", pal.glow);
      else root.style.removeProperty("--almanac-event-glow");
    } else {
      root.removeAttribute("data-event");
      root.style.removeProperty("--almanac-event-accent");
      root.style.removeProperty("--almanac-event-glow");
    }

    // Sync particle preset to SiteCore canvas if available
    const preset = (state.primaryEvent && state.primaryEvent.particlePreset) || "none";
    if (window.SiteCore && typeof window.SiteCore.setParticlePreset === "function") {
      window.SiteCore.setParticlePreset(preset);
    }
  }

  function renderAmbientSky() {
    if (!isBrowser || !document.body) return;
    let sky = document.getElementById("almanac-sky");
    if (!sky) {
      sky = document.createElement("div");
      sky.id = "almanac-sky";
      sky.className = "almanac-sky";
      sky.setAttribute("aria-hidden", "true");

      const stars = document.createElement("div");
      stars.className = "almanac-stars";
      sky.appendChild(stars);

      const firstOrb = document.body.querySelector(".bg-orb");
      if (firstOrb && firstOrb.parentNode) {
        firstOrb.parentNode.insertBefore(sky, firstOrb.nextSibling);
      } else {
        document.body.insertBefore(sky, document.body.firstChild);
      }
    }
  }

  function renderStaticDecor(state) {
    if (!isBrowser) return;
    const decor = (state.primaryEvent && Array.isArray(state.primaryEvent.decor)) ? state.primaryEvent.decor : [];
    const avatarWrap = document.querySelector(".avatar-wrap");
    if (avatarWrap) {
      let hat = avatarWrap.querySelector(".almanac-santa-hat");
      if (decor.includes("santa_hat")) {
        if (!hat) {
          hat = document.createElement("span");
          hat.className = "almanac-santa-hat";
          hat.setAttribute("aria-hidden", "true");
          const ns = "http://www.w3.org/2000/svg";
          const svg = document.createElementNS(ns, "svg");
          svg.setAttribute("viewBox", "0 0 64 48");
          svg.setAttribute("width", "44");
          svg.setAttribute("height", "34");
          const body = document.createElementNS(ns, "path");
          body.setAttribute("d", "M10 36 C16 14, 38 6, 52 16 C44 18, 42 26, 46 36 Z");
          body.setAttribute("fill", "#d9434e");
          const brim = document.createElementNS(ns, "rect");
          brim.setAttribute("x", "6");
          brim.setAttribute("y", "33");
          brim.setAttribute("width", "44");
          brim.setAttribute("height", "9");
          brim.setAttribute("rx", "4.5");
          brim.setAttribute("fill", "#f8f4f0");
          const pom = document.createElementNS(ns, "circle");
          pom.setAttribute("cx", "53");
          pom.setAttribute("cy", "17");
          pom.setAttribute("r", "5.5");
          pom.setAttribute("fill", "#f8f4f0");
          svg.append(body, brim, pom);
          hat.appendChild(svg);
          avatarWrap.appendChild(hat);
        }
      } else if (hat) {
        hat.remove();
      }
    }
  }

  function closeMoonCard() {
    moonCardOpen = false;
    const card = document.getElementById("almanac-moon-card");
    if (card) card.remove();
    const btn = document.getElementById("almanac-moon-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function renderMoonCard(anchorBtn) {
    if (!isBrowser || !currentState) return;
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const ui = data.UI_COPY[lang] || data.UI_COPY.en;
    const moonMeta = data.MOON_PHASES[currentState.moon.phaseKey] || data.MOON_PHASES.full;
    const season = getSeason();
    const seasonMeta = window.SiteCore && window.SiteCore.SEASON_META && window.SiteCore.SEASON_META[season];
    const seasonLabel = seasonMeta ? seasonMeta[lang] || seasonMeta.en : season;

    let card = document.getElementById("almanac-moon-card");
    if (!card) {
      card = document.createElement("div");
      card.id = "almanac-moon-card";
      card.className = "almanac-moon-card";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-label", getLocalized(moonMeta.name, lang));
      document.body.appendChild(card);
    }

    card.textContent = "";

    const head = document.createElement("div");
    head.className = "almanac-moon-card-head";

    const eyebrow = document.createElement("div");
    eyebrow.className = "almanac-moon-card-eyebrow";
    eyebrow.textContent = ui.moonCardEyebrow;
    head.appendChild(eyebrow);

    if (currentState.isPreview) {
      const badge = document.createElement("span");
      badge.className = "almanac-preview-pill";
      badge.textContent = ui.previewBadge;
      head.appendChild(badge);
    }

    const heroMoon = document.createElement("div");
    heroMoon.className = "almanac-moon-card-hero";
    heroMoon.appendChild(createAmbientMoonSvg(currentState.moon, 78));

    const title = document.createElement("div");
    title.className = "almanac-moon-card-title";
    title.textContent = getLocalized(moonMeta.name, lang);

    card.append(head, heroMoon, title);

    const rows = document.createElement("dl");
    rows.className = "almanac-moon-card-rows";

    const addRow = (label, value, isNum = false) => {
      const row = document.createElement("div");
      row.className = "almanac-moon-card-row";
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      if (isNum) dd.className = "almanac-num";
      dd.textContent = value;
      row.append(dt, dd);
      rows.appendChild(row);
    };

    addRow(ui.illumination, `${currentState.moon.illumination.toFixed(1)}%`, true);
    const nextFullText =
      currentState.moon.daysToNextFullMoon === 0
        ? ui.tonightFull
        : currentState.moon.daysToNextFullMoon === 1
          ? ui.dayUnit
          : formatTemplate(ui.daysUnit, { n: currentState.moon.daysToNextFullMoon });
    addRow(ui.nextFullMoon, nextFullText, currentState.moon.daysToNextFullMoon > 0);
    addRow(ui.currentSeason, seasonLabel, false);
    addRow(ui.almanacTime, `${currentState.jst.hmStr} JST`, true);

    if (currentState.primaryEvent) {
      addRow(ui.activeEvent, getLocalized(currentState.primaryEvent.name, lang), false);
    }

    card.appendChild(rows);

    // Position near anchor button (auto-flip upward when viewport space below is insufficient)
    if (anchorBtn && typeof anchorBtn.getBoundingClientRect === "function") {
      const rect = anchorBtn.getBoundingClientRect();
      const cardWidth = card.offsetWidth || 268;
      const cardHeight = card.offsetHeight || 280;
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 720;
      const left = Math.max(12, Math.min(vw - cardWidth - 12, rect.left + rect.width / 2 - cardWidth / 2));
      const belowTop = rect.bottom + 10;
      const aboveTop = rect.top - cardHeight - 10;
      let top = belowTop;
      if (belowTop + cardHeight > vh - 12 && aboveTop >= 12) {
        top = aboveTop;
      } else {
        top = Math.max(12, Math.min(vh - cardHeight - 12, belowTop));
      }
      card.style.left = `${Math.round(left)}px`;
      card.style.top = `${Math.round(top)}px`;
    }
  }

  let tsukimiMoonClicks = 0;
  let whisperTimer = null;

  function showWhisperToast(text) {
    if (!isBrowser || !text) return;
    const old = document.getElementById("almanac-whisper-toast");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "almanac-whisper-toast";
    el.className = "almanac-whisper-toast";
    el.setAttribute("role", "status");
    el.textContent = text;
    document.body.appendChild(el);
    if (whisperTimer) clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => {
      if (el.parentNode) el.remove();
      whisperTimer = null;
    }, 3200);
    if (whisperTimer && typeof whisperTimer.unref === "function") whisperTimer.unref();
  }

  function createWelcomeMoonButton() {
    if (!isBrowser || !currentState) return null;
    const data = getData();
    if (!data) return null;
    const lang = getLang();
    const ui = data.UI_COPY[lang] || data.UI_COPY.en;
    const moonMeta = data.MOON_PHASES[currentState.moon.phaseKey] || data.MOON_PHASES.full;

    const btn = document.createElement("button");
    btn.id = "almanac-moon-btn";
    btn.type = "button";
    btn.className = "almanac-moon-btn";
    btn.setAttribute("aria-label", ui.moonButtonLabel);
    btn.setAttribute("aria-expanded", moonCardOpen ? "true" : "false");
    btn.title = getLocalized(moonMeta.name, lang);
    btn.appendChild(createMoonSvg(currentState.moon, 16));

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      // Tsukimi Touhou Lunarian easter egg
      if (currentState && currentState.primaryEvent && currentState.primaryEvent.id === "tsukimi" && data.CEREMONY_COPY.tsukimi) {
        tsukimiMoonClicks += 1;
        const msg = tsukimiMoonClicks >= 3
          ? getLocalized(data.CEREMONY_COPY.tsukimi.moonRepeat, getLang())
          : getLocalized(data.CEREMONY_COPY.tsukimi.moonFirst, getLang());
        showWhisperToast(msg);
      }
      if (moonCardOpen) {
        closeMoonCard();
      } else {
        moonCardOpen = true;
        btn.setAttribute("aria-expanded", "true");
        renderMoonCard(btn);
        if (currentState && !currentState.isPreview && window.SaigyoujiAchievements && typeof window.SaigyoujiAchievements.track === "function") {
          window.SaigyoujiAchievements.track("moon_today_observed");
        }
      }
    });
    return btn;
  }

  function getHomepageGreeting(lang, opts = {}) {
    const state = currentState || resolveState({ preview: previewState });
    const data = getData();
    if (!data) return "";
    const l = lang || getLang();

    // 1. Primary Event greeting takes precedence over routine time/season greeting
    if (state.primaryEvent && state.primaryEvent.greeting) {
      const raw = getLocalized(state.primaryEvent.greeting, l);
      const moonMeta = data.MOON_PHASES[state.moon.phaseKey] || data.MOON_PHASES.full;
      return formatTemplate(raw, {
        years: (state.primaryEvent._meta && state.primaryEvent._meta.years) || 1,
        days: state.siteAgeDays,
        nextYear: state.jst.year + 1,
        moonName: getLocalized(moonMeta.name, l)
      });
    }

    // 2. Recollection completed visitor at night / midnight
    if (opts.hasRecollection && (state.timePeriod === "night" || state.timePeriod === "midnight")) {
      const ui = data.UI_COPY[l] || data.UI_COPY.en;
      return ui.recollectionNight;
    }

    // 3. Routine time-of-day greeting + special moon suffix (full / new)
    const periodMeta = data.TIME_PERIODS.find((p) => p.id === state.timePeriod) || data.TIME_PERIODS[1];
    let text = getLocalized(periodMeta.greeting, l);
    const moonMeta = data.MOON_PHASES[state.moon.phaseKey];
    if (moonMeta && moonMeta.welcomeSuffix && (state.timePeriod === "night" || state.timePeriod === "midnight" || state.timePeriod === "dusk")) {
      const suffix = getLocalized(moonMeta.welcomeSuffix, l);
      if (suffix) {
        text = l === "en" ? `${text} ${suffix}` : `${text}${suffix}`;
      }
    }
    return text;
  }

  function getEventStatusIdle(lang) {
    const state = currentState || resolveState({ preview: previewState });
    if (!state.primaryEvent || !state.primaryEvent.statusIdle) return "";
    return getLocalized(state.primaryEvent.statusIdle, lang || getLang());
  }

  function getEffectSignature(state) {
    if (!state || !state.primaryEvent || !state.primaryEvent.effectModule) return null;
    return `${state.primaryEvent.id}:${state.primaryEvent.effectModule}:${state.isPreview ? "1" : "0"}`;
  }

  function refresh(nowMs, options = {}) {
    const force = Boolean(options && options.force);
    const ts = typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();

    // Hold NYE midnight celebration for 10s before transitioning to New Year
    if (
      !force &&
      isBrowser &&
      window.AlmanacEffects &&
      typeof window.AlmanacEffects.isCelebrationHolding === "function" &&
      window.AlmanacEffects.isCelebrationHolding(ts)
    ) {
      return currentState || resolveState({ nowMs: ts, preview: previewState });
    }

    const state = resolveState({ nowMs: ts, preview: previewState });
    currentState = state;
    ensureFirstVisitMoonStored(state.nowMs, state.isPreview);

    // Quietly record visited recordable holidays into independent Almanac journal (never in preview mode)
    if (!state.isPreview && Array.isArray(state.events)) {
      for (const ev of state.events) {
        if (ev && ev.journal && ev.journal.recordable) {
          recordMemory(
            { year: state.jst.year, date: state.jst.dateStr, eventId: ev.id, moonPhase: state.moon.phaseKey },
            false
          );
        }
      }
    }

    if (isBrowser) {
      applyDomAttributes(state);
      renderAmbientSky();
      renderStaticDecor(state);

      const nextSig = getEffectSignature(state);
      if (nextSig !== mountedEffectSig) {
        mountedEffectSig = nextSig;
        if (nextSig) {
          loadEffectsModule(state);
        } else if (window.AlmanacEffects && typeof window.AlmanacEffects.unmount === "function") {
          window.AlmanacEffects.unmount();
        }
      } else if (nextSig && window.AlmanacEffects && typeof window.AlmanacEffects.updateState === "function") {
        window.AlmanacEffects.updateState(state);
      }

      if (moonCardOpen) {
        const btn = document.getElementById("almanac-moon-btn");
        if (btn) renderMoonCard(btn);
      }

      try {
        window.dispatchEvent(new CustomEvent("saigyouji:almanac-change", { detail: state }));
      } catch {
        /* ignore */
      }
    }
    return state;
  }

  // ---- Non-persistent Preview API (memory-only, never writes to localStorage) ----
  function setPreview(patch) {
    if (!patch || typeof patch !== "object") return refresh(undefined, { force: true });
    if ("event" in patch) previewState.event = patch.event || null;
    if ("moon" in patch) previewState.moon = patch.moon || null;
    if ("time" in patch) previewState.time = patch.time || null;
    mountedEffectSig = null;
    return refresh(undefined, { force: true });
  }

  function resetPreview() {
    previewState = { event: null, moon: null, time: null };
    mountedEffectSig = null;
    return refresh(undefined, { force: true });
  }

  function getPreview() {
    return { ...previewState };
  }

  function getState() {
    return currentState || resolveState({ preview: previewState });
  }

  function initBrowser() {
    if (!isBrowser) return;
    refresh();

    // Lightweight 60s sync for time-of-day transitions & midnight rollover
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      if (document.hidden) return;
      refresh();
    }, 60000);
    if (tickTimer && typeof tickTimer.unref === "function") tickTimer.unref();

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });

    window.addEventListener("online", () => {
      refresh();
    });

    document.addEventListener("click", (e) => {
      if (!moonCardOpen) return;
      const card = document.getElementById("almanac-moon-card");
      const btn = document.getElementById("almanac-moon-btn");
      if (card && !card.contains(e.target) && (!btn || !btn.contains(e.target))) {
        closeMoonCard();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && moonCardOpen) closeMoonCard();
    });

    window.addEventListener("saigyouji:theme-change", () => {
      if (currentState) applyDomAttributes(currentState);
    });

    window.addEventListener("saigyouji:lang-change", () => {
      if (moonCardOpen) {
        const btn = document.getElementById("almanac-moon-btn");
        if (btn) renderMoonCard(btn);
      }
      if (currentState && currentState.primaryEvent && currentState.primaryEvent.effectModule) {
        if (window.AlmanacEffects && typeof window.AlmanacEffects.updateLocale === "function") {
          window.AlmanacEffects.updateLocale(currentState);
        } else if (window.AlmanacEffects && typeof window.AlmanacEffects.mount === "function") {
          window.AlmanacEffects.mount(currentState);
        }
      }
    });

    window.addEventListener("saigyouji:season-change", () => {
      if (moonCardOpen) {
        const btn = document.getElementById("almanac-moon-btn");
        if (btn) renderMoonCard(btn);
      }
    });
  }

  if (isBrowser) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowser, { once: true });
    } else {
      initBrowser();
    }
  }

  const exportsObj = {
    ALMANAC_STORAGE_KEY,
    VALID_MOON_PHASES,
    VALID_TIME_PERIODS,
    getJstParts,
    getSiteAgeDays,
    computeMoonPhase,
    computeMoonPhaseForJstDate,
    ensureFirstVisitMoonStored,
    recordMemory,
    getJournalData,
    clearJournalData,
    exportData,
    importData,
    makePreviewMoon,
    getTimePeriod,
    matchEvent,
    findNextUpcomingEvent,
    resolveState,
    formatTemplate,
    createMoonSvg,
    createAmbientMoonSvg,
    createWelcomeMoonButton,
    getHomepageGreeting,
    getEventStatusIdle,
    refresh,
    getState,
    setPreview,
    resetPreview,
    getPreview
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportsObj;
  }
  if (rootScope && typeof rootScope === "object") {
    rootScope.Almanac = exportsObj;
  }
})(typeof window !== "undefined" ? window : globalThis);
