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
    vrchat: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 3v-3H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M8.5 10.5l2 4 2-4"/><path d="M15 10.5h1.5a1.5 1.5 0 0 1 0 3H15v-3z"/></svg>`,
    github: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>`,
    bilibili: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="12" rx="3"/><path d="M8 4l2.5 3M16 4l-2.5 3"/><path d="M9 12v2M15 12v2"/></svg>`,
    steam: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="9" r="3"/><circle cx="7" cy="16" r="2.5"/><path d="M9.1 14.7L12.7 11"/><path d="M2.5 13.5l2.5 1.4"/><circle cx="12" cy="12" r="9.5"/></svg>`,
    discord: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 15.5c2 1 5 1 7 0"/><circle cx="9.5" cy="12" r="1" fill="currentColor"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/><path d="M7 6.5c3-1 7-1 10 0l2 3.5c.8 3 .5 6-.5 8.5-2 1-4 1.5-4 1.5l-1-1.5c-1 .2-2 .2-3 0L9.5 20s-2-.5-4-1.5c-1-2.5-1.3-5.5-.5-8.5L7 6.5z"/></svg>`,
    twitter: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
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
    if (el && val !== undefined) el.textContent = val;
  };

  // Detect initial language: saved choice -> browser language -> defaultLang
  function detectInitialLang() {
    const saved = localStorage.getItem("saigyouji-lang");
    if (saved && i18nMap[saved]) return saved;

    const browserLang = (navigator.language || "").toLowerCase();
    if (browserLang.startsWith("zh") && i18nMap.zh) return "zh";
    if (browserLang.startsWith("ja") && i18nMap.ja) return "ja";

    return i18nMap[cfg.defaultLang] ? cfg.defaultLang : supportedLangs[0] || "en";
  }

  let currentLang = detectInitialLang();
  let quoteIndex = 0;

  function getLocale() {
    return i18nMap[currentLang] || i18nMap.en || {};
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

  function renderQuote() {
    const loc = getLocale();
    const quotes = Array.isArray(loc.quotes) && loc.quotes.length > 0 ? loc.quotes : [];
    if (!quotes.length) return;
    const q = quotes[quoteIndex % quotes.length];
    const dash = currentLang === "zh" ? "——" : "—";
    setText("quote-text", `“${q.text}”`);
    setText("quote-source", `${dash} ${q.source}`);
  }

  function renderLocalizedContent() {
    const loc = getLocale();
    const ui = loc.ui || {};

    document.documentElement.lang = loc.htmlLang || currentLang;
    if (loc.siteTitle) document.title = loc.siteTitle;
    if (avatarEl) avatarEl.alt = `${loc.name || "Saigyouji"} Avatar`;

    setText("profile-name", loc.name);
    setText("profile-subtitle", loc.subtitle);
    setText("profile-status", loc.statusText);
    setText("profile-bio", loc.bio);
    setText("languages-label", loc.languagesLabel || "Languages:");
    setText("languages-value", cfg.languagesText || "中文 · EN · 日本語");
    setText("clock-tz", `${cfg.timezoneLabel || "UTC+9"} · ${loc.clockTzSuffix || "Local"}`);
    setText("bgm-title", loc.bgmTitle || "Hakugyokurou Music Box");
    setText("bgm-artist", loc.bgmArtist || "Ambient Sakura Chimes");
    setText("links-title", loc.linksTitle);
    setText("quote-refresh", loc.shuffleBtn);
    setText("gallery-title", loc.galleryTitle);

    if (petalsBtn && ui.petalsTitle) petalsBtn.title = ui.petalsTitle;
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
            lightboxImg.src = imgSrc;
            lightboxImg.alt = item.title || "";
            if (lightboxCaption) lightboxCaption.textContent = `${item.title} · ${item.caption}`;
            lightbox.hidden = false;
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
      localStorage.setItem("saigyouji-lang", currentLang);
      renderLocalizedContent();
      showToast((getLocale().ui || {}).langSwitched);
    });
  });

  // Initial render
  renderLocalizedContent();

  // Quote shuffle button
  const quoteBtn = document.getElementById("quote-refresh");
  if (quoteBtn) {
    quoteBtn.addEventListener("click", () => {
      const quotes = getLocale().quotes || [];
      if (quotes.length > 0) {
        quoteIndex = (quoteIndex + 1) % quotes.length;
        renderQuote();
        showToast((getLocale().ui || {}).quoteRefreshed);
      }
    });
  }

  // Lightbox controls
  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // Live Clock (fixed to owner's timezone in config.js)
  function updateClock() {
    const now = new Date();
    const tz = cfg.timezone || "Asia/Tokyo";
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).formatToParts(now);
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
  setInterval(updateClock, 1000);

  // Mini BGM Player (custom MP3 if configured, otherwise gentle built-in Hakugyokurou music box)
  const bgmCfg = cfg.bgm || {};
  const bgmToggle = document.getElementById("bgm-toggle");
  const bgmDisc = document.getElementById("bgm-disc");
  const bgmBars = document.getElementById("bgm-bars");
  const bgmCover = document.getElementById("bgm-cover");
  const bgmVolume = document.getElementById("bgm-volume");
  if (bgmCover && bgmCfg.cover) bgmCover.src = bgmCfg.cover;

  let bgmPlaying = false;
  let audioEl = null;
  let audioCtx = null;
  let synthTimer = null;
  let masterGain = null;
  let noteStep = 0;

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
    if (bgmToggle) bgmToggle.classList.toggle("is-playing", playing);
    if (bgmDisc) bgmDisc.classList.toggle("is-playing", playing);
    if (bgmBars) bgmBars.classList.toggle("is-playing", playing);
  }

  function startBgm() {
    const vol = bgmVolume ? parseFloat(bgmVolume.value) : 0.45;
    if (bgmCfg.audioUrl) {
      if (!audioEl) {
        audioEl = new Audio(encodeURI(bgmCfg.audioUrl));
        audioEl.loop = true;
      }
      audioEl.volume = vol;
      audioEl.play().then(() => {
        setBgmVisual(true);
        showToast((getLocale().ui || {}).bgmPlay);
      }).catch(() => {
        showToast("Audio playback blocked by browser");
      });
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
    }
  }

  function stopBgm() {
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
      if (audioEl) audioEl.volume = vol;
      if (masterGain && audioCtx) {
        masterGain.gain.setValueAtTime(vol * 0.6, audioCtx.currentTime);
      }
    });
  }

  // Theme Toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("saigyouji-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("saigyouji-theme", next);
      const ui = getLocale().ui || {};
      showToast(next === "dark" ? ui.themeDark : ui.themeLight);
    });
  }

  // Lightweight Falling Sakura Petals & Spirit Motes Canvas
  const canvas = document.getElementById("sakura-canvas");
  let petalsEnabled = localStorage.getItem("saigyouji-petals") !== "off";

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const PETAL_COUNT = 22;
    const petals = [];
    const bursts = [];

    function spawnBurst(x, y) {
      if (!petalsEnabled) return;
      for (let i = 0; i < 8; i++) {
        const dir = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.5;
        const speed = 1.1 + Math.random() * 1.9;
        bursts.push({
          x,
          y,
          vx: Math.cos(dir) * speed,
          vy: Math.sin(dir) * speed - 0.4,
          size: i % 3 === 0 ? 2.4 + Math.random() * 1.8 : 4.2 + Math.random() * 3.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
          isSpirit: i % 3 === 0
        });
      }
    }

    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, input")) return;
      spawnBurst(e.clientX, e.clientY);
    });

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function createPetal(initial = false) {
      const isSpirit = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20,
        size: isSpirit ? 2.2 + Math.random() * 2.2 : 5 + Math.random() * 5.5,
        speedY: isSpirit ? 0.25 + Math.random() * 0.45 : 0.45 + Math.random() * 0.75,
        speedX: -0.35 + Math.random() * 0.7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        sway: Math.random() * Math.PI * 2,
        opacity: isSpirit ? 0.45 + Math.random() * 0.35 : 0.32 + Math.random() * 0.36,
        isSpirit
      };
    }

    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push(createPetal(true));
    }

    function syncPetalState() {
      canvas.classList.toggle("is-hidden", !petalsEnabled);
      if (petalsBtn) petalsBtn.classList.toggle("is-off", !petalsEnabled);
    }
    syncPetalState();

    if (petalsBtn) {
      petalsBtn.addEventListener("click", () => {
        petalsEnabled = !petalsEnabled;
        localStorage.setItem("saigyouji-petals", petalsEnabled ? "on" : "off");
        syncPetalState();
        const ui = getLocale().ui || {};
        showToast(petalsEnabled ? ui.petalsOn : ui.petalsOff);
      });
    }

    function animate() {
      if (petalsEnabled) {
        ctx.clearRect(0, 0, width, height);
        const isDark = root.getAttribute("data-theme") !== "light";

        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.sway += 0.015;
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(p.sway) * 0.35;
          p.angle += p.spin;

          if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
            petals[i] = createPetal(false);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.opacity;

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

        // Render click-burst sakura petals & spirit motes
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.035;
          b.vx *= 0.985;
          b.angle += b.spin;
          b.life -= b.decay;

          if (b.life <= 0) {
            bursts.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          ctx.globalAlpha = Math.max(0, b.life * 0.85);

          if (b.isSpirit) {
            ctx.beginPath();
            ctx.arc(0, 0, b.size, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? "#a9ceff" : "#5a8fd9";
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -b.size);
            ctx.bezierCurveTo(b.size * 0.85, -b.size * 0.5, b.size * 0.7, b.size * 0.8, 0, b.size);
            ctx.bezierCurveTo(-b.size * 0.7, b.size * 0.8, -b.size * 0.85, -b.size * 0.5, 0, -b.size);
            ctx.fillStyle = isDark ? "#f9bdd6" : "#e372a1";
            ctx.fill();
          }
          ctx.restore();
        }
      }
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
})();
