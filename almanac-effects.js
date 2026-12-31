// ============================================================================
// Hakugyokurou Almanac — On-Demand Holiday Ceremonies & Interactive Effects
// Loaded dynamically only when an active event defines an `effectModule`:
// - christmas_gift: Christmas commemorative gift box & modal card
// - nye_countdown: Absolute-time NYE countdown (23:50–24:00 JST) & midnight celebration
// - newyear_omikuji: Once-per-year Jan 1-3 washi-paper vertical serif Omikuji
// - site_anniversary: Hakugyokurou anniversary card with real site stats
// ============================================================================

(function (rootScope) {
  const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
  const ALMANAC_STORAGE_KEY = "saigyouji-almanac-v1";
  const NYE_CELEBRATION_HOLD_MS = 10000;
  let countdownTimer = null;
  let celebrationReleaseTimer = null;
  let celebrationUntilMs = 0;
  let activeNyeTargetMs = 0;
  let activeNyeCelebrate = null;
  let activeModal = null;
  let lastFocusedEl = null;
  let mountedState = null;
  let previewOmikujiCache = null;

  function getData() {
    return (rootScope && rootScope.ALMANAC_DATA) || null;
  }

  function getAlmanac() {
    return (rootScope && rootScope.Almanac) || null;
  }

  function getLang() {
    if (!isBrowser) return "en";
    const l = (document.documentElement.lang || "en").toLowerCase();
    if (l.startsWith("zh")) return "zh";
    if (l.startsWith("ja")) return "ja";
    return "en";
  }

  function loc(obj, lang) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.en || obj.zh || "";
  }

  function fmt(str, vars) {
    const alm = getAlmanac();
    if (alm && typeof alm.formatTemplate === "function") return alm.formatTemplate(str, vars);
    return String(str || "").replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] !== undefined ? String(vars[k]) : ""));
  }

  function ensureEventSlot() {
    if (!isBrowser) return null;
    let slot = document.getElementById("almanac-event-slot");
    if (slot) return slot;
    const hero = document.querySelector(".hero-card");
    if (!hero) return null;
    slot = document.createElement("div");
    slot.id = "almanac-event-slot";
    slot.className = "almanac-event-slot";
    const welcome = document.getElementById("profile-season-welcome");
    if (welcome && welcome.parentNode === hero) {
      welcome.parentNode.insertBefore(slot, welcome.nextSibling);
    } else {
      hero.appendChild(slot);
    }
    return slot;
  }

  function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
  }

  function closeModal() {
    const prevFocus = lastFocusedEl;
    lastFocusedEl = null;
    if (activeModal && activeModal.parentNode) {
      activeModal.remove();
    }
    activeModal = null;
    if (isBrowser) {
      document.removeEventListener("keydown", onModalKeydown);
      if (prevFocus && typeof prevFocus.focus === "function" && document.contains(prevFocus)) {
        try { prevFocus.focus(); } catch { /* ignore */ }
      }
    }
  }

  function onModalKeydown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "Tab" && activeModal) {
      const focusables = getFocusableElements(activeModal);
      if (!focusables.length) {
        e.preventDefault();
        return;
      }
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
  }

  function openModalBackdrop(contentEl, ariaLabel) {
    const triggerEl = isBrowser ? document.activeElement : null;
    closeModal();
    lastFocusedEl = triggerEl;
    const backdrop = document.createElement("div");
    backdrop.className = "almanac-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", ariaLabel || "Hakugyokurou Almanac");
    contentEl.setAttribute("tabindex", "-1");
    backdrop.appendChild(contentEl);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);
    activeModal = backdrop;
    document.addEventListener("keydown", onModalKeydown);
    const focusables = getFocusableElements(contentEl);
    const initialTarget = focusables[0] || contentEl;
    if (initialTarget && typeof initialTarget.focus === "function") {
      try { initialTarget.focus(); } catch { /* ignore */ }
    }
    return backdrop;
  }

  // ---- Omikuji Persistence (never writes in preview mode) ----
  function readSavedOmikuji(year) {
    if (typeof localStorage === "undefined") return null;
    try {
      const raw = localStorage.getItem(ALMANAC_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.omikuji && parsed.omikuji[String(year)] ? parsed.omikuji[String(year)] : null;
    } catch {
      return null;
    }
  }

  function saveOmikuji(year, fortuneId, dateStr) {
    if (typeof localStorage === "undefined") return false;
    try {
      const raw = localStorage.getItem(ALMANAC_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : { version: 1, omikuji: {}, memories: [] };
      if (!parsed.omikuji || typeof parsed.omikuji !== "object") parsed.omikuji = {};
      parsed.omikuji[String(year)] = { fortuneId, drawnAt: dateStr };
      localStorage.setItem(ALMANAC_STORAGE_KEY, JSON.stringify(parsed));
      return true;
    } catch {
      return false;
    }
  }

  function drawWeightedFortune(fortunes, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const total = fortunes.reduce((acc, f) => acc + (f.weight || 1), 0);
    let r = rand() * total;
    for (const f of fortunes) {
      r -= f.weight || 1;
      if (r <= 0) return f;
    }
    return fortunes[0];
  }

  function openOmikujiModal(state) {
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.omikuji;
    const fortunes = data.OMIKUJI_FORTUNES;
    const year = state.jst.year;

    let fortune = null;
    let saveSucceeded = true;
    if (state.isPreview) {
      if (!previewOmikujiCache) {
        previewOmikujiCache = drawWeightedFortune(fortunes);
      }
      fortune = previewOmikujiCache;
    } else {
      const saved = readSavedOmikuji(year);
      if (saved && saved.fortuneId) {
        fortune = fortunes.find((f) => f.id === saved.fortuneId) || fortunes[0];
      } else {
        fortune = drawWeightedFortune(fortunes);
        saveSucceeded = saveOmikuji(year, fortune.id, state.jst.dateStr);
        if (saveSucceeded) {
          const alm = getAlmanac();
          if (alm && typeof alm.recordMemory === "function") {
            alm.recordMemory(
              { year, date: state.jst.dateStr, eventId: "newyear", moonPhase: state.moon.phaseKey, note: loc(fortune.rank, "zh") },
              false
            );
          }
        }
      }
    }

    const paper = document.createElement("div");
    paper.className = "almanac-omikuji-paper";

    const header = document.createElement("div");
    header.className = "almanac-omikuji-header";
    header.textContent = loc(copy.title, lang);

    const stage = document.createElement("div");
    stage.className = lang === "en" ? "almanac-omikuji-stage is-horizontal" : "almanac-omikuji-stage";

    const rank = document.createElement("div");
    rank.className = "almanac-omikuji-rank";
    rank.textContent = loc(fortune.rank, lang);

    const verse = document.createElement("div");
    verse.className = "almanac-omikuji-verse";
    verse.textContent = loc(fortune.verse, lang);

    stage.append(rank, verse);

    const seal = document.createElement("div");
    seal.className = "almanac-omikuji-seal";
    seal.setAttribute("aria-hidden", "true");
    seal.textContent = loc(copy.seal, lang);

    const meta = document.createElement("div");
    meta.className = "almanac-omikuji-meta";
    meta.textContent = state.isPreview
      ? loc(copy.previewNote, lang)
      : saveSucceeded
        ? fmt(loc(copy.alreadyDrawn, lang), { year })
        : loc(copy.saveFailed, lang);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "almanac-omikuji-close";
    closeBtn.textContent = loc(copy.closeBtn, lang);
    closeBtn.addEventListener("click", closeModal);

    paper.append(header, stage, seal, meta, closeBtn);
    openModalBackdrop(paper, loc(copy.title, lang));
  }

  function mountOmikuji(state, slot) {
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.omikuji;
    const already = !state.isPreview && Boolean(readSavedOmikuji(state.jst.year));

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "almanac-event-btn";
    btn.id = "almanac-omikuji-btn";
    btn.textContent = already ? loc(copy.viewBtn, lang) : loc(copy.drawBtn, lang);
    btn.addEventListener("click", () => {
      openOmikujiModal(state);
      if (!state.isPreview && readSavedOmikuji(state.jst.year)) {
        btn.textContent = loc(copy.viewBtn, getLang());
      }
    });
    slot.appendChild(btn);
  }

  // ---- Christmas Gift Card ----
  function openChristmasModal(state) {
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.christmas;
    const moonMeta = data.MOON_PHASES[state.moon.phaseKey] || data.MOON_PHASES.full;

    const card = document.createElement("div");
    card.className = "almanac-ceremony-card";

    const eyebrow = document.createElement("div");
    eyebrow.className = "almanac-ceremony-eyebrow";
    eyebrow.textContent = loc(copy.eyebrow, lang);

    const title = document.createElement("h2");
    title.className = "almanac-ceremony-title";
    title.textContent = fmt(loc(copy.title, lang), { year: state.jst.year });

    const body = document.createElement("p");
    body.className = "almanac-ceremony-body";
    body.textContent = loc(copy.body, lang);

    const moonNote = document.createElement("div");
    moonNote.className = "almanac-ceremony-note";
    moonNote.textContent = fmt(loc(copy.moonNote, lang), {
      moonName: loc(moonMeta.name, lang),
      illum: state.moon.illumination.toFixed(1)
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "almanac-ceremony-close";
    closeBtn.textContent = loc(copy.closeBtn, lang);
    closeBtn.addEventListener("click", closeModal);

    card.append(eyebrow, title, body, moonNote, closeBtn);
    openModalBackdrop(card, title.textContent);
  }

  function mountChristmasGift(state, slot) {
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "almanac-event-btn";
    btn.id = "almanac-christmas-btn";
    btn.textContent = loc(data.CEREMONY_COPY.christmas.btn, lang);
    btn.addEventListener("click", () => openChristmasModal(state));
    slot.appendChild(btn);
  }

  // ---- Site Anniversary Card ----
  function openAnniversaryModal(state) {
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.anniversary;
    const years = (state.primaryEvent && state.primaryEvent._meta && state.primaryEvent._meta.years) || 1;
    const cfg = window.SITE_CONFIG || {};
    const releases = Array.isArray(cfg.changelog) ? cfg.changelog.length : 0;

    const card = document.createElement("div");
    card.className = "almanac-ceremony-card";

    const eyebrow = document.createElement("div");
    eyebrow.className = "almanac-ceremony-eyebrow";
    eyebrow.textContent = loc(copy.eyebrow, lang);

    const title = document.createElement("h2");
    title.className = "almanac-ceremony-title";
    title.textContent = fmt(loc(copy.title, lang), { years });

    const span = document.createElement("div");
    span.className = "almanac-ceremony-span";
    span.textContent = fmt(loc(copy.span, lang), { year: state.jst.year });

    const statsGrid = document.createElement("div");
    statsGrid.className = "almanac-stats-grid";
    const statsList = [
      { value: String(Math.max(365 * years, state.siteAgeDays || 0)), label: loc(copy.stats.days, lang) },
      { value: String(releases || "—"), label: loc(copy.stats.releases, lang) }
    ];
    for (const s of statsList) {
      const box = document.createElement("div");
      box.className = "almanac-stat-item";
      const val = document.createElement("div");
      val.className = "almanac-stat-value";
      val.textContent = s.value;
      const lbl = document.createElement("div");
      lbl.className = "almanac-stat-label";
      lbl.textContent = s.label;
      box.append(val, lbl);
      statsGrid.appendChild(box);
    }

    const letter = document.createElement("p");
    letter.className = "almanac-ceremony-body";
    letter.textContent = loc(copy.letter, lang);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "almanac-ceremony-close";
    closeBtn.textContent = loc(copy.closeBtn, lang);
    closeBtn.addEventListener("click", closeModal);

    card.append(eyebrow, title, span, statsGrid, letter, closeBtn);
    openModalBackdrop(card, title.textContent);
  }

  function mountAnniversary(state, slot) {
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "almanac-event-btn";
    btn.id = "almanac-anniversary-btn";
    btn.textContent = loc(data.CEREMONY_COPY.anniversary.btn, lang);
    btn.addEventListener("click", () => openAnniversaryModal(state));
    slot.appendChild(btn);
  }

  // ---- Hanami Keepsake Card ----
  function openHanamiModal(state) {
    const data = getData();
    if (!data || !data.CEREMONY_COPY.hanami) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.hanami;
    const moonMeta = data.MOON_PHASES[state.moon.phaseKey] || data.MOON_PHASES.full;

    const card = document.createElement("div");
    card.className = "almanac-ceremony-card";

    const eyebrow = document.createElement("div");
    eyebrow.className = "almanac-ceremony-eyebrow";
    eyebrow.textContent = loc(copy.eyebrow, lang);

    const title = document.createElement("h2");
    title.className = "almanac-ceremony-title";
    title.textContent = loc(copy.title, lang);

    const span = document.createElement("div");
    span.className = "almanac-ceremony-span";
    span.textContent = loc(copy.span, lang);

    const body = document.createElement("p");
    body.className = "almanac-ceremony-body";
    body.textContent = loc(copy.body, lang);

    const note = document.createElement("div");
    note.className = "almanac-ceremony-note";
    note.textContent = fmt(loc(data.CEREMONY_COPY.christmas.moonNote, lang), {
      moonName: loc(moonMeta.name, lang),
      illum: state.moon.illumination.toFixed(1)
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "almanac-ceremony-close";
    closeBtn.textContent = loc(copy.closeBtn, lang);
    closeBtn.addEventListener("click", closeModal);

    card.append(eyebrow, title, span, body, note, closeBtn);
    openModalBackdrop(card, title.textContent);
  }

  function mountHanami(state, slot) {
    const data = getData();
    if (!data || !data.CEREMONY_COPY.hanami) return;
    const lang = getLang();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "almanac-event-btn";
    btn.id = "almanac-hanami-btn";
    btn.textContent = loc(data.CEREMONY_COPY.hanami.btn, lang);
    btn.addEventListener("click", () => openHanamiModal(state));
    slot.appendChild(btn);
  }

  // ---- Tanabata Tanzaku (100% local, multi-year recall, never writes in preview) ----
  let previewTanzakuText = "";

  function readSavedTanzaku(year) {
    if (typeof localStorage === "undefined") return null;
    try {
      const raw = localStorage.getItem(ALMANAC_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.tanzaku && parsed.tanzaku[String(year)] ? parsed.tanzaku[String(year)] : null;
    } catch {
      return null;
    }
  }

  function findPreviousTanzaku(currentYear) {
    if (typeof localStorage === "undefined") return null;
    try {
      const raw = localStorage.getItem(ALMANAC_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const map = parsed && parsed.tanzaku;
      if (!map || typeof map !== "object") return null;
      const earlierYears = Object.keys(map)
        .map(Number)
        .filter((y) => Number.isFinite(y) && y < currentYear && map[String(y)] && map[String(y)].wish)
        .sort((a, b) => b - a);
      if (!earlierYears.length) return null;
      const y = earlierYears[0];
      return { year: y, ...map[String(y)] };
    } catch {
      return null;
    }
  }

  function saveTanzaku(year, wish, dateStr) {
    if (typeof localStorage === "undefined") return false;
    try {
      const raw = localStorage.getItem(ALMANAC_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : { version: 1, omikuji: {}, tanzaku: {}, memories: [] };
      if (!parsed.tanzaku || typeof parsed.tanzaku !== "object") parsed.tanzaku = {};
      parsed.tanzaku[String(year)] = { wish, writtenAt: dateStr };
      localStorage.setItem(ALMANAC_STORAGE_KEY, JSON.stringify(parsed));
      return true;
    } catch {
      return false;
    }
  }

  function openTanabataModal(state) {
    const data = getData();
    if (!data || !data.CEREMONY_COPY.tanabata) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.tanabata;
    const year = state.jst.year;
    const existing = state.isPreview ? (previewTanzakuText ? { wish: previewTanzakuText } : null) : readSavedTanzaku(year);
    const prevYear = findPreviousTanzaku(year);

    const card = document.createElement("div");
    card.className = "almanac-ceremony-card";

    const eyebrow = document.createElement("div");
    eyebrow.className = "almanac-ceremony-eyebrow";
    eyebrow.textContent = loc(copy.eyebrow, lang);

    const title = document.createElement("h2");
    title.className = "almanac-ceremony-title";
    title.textContent = loc(copy.title, lang);

    card.append(eyebrow, title);

    if (prevYear && prevYear.wish) {
      const prevBox = document.createElement("div");
      prevBox.className = "almanac-tanzaku-prev";
      const prevTitle = document.createElement("div");
      prevTitle.className = "almanac-tanzaku-prev-title";
      prevTitle.textContent = fmt(loc(copy.lastYearTitle, lang), { year: prevYear.year });
      const prevBody = document.createElement("div");
      prevBody.className = "almanac-tanzaku-prev-body";
      prevBody.textContent = prevYear.wish;
      prevBox.append(prevTitle, prevBody);
      card.appendChild(prevBox);
    }

    const bodySlot = document.createElement("div");
    card.appendChild(bodySlot);

    function renderSavedView(wishText, saveOk = true) {
      bodySlot.textContent = "";
      const wishBox = document.createElement("div");
      wishBox.className = "almanac-tanzaku-wish";
      wishBox.textContent = wishText;
      const note = document.createElement("div");
      note.className = "almanac-ceremony-note";
      note.textContent = state.isPreview
        ? loc(copy.previewNote, lang)
        : saveOk
          ? fmt(loc(copy.savedNote, lang), { year })
          : loc(copy.saveFailed, lang);
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "almanac-ceremony-close";
      closeBtn.textContent = loc(copy.closeBtn, lang);
      closeBtn.addEventListener("click", closeModal);
      bodySlot.append(wishBox, note, closeBtn);
      closeBtn.focus();
    }

    if (existing && existing.wish) {
      renderSavedView(existing.wish);
    } else {
      const prompt = document.createElement("p");
      prompt.className = "almanac-ceremony-body";
      prompt.textContent = loc(copy.prompt, lang);

      const textarea = document.createElement("textarea");
      textarea.className = "almanac-tanzaku-input";
      textarea.maxLength = 160;
      textarea.placeholder = loc(copy.placeholder, lang);

      const actions = document.createElement("div");
      actions.className = "almanac-ceremony-actions";

      const submitBtn = document.createElement("button");
      submitBtn.type = "button";
      submitBtn.className = "almanac-ceremony-primary";
      submitBtn.textContent = loc(copy.submitBtn, lang);
      submitBtn.addEventListener("click", () => {
        const val = textarea.value.trim();
        if (!val) return;
        let saveOk = true;
        if (state.isPreview) {
          previewTanzakuText = val;
        } else {
          saveOk = saveTanzaku(year, val, state.jst.dateStr);
          if (saveOk) {
            const alm = getAlmanac();
            if (alm && typeof alm.recordMemory === "function") {
              alm.recordMemory(
                { year, date: state.jst.dateStr, eventId: "tanabata", moonPhase: state.moon.phaseKey, note: val },
                false
              );
            }
            const trigger = document.getElementById("almanac-tanabata-btn");
            if (trigger) trigger.textContent = loc(copy.viewBtn, getLang());
          }
        }
        renderSavedView(val, saveOk);
      });

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "almanac-ceremony-close";
      closeBtn.textContent = loc(copy.closeBtn, lang);
      closeBtn.addEventListener("click", closeModal);

      actions.append(submitBtn, closeBtn);
      bodySlot.append(prompt, textarea, actions);
    }

    openModalBackdrop(card, title.textContent);
  }

  function mountTanabata(state, slot) {
    const data = getData();
    if (!data || !data.CEREMONY_COPY.tanabata) return;
    const lang = getLang();
    const copy = data.CEREMONY_COPY.tanabata;
    const already = !state.isPreview && Boolean(readSavedTanzaku(state.jst.year));
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "almanac-event-btn";
    btn.id = "almanac-tanabata-btn";
    btn.textContent = already ? loc(copy.viewBtn, lang) : loc(copy.btn, lang);
    btn.addEventListener("click", () => openTanabataModal(state));
    slot.appendChild(btn);
  }

  // ---- NYE Absolute-Time Countdown (zero drift) ----
  function computeNyeTargetMs(state) {
    if (state.isPreview) {
      // In preview mode, simulate a crisp 15-second countdown so the owner can inspect final 10s + midnight transition
      const base = typeof state.nowMs === "number" && isFinite(state.nowMs) ? state.nowMs : Date.now();
      return base + 15000;
    }
    const nextYear = state.jst.year + 1;
    // Midnight JST on Jan 1 of nextYear = UTC Dec 31 15:00:00
    return Date.UTC(nextYear, 0, 1, 0, 0, 0) - 9 * 3600000;
  }

  function mountNyeCountdown(state, slot) {
    const data = getData();
    if (!data) return;
    const copy = data.CEREMONY_COPY.nye;
    const mountWallMs = Date.now();
    const baseNowMs = typeof state.nowMs === "number" && isFinite(state.nowMs) ? state.nowMs : mountWallMs;
    const targetMs = computeNyeTargetMs(state);
    const nextYear = state.jst.year + 1;

    const banner = document.createElement("div");
    banner.className = "almanac-nye-banner";
    banner.id = "almanac-nye-banner";

    const eyebrow = document.createElement("div");
    eyebrow.className = "almanac-nye-eyebrow";
    const clock = document.createElement("div");
    clock.className = "almanac-nye-clock";
    const sub = document.createElement("div");
    sub.className = "almanac-nye-sub";
    banner.append(eyebrow, clock, sub);
    slot.appendChild(banner);

    let celebrated = false;
    activeNyeTargetMs = targetMs;

    function triggerCelebration(nowTs) {
      if (celebrated) return;
      celebrated = true;
      const baseTs = typeof nowTs === "number" && isFinite(nowTs) ? nowTs : Date.now();
      celebrationUntilMs = baseTs + NYE_CELEBRATION_HOLD_MS;
      const lang = getLang();
      banner.classList.remove("is-final");
      banner.textContent = "";
      const cTitle = document.createElement("div");
      cTitle.className = "almanac-nye-celebrate-title";
      cTitle.textContent = fmt(loc(copy.celebrationTitle, lang), { year: nextYear });
      const cBody = document.createElement("div");
      cBody.className = "almanac-nye-celebrate-body";
      cBody.textContent = loc(copy.celebrationBody, lang);
      banner.append(cTitle, cBody);
      try {
        // visualOnly: true ensures celebration petals never trigger user achievements
        window.dispatchEvent(new CustomEvent("saigyouji:sakura-storm", { detail: { visualOnly: true, source: "almanac-nye" } }));
      } catch {
        /* ignore */
      }
      if (!state.isPreview) {
        if (celebrationReleaseTimer) clearTimeout(celebrationReleaseTimer);
        celebrationReleaseTimer = setTimeout(() => {
          celebrationUntilMs = 0;
          celebrationReleaseTimer = null;
          const alm = getAlmanac();
          if (alm && typeof alm.refresh === "function") alm.refresh(undefined, { force: true });
        }, NYE_CELEBRATION_HOLD_MS);
        if (celebrationReleaseTimer && typeof celebrationReleaseTimer.unref === "function") {
          celebrationReleaseTimer.unref();
        }
      }
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
    }
    activeNyeCelebrate = triggerCelebration;

    function renderTick() {
      const lang = getLang();
      const currentNowMs = baseNowMs + (Date.now() - mountWallMs);
      const remainMs = Math.max(0, targetMs - currentNowMs);
      const totalSec = Math.ceil(remainMs / 1000);

      if (totalSec <= 0) {
        triggerCelebration(currentNowMs);
        return;
      }

      const hours = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const p2 = (n) => String(n).padStart(2, "0");

      eyebrow.textContent = loc(copy.eyebrow, lang);
      clock.textContent = totalSec <= 10 ? String(totalSec) : `${p2(hours)}:${p2(mins)}:${p2(secs)}`;
      banner.classList.toggle("is-final", totalSec <= 10);
      sub.textContent =
        totalSec <= 10
          ? fmt(loc(copy.finalSeconds, lang), { nextYear })
          : fmt(loc(copy.untilLine, lang), { min: mins, sec: secs, nextYear });
    }

    renderTick();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      if (document.hidden) return;
      renderTick();
    }, 250);
    if (countdownTimer && typeof countdownTimer.unref === "function") countdownTimer.unref();
  }

  function isCelebrationHolding(nowMs) {
    const ts = typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();
    if (celebrationUntilMs > ts) return true;
    if (
      activeNyeTargetMs > 0 &&
      ts >= activeNyeTargetMs &&
      ts < activeNyeTargetMs + NYE_CELEBRATION_HOLD_MS &&
      typeof activeNyeCelebrate === "function"
    ) {
      activeNyeCelebrate(ts);
      return true;
    }
    return false;
  }

  function unmount() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    if (celebrationReleaseTimer) {
      clearTimeout(celebrationReleaseTimer);
      celebrationReleaseTimer = null;
    }
    celebrationUntilMs = 0;
    activeNyeTargetMs = 0;
    activeNyeCelebrate = null;
    mountedState = null;
    previewOmikujiCache = null;
    closeModal();
    if (isBrowser) {
      const slot = document.getElementById("almanac-event-slot");
      if (slot) slot.remove();
    }
  }

  function updateState(state) {
    mountedState = state;
  }

  function updateLocale(state) {
    if (!isBrowser || !state || !state.primaryEvent) return;
    mountedState = state;
    const data = getData();
    if (!data) return;
    const lang = getLang();
    const omiBtn = document.getElementById("almanac-omikuji-btn");
    if (omiBtn) {
      const already = !state.isPreview && Boolean(readSavedOmikuji(state.jst.year));
      omiBtn.textContent = already ? loc(data.CEREMONY_COPY.omikuji.viewBtn, lang) : loc(data.CEREMONY_COPY.omikuji.drawBtn, lang);
    }
    const xmasBtn = document.getElementById("almanac-christmas-btn");
    if (xmasBtn) xmasBtn.textContent = loc(data.CEREMONY_COPY.christmas.btn, lang);
    const annivBtn = document.getElementById("almanac-anniversary-btn");
    if (annivBtn) annivBtn.textContent = loc(data.CEREMONY_COPY.anniversary.btn, lang);
    const hanamiBtn = document.getElementById("almanac-hanami-btn");
    if (hanamiBtn && data.CEREMONY_COPY.hanami) hanamiBtn.textContent = loc(data.CEREMONY_COPY.hanami.btn, lang);
    const tanaBtn = document.getElementById("almanac-tanabata-btn");
    if (tanaBtn && data.CEREMONY_COPY.tanabata) {
      const already = !state.isPreview && Boolean(readSavedTanzaku(state.jst.year));
      tanaBtn.textContent = already ? loc(data.CEREMONY_COPY.tanabata.viewBtn, lang) : loc(data.CEREMONY_COPY.tanabata.btn, lang);
    }
  }

  function mount(state) {
    if (!isBrowser) return;
    unmount();
    if (!state || !state.primaryEvent || !state.primaryEvent.effectModule) return;
    mountedState = state;
    const slot = ensureEventSlot();
    if (!slot) return;

    const mod = state.primaryEvent.effectModule;
    if (mod === "newyear_omikuji") mountOmikuji(state, slot);
    else if (mod === "christmas_gift") mountChristmasGift(state, slot);
    else if (mod === "site_anniversary") mountAnniversary(state, slot);
    else if (mod === "nye_countdown") mountNyeCountdown(state, slot);
    else if (mod === "hanami_card") mountHanami(state, slot);
    else if (mod === "tanabata_tanzaku") mountTanabata(state, slot);
  }

  const exportsObj = {
    NYE_CELEBRATION_HOLD_MS,
    mount,
    unmount,
    updateState,
    updateLocale,
    isCelebrationHolding,
    drawWeightedFortune,
    readSavedOmikuji,
    saveOmikuji,
    readSavedTanzaku,
    findPreviousTanzaku,
    saveTanzaku
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportsObj;
  }
  if (rootScope && typeof rootScope === "object") {
    rootScope.AlmanacEffects = exportsObj;
  }
})(typeof window !== "undefined" ? window : globalThis);
