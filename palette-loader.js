// ============================================================================
// Lightweight Command Palette / Ask / Terminal Lazy Loader
// Keeps initial page load ~41 KiB Gzip lighter; loads palette.js on demand.
// ============================================================================
(function () {
  "use strict";

  const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
  if (!isBrowser) return;

  const pad2 = (n) => String(n).padStart(2, "0");

  function formatRelativeTime(isoStr, lang = "en", nowMs = Date.now()) {
    const ts = Date.parse(isoStr);
    if (!Number.isFinite(ts)) return "";
    const diffMs = Math.max(0, nowMs - ts);
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);

    if (lang === "zh") {
      if (mins < 1) return "刚刚";
      if (mins < 60) return `约 ${mins} 分钟前`;
      if (hours < 48) return `约 ${hours} 小时前`;
      return `约 ${days} 天前`;
    }
    if (lang === "ja") {
      if (mins < 1) return "たった今";
      if (mins < 60) return `約 ${mins} 分前`;
      if (hours < 48) return `約 ${hours} 時間前`;
      return `約 ${days} 日前`;
    }
    if (mins < 1) return "just now";
    if (mins < 60) return `~${mins}m ago`;
    if (hours < 48) return `~${hours}h ago`;
    return `~${days}d ago`;
  }

  function formatDeployedTime(isoStr, lang = "en", nowMs = Date.now()) {
    const ts = Date.parse(isoStr);
    if (!Number.isFinite(ts)) return String(isoStr);
    const d = new Date(ts);
    const utcStr = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())} UTC`;
    const rel = formatRelativeTime(isoStr, lang, nowMs);
    if (lang === "zh" || lang === "ja") return `${utcStr}（${rel}）`;
    return `${utcStr} (${rel})`;
  }

  window.SaiUtil = Object.assign(window.SaiUtil || {}, {
    formatRelativeTime,
    formatDeployedTime
  });

  window.__saiPaletteLoader = true;

  function getAssetBase() {
    return window.location.protocol === "file:" ? "./" : "/";
  }

  let loadingPromise = null;
  function loadPalette() {
    if (window.__saiPalette) return Promise.resolve(window.__saiPalette);
    if (loadingPromise) return loadingPromise;
    loadingPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${getAssetBase()}palette.js?v=22c4d2e0793b51fd`;
      script.defer = true;
      script.onload = () => {
        loadingPromise = null;
        resolve(window.__saiPalette || null);
      };
      script.onerror = () => {
        loadingPromise = null;
        script.remove();
        reject(new Error("Failed to load palette.js"));
      };
      document.head.appendChild(script);
    });
    return loadingPromise;
  }

  function invoke(method) {
    const coldStart = !window.__saiPalette && !loadingPromise && method !== "openAskModal"
      ? window.performance?.now() : undefined;
    loadPalette()
      .then((api) => {
        if (!api || typeof api[method] !== "function") return;
        api[method]();
        if (coldStart !== undefined) window.performance?.measure("site-search:open", { start: coldStart });
      })
      .catch(() => {});
  }

  // Footer discoverability button (⌘ K on Apple, Ctrl K elsewhere)
  const triggerBtn = document.getElementById("cmd-trigger");
  if (triggerBtn) {
    const kbdEl = triggerBtn.querySelector(".footer-kbd");
    if (kbdEl) {
      const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
      kbdEl.textContent = isApple ? "⌘ K" : "Ctrl K";
    }
    triggerBtn.addEventListener("click", () => invoke("openPalette"));
  }

  // Global keyboard shortcuts: Ctrl+K / Cmd+K or `/`
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (window.__saiPalette && window.__saiPalette.isSubmodalOpen && window.__saiPalette.isSubmodalOpen()) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      invoke("togglePalette");
      return;
    }

    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = ((e.target && e.target.tagName) || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      invoke("openPalette");
    }
  });

  // Direct #ask hash entry on any page
  function checkAskHash() {
    if (window.location.hash === "#ask") {
      invoke("openAskModal");
      if (history.replaceState) {
        try {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        } catch {}
      }
    }
  }
  checkAskHash();
  window.addEventListener("hashchange", checkAskHash);

  // Avatar 7-tap developer mode & 5-tap rhythm gesture
  const avatar = document.getElementById("profile-avatar");
  if (avatar) {
    avatar.setAttribute("tabindex", "0");
    avatar.setAttribute("role", "button");
    avatar.style.cursor = "pointer";

    const DEV_KEY = "saigyouji-dev";
    const taps = [];
    const maxBeatMs = 560;
    const tolerance = 0.2;
    let tapCount = 0;
    let tapResetTimer = null;
    let devHintTimer = null;

    const getLang = () => {
      const l = (document.documentElement.lang || "en").toLowerCase();
      if (l.startsWith("zh")) return "zh";
      if (l.startsWith("ja")) return "ja";
      return "en";
    };

    const COPY = {
      en: {
        devAlready: "Developer mode is already enabled",
        devOn: "Developer mode enabled · Try Ctrl K → Terminal",
        tapRemaining: (n) => `${n} more step${n > 1 ? "s" : ""} to become a developer`
      },
      zh: {
        devAlready: "开发者模式已开启",
        devOn: "已开启开发者模式 · 按 Ctrl K 打开终端",
        tapRemaining: (n) => `再点击 ${n} 次即可开启开发者模式`
      },
      ja: {
        devAlready: "開発者モードは有効です",
        devOn: "開発者モードを有効にしました · Ctrl K でターミナルへ",
        tapRemaining: (n) => `あと ${n} 回タップで開発者モードを有効化`
      }
    };

    function notify(msg) {
      if (window.SaiUtil && typeof window.SaiUtil.showToast === "function") {
        window.SaiUtil.showToast(msg);
        return;
      }
      const el = document.getElementById("toast");
      if (el) {
        el.textContent = msg;
        el.classList.add("is-visible");
        clearTimeout(el.__t);
        el.__t = setTimeout(() => el.classList.remove("is-visible"), 2200);
      }
    }

    function matchesAvatarRhythm() {
      if (taps.length < 4) return false;
      const beat = (taps[2] - taps[0]) / 2;
      if (beat < 180 || beat > maxBeatMs) return false;
      for (let i = 1; i < taps.length; i += 1) {
        const expected = i <= 2 ? beat : beat / 2;
        if (Math.abs(taps[i] - taps[i - 1] - expected) > expected * tolerance) return false;
      }
      return true;
    }

    function resetTaps() {
      clearTimeout(tapResetTimer);
      clearTimeout(devHintTimer);
      tapCount = 0;
      taps.length = 0;
    }

    function handleAvatarTap() {
      const copy = COPY[getLang()] || COPY.en;
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] >= 2000) resetTaps();
      taps.push(now);
      if (taps.length > 5) taps.shift();
      clearTimeout(tapResetTimer);
      tapResetTimer = setTimeout(resetTaps, 2000);

      const matchesRhythm = matchesAvatarRhythm();
      if (taps.length === 5 && matchesRhythm && window.SaigyoujiAchievements) {
        resetTaps();
        window.SaigyoujiAchievements.track("avatar_rhythm");
        return;
      }
      if (window.SiteCore?.getStorage?.(DEV_KEY) === "1") {
        clearTimeout(devHintTimer);
        devHintTimer = setTimeout(() => notify(copy.devAlready), maxBeatMs * (1 + tolerance) + 50);
        return;
      }
      tapCount += 1;
      if (tapCount >= 7) {
        resetTaps();
        window.SiteCore?.setStorage?.(DEV_KEY, "1");
        window.SaigyoujiAchievements?.track("dev_unlock");
        notify(copy.devOn);
      } else if (tapCount >= 4 && !matchesRhythm) {
        notify(copy.tapRemaining(7 - tapCount));
      }
    }

    avatar.addEventListener("click", handleAvatarTap);
    avatar.addEventListener("keydown", (e) => {
      if (e.repeat || e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleAvatarTap();
      }
    });
  }
})();
