// ============================================================================
// App Logic for saigyouji.me (EN / 中文 / 日本語)
// Renders localized profile content from config.js, handles language switcher,
// theme toggle, live clock, clipboard copy, quote rotation, gallery lightbox,
// and lightweight falling sakura petals.
// ============================================================================

(function () {
  const cfg = window.SITE_CONFIG || {};
  const i18nMap = cfg.i18n || {};
  const supportedLangs = Object.keys(i18nMap);

  const ICONS = {
    vrchat: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M22.732 6.767H1.268A1.27 1.27 0 0 0 0 8.035v5.296c0 .7.57 1.268 1.268 1.268h18.594l1.725 2.22c.215.275.443.415.68.415.153 0 .296-.06.403-.167.128-.129.193-.308.193-.536l-.002-1.939A1.27 1.27 0 0 0 24 13.331V8.035c0-.7-.569-1.269-1.268-1.269Zm.8 6.564a.8.8 0 0 1-.8.801h-.34v.031l.004 2.371c0 .155-.05.233-.129.233s-.19-.079-.31-.235l-1.866-2.4H1.268a.8.8 0 0 1-.8-.8V8.064a.8.8 0 0 1 .8-.8h21.464a.8.8 0 0 1 .8.8v5.266ZM4.444 8.573c-.127 0-.225.041-.254.15l-.877 3.129-.883-3.128c-.03-.11-.127-.15-.254-.15-.202 0-.473.126-.473.311 0 .012.005.035.011.058l1.114 3.63c.058.173.265.254.485.254s.433-.08.484-.254l1.109-3.63c.005-.023.011-.04.011-.058 0-.179-.27-.312-.473-.312Zm2.925 2.36c.433-.132.757-.49.757-1.153 0-.918-.612-1.207-1.368-1.207H5.614a.234.234 0 0 0-.242.231v3.752c0 .156.184.237.374.237s.376-.081.376-.237V11.05h.484l.82 1.593c.058.115.156.179.26.179.219 0 .467-.203.467-.393a.155.155 0 0 0-.028-.092l-.756-1.403Zm-.61-.473h-.636V9.231h.635c.375 0 .618.162.618.618s-.242.612-.618.612Zm10.056.826h1.004l-.502-1.772-.502 1.772Zm4.684-3.095H9.366a.8.8 0 0 0-.8.8v3.383a.8.8 0 0 0 .8.8h12.132a.8.8 0 0 0 .8-.8V8.992a.8.8 0 0 0-.8-.801Zm-10.946 3.977c.525 0 .571-.374.589-.617.011-.179.173-.236.369-.236.26 0 .38.075.38.369 0 .698-.57 1.142-1.379 1.142-.727 0-1.327-.357-1.327-1.322v-1.61c0-.963.606-1.322 1.333-1.322.802 0 1.374.427 1.374 1.097 0 .3-.121.37-.375.37-.214 0-.37-.064-.375-.238-.012-.178-.052-.57-.6-.57-.387 0-.606.213-.606.663v1.61c0 .45.219.664.617.664Zm4.703.388c0 .156-.19.237-.375.237s-.375-.081-.375-.237V10.9h-1.299v1.656c0 .156-.19.237-.375.237s-.375-.081-.375-.237V8.804c0-.161.185-.23.375-.23s.375.069.375.23v1.507h1.299V8.804c0-.161.185-.23.375-.23s.375.069.375.23v3.752Zm3.198.236c-.127 0-.225-.04-.254-.15l-.22-.768h-1.322l-.219.768c-.029.11-.127.15-.254.15-.202 0-.473-.127-.473-.311 0-.012.006-.035.012-.058l1.114-3.63c.051-.173.265-.254.478-.254s.433.08.485.254l1.114 3.63c.006.023.012.04.012.058 0 .179-.272.311-.473.311Zm2.989-3.543h-.843v3.306c0 .156-.19.237-.375.237s-.375-.081-.375-.237V9.25h-.848c-.15 0-.237-.157-.237-.34 0-.162.075-.336.237-.336h2.44c.162 0 .238.173.238.335 0 .18-.087.34-.237.34Z"/></svg>`,
    github: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>`,
    bilibili: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="12" rx="3"/><path d="M8 4l2.5 3M16 4l-2.5 3"/><path d="M9 12v2M15 12v2"/></svg>`,
    steam: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.4 3.4 0 0 1 1.912-.59q.094.001.188.006l2.861-4.142V8.91a4.53 4.53 0 0 1 4.524-4.524c2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911l.004.159a3.39 3.39 0 0 1-3.39 3.396a3.41 3.41 0 0 1-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0M7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25a2.551 2.551 0 0 0 3.337-3.324a2.547 2.547 0 0 0-3.255-1.413l1.523.63a1.878 1.878 0 0 1-1.445 3.467zm11.415-9.303a3.02 3.02 0 0 0-3.015-3.015a3.015 3.015 0 1 0 3.015 3.015m-5.273-.005a2.264 2.264 0 1 1 4.531 0a2.267 2.267 0 0 1-2.266 2.265a2.264 2.264 0 0 1-2.265-2.265"/></svg>`,
    discord: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 15.5c2 1 5 1 7 0"/><circle cx="9.5" cy="12" r="1" fill="currentColor"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/><path d="M7 6.5c3-1 7-1 10 0l2 3.5c.8 3 .5 6-.5 8.5-2 1-4 1.5-4 1.5l-1-1.5c-1 .2-2 .2-3 0L9.5 20s-2-.5-4-1.5c-1-2.5-1.3-5.5-.5-8.5L7 6.5z"/></svg>`,
    twitter: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    line: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/></svg>`,
    chunithm: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
    default: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
  };

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast || !message) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && el.textContent !== val) el.textContent = val;
  };

  // Detect initial language: ?lang= query -> saved choice -> browser language -> defaultLang
  function detectInitialLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && i18nMap[param]) return param;

    const saved = window.SiteCore?.getStorage?.("saigyouji-lang");
    if (saved && i18nMap[saved]) return saved;

    const browserLang = (navigator.language || "").toLowerCase();
    if (browserLang.startsWith("zh") && i18nMap.zh) return "zh";
    if (browserLang.startsWith("ja") && i18nMap.ja) return "ja";

    return i18nMap[cfg.defaultLang] ? cfg.defaultLang : supportedLangs[0] || "en";
  }

  let currentLang = detectInitialLang();
  const initialQuotes = (i18nMap[currentLang] || i18nMap.en || {}).quotes || [];
  let quoteIndex = initialQuotes.length > 0 ? Math.floor(Math.random() * initialQuotes.length) : 0;
  let livePreset = null;
  let liveGame = null;
  let liveTrack = null;
  let liveArtist = null;
  let siteViews = null;
  let bgmPlaying = false;
  // The two real pages exchange one-use, tab-local tickets, never unlocks in a URL.
  const pastLink = document.getElementById("classic-home");
  const returnLink = document.getElementById("return-home");
  const passageKey = "saigyouji-anomaly-trip";
  const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const journal = () => window.SaigyoujiAchievements;
  let sceneActive = false;
  let anomalyHint = false;
  let passageQuote = null;
  let hintTimer;

  let hintQuote = false;
  let mutedPlayStreak = 0;
  let changelogExpanded = false;
  let kronoriumMode = false;

  const getLocale = () => i18nMap[currentLang] || i18nMap.en || {};

  function formatPlayingGame(gameName) {
    if (currentLang === "zh") return `正在玩 ${gameName}`;
    if (currentLang === "ja") return `${gameName} をプレイ中`;
    return `Playing ${gameName}`;
  }

  function formatListeningTrack(track, artist) {
    const label = artist ? `${track} — ${artist}` : track;
    return `♪ ${label}`;
  }

  function getActiveSeason() {
    if (window.SiteCore && typeof window.SiteCore.getSeasonState === "function") {
      return window.SiteCore.getSeasonState().season;
    }
    return document.documentElement.getAttribute("data-season") || "spring";
  }

  function getIdleStatusText(loc) {
    if (window.Almanac && typeof window.Almanac.getEventStatusIdle === "function") {
      const eventIdle = window.Almanac.getEventStatusIdle(currentLang);
      if (eventIdle) return eventIdle;
    }
    const seasonal = loc && loc.seasonStatus;
    if (seasonal) {
      const season = getActiveSeason();
      return seasonal[season] || seasonal.spring || loc.statusText || "";
    }
    return (loc && loc.statusText) || "";
  }

  function applyStatusPill() {
    const loc = getLocale();
    const pill = document.querySelector(".status-pill");
    const presets = cfg.statusPresets || {};
    const entry = livePreset && presets[livePreset];
    let text = getIdleStatusText(loc);
    let isLive = false;

    const ring = document.querySelector(".avatar-ring");
    let ringMode = "idle";

    if (entry) {
      text = entry[currentLang] || entry.en || text;
      isLive = true;
      ringMode = (livePreset === "vrchat" || livePreset === "rhythm") ? "gaming" : "manual";
    } else if (liveGame) {
      text = formatPlayingGame(liveGame);
      isLive = true;
      ringMode = "gaming";
    } else if (liveTrack) {
      text = formatListeningTrack(liveTrack, liveArtist);
      isLive = true;
      ringMode = "music";
    } else if (bgmPlaying) {
      ringMode = "music";
    }

    setText("profile-status", text);
    if (ring) ring.dataset.ring = ringMode;
    if (pill) {
      pill.classList.toggle("is-live", isLive);
      if (!isLive) pill.classList.remove("is-expanded");
      pill.title = isLive ? text : "";
      if (pill.tagName === "BUTTON") {
        pill.disabled = !isLive;
        if (isLive) pill.setAttribute("aria-expanded", String(pill.classList.contains("is-expanded")));
        else pill.removeAttribute("aria-expanded");
      }
    }
  }

  const statusPillEl = document.querySelector(".status-pill");
  if (statusPillEl) {
    statusPillEl.addEventListener("click", () => {
      if (statusPillEl.classList.contains("is-live")) {
        const expanded = statusPillEl.classList.toggle("is-expanded");
        if (statusPillEl.tagName === "BUTTON") statusPillEl.setAttribute("aria-expanded", String(expanded));
      }
    });
  }

  let statusRequest = 0;
  let expiresAt = 0;
  let expiryTimer;
  function expireStatus() {
    if (!expiresAt || Date.now() < expiresAt) return;
    expiresAt = 0;
    livePreset = liveGame = liveTrack = liveArtist = null;
    applyStatusPill();
  }

  async function fetchLiveStatus() {
    expireStatus();
    if (!cfg.statusApi || document.hidden) return;
    const request = ++statusRequest;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(cfg.statusApi, controller ? { signal: controller.signal } : {});
      if (!res.ok) return;
      const data = await res.json();
      if (request !== statusRequest || controller?.signal.aborted) return;
      clearTimeout(expiryTimer);
      expiresAt = Date.now() + 180000;
      expiryTimer = setTimeout(expireStatus, 180000);
      livePreset = data && data.active && typeof data.preset === "string" ? data.preset : null;
      liveGame = data && data.active && typeof data.game === "string" ? data.game : null;
      liveTrack = data && data.active && typeof data.track === "string" ? data.track : null;
      liveArtist = data && data.active && typeof data.artist === "string" ? data.artist : null;
      applyStatusPill();
    } catch {
      // Silently keep default static status on timeout or network error
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function renderVisitCounter() {
    const wrap = document.getElementById("footer-views-wrap");
    const el = document.getElementById("footer-views");
    const threshold = typeof cfg.viewsMinDisplay === "number" ? cfg.viewsMinDisplay : 100;
    if (!wrap || !el || typeof siteViews !== "number" || siteViews < threshold) {
      if (wrap) wrap.hidden = true;
      return;
    }
    const unit = getLocale().viewsUnit || "visits";
    el.textContent = `${siteViews.toLocaleString()} ${unit}`;
    wrap.hidden = false;
  }

  async function syncVisitCounter() {
    if (!cfg.viewsApi) return;

    // Allow owner to opt out of counting on their own devices via ?owner=1
    const params = new URLSearchParams(window.location.search);
    if (params.get("owner") === "1") {
      try { localStorage.setItem("saigyouji-owner", "1"); } catch {}
    } else if (params.get("owner") === "0") {
      try { localStorage.removeItem("saigyouji-owner"); } catch {}
    }

    let isOwner = false;
    try {
      isOwner = localStorage.getItem("saigyouji-owner") === "1";
    } catch {
      isOwner = false;
    }

    const sessionKey = "saigyouji-viewed";
    let alreadyCounted = false;
    try {
      alreadyCounted = sessionStorage.getItem(sessionKey) === "1";
    } catch {
      alreadyCounted = false;
    }

    const method = (isOwner || alreadyCounted) ? "GET" : "POST";
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(cfg.viewsApi, {
        method,
        ...(controller ? { signal: controller.signal } : {})
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data.views === "number" && Number.isFinite(data.views) && data.views >= 0) {
        siteViews = data.views;
        if (!alreadyCounted) {
          try {
            sessionStorage.setItem(sessionKey, "1");
          } catch {
            // Ignore storage restrictions in private browsing modes
          }
        }
        renderVisitCounter();
      }
    } catch {
      // Silently keep counter hidden on network error or timeout
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Static shared elements
  setText("brand-text", cfg.brandText);
  setText("footer-year", String(new Date().getFullYear()));
  const avatarEl = document.getElementById("profile-avatar");
  if (avatarEl && cfg.avatar) {
    avatarEl.src = cfg.avatar;
  }

  const emailBtn = document.getElementById("profile-email");
  if (emailBtn) {
    if (cfg.email) {
      setText("profile-email-text", cfg.email);
      emailBtn.addEventListener("click", async () => {
        const copyPrefix = (getLocale().ui || {}).copied || "Copied";
        try {
          await navigator.clipboard.writeText(cfg.email);
          showToast(`${copyPrefix}: ${cfg.email}`);
        } catch {
          showToast(cfg.email);
        }
      });
    } else {
      emailBtn.hidden = true;
    }
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const petalsBtn = document.getElementById("petals-toggle");
  const themeToggle = document.getElementById("theme-toggle");
  let lastLightboxTrigger = null;

  function renderQuote() {
    const special = passageQuote || (hintQuote && "hint");
    document.getElementById("quote-text")?.classList.toggle("anomaly-line", Boolean(special));
    if (special) {
      const lines = {
        hint: { zh: "你还记得，这里最初的模样吗？", ja: "ここの最初の姿を、覚えていますか。", en: "Do you remember how this place first looked?" },
        past: { zh: "那时的白玉楼，还没有这么多房间。", ja: "あの頃の白玉楼には、まだこんなに部屋がなかった。", en: "Back then, Hakugyokurou had fewer rooms." },
        present: { zh: "绕了一圈，还是回到了这里。欢迎回来。", ja: "遠回りして、またここへ。おかえりなさい。", en: "All that way, and here you are again. Welcome home." }
      };
      setText("quote-text", "“" + lines[special][currentLang] + "”");
      setText("quote-source", special === "hint" ? "2026.12.??" : special === "past" ? "2026.12.11" : "ただいま");
      return;
    }
    const loc = getLocale();
    const quotes = Array.isArray(loc.quotes) && loc.quotes.length > 0 ? loc.quotes : [];
    if (!quotes.length) return;
    const q = quotes[quoteIndex % quotes.length];
    const dash = currentLang === "zh" ? "——" : "—";
    setText("quote-text", `“${q.text}”`);
    setText("quote-source", `${dash} ${q.source}`);
  }

  function getTimezoneDiffText() {
    const tz = cfg.timezone || "Asia/Tokyo";
    const loc = getLocale();
    try {
      const now = new Date();
      const toUtcMs = (timeZone) => {
        const parts = new Intl.DateTimeFormat("en-GB", {
          timeZone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).formatToParts(now);
        const n = (type) => Number((parts.find((p) => p.type === type) || {}).value || 0);
        const h = n("hour") === 24 ? 0 : n("hour");
        return Date.UTC(n("year"), n("month") - 1, n("day"), h, n("minute"));
      };
      const ownerOffsetMin = Math.round((toUtcMs(tz) - toUtcMs("UTC")) / 60000);
      const visitorOffsetMin = -now.getTimezoneOffset();
      const diffMin = ownerOffsetMin - visitorOffsetMin;

      if (diffMin === 0) {
        if (currentLang === "zh") return "与你同个时区";
        if (currentLang === "ja") return "同じタイムゾーン";
        return "Same timezone";
      }

      const absHours = Math.abs(diffMin) / 60;
      const hStr = Number.isInteger(absHours) ? String(absHours) : absHours.toFixed(1);
      if (diffMin > 0) {
        if (currentLang === "zh") return `比你快 ${hStr} 小时`;
        if (currentLang === "ja") return `あなたより +${hStr}時間`;
        return `${hStr}h ahead of you`;
      }
      if (currentLang === "zh") return `比你慢 ${hStr} 小时`;
      if (currentLang === "ja") return `あなたより -${hStr}時間`;
      return `${hStr}h behind you`;
    } catch {
      return loc.clockTzSuffix || "Local";
    }
  }

  const recollectionReturnRoll = Math.random() < 0.5;
  let recollectionJustRead = false;
  try {
    if (window.sessionStorage && window.sessionStorage.getItem("saigyouji-recollection-just-read") === "1") {
      recollectionJustRead = true;
      window.sessionStorage.removeItem("saigyouji-recollection-just-read");
    }
  } catch { /* ignore */ }

  function getRecollectionGreeting() {
    const lang = currentLang || "en";
    if (recollectionJustRead) {
      return lang === "zh"
        ? "谢谢你读完我的信。"
        : lang === "ja"
          ? "手紙を最後まで読んでくれてありがとう。"
          : "Thank you for reading my letter.";
    }
    const ach = window.SaigyoujiAchievements;
    if (!ach || typeof ach.getState !== "function") return "";
    const unlockedAt = ach.getState()?.unlocked?.recollection_hakugyokurou;
    if (!unlockedAt || typeof unlockedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(unlockedAt)) return "";
    const now = new Date();
    const ty = now.getFullYear();
    const tm = String(now.getMonth() + 1).padStart(2, "0");
    const td = String(now.getDate()).padStart(2, "0");
    const today = `${ty}-${tm}-${td}`;
    if (today === unlockedAt) return "";
    const [uy, um, ud] = unlockedAt.split("-");
    const yearDiff = ty - Number(uy);
    if (yearDiff >= 1 && tm === um && td === ud) {
      if (lang === "zh") return yearDiff === 1 ? "一年前的今天，你曾在这里收集过五片记忆。" : `${yearDiff} 年前的今天，你曾在这里收集过五片记忆。`;
      if (lang === "ja") return `${yearDiff}年前の今日、あなたはここで五つの記憶を集めた。`;
      return yearDiff === 1
        ? "One year ago today, you gathered five fragments of memory here."
        : `${yearDiff} years ago today, you gathered five fragments of memory here.`;
    }
    if (recollectionReturnRoll) {
      return lang === "zh"
        ? "欢迎回来，旅人。"
        : lang === "ja"
          ? "おかえりなさい、旅人。"
          : "Welcome back, traveler.";
    }
    return "";
  }

  function renderBio(loc) {
    const base = (loc && loc.bio) || "";
    setText("profile-bio", base);

    const welcomeEl = document.getElementById("profile-season-welcome");
    if (!welcomeEl) return;

    const specialGreeting = getRecollectionGreeting();
    const welcomes = (loc && loc.seasonWelcomes) || null;
    const season = getActiveSeason();
    const hasRecollection = Boolean(
      window.SaigyoujiAchievements &&
      typeof window.SaigyoujiAchievements.isUnlocked === "function" &&
      window.SaigyoujiAchievements.isUnlocked("recollection_hakugyokurou")
    );
    const almanacGreeting =
      !specialGreeting && window.Almanac && typeof window.Almanac.getHomepageGreeting === "function"
        ? window.Almanac.getHomepageGreeting(currentLang, { hasRecollection })
        : "";
    const welcome = specialGreeting || almanacGreeting || (welcomes && (welcomes[season] || welcomes.spring || ""));

    if (!welcome) {
      welcomeEl.hidden = true;
      welcomeEl.textContent = "";
      return;
    }

    welcomeEl.textContent = "";
    if (window.SiteCore && typeof window.SiteCore.createSeasonIcon === "function") {
      const iconWrap = document.createElement("span");
      iconWrap.className = "profile-season-welcome-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(window.SiteCore.createSeasonIcon(season, 15));
      welcomeEl.appendChild(iconWrap);
    }
    const textSpan = document.createElement("span");
    textSpan.textContent = welcome;
    welcomeEl.appendChild(textSpan);
    if (window.Almanac && typeof window.Almanac.createWelcomeMoonButton === "function") {
      const moonBtn = window.Almanac.createWelcomeMoonButton();
      if (moonBtn) welcomeEl.appendChild(moonBtn);
    }
    welcomeEl.hidden = false;
  }

  function renderLocalizedContent() {
    const loc = getLocale();
    const ui = loc.ui || {};

    const a11yMap = {
      en: {
        avatarAlt: (name) => `${name} Avatar`,
        closeChangelog: "Close changelog",
        lightboxLabel: "Image preview",
        closePreview: "Close preview"
      },
      zh: {
        avatarAlt: (name) => `${name} 的头像`,
        closeChangelog: "关闭更新日志",
        lightboxLabel: "图片预览",
        closePreview: "关闭预览"
      },
      ja: {
        avatarAlt: (name) => `${name} のアバター`,
        closeChangelog: "更新履歴を閉じる",
        lightboxLabel: "画像プレビュー",
        closePreview: "プレビューを閉じる"
      }
    };
    const a11y = a11yMap[currentLang] || a11yMap.en;

    document.documentElement.lang = loc.htmlLang || currentLang;
    if (loc.siteTitle) document.title = loc.siteTitle;
    if (avatarEl) avatarEl.alt = a11y.avatarAlt(loc.name || "Saigyouji");
    const changelogCloseEl = document.getElementById("changelog-close");
    if (changelogCloseEl) changelogCloseEl.setAttribute("aria-label", a11y.closeChangelog);
    const lightboxEl = document.getElementById("lightbox");
    if (lightboxEl) lightboxEl.setAttribute("aria-label", a11y.lightboxLabel);
    const lightboxCloseEl = document.getElementById("lightbox-close");
    if (lightboxCloseEl) lightboxCloseEl.setAttribute("aria-label", a11y.closePreview);

    setText("profile-name", loc.name);
    setText("nav-home", loc.navHome || "Home");
    const classic = document.getElementById("classic-home");
    if (classic) {
      const label = { zh: "查看旧版首页", ja: "旧ホームを見る", en: "Visit the original layout" };
      classic.setAttribute("aria-label", "Since 2026.12.11 · " + label[currentLang]);
    }
    setText("nav-projects", loc.navProjects || "Works");
    setText("nav-arcade", loc.navArcade || "Play");
    setText("nav-travel", loc.navTravel || "Angya");
    setText("nav-kitchen", loc.navKitchen || "Kitchen");
    setText("profile-subtitle", loc.subtitle);
    applyStatusPill();
    renderBio(loc);
    setText("languages-label", loc.languagesLabel || "Languages:");
    setText("languages-value", cfg.languagesText || "中文 · EN · 日本語");
    setText("clock-tz", `${cfg.timezoneLabel || "UTC+9"} · ${getTimezoneDiffText()}`);
    setText("bgm-title", loc.bgmTitle || "Hakugyokurou Music Box");
    setText("bgm-artist", loc.bgmArtist || "Ambient Sakura Chimes");
    setText("links-title", loc.linksTitle);
    setText("quote-refresh", loc.shuffleBtn);
    setText("gallery-title", loc.galleryTitle);
    setText("changelog-open", loc.changelogBtn || "Changelog");
    const journalOpenBtn = document.getElementById("journal-open");
    if (journalOpenBtn) {
      const dot = journalOpenBtn.querySelector(".journal-unread-dot");
      journalOpenBtn.textContent = loc.journalBtn || "Traveler's Journal";
      if (dot) journalOpenBtn.appendChild(dot);
    }
    setText("colophon-link", loc.colophonBtn || "Colophon");
    setText("cmd-trigger-label", loc.quickNavBtn || "Quick nav");
    setText("changelog-title", loc.changelogTitle || "Site Updates");
    renderVisitCounter();
    renderChangelog();

    if (themeToggle && ui.themeTitle) themeToggle.title = ui.themeTitle;

    // Update active language pill
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });

    // Render tags
    const tagsRow = document.getElementById("profile-tags");
    if (tagsRow && Array.isArray(loc.tags)) {
      tagsRow.innerHTML = "";
      loc.tags.forEach((tagText) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = `# ${tagText}`;
        tagsRow.appendChild(span);
      });
    }

    // Render social links
    const linksGrid = document.getElementById("links-grid");
    if (linksGrid && Array.isArray(cfg.links)) {
      linksGrid.innerHTML = "";
      const descMap = loc.linksDesc || {};
      cfg.links.forEach((item) => {
        const isCopy = item.type === "copy";
        const el = document.createElement(isCopy ? "button" : "a");
        el.className = "link-card";
        el.dataset.accent = item.accent || "sakura";

        if (isCopy) {
          el.type = "button";
          el.addEventListener("click", async () => {
            const copyPrefix = (getLocale().ui || {}).copied || "Copied";
            try {
              await navigator.clipboard.writeText(item.copyValue || "");
              showToast(`${copyPrefix} ${item.name}: ${item.copyValue}`);
            } catch {
              showToast(`${item.name}: ${item.copyValue}`);
            }
          });
        } else {
          el.href = item.url || "#";
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        }

        const desc = descMap[item.id] || item.desc || "";
        el.innerHTML = `
          <span class="link-icon" aria-hidden="true">${ICONS[item.icon] || ICONS.default}</span>
          <span class="link-body">
            <span class="link-name">${item.name || ""}</span>
            <span class="link-desc">${desc}</span>
          </span>
          <span class="link-arrow" aria-hidden="true">${isCopy ? "⧉" : "↗"}</span>
        `;
        linksGrid.appendChild(el);
      });
    }

    // Render current quote
    renderQuote();

    // Render gallery (only when enabled in config.js)
    const gallerySection = document.getElementById("gallery-section");
    const galleryGrid = document.getElementById("gallery-grid");
    if (gallerySection) {
      gallerySection.hidden = !cfg.showGallery;
    }
    if (cfg.showGallery && galleryGrid && Array.isArray(loc.gallery)) {
      galleryGrid.innerHTML = "";
      const images = Array.isArray(cfg.galleryImages) ? cfg.galleryImages : [];
      loc.gallery.forEach((item, idx) => {
        const imgSrc = images[idx] || "";
        const card = document.createElement("article");
        card.className = "gallery-card";

        const mediaHtml = imgSrc
          ? `<img src="${imgSrc}" alt="${item.title || "VRChat Snapshot"}" loading="lazy" />`
          : `<div class="gallery-placeholder">
               <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3c2 2.5 3.5 5 2 8-1.2 2.4-2 3-2 3s-.8-.6-2-3c-1.5-3 0-5.5 2-8z"/><path d="M12 14c3-1.2 6-1 8 1-2.5 2-5.5 2.5-8 1"/><path d="M12 14c-3-1.2-6-1-8 1 2.5 2 5.5 2.5 8 1"/></svg>
               <span>${loc.galleryPlaceholder || "Add a VRChat snapshot"}</span>
             </div>`;

        card.innerHTML = `
          <div class="gallery-media">${mediaHtml}</div>
          <div class="gallery-meta">
            <div class="gallery-title">${item.title || ""}</div>
            <div class="gallery-caption">${item.caption || ""}</div>
          </div>
        `;

        card.addEventListener("click", () => {
          if (imgSrc && lightbox && lightboxImg) {
            lastLightboxTrigger = document.activeElement;
            lightboxImg.src = imgSrc;
            lightboxImg.alt = item.title || "";
            if (lightboxCaption) lightboxCaption.textContent = `${item.title} · ${item.caption}`;
            lightbox.hidden = false;
            if (lightboxClose && typeof lightboxClose.focus === "function") {
              lightboxClose.focus();
            }
          } else {
            showToast((getLocale().ui || {}).galleryHint);
          }
        });

        galleryGrid.appendChild(card);
      });
    }
  }

  // Bind language buttons
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.lang;
      if (!nextLang || !i18nMap[nextLang] || nextLang === currentLang) return;
      currentLang = nextLang;
      window.SiteCore?.setStorage?.("saigyouji-lang", currentLang);
      renderLocalizedContent();
      try { window.dispatchEvent(new CustomEvent("saigyouji:lang-change", { detail: { lang: currentLang } })); } catch {}
      showToast((getLocale().ui || {}).langSwitched);
      window.SaigyoujiAchievements?.track("lang_change", { lang: currentLang });
    });
  });

  // Initial render, privacy-first visit counter, & live status polling (every 60s)
  renderLocalizedContent();
  syncVisitCounter();
  fetchLiveStatus();
  setInterval(fetchLiveStatus, 60000);
  window.addEventListener("online", fetchLiveStatus);
  document.addEventListener("visibilitychange", fetchLiveStatus);

  // Quote shuffle button
  const quoteBtn = document.getElementById("quote-refresh");
  if (quoteBtn) {
    quoteBtn.addEventListener("click", () => {
      const quotes = getLocale().quotes || [];
      if (quotes.length > 0) {
        passageQuote = null;
        hintQuote = false;
        quoteIndex = (quoteIndex + 1) % quotes.length;
        renderQuote();
        showToast((getLocale().ui || {}).quoteRefreshed);
      }
    });
  }

  function renderChangelog() {
    const loc = getLocale();
    const list = document.getElementById("changelog-list");
    const moreBtn = document.getElementById("changelog-more");
    if (!list || !Array.isArray(cfg.changelog)) return;

    const VISIBLE_LIMIT = 3;
    const baseEntries = changelogExpanded ? cfg.changelog : cfg.changelog.slice(0, VISIBLE_LIMIT);
    const kronoriumEntry = kronoriumMode ? {
      version: "v1.15",
      date: "1945.01.15",
      type: "new",
      items: {
        en: [
          "The Kronorium has been unsealed. Every timeline converges at Hakugyokurou.",
          "Note: Do not touch the glowing fragments near the courtyard edge."
        ],
        zh: [
          "《克罗诺里姆》已解封——所有时间线最终都收束于白玉楼。",
          "附注：请勿随意触碰庭院边缘泛着微光的陨石碎片。"
        ],
        ja: [
          "クロノリウムが開かれた——すべての時間線は白玉楼へと収束する。",
          "注記：庭園の隅で微かに光る欠片には不用意に触れないこと。"
        ]
      }
    } : null;
    const entries = kronoriumEntry ? [kronoriumEntry, ...baseEntries] : baseEntries;
    const typeLabels = loc.changelogTypes || { new: "NEW", improve: "IMPROVE", fix: "FIX" };

    list.innerHTML = "";
    entries.forEach((entry, idx) => {
      const isLatest = idx === 0;
      const li = document.createElement("li");
      li.className = `changelog-item${isLatest ? " changelog-item--latest" : ""}`;
      if (entry.version) {
        li.id = `changelog-${entry.version}`;
        li.dataset.version = entry.version;
      }

      const bullets = entry.items
        ? (entry.items[currentLang] || entry.items.en || [])
        : (entry.text ? [entry.text[currentLang] || entry.text.en || ""] : []);

      const typeBadge = entry.type && typeLabels[entry.type]
        ? `<span class="changelog-type">${typeLabels[entry.type]}</span>`
        : "";
      const latestBadge = isLatest
        ? `<span class="changelog-latest">${loc.changelogLatest || "LATEST"}</span>`
        : "";

      const bulletsHtml = bullets.length
        ? `<ul class="changelog-bullets">${bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
        : "";

      const linkHtml = entry.link
        ? `<a class="changelog-jump" href="${entry.link.url}"${entry.link.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${entry.link.label[currentLang] || entry.link.label.en}</a>`
        : "";

      li.innerHTML = `
        <div class="changelog-meta">
          <span class="changelog-ver">${entry.version || ""}</span>
          ${latestBadge}
          ${typeBadge}
          <span>${entry.date || ""}</span>
        </div>
        ${bulletsHtml}
        ${linkHtml}
      `;

      // Close modal cleanly if clicking an in-page anchor link
      const jump = li.querySelector(".changelog-jump");
      if (jump && entry.link && String(entry.link.url).startsWith("#")) {
        jump.addEventListener("click", () => closeChangelog());
      }

      list.appendChild(li);
    });

    if (moreBtn) {
      const hasMore = cfg.changelog.length > VISIBLE_LIMIT;
      moreBtn.hidden = !hasMore;
      if (hasMore) {
        const remaining = cfg.changelog.length - VISIBLE_LIMIT;
        moreBtn.textContent = changelogExpanded
          ? (loc.changelogShowLess || "Collapse")
          : `${loc.changelogShowMore || "Show earlier updates"} (${remaining})`;
      }
    }
  }

  // Lightbox & Changelog Modal controls
  const changelogModal = document.getElementById("changelog-modal");
  const changelogOpen = document.getElementById("changelog-open");
  const changelogClose = document.getElementById("changelog-close");
  const changelogMore = document.getElementById("changelog-more");

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === "function") {
      lastLightboxTrigger.focus();
    }
    lastLightboxTrigger = null;
  }
  function closeChangelog() {
    if (changelogModal) {
      changelogModal.hidden = true;
      changelogModal.classList.remove("is-kronorium");
    }
    kronoriumMode = false;
  }

  if (changelogOpen && changelogModal) {
    const openChangelogModal = ({ kronorium = false, version = null } = {}) => {
      const idx = version && Array.isArray(cfg.changelog)
        ? cfg.changelog.findIndex((entry) => entry && entry.version === version)
        : -1;
      changelogExpanded = idx >= 3;
      kronoriumMode = Boolean(kronorium);
      changelogModal.classList.toggle("is-kronorium", kronoriumMode);
      renderChangelog();
      changelogModal.hidden = false;
      if (version) {
        const target = document.getElementById(`changelog-${version}`);
        if (target) {
          target.classList.add("is-target");
          target.scrollIntoView?.({ behavior: "smooth", block: "center" });
        }
      }
    };
    changelogOpen.addEventListener("click", () => openChangelogModal());
    window.addEventListener("saigyouji:open-kronorium", () => openChangelogModal({ kronorium: true }));
    window.addEventListener("saigyouji:recollection-closed", () => {
      try {
        if (window.sessionStorage && window.sessionStorage.getItem("saigyouji-recollection-just-read") === "1") {
          recollectionJustRead = true;
          window.sessionStorage.removeItem("saigyouji-recollection-just-read");
        }
      } catch { /* ignore */ }
      renderBio(getLocale());
    });
    function handleChangelogHash() {
      const h = String(window.location.hash || "");
      const m = h.match(/^#changelog(?:-(.+))?$/);
      if (m) {
        let version = null;
        if (m[1]) {
          try { version = decodeURIComponent(m[1]); } catch { version = m[1]; }
        }
        openChangelogModal({ version });
        if (history.replaceState) {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      }
    }
    handleChangelogHash();
    window.addEventListener("hashchange", handleChangelogHash);
  }
  if (changelogMore) {
    changelogMore.addEventListener("click", () => {
      changelogExpanded = !changelogExpanded;
      renderChangelog();
    });
  }
  if (changelogClose) changelogClose.addEventListener("click", closeChangelog);
  if (changelogModal) {
    changelogModal.addEventListener("click", (e) => {
      if (e.target === changelogModal) closeChangelog();
    });
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeChangelog();
    }
  });

  // Live Clock (fixed to owner's timezone in config.js)
  let clockFormatter;
  function updateClock() {
    if (document.hidden || sceneActive) return;
    const now = new Date();
    if (anomalyHint && now.getSeconds() === 42 && !reducedMotion()) now.setSeconds(40);
    try {
      clockFormatter ??= new Intl.DateTimeFormat("en-GB", {
        timeZone: cfg.timezone || "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      });
      const parts = clockFormatter.formatToParts(now);
      const get = (type) => (parts.find((p) => p.type === type) || {}).value || "00";
      const hh = get("hour") === "24" ? "00" : get("hour");
      setText("clock-hm", `${hh}:${get("minute")}`);
      setText("clock-sec", get("second"));
      setText("clock-date", `${get("year")}.${get("month")}.${get("day")}`);
    } catch {
      const pad = (n) => String(n).padStart(2, "0");
      setText("clock-hm", `${pad(now.getHours())}:${pad(now.getMinutes())}`);
      setText("clock-sec", pad(now.getSeconds()));
      setText("clock-date", `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`);
    }
  }
  updateClock();
  let clockTimer = document.hidden ? null : setInterval(updateClock, 1000);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInterval(clockTimer);
      clockTimer = null;
    } else if (clockTimer === null) {
      updateClock();
      clockTimer = setInterval(updateClock, 1000);
    }
  });

  // Mini BGM Player (custom MP3 if configured, otherwise gentle built-in Hakugyokurou music box)
  const bgmCfg = cfg.bgm || {};
  const bgmToggle = document.getElementById("bgm-toggle");
  const bgmDisc = document.getElementById("bgm-disc");
  const bgmBars = document.getElementById("bgm-bars");
  const bgmCover = document.getElementById("bgm-cover");
  const bgmVolume = document.getElementById("bgm-volume");
  const bgmProgressRow = document.getElementById("bgm-progress-row");
  const bgmSeek = document.getElementById("bgm-seek");
  const bgmCurrent = document.getElementById("bgm-current");
  const bgmDuration = document.getElementById("bgm-duration");
  if (bgmCover && bgmCfg.cover) bgmCover.src = bgmCfg.cover;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  let isSeeking = false;
  let audioEl = null;
  let playbackId = 0;
  function audioFailed(error) {
    ++playbackId;
    setBgmVisual(false);
    const ui = getLocale().ui;
    const code = audioEl?.error?.code;
    if (error?.name === "NotAllowedError") showToast(ui.bgmBlocked);
    else if (window.navigator?.onLine === false) showToast(ui.bgmOffline);
    else if (code === 4 || error?.name === "NotSupportedError") showToast(ui.bgmUnsupported);
    else showToast(ui.bgmFailed);
  }
  let audioCtx = null;
  let synthTimer = null;
  let masterGain = null;
  let noteStep = 0;

  if (!bgmCfg.audioUrl && bgmProgressRow) {
    bgmProgressRow.hidden = true;
  }

  function ensureAudioEl() {
    if (audioEl || !bgmCfg.audioUrl) return audioEl;
    audioEl = new Audio();
    audioEl.addEventListener("error", () => {
      if (bgmPlaying) audioFailed(audioEl.error);
    });
    audioEl.loop = true;
    audioEl.preload = "none";
    audioEl.src = encodeURI(bgmCfg.audioUrl);
    audioEl.addEventListener("loadedmetadata", () => {
      if (bgmDuration) bgmDuration.textContent = formatTime(audioEl.duration);
    });
    audioEl.addEventListener("timeupdate", () => {
      if (isSeeking || !audioEl.duration) return;
      if (bgmCurrent) bgmCurrent.textContent = formatTime(audioEl.currentTime);
      if (bgmSeek) bgmSeek.value = String((audioEl.currentTime / audioEl.duration) * 100);
    });
    return audioEl;
  }

  if (bgmSeek) {
    bgmSeek.addEventListener("pointerdown", () => { isSeeking = true; });
    bgmSeek.addEventListener("input", () => {
      if (!audioEl || !audioEl.duration) return;
      const targetTime = (parseFloat(bgmSeek.value) / 100) * audioEl.duration;
      if (bgmCurrent) bgmCurrent.textContent = formatTime(targetTime);
    });
    bgmSeek.addEventListener("change", () => {
      if (audioEl && audioEl.duration) {
        audioEl.currentTime = (parseFloat(bgmSeek.value) / 100) * audioEl.duration;
      }
      isSeeking = false;
    });
  }

  // Soft Japanese Hirajoshi pentatonic melody frequencies (Hz)
  const SAKURA_MELODY = [
    587.33, 659.25, 698.46, 880.0, 932.33, 880.0, 698.46, 659.25,
    587.33, 440.0, 466.16, 587.33, 698.46, 659.25, 587.33, 0,
    880.0, 932.33, 1174.66, 932.33, 880.0, 698.46, 659.25, 587.33
  ];

  function playMusicBoxNote(freq) {
    if (!audioCtx || !masterGain || !freq) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    const overtoneGain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

    overtoneGain.gain.setValueAtTime(0.04, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.0);
    overtone.stop(now + 0.7);
  }

  function setBgmVisual(playing) {
    bgmPlaying = playing;
    syncHint();
    if (bgmToggle) bgmToggle.classList.toggle("is-playing", playing);
    if (bgmDisc) bgmDisc.classList.toggle("is-playing", playing);
    if (bgmBars) bgmBars.classList.toggle("is-playing", playing);
    applyStatusPill();
  }

  async function startBgm() {
    const vol = bgmVolume ? parseFloat(bgmVolume.value) : 0.45;
    if (vol <= 0.001) {
      mutedPlayStreak += 1;
      window.SaigyoujiAchievements?.track("bgm_muted_play", { count: mutedPlayStreak });
    } else {
      mutedPlayStreak = 0;
    }
    const bgmCtx = {
      theme: document.documentElement.getAttribute("data-theme") || "dark",
      localHour: new Date().getHours()
    };
    if (bgmCfg.audioUrl) {
      const id = ++playbackId;
      try {
        const el = ensureAudioEl();
        if (el.error) el.load();
        el.volume = vol;
        await el.play();
        if (id !== playbackId) return;
        setBgmVisual(true);
        showToast((getLocale().ui || {}).bgmPlay);
        window.SaigyoujiAchievements?.track("bgm_play", bgmCtx);
      } catch (error) {
        if (id === playbackId) audioFailed(error);
      }
    } else {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
        masterGain = audioCtx.createGain();
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      masterGain.gain.setValueAtTime(vol * 0.6, audioCtx.currentTime);

      playMusicBoxNote(SAKURA_MELODY[noteStep % SAKURA_MELODY.length]);
      noteStep += 1;
      clearInterval(synthTimer);
      synthTimer = setInterval(() => {
        playMusicBoxNote(SAKURA_MELODY[noteStep % SAKURA_MELODY.length]);
        noteStep += 1;
      }, 680);

      setBgmVisual(true);
      showToast((getLocale().ui || {}).bgmPlay);
      window.SaigyoujiAchievements?.track("bgm_play", bgmCtx);
    }
  }

  function stopBgm() {
    ++playbackId;
    if (audioEl) audioEl.pause();
    clearInterval(synthTimer);
    synthTimer = null;
    setBgmVisual(false);
    showToast((getLocale().ui || {}).bgmPause);
  }

  if (bgmToggle) {
    bgmToggle.addEventListener("click", () => {
      if (bgmPlaying) stopBgm();
      else startBgm();
    });
  }

  if (bgmVolume) {
    bgmVolume.addEventListener("input", () => {
      const vol = parseFloat(bgmVolume.value);
      if (vol > 0.001) mutedPlayStreak = 0;
      if (audioEl) audioEl.volume = vol;
      if (masterGain && audioCtx) {
        masterGain.gain.setValueAtTime(vol * 0.6, audioCtx.currentTime);
      }
    });
  }

  // Theme Toggle
  const root = document.documentElement;
  const savedTheme = window.SiteCore?.getStorage?.("saigyouji-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      window.SiteCore?.setStorage?.("saigyouji-theme", next);
      try { window.dispatchEvent(new CustomEvent("saigyouji:theme-change", { detail: { theme: next } })); } catch {}
      const ui = getLocale().ui || {};
      showToast(next === "dark" ? ui.themeDark : ui.themeLight);
      window.SaigyoujiAchievements?.track("theme_change", {
        theme: next,
        bgmPlaying,
        localHour: new Date().getHours()
      });
    });
  }

  function syncHint() {
    const progress = journal()?.anomaly?.();
    const next = Boolean(pastLink && progress?.ready && !progress.earned && bgmPlaying && audioEl?.paused !== true && !journal().isPreview());
    if (next === anomalyHint) return;
    anomalyHint = next;
    hintQuote = next;
    pastLink.classList.toggle("anomaly-ready", next);
    renderQuote();
    clearTimeout(hintTimer);
    if (sceneActive) return;
    root.toggleAttribute("data-rewind", next && !reducedMotion());
    if (next) hintTimer = setTimeout(() => {
      if (!sceneActive) root.removeAttribute("data-rewind");
    }, 1500);
  }

  // Keep the final frame opaque while the browser loads the other document.
  function passageLight(arriving) {
    const light = document.createElement("div");
    light.setAttribute("aria-hidden", "true");
    light.className = "anomaly-light";
    light.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fffafd;pointer-events:none";
    document.body.append(light);
    const remove = () => light.remove();
    if (arriving && light.animate) {
      const animation = light.animate({ opacity: [1, 0] }, { duration: 1100, easing: "ease-in-out", fill: "forwards" });
      animation.onfinish = animation.oncancel = remove;
    } else if (arriving) remove();
    else {
      window.addEventListener("pagehide", remove, { once: true });
      setTimeout(remove, 5000);
    }
  }

  function writePassage(phase, epoch, preview, light = false) {
    try {
      window.sessionStorage.setItem(passageKey, JSON.stringify({ phase, epoch, preview, light, time: Date.now() }));
      return true;
    } catch { return false; }
  }

  function readPassage() {
    try {
      const value = JSON.parse(window.sessionStorage.getItem(passageKey));
      window.sessionStorage.removeItem(passageKey);
      if (value && Date.now() - value.time < 120000 && value.epoch === journal()?.anomaly?.().epoch) return value;
    } catch {}
    return null;
  }

  function loadScene() {
    if (window.HakugyokurouAnomaly) return Promise.resolve(window.HakugyokurouAnomaly);
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "./anomaly.js?v=078dc082fcaf07be";
      const timer = setTimeout(() => reject(Error("Scene timed out")), 4000);
      script.onerror = () => { clearTimeout(timer); reject(Error("Scene unavailable")); };
      script.onload = () => { clearTimeout(timer); resolve(window.HakugyokurouAnomaly); };
      document.head.appendChild(script);
    });
  }

  async function rewind(replay = false) {
    const progress = journal()?.anomaly?.();
    if (sceneActive || !pastLink || !progress) return;
    const preview = journal().isPreview();
    if (preview ? !replay : (replay ? !progress.earned : !anomalyHint)) return;
    sceneActive = true;
    clearTimeout(hintTimer);
    root.removeAttribute("data-rewind");
    const level = audioEl?.volume ?? 1;
    const gain = masterGain?.gain.value;
    const fade = scale => {
      if (audioEl) audioEl.volume = level * scale;
      if (gain != null) masterGain.gain.setValueAtTime(gain * scale, audioCtx.currentTime);
    };
    const reset = () => {
      sceneActive = false;
      root.removeAttribute("data-rewind");
      fade(1);
      updateClock();
    };
    let abandoned = false;
    let completed = false;
    const leave = () => { abandoned = true; reset(); };
    window.addEventListener("pagehide", leave, { once: true });
    try {
      if (!reducedMotion()) {
        const play = await loadScene();
        if (abandoned) return;
        const result = await play({ lang: currentLang, fade });
        completed = result === "complete";
        if (result === false) {
          reset();
          return;
        }
      }
    } catch {
      // A blocked or missing scene must never take away the classic homepage.
    } finally {
      window.removeEventListener("pagehide", leave);
    }
    if (abandoned) return;
    if (completed) passageLight(false);
    writePassage("past", progress.epoch, preview || journal().isPreview(), completed);
    if (audioEl && bgmPlaying) audioEl.pause();
    window.addEventListener("pageshow", () => {
      reset();
      if (bgmPlaying && audioEl?.paused) setBgmVisual(false);
      syncHint();
    }, { once: true });
    window.location.href = pastLink.href;
  }

  function initAnomaly() {
    if (!journal()?.anomaly) return;
    const ticket = readPassage();
    if (returnLink && ticket?.phase === "past") {
      if (ticket.light && !reducedMotion()) passageLight(true);
      if (!ticket.preview) journal().track("anomaly_arrive", ticket);
      if (ticket.preview || journal().anomaly().earned) {
        passageQuote = "past";
        renderQuote();
        returnLink.addEventListener("click", e => {
          if (!e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey)
            writePassage("present", ticket.epoch, ticket.preview);
        });
      }
    }
    if (!pastLink) return;
    if (ticket?.phase === "present" && (ticket.preview || journal().anomaly().earned)) {
      if (!ticket.preview) journal().track("anomaly_return", ticket);
      passageQuote = "present";
      renderQuote();
      showToast({ zh: "欢迎回来。", ja: "おかえりなさい。", en: "Welcome home." }[currentLang]);
    }
    pastLink.addEventListener("click", event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      syncHint();
      if (!anomalyHint && !sceneActive) return;
      event.preventDefault();
      rewind();
    });
    window.addEventListener("saigyouji:journal-sync", syncHint);
    window.addEventListener("saigyouji:anomaly-replay", () => rewind(true));
    window.addEventListener("pageshow", syncHint);
    syncHint();
    if (window.location.hash === "#anomaly-replay") {
      try { window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search); } catch {}
      rewind(true);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAnomaly, { once: true });
  else initAnomaly();

  // Lightweight Seasonal Particles & Spirit Motes Canvas
  if (window.SiteCore && window.SiteCore.initSakura) {
    window.SiteCore.initSakura({
      petalCount: 18,
      ignoreSelector: "button, a, input",
      onToggle: (enabled) => {
        const ui = getLocale().ui || {};
        showToast(enabled ? ui.petalsOn : ui.petalsOff);
      },
      onSeasonChange: () => {
        renderBio(getLocale());
        applyStatusPill();
      }
    });
  } else {
    window.addEventListener("saigyouji:season-change", () => {
      renderBio(getLocale());
      applyStatusPill();
    });
  }
  window.addEventListener("saigyouji:almanac-change", () => {
    renderBio(getLocale());
    applyStatusPill();
  });
})();
