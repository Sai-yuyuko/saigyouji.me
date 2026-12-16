// ============================================================================
// Shared Site Core Utilities for saigyouji.me
// - Safe localStorage wrappers
// - Orthogonal Four Seasons manager (data-season / data-season-mode)
// - Unified Seasonal Particles Canvas & Season/Effects Popover
//   (respects reduced motion, pauses rAF when disabled or hidden,
//    and supports saigyouji:sakura-storm)
// ============================================================================

(function (rootScope) {
  const SEASONS = ["spring", "summer", "autumn", "winter"];
  const SEASON_STORAGE_KEY = "saigyouji-season";
  const PETALS_STORAGE_KEY = "saigyouji-petals";
  let activeParticlePreset = "none";

  const SEASON_META = {
    spring: {
      en: "Eternal Sakura",
      zh: "西行春樱",
      ja: "西行春桜",
      short: { en: "Spring", zh: "春", ja: "春" },
      flavor: {
        en: "Midnight sakura drift across Hakugyokurou.",
        zh: "白玉楼的樱花再次随风飘落。",
        ja: "白玉楼に桜の花びらが舞い降ります。"
      },
      dark: { primary: "#f5a9c7", secondary: "#8dbdf7" },
      light: { primary: "#b83c72", secondary: "#2c62b0" }
    },
    summer: {
      en: "Firefly Garden",
      zh: "幽庭流萤",
      ja: "幽庭の蛍",
      short: { en: "Summer", zh: "夏", ja: "夏" },
      flavor: {
        en: "Quiet fireflies rise above the cool summer garden.",
        zh: "夏夜微凉，流萤在幽庭间缓缓升起。",
        ja: "夏の夜庭に、淡い蛍の光がゆらりと浮かびます。"
      },
      dark: { primary: "#82e4cb", secondary: "#91c8ff" },
      light: { primary: "#087661", secondary: "#1e62a8" }
    },
    autumn: {
      en: "Autumn Reverie",
      zh: "冥界红叶",
      ja: "冥界の紅葉",
      short: { en: "Autumn", zh: "秋", ja: "秋" },
      flavor: {
        en: "Crimson maple and golden ginkgo leaves fill the courtyard.",
        zh: "红叶与银杏叶落满了白玉楼的庭院。",
        ja: "紅葉と銀杏が白玉楼の庭を染め上げます。"
      },
      dark: { primary: "#f2ab81", secondary: "#f2c977" },
      light: { primary: "#a24726", secondary: "#9a6510" }
    },
    winter: {
      en: "Silent Snow",
      zh: "白玉初雪",
      ja: "白玉の初雪",
      short: { en: "Winter", zh: "冬", ja: "冬" },
      flavor: {
        en: "Fine snow settles softly upon silent Hakugyokurou.",
        zh: "细雪无声地落在了安静的白玉楼。",
        ja: "静かな白玉楼に、柔らかな初雪が降り積もります。"
      },
      dark: { primary: "#addaff", secondary: "#c7bef8" },
      light: { primary: "#3266a0", secondary: "#594e9e" }
    }
  };

  const POPOVER_COPY = {
    en: {
      title: "Seasons",
      auto: "Auto",
      effects: "Background effects",
      on: "ON",
      off: "OFF",
      buttonLabel: "Seasons & background effects"
    },
    zh: {
      title: "四季 · Seasons",
      auto: "自动",
      effects: "背景动效",
      on: "开",
      off: "关",
      buttonLabel: "切换四季与背景动效"
    },
    ja: {
      title: "四季 · Seasons",
      auto: "自動",
      effects: "背景エフェクト",
      on: "ON",
      off: "OFF",
      buttonLabel: "季節と背景エフェクト設定"
    }
  };

  const temporarySettings = new Map();
  function getStorage(key) {
    if (temporarySettings.has(key)) return temporarySettings.get(key);
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function setStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      temporarySettings.delete(key);
      return true;
    } catch {
      temporarySettings.set(key, String(value));
      return false;
    }
  }

  function isValidSeason(val) {
    return SEASONS.indexOf(val) !== -1;
  }

  function getAutoSeason(dateOrMs) {
    let ts;
    if (dateOrMs instanceof Date) {
      ts = dateOrMs.getTime();
    } else if (typeof dateOrMs === "number" && Number.isFinite(dateOrMs)) {
      ts = dateOrMs;
    } else {
      ts = Date.now();
    }
    const jstMonth = new Date(ts + 9 * 3600000).getUTCMonth() + 1;
    if (jstMonth >= 3 && jstMonth <= 5) return "spring";
    if (jstMonth >= 6 && jstMonth <= 8) return "summer";
    if (jstMonth >= 9 && jstMonth <= 11) return "autumn";
    return "winter";
  }

  function getDocLang() {
    if (typeof document === "undefined" || !document.documentElement) return "en";
    const lang = String(document.documentElement.lang || "").toLowerCase();
    if (lang.startsWith("zh")) return "zh";
    if (lang.startsWith("ja")) return "ja";
    return "en";
  }

  function getSeasonState() {
    if (typeof document !== "undefined" && document.documentElement) {
      const attrSeason = document.documentElement.getAttribute("data-season");
      const attrMode = document.documentElement.getAttribute("data-season-mode");
      if (isValidSeason(attrSeason)) {
        return {
          season: attrSeason,
          mode: attrMode === "manual" ? "manual" : "auto"
        };
      }
    }
    const saved = getStorage(SEASON_STORAGE_KEY);
    if (isValidSeason(saved)) {
      return { season: saved, mode: "manual" };
    }
    return { season: getAutoSeason(), mode: "auto" };
  }

  function updateThemeColorMeta(season) {
    if (typeof document === "undefined") return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const isLight = document.documentElement && document.documentElement.getAttribute("data-theme") === "light";
    const entry = SEASON_META[season] || SEASON_META.spring;
    meta.setAttribute("content", isLight ? entry.light.primary : entry.dark.primary);
  }

  function setSeason(target, { silent = false } = {}) {
    const normalized = String(target || "").trim().toLowerCase();
    const isManual = isValidSeason(normalized);
    const mode = isManual ? "manual" : "auto";
    const season = isManual ? normalized : getAutoSeason();

    setStorage(SEASON_STORAGE_KEY, isManual ? season : "auto");

    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.setAttribute("data-season", season);
      document.documentElement.setAttribute("data-season-mode", mode);
      updateThemeColorMeta(season);
    }

    if (!silent && typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      try {
        const EventCtor = window.CustomEvent || (typeof CustomEvent === "function" ? CustomEvent : null);
        if (EventCtor) {
          window.dispatchEvent(new EventCtor("saigyouji:season-change", { detail: { season, mode } }));
        }
      } catch {}
    }

    return { season, mode };
  }

  function getSeasonIconPaths(kind) {
    if (kind === "auto") {
      return [
        '<circle cx="12" cy="12" r="8"/>',
        '<path d="M12 8v4l2.5 2.5"/>'
      ].join("");
    }
    if (kind === "summer") {
      return [
        '<circle cx="12" cy="12" r="3.2"/>',
        '<path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6.2 6.2l1.8 1.8M16 16l1.8 1.8M17.8 6.2L16 8M8 16l-1.8 1.8"/>'
      ].join("");
    }
    if (kind === "autumn") {
      return [
        '<path d="M12 3l2.2 4.5 4.8-.8-2.8 4 3.3 2.8-4.5 1.2L12 20l-3-5.3-4.5-1.2 3.3-2.8-2.8-4 4.8.8z"/>',
        '<path d="M12 15v6"/>'
      ].join("");
    }
    if (kind === "winter") {
      return [
        '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25l-16.4 9.5"/>',
        '<path d="M9.8 5l2.2 2 2.2-2M9.8 19l2.2-2 2.2 2"/>'
      ].join("");
    }
    // spring (sakura)
    return [
      '<path d="M12 3c2 2.5 3.5 5 2 8-1.2 2.4-2 3-2 3s-.8-.6-2-3c-1.5-3 0-5.5 2-8z"/>',
      '<path d="M12 14c3-1.2 6-1 8 1-2.5 2-5.5 2.5-8 1"/>',
      '<path d="M12 14c-3-1.2-6-1-8 1 2.5 2 5.5 2.5 8 1"/>',
      '<path d="M12 14c1.8 2.4 2 5.2.5 7-2-1.5-2.5-4.3-.5-7"/>'
    ].join("");
  }

  function createIconSvg(kind, size = 18) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = getSeasonIconPaths(kind);
    return svg;
  }

  function initSakura({ petalCount = 18, ignoreSelector = "button, a, input", targetFps, onToggle, onSeasonChange } = {}) {
    if (typeof document === "undefined" || typeof window === "undefined") return null;

    const canvas = document.getElementById("sakura-canvas");
    const petalsBtn = document.getElementById("petals-toggle");
    if (!canvas || !canvas.getContext) return null;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const root = document.documentElement;
    const isReducedMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const OVERLAY_SELECTOR = ".recipe-modal-backdrop:not([hidden]), #achievements-modal:not([hidden]), .modal-backdrop:not([hidden]), .almanac-modal-backdrop:not([hidden]), .lightbox:not([hidden]), .term-backdrop:not([hidden]), .ask-backdrop:not([hidden]), .cmd-backdrop:not([hidden]), dialog[open]:not(.anomaly-scene)";
    const WATCHED_OVERLAY_SELECTOR = ".recipe-modal-backdrop, #achievements-modal, .modal-backdrop, .almanac-modal-backdrop, .lightbox, .term-backdrop, .ask-backdrop, .cmd-backdrop, dialog";

    function isOverlayOpen() {
      if (root.classList.contains("modal-open")) return true;
      if (document.body && document.body.classList.contains("modal-open")) return true;
      return Boolean(document.querySelector(OVERLAY_SELECTOR));
    }

    const isLowPowerDevice = () => {
      const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined;
      const mem = typeof navigator !== "undefined" ? navigator.deviceMemory : undefined;
      const coarse = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      return coarse || (Number.isFinite(cores) && cores <= 4) || (Number.isFinite(mem) && mem <= 4);
    };

    const effectiveFps = (Number.isFinite(targetFps) && targetFps > 0)
      ? targetFps
      : (isLowPowerDevice() ? 30 : 60);
    const minFrameInterval = 1000 / effectiveFps;

    const saved = getStorage(PETALS_STORAGE_KEY);
    let petalsEnabled = saved === "off" ? false : (saved === "on" ? true : !isReducedMotion());

    let activeState = getSeasonState();
    let activeSeason = activeState.season;

    let width = 0;
    let height = 0;
    let rafId = null;
    let lastFrameTime = null;
    const petals = [];
    const bursts = [];

    const observeOverlays = typeof MutationObserver === "function";
    function shouldRun(checkOverlay = true) {
      return petalsEnabled && !canvas.hidden && !document.hidden && (!checkOverlay || !isOverlayOpen());
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      // Drop the backing store when effects are off. Keep it during temporary pauses.
      const w = petalsEnabled ? width : 0;
      const h = petalsEnabled ? height : 0;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
    }
    resize();
    window.addEventListener("resize", resize);

    function createParticle(season, initial = false) {
      if (season === "summer") {
        const isWarm = Math.random() < 0.72;
        return {
          season: "summer",
          x: Math.random() * width,
          y: initial ? Math.random() * height : height + 16 + Math.random() * 40,
          size: 2 + Math.random() * 2.2,
          speedY: -(0.18 + Math.random() * 0.36),
          speedX: -0.25 + Math.random() * 0.5,
          angle: 0,
          spin: 0,
          sway: Math.random() * Math.PI * 2,
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: 0.02 + Math.random() * 0.025,
          opacity: 0.45 + Math.random() * 0.4,
          isAlt: !isWarm
        };
      }
      if (season === "autumn") {
        const isGinkgo = Math.random() < 0.42;
        return {
          season: "autumn",
          x: Math.random() * width,
          y: initial ? Math.random() * height : -24,
          size: isGinkgo ? 5.2 + Math.random() * 4 : 5.6 + Math.random() * 4.5,
          speedY: 0.65 + Math.random() * 0.85,
          speedX: -0.45 + Math.random() * 0.9,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.035,
          sway: Math.random() * Math.PI * 2,
          opacity: 0.38 + Math.random() * 0.34,
          isAlt: isGinkgo
        };
      }
      if (season === "winter") {
        const isCrystal = Math.random() < 0.22;
        const holidayAccent =
          activeParticlePreset === "christmas_stars" && Math.random() < 0.24
            ? "gold_star"
            : activeParticlePreset === "newyear_plum" && Math.random() < 0.22
              ? "plum"
              : null;
        return {
          season: "winter",
          x: Math.random() * width,
          y: initial ? Math.random() * height : -20,
          size: holidayAccent ? 4.4 + Math.random() * 2.8 : (isCrystal ? 4.5 + Math.random() * 3.2 : 1.8 + Math.random() * 2.6),
          speedY: isCrystal ? 0.32 + Math.random() * 0.45 : 0.36 + Math.random() * 0.55,
          speedX: -0.2 + Math.random() * 0.4,
          angle: Math.random() * Math.PI * 2,
          spin: (isCrystal || holidayAccent) ? (Math.random() - 0.5) * 0.018 : 0,
          sway: Math.random() * Math.PI * 2,
          opacity: holidayAccent ? 0.52 + Math.random() * 0.3 : (isCrystal ? 0.4 + Math.random() * 0.32 : 0.34 + Math.random() * 0.4),
          isAlt: isCrystal,
          holidayAccent
        };
      }
      // spring (default)
      const isHanami = activeParticlePreset === "hanami_dense";
      const isSpirit = Math.random() < (isHanami ? 0.1 : 0.22);
      return {
        season: "spring",
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20,
        size: isSpirit ? 2.2 + Math.random() * 2.2 : (isHanami ? 5.4 + Math.random() * 5.8 : 4.8 + Math.random() * 5.2),
        speedY: isSpirit ? 0.25 + Math.random() * 0.45 : (isHanami ? 0.52 + Math.random() * 0.82 : 0.45 + Math.random() * 0.75),
        speedX: isHanami ? -0.55 + Math.random() * 0.95 : -0.35 + Math.random() * 0.7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        sway: Math.random() * Math.PI * 2,
        opacity: isSpirit ? 0.42 + Math.random() * 0.32 : (isHanami ? 0.4 + Math.random() * 0.38 : 0.3 + Math.random() * 0.34),
        isSpirit,
        isHanami
      };
    }

    function seedParticles(season) {
      petals.length = 0;
      for (let i = 0; i < petalCount; i++) {
        petals.push(createParticle(season, true));
      }
    }
    seedParticles(activeSeason);

    function spawnBurst(x, y) {
      if (!petalsEnabled || canvas.hidden) return;
      for (let i = 0; i < 8; i++) {
        const dir = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.5;
        const speed = 1.1 + Math.random() * 1.9;
        bursts.push({
          season: activeSeason,
          x,
          y,
          vx: Math.cos(dir) * speed,
          vy: Math.sin(dir) * speed - 0.4,
          size: i % 3 === 0 ? 2.4 + Math.random() * 1.8 : 4.2 + Math.random() * 3.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
          isSpirit: i % 3 === 0,
          isAlt: i % 2 === 0
        });
      }
    }

    function drawMapleLeaf(size) {
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.28, -size * 0.38);
      ctx.lineTo(size * 0.92, -size * 0.42);
      ctx.lineTo(size * 0.45, size * 0.05);
      ctx.lineTo(size * 0.72, size * 0.62);
      ctx.lineTo(0, size * 0.36);
      ctx.lineTo(-size * 0.72, size * 0.62);
      ctx.lineTo(-size * 0.45, size * 0.05);
      ctx.lineTo(-size * 0.92, -size * 0.42);
      ctx.lineTo(-size * 0.28, -size * 0.38);
      ctx.closePath();
      ctx.fill();
    }

    function drawGinkgoLeaf(size) {
      ctx.beginPath();
      ctx.moveTo(0, size * 0.85);
      ctx.quadraticCurveTo(size * 0.95, 0, size * 0.68, -size * 0.72);
      ctx.quadraticCurveTo(size * 0.22, -size * 0.52, 0, -size * 0.82);
      ctx.quadraticCurveTo(-size * 0.22, -size * 0.52, -size * 0.68, -size * 0.72);
      ctx.quadraticCurveTo(-size * 0.95, 0, 0, size * 0.85);
      ctx.fill();
    }

    function drawCrystal(size) {
      if (typeof ctx.stroke !== "function" || typeof ctx.lineTo !== "function") {
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI / 3) * k;
        const dx = Math.cos(a) * size;
        const dy = Math.sin(a) * size;
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
      }
      ctx.stroke();
    }

    function drawParticle(p, isDark, alphaOverride) {
      const season = p.season || activeSeason;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle || 0);

      if (season === "summer") {
        const pulse = typeof p.pulse === "number" ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.pulse)) : 1;
        const baseAlpha = alphaOverride !== undefined ? alphaOverride : p.opacity * pulse;
        const coreColor = p.isAlt
          ? (isDark ? "#82e4cb" : "#18967c")
          : (isDark ? "#d9ff7a" : "#73b828");
        ctx.globalAlpha = Math.max(0, baseAlpha * 0.26);
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = coreColor;
        ctx.fill();
        ctx.globalAlpha = Math.max(0, baseAlpha);
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = coreColor;
        ctx.fill();
        ctx.restore();
        return;
      }

      ctx.globalAlpha = alphaOverride !== undefined ? alphaOverride : p.opacity;

      if (season === "autumn") {
        if (p.isAlt) {
          ctx.fillStyle = isDark ? "#f2c15a" : "#c9881c";
          drawGinkgoLeaf(p.size);
        } else {
          ctx.fillStyle = isDark ? "#e86f51" : "#c9462b";
          drawMapleLeaf(p.size);
        }
        ctx.restore();
        return;
      }

      if (season === "winter") {
        if (p.holidayAccent === "gold_star") {
          ctx.fillStyle = isDark ? "#f6d887" : "#c89020";
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.16, -s * 0.16, s, 0);
          ctx.quadraticCurveTo(s * 0.16, s * 0.16, 0, s);
          ctx.quadraticCurveTo(-s * 0.16, s * 0.16, -s, 0);
          ctx.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          return;
        }
        if (p.holidayAccent === "plum") {
          ctx.fillStyle = isDark ? "#f28b9c" : "#c63c54";
          const r = p.size * 0.44;
          for (let k = 0; k < 5; k++) {
            const a = (Math.PI * 2 * k) / 5;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, r * 0.72, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = isDark ? "#fbe094" : "#d89c24";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return;
        }
        const snowColor = p.isAlt
          ? (isDark ? "#addaff" : "#4b86c4")
          : (isDark ? "#eef6ff" : "#6ca2d8");
        ctx.fillStyle = snowColor;
        ctx.strokeStyle = snowColor;
        if (p.isAlt) {
          drawCrystal(p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      // spring
      if (p.isSpirit) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? "#9ec5f8" : "#5e92db";
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.5, p.size * 0.7, p.size * 0.8, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.85, -p.size * 0.5, 0, -p.size);
        ctx.fillStyle = isDark ? "#f6b2ce" : "#e57aa6";
        ctx.fill();
      }
      ctx.restore();
    }

    function stopLoop() {
      if (rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
      rafId = null;
      lastFrameTime = null;
    }

    function animate(ts) {
      // Overlay observers cancel the pending frame when a dialog opens.
      if (!shouldRun(!observeOverlays)) {
        rafId = null;
        lastFrameTime = null;
        return;
      }

      if (typeof ts === "number" && lastFrameTime !== null) {
        const elapsed = ts - lastFrameTime;
        if (elapsed < minFrameInterval * 0.9) {
          rafId = requestAnimationFrame(animate);
          return;
        }
      }

      const stepScale = (typeof ts === "number" && lastFrameTime !== null)
        ? Math.min(2.5, Math.max(0.5, (ts - lastFrameTime) / 16.6667))
        : 1;
      if (typeof ts === "number") {
        lastFrameTime = ts;
      }

      ctx.clearRect(0, 0, width, height);
      const isDark = root.getAttribute("data-theme") !== "light";

      const reverse = root.hasAttribute("data-rewind");
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += (p.season === "autumn" ? 0.024 : 0.015) * stepScale;
        if (typeof p.pulse === "number") {
          p.pulse += (p.pulseSpeed || 0.025) * stepScale;
        }
        const swayAmp = p.season === "autumn" ? 0.65 : (p.season === "summer" ? 0.45 : 0.35);
        p.y += p.speedY * stepScale * (reverse ? -3 : 1);
        if (reverse && (p.y < -28 || p.y > height + 28)) p.y = p.speedY > 0 ? height + 20 : -20;
        p.x += (p.speedX + Math.sin(p.sway) * swayAmp) * stepScale;
        p.angle += p.spin * stepScale;

        const outOfBounds = p.season === "summer"
          ? (p.y < -28 || p.x < -30 || p.x > width + 30)
          : (p.y > height + 28 || p.x < -30 || p.x > width + 30);

        if (outOfBounds) {
          petals[i] = createParticle(activeSeason, false);
          continue;
        }

        drawParticle(p, isDark);
      }

      const burstDrag = Math.pow(0.985, stepScale);
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx * stepScale;
        b.y += b.vy * stepScale;
        b.vy += (b.season === "summer" ? -0.015 : 0.035) * stepScale;
        b.vx *= burstDrag;
        b.angle += b.spin * stepScale;
        b.life -= b.decay * stepScale;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        drawParticle(b, isDark, Math.max(0, b.life * 0.85));
      }

      rafId = requestAnimationFrame(animate);
    }

    function startLoop() {
      if (rafId !== null || !shouldRun()) return;
      rafId = requestAnimationFrame(animate);
    }

    function syncOverlayPause() {
      if (!shouldRun()) stopLoop();
      else if (rafId === null) rafId = requestAnimationFrame(animate);
    }

    // Popover & Button UI
    let popoverEl = null;
    let effectsSwitchEl = null;
    let menuWrapEl = null;

    function updateButtonIcon() {
      if (!petalsBtn) return;
      petalsBtn.classList.toggle("is-off", !petalsEnabled);
      petalsBtn.setAttribute("aria-pressed", String(petalsEnabled));
      const lang = getDocLang();
      const copy = POPOVER_COPY[lang] || POPOVER_COPY.en;
      petalsBtn.setAttribute("aria-label", copy.buttonLabel);
      petalsBtn.title = copy.buttonLabel;
      petalsBtn.textContent = "";
      petalsBtn.appendChild(createIconSvg(activeSeason, 18));
    }

    function renderPopoverContent() {
      if (!popoverEl) return;
      const lang = getDocLang();
      const copy = POPOVER_COPY[lang] || POPOVER_COPY.en;
      const state = getSeasonState();
      const autoSeason = getAutoSeason();
      const autoLabel = (SEASON_META[autoSeason] && SEASON_META[autoSeason].short[lang]) || autoSeason;

      popoverEl.textContent = "";

      const title = document.createElement("div");
      title.className = "season-popover-title";
      title.textContent = copy.title;
      popoverEl.appendChild(title);

      const list = document.createElement("div");
      list.className = "season-option-list";
      list.setAttribute("role", "radiogroup");
      list.setAttribute("aria-label", copy.title);

      const options = ["auto", ...SEASONS];
      for (const opt of options) {
        const isActive = opt === "auto"
          ? state.mode === "auto"
          : (state.mode === "manual" && state.season === opt);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `season-option${isActive ? " is-active" : ""}`;
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", String(isActive));
        btn.dataset.seasonOption = opt;

        const main = document.createElement("span");
        main.className = "season-option-main";

        const iconWrap = document.createElement("span");
        iconWrap.className = "season-option-icon";
        iconWrap.appendChild(createIconSvg(opt, 15));

        const label = document.createElement("span");
        label.textContent = opt === "auto" ? copy.auto : ((SEASON_META[opt] && SEASON_META[opt][lang]) || opt);

        main.append(iconWrap, label);
        btn.appendChild(main);

        if (opt === "auto") {
          const tag = document.createElement("span");
          tag.className = "season-auto-tag";
          tag.textContent = autoLabel;
          btn.appendChild(tag);
        }

        btn.addEventListener("click", () => {
          setSeason(opt);
        });

        list.appendChild(btn);
      }
      popoverEl.appendChild(list);

      const divider = document.createElement("div");
      divider.className = "season-divider";
      popoverEl.appendChild(divider);

      const row = document.createElement("div");
      row.className = "season-effects-row";

      const rowLabel = document.createElement("span");
      rowLabel.textContent = copy.effects;

      effectsSwitchEl = document.createElement("button");
      effectsSwitchEl.id = "effects-toggle";
      effectsSwitchEl.type = "button";
      effectsSwitchEl.className = "season-switch";
      effectsSwitchEl.setAttribute("role", "switch");
      effectsSwitchEl.setAttribute("aria-checked", String(petalsEnabled));
      effectsSwitchEl.textContent = petalsEnabled ? copy.on : copy.off;
      effectsSwitchEl.addEventListener("click", () => {
        petalsEnabled = !petalsEnabled;
        setStorage(PETALS_STORAGE_KEY, petalsEnabled ? "on" : "off");
        syncPetalState();
        if (typeof onToggle === "function") onToggle(petalsEnabled);
      });

      row.append(rowLabel, effectsSwitchEl);
      popoverEl.appendChild(row);
    }

    function openPopover() {
      if (!popoverEl || !petalsBtn) return;
      renderPopoverContent();
      popoverEl.hidden = false;
      petalsBtn.setAttribute("aria-expanded", "true");
    }

    function closePopover() {
      if (!popoverEl || !petalsBtn) return;
      popoverEl.hidden = true;
      petalsBtn.setAttribute("aria-expanded", "false");
    }

    function syncPetalState() {
      resize();
      canvas.classList.toggle("is-hidden", !petalsEnabled);
      updateButtonIcon();
      if (effectsSwitchEl) {
        const copy = POPOVER_COPY[getDocLang()] || POPOVER_COPY.en;
        effectsSwitchEl.setAttribute("aria-checked", String(petalsEnabled));
        effectsSwitchEl.textContent = petalsEnabled ? copy.on : copy.off;
      }
      if (petalsEnabled) startLoop();
      else stopLoop();
    }

    if (petalsBtn && petalsBtn.parentNode) {
      if (petalsBtn.parentNode.classList && petalsBtn.parentNode.classList.contains("season-menu-wrap")) {
        menuWrapEl = petalsBtn.parentNode;
      } else {
        menuWrapEl = document.createElement("div");
        menuWrapEl.className = "season-menu-wrap";
        petalsBtn.parentNode.insertBefore(menuWrapEl, petalsBtn);
        menuWrapEl.appendChild(petalsBtn);
      }

      petalsBtn.setAttribute("aria-haspopup", "dialog");
      petalsBtn.setAttribute("aria-expanded", "false");

      popoverEl = document.getElementById("season-popover");
      if (!popoverEl) {
        popoverEl = document.createElement("div");
        popoverEl.id = "season-popover";
        popoverEl.className = "season-popover";
        popoverEl.setAttribute("role", "dialog");
        popoverEl.hidden = true;
        menuWrapEl.appendChild(popoverEl);
      }

      petalsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (popoverEl.hidden) openPopover();
        else closePopover();
      });

      document.addEventListener("click", (e) => {
        if (!popoverEl || popoverEl.hidden) return;
        if (menuWrapEl && menuWrapEl.contains(e.target)) return;
        closePopover();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && popoverEl && !popoverEl.hidden) {
          closePopover();
          petalsBtn.focus();
        }
      });

      if (typeof MutationObserver === "function") {
        const obs = new MutationObserver(() => {
          updateButtonIcon();
          if (popoverEl && !popoverEl.hidden) {
            renderPopoverContent();
          }
        });
        obs.observe(root, { attributes: true, attributeFilter: ["lang", "data-theme"] });
      }
    }

    document.addEventListener("pointerdown", (e) => {
      if (!shouldRun()) return;
      if (e.target && e.target.closest) {
        if (e.target.closest("#season-popover, .season-menu-wrap")) return;
        if (e.target.closest(ignoreSelector)) return;
      }
      spawnBurst(e.clientX, e.clientY);
    });

    document.addEventListener("visibilitychange", () => {
      syncOverlayPause();
    });

    if (observeOverlays) {
      const watchedOverlays = new WeakSet();
      const overlayAttrObs = new MutationObserver(() => {
        syncOverlayPause();
      });
      const watchOverlayEl = (el) => {
        if (!el || el.nodeType !== 1 || watchedOverlays.has(el)) return;
        if (el.matches && el.matches(WATCHED_OVERLAY_SELECTOR)) {
          watchedOverlays.add(el);
          overlayAttrObs.observe(el, { attributes: true, attributeFilter: ["hidden", "open"] });
        }
      };

      document.querySelectorAll(WATCHED_OVERLAY_SELECTOR).forEach(watchOverlayEl);

      const rootObs = new MutationObserver(() => {
        syncOverlayPause();
      });
      rootObs.observe(root, { attributes: true, attributeFilter: ["class"] });

      if (document.body) {
        const bodyObs = new MutationObserver((mutations) => {
          for (const m of mutations) {
            if (m.type === "childList") {
              m.addedNodes.forEach(watchOverlayEl);
            }
          }
          syncOverlayPause();
        });
        bodyObs.observe(document.body, { childList: true, attributes: true, attributeFilter: ["class"] });
      }
    }

    window.addEventListener("saigyouji:season-change", (e) => {
      const detail = (e && e.detail) || getSeasonState();
      const nextSeason = isValidSeason(detail.season) ? detail.season : getSeasonState().season;
      activeState = { season: nextSeason, mode: detail.mode === "manual" ? "manual" : "auto" };
      activeSeason = nextSeason;
      seedParticles(activeSeason);
      updateButtonIcon();
      if (popoverEl && !popoverEl.hidden) {
        renderPopoverContent();
      }
      if (typeof onSeasonChange === "function") {
        onSeasonChange(activeState);
      }
    });

    window.addEventListener("saigyouji:sakura-storm", () => {
      if (isReducedMotion()) return;
      if (!petalsEnabled) {
        petalsEnabled = true;
        setStorage(PETALS_STORAGE_KEY, "on");
        syncPetalState();
      }
      for (let i = 0; i < 42; i++) {
        bursts.push({
          season: activeSeason,
          x: Math.random() * width,
          y: activeSeason === "summer" ? height + 10 + Math.random() * 80 : -10 - Math.random() * 140,
          vx: -1.4 + Math.random() * 2.8,
          vy: activeSeason === "summer" ? -(1.4 + Math.random() * 2.0) : (1.6 + Math.random() * 2.4),
          size: i % 4 === 0 ? 2.6 + Math.random() * 2 : 5.2 + Math.random() * 4.2,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.14,
          life: 1.45,
          decay: 0.006 + Math.random() * 0.005,
          isSpirit: i % 4 === 0,
          isAlt: i % 2 === 0
        });
      }
      startLoop();
    });

    syncPetalState();

    return {
      isEnabled: () => petalsEnabled,
      isRunning: () => rafId !== null,
      isPausedByOverlay: isOverlayOpen,
      getTargetFps: () => effectiveFps,
      syncOverlayPause,
      getSeason: () => activeSeason,
      setEnabled: (next) => {
        petalsEnabled = Boolean(next);
        setStorage(PETALS_STORAGE_KEY, petalsEnabled ? "on" : "off");
        syncPetalState();
      },
      stop: stopLoop
    };
  }

  function setParticlePreset(preset) {
    activeParticlePreset = typeof preset === "string" && preset ? preset : "none";
  }

  function saveDataMode() {
    const nav = rootScope.navigator;
    const connection = nav?.connection;
    return nav?.onLine === false || !!connection?.saveData ||
      ["slow-2g", "2g", "3g"].includes(connection?.effectiveType);
  }

  function imageCopy() {
    const [failed, offline, retry, deferred] = {
      zh: ["图片加载失败", "当前离线，联网后再试", "重试原图", "点击加载预览"],
      en: ["Image unavailable", "Offline. Reconnect to load the image.", "Retry original", "Load preview"],
      ja: ["画像を読み込めません", "オフラインです。接続後に再試行してください", "元画像を再試行", "プレビューを表示"]
    }[getDocLang()];
    return { failed: rootScope.navigator?.onLine === false ? offline : failed, retry, deferred };
  }

  function loadPreview(button, img, url, defer = false) {
    const hint = document.createElement("span");
    hint.className = "image-placeholder";
    function placeholder(text) {
      img.style.visibility = "hidden";
      hint.textContent = text;
      button.appendChild(hint);
    }
    img.onerror = () => placeholder(imageCopy().failed);
    if (defer) placeholder(imageCopy().deferred);
    else img.src = url;
  }

  function showLightboxImage(box, { src, thumb, alt, onFullLoad }) {
    box.querySelector(".image-recovery")?.remove();
    // Give each attempt a distinct event target, even when retrying the same URL.
    const img = document.createElement("img");
    img.id = "lightbox-img";
    img.alt = alt;
    box.querySelector("#lightbox-img").replaceWith(img);
    const current = () => img.isConnected && !box.hidden;
    img.onload = () => {
      img.onload = null;
      if (current()) onFullLoad?.();
    };
    img.onerror = () => {
      img.onload = img.onerror = null;
      if (!current()) return;
      const copy = imageCopy();
      const notice = document.createElement("div");
      notice.className = "image-recovery";
      notice.setAttribute("role", "status");
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = copy.retry;
      retry.onclick = (event) => {
        event.stopPropagation();
        box.querySelector("#lightbox-close")?.focus();
        showLightboxImage(box, { src, thumb, alt, onFullLoad });
      };
      notice.append(copy.failed, retry);
      box.querySelector("#lightbox-caption").before(notice);
      const hide = () => { img.classList.add("image-unavailable"); };
      if (thumb && thumb !== src) {
        img.onerror = hide;
        img.src = thumb;
      } else hide();
    };
    img.src = src;
  }

  const api = {
    saveDataMode, loadPreview, showLightboxImage,
    SEASONS,
    SEASON_META,
    getStorage,
    setStorage,
    getAutoSeason,
    getSeasonState,
    setSeason,
    setParticlePreset,
    createSeasonIcon: createIconSvg,
    initSakura
  };
  if (rootScope && typeof rootScope === "object") {
    rootScope.SiteCore = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
