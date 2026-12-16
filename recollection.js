// ============================================================================
// Recollection of Hakugyokurou — Lazy-Loaded Night Sakura Ending & Music Box
// Letter body is delivered at runtime by Cloudflare Worker (saigyouji-api)
// after verifying 5 signed fragment receipts. Zero plaintext letter in repo.
// ============================================================================

(function (rootScope) {
  "use strict";

  const GEM_COLORS = ["#f5a9c7", "#7ec8f2", "#c3a1ee", "#f0be6e", "#e2e0f7"];
  const SIX_COLORS = ["#f5a9c7", "#7ec8f2", "#c3a1ee", "#f0be6e", "#e2e0f7", "#ffffff"];

  const UI_CHROME = {
    zh: {
      introSub: "五片记忆碎片",
      introLine1: "还有一片记忆，未曾被记录。",
      introLine2: "那便是，你来到这里的这一天。",
      titleLoc: "白玉楼的记忆",
      skip: "跳过动画",
      mute: "静音",
      unmute: "开启音乐",
      returnBtn: "返回庭院",
      closeLabel: "关闭白玉楼的记忆",
      loadingMsg: "正在唤醒沉睡的记忆……",
      offlineMsg: "暂时无法连接记忆档案库，请检查网络后重试。",
      retryBtn: "重新连接",
      previewFallback: {
        salutation: "本地预览模式",
        paragraphs: [
          "正式信件保存在非公开的 Cloudflare KV 中，公开仓库不包含正文。",
          "在本地创建 recollection-preview.local.js（已加入 .gitignore）即可预览完整信件。"
        ],
        signature: "—— UUZ"
      }
    },
    en: {
      introSub: "Recollection of Hakugyokurou",
      introLine1: "One fragment of memory has yet to be recorded.",
      introLine2: "It is the day you arrived here.",
      titleLoc: "Memories of the Courtyard",
      skip: "Skip",
      mute: "Mute",
      unmute: "Unmute",
      returnBtn: "Return to Courtyard",
      closeLabel: "Close Recollection of Hakugyokurou",
      loadingMsg: "Restoring scattered memories…",
      offlineMsg: "Unable to reach the Memory Archive right now. Please check your connection and try again.",
      retryBtn: "Try again",
      previewFallback: {
        salutation: "Local Preview Mode",
        paragraphs: [
          "The letter body is stored privately in Cloudflare KV and omitted from the public repository.",
          "Place a gitignored recollection-preview.local.js in the root folder to preview the full text locally."
        ],
        signature: "— UUZ"
      }
    },
    ja: {
      introSub: "五つの記憶のかけら",
      introLine1: "もうひとつ、まだ記されていない記憶がある。",
      introLine2: "それは、あなたがここへ訪れた今日という日。",
      titleLoc: "白玉楼の記憶",
      skip: "スキップ",
      mute: "ミュート",
      unmute: "音楽を再生",
      returnBtn: "庭園へ戻る",
      closeLabel: "白玉楼の記憶を閉じる",
      loadingMsg: "眠っていた記憶を呼び起こしています……",
      offlineMsg: "現在、記憶アーカイブに接続できません。通信環境をご確認のうえ再度お試しください。",
      retryBtn: "再試行",
      previewFallback: {
        salutation: "ローカルプレビューモード",
        paragraphs: [
          "手紙の本文は非公開の Cloudflare KV に保管されており、公開リポジトリには含まれません。",
          ".gitignore 対象の recollection-preview.local.js を配置するとローカルで全文をプレビューできます。"
        ],
        signature: "—— UUZ"
      }
    }
  };

  // Gentle 72 BPM original music-box & felt-piano arrangement echoing Moonlit Steps
  function createRecollectionAudio(schedule) {
    const AudioCtx = rootScope.AudioContext || rootScope.webkitAudioContext;
    if (!AudioCtx) return null;

    let ctx = null;
    let master = null;
    let muted = false;
    let step = 0;

    const MELODY = [
      69, 0, 72, 0, 74, 0, 72, 69,   67, 0, 69, 0, 65, 0, 0, 0,
      62, 0, 65, 0, 69, 0, 67, 65,   64, 0, 67, 0, 69, 0, 0, 0,
      74, 0, 76, 0, 77, 0, 76, 74,   72, 0, 69, 0, 67, 0, 0, 0,
      65, 0, 67, 0, 69, 0, 67, 64,   62, 0, 0, 0, 69, 0, 0, 0
    ];
    const CHORDS = {
      0: [50, 57, 62],
      8: [48, 55, 60],
      16: [46, 53, 58],
      24: [45, 52, 57],
      32: [46, 53, 62],
      40: [48, 55, 64],
      48: [45, 52, 60],
      56: [50, 57, 62]
    };

    const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function playChime(midi, now) {
      if (!ctx || !master) return;
      const freq = midiToFreq(midi);
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const env = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      over.type = "triangle";
      over.frequency.setValueAtTime(freq * 2, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.16, now + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      overGain.gain.setValueAtTime(0.025, now);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

      osc.connect(env);
      over.connect(overGain);
      overGain.connect(env);
      env.connect(master);

      osc.start(now);
      over.start(now);
      osc.stop(now + 2.5);
      over.stop(now + 0.75);
    }

    function playPadChord(notes, now) {
      if (!ctx || !master) return;
      for (const midi of notes) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(midiToFreq(midi), now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.032, now + 0.65);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
        osc.connect(env);
        env.connect(master);
        osc.start(now);
        osc.stop(now + 3.5);
      }
    }

    function tick() {
      if (!ctx || !master) return;
      schedule(tick, 417, true);
      if (muted) return;
      const now = ctx.currentTime + 0.02;
      const idx = step % MELODY.length;
      if (CHORDS[idx]) playPadChord(CHORDS[idx], now);
      if (MELODY[idx]) playChime(MELODY[idx], now);
      step += 1;
    }

    return {
      start() {
        try {
          ctx = new AudioCtx();
          master = ctx.createGain();
          master.gain.setValueAtTime(0.55, ctx.currentTime);
          master.connect(ctx.destination);
          if (ctx.state === "suspended") ctx.resume().catch(() => {});
          step = 0;
          tick();
        } catch { /* ignore audio block */ }
      },
      setPaused(paused) {
        if (ctx) (paused ? ctx.suspend() : ctx.resume()).catch(() => {});
      },
      setMuted(flag) {
        muted = Boolean(flag);
        if (master && ctx) {
          master.gain.setTargetAtTime(muted ? 0.0001 : 0.55, ctx.currentTime, 0.08);
        }
      },
      isMuted() { return muted; },
      stop() {
        if (ctx) { ctx.close().catch(() => {}); ctx = null; master = null; }
      }
    };
  }

  function loadLocalPreviewLetter(assetBase, lang, fallback, signal) {
    if (rootScope.RECOLLECTION_PREVIEW_LETTER && rootScope.RECOLLECTION_PREVIEW_LETTER[lang]) {
      return Promise.resolve(rootScope.RECOLLECTION_PREVIEW_LETTER[lang]);
    }
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = `${assetBase || "./"}recollection-preview.local.js`;
      const cancel = () => finish(fallback);
      const timer = setTimeout(cancel, 10000);
      function finish(value) {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        script.onload = script.onerror = null;
        script.remove();
        resolve(value);
      }
      signal.addEventListener("abort", cancel, { once: true });
      script.onload = () => {
        const map = rootScope.RECOLLECTION_PREVIEW_LETTER;
        finish((map && (map[lang] || map.en)) || fallback);
      };
      script.onerror = cancel;
      document.body.appendChild(script);
    });
  }

  async function resolveLetter(options, lang, chrome, controller) {
    if (options.cachedLetter && Array.isArray(options.cachedLetter.paragraphs)) {
      return options.cachedLetter;
    }
    if (options.preview) {
      return loadLocalPreviewLetter(options.assetBase, lang, chrome.previewFallback, controller.signal);
    }
    const apiBase = options.apiBase || "https://saigyouji-status.saigyouji.workers.dev";
    const ensured = typeof options.onEnsureReceipts === "function"
      ? await options.onEnsureReceipts(controller.signal)
      : { visitorId: options.visitorId || "", receipts: options.receipts || [] };
    const fetchFn = options.fetch || rootScope.fetch;
    if (typeof fetchFn !== "function") {
      throw new Error("Fetch unavailable");
    }
    if (!ensured || controller.signal.aborted) throw new Error("Receipts unavailable");
    const timer = setTimeout(() => controller.abort(), 10000);
    let payload;
    try {
      const res = await fetchFn(`${apiBase}/recollection/letter`, {
        method: "POST", signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId: ensured.visitorId,
          lang,
          receipts: ensured.receipts
        })
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      payload = await res.json();
      if (controller.signal.aborted) throw new Error("Cancelled");
    } finally {
      clearTimeout(timer);
    }
    if (!payload || !payload.letter || !Array.isArray(payload.letter.paragraphs)) {
      throw new Error("Invalid letter payload");
    }
    if (typeof options.onCacheLetter === "function") {
      options.onCacheLetter(lang, payload.letter);
    }
    return payload.letter;
  }

  let activeCleanup = null;

  function close() {
    if (typeof activeCleanup === "function") {
      const fn = activeCleanup;
      activeCleanup = null;
      fn();
    }
  }

  function open(options = {}) {
    if (typeof document === "undefined") return;
    close();

    const lang = UI_CHROME[options.lang] ? options.lang : "en";
    const chrome = UI_CHROME[lang];
    const reduced = Boolean(rootScope.matchMedia && rootScope.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // One visible-time clock keeps captions, music steps and the letter in sync.
    const now = () => rootScope.performance.now();
    let startTime = now();
    let pausedAt = null;
    const elapsed = () => (pausedAt ?? now()) - startTime;
    const timers = new Set();
    function arm(timer) {
      timer.id = setTimeout(() => {
        if (pausedAt === null && timers.delete(timer)) timer.fn();
      }, Math.max(0, timer.due - elapsed()));
    }
    function addTimer(fn, ms, keepOnSkip = false) {
      const timer = { fn, due: elapsed() + ms, keepOnSkip };
      timers.add(timer);
      if (pausedAt === null) arm(timer);
    }
    function clearTimers(skipping = false) {
      for (const timer of timers) {
        if (skipping && timer.keepOnSkip) continue;
        clearTimeout(timer.id);
        timers.delete(timer);
      }
    }

    const bgmToggle = document.getElementById("bgm-toggle");
    const resumeBgm = Boolean(bgmToggle && bgmToggle.classList.contains("is-playing"));
    if (resumeBgm) bgmToggle.click();

    const prevFocus = document.activeElement;
    let closed = false;
    let completed = false;
    let introFinished = reduced;
    let skipped = reduced;
    let letterData = null;
    let letterRevealed = false;

    const markComplete = () => {
      if (completed || closed) return;
      completed = true;
      if (typeof options.onComplete === "function") options.onComplete();
    };

    const overlay = document.createElement("div");
    overlay.id = "recollection-overlay";
    overlay.className = "rec-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Recollection of Hakugyokurou");

    const canvas = document.createElement("canvas");
    canvas.className = "rec-canvas";
    canvas.setAttribute("aria-hidden", "true");

    const kaleidoCanvas = document.createElement("canvas");
    kaleidoCanvas.className = "rec-kaleido-canvas";
    kaleidoCanvas.setAttribute("aria-hidden", "true");

    const mountains = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    mountains.setAttribute("class", "rec-mountains");
    mountains.setAttribute("viewBox", "0 0 1440 220");
    mountains.setAttribute("preserveAspectRatio", "none");
    mountains.setAttribute("aria-hidden", "true");
    mountains.innerHTML = [
      '<path d="M0 165 Q220 92 480 140 T980 112 T1440 148 L1440 220 L0 220 Z" fill="rgba(20, 22, 52, 0.72)"/>',
      '<path d="M0 190 Q310 135 660 172 T1240 146 L1440 164 L1440 220 L0 220 Z" fill="rgba(11, 13, 30, 0.92)"/>'
    ].join("");

    const controls = document.createElement("div");
    controls.className = "rec-controls";

    const skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "rec-ctrl-btn";
    skipBtn.textContent = chrome.skip;

    const muteBtn = document.createElement("button");
    muteBtn.type = "button";
    muteBtn.className = "rec-ctrl-btn";
    muteBtn.textContent = chrome.mute;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "rec-ctrl-btn";
    closeBtn.setAttribute("aria-label", chrome.closeLabel);
    closeBtn.textContent = "×";

    controls.append(skipBtn, muteBtn, closeBtn);

    const intro = document.createElement("div");
    intro.className = "rec-intro";

    const constellation = document.createElement("div");
    constellation.className = "rec-constellation";
    const gemEls = GEM_COLORS.map((color) => {
      const span = document.createElement("span");
      span.className = "rec-intro-gem";
      span.style.setProperty("--gem-color", color);
      span.textContent = "◇";
      constellation.appendChild(span);
      return span;
    });

    const introCaption = document.createElement("div");
    introCaption.className = "rec-intro-caption";
    const introEn = document.createElement("p");
    introEn.className = "rec-intro-en";
    introEn.textContent = chrome.introLine1;
    const introSub = document.createElement("p");
    introSub.className = "rec-intro-sub";
    introSub.textContent = "";
    introCaption.append(introEn, introSub);
    intro.append(constellation, introCaption);

    const scroll = document.createElement("div");
    scroll.className = "rec-scroll";

    const main = document.createElement("div");
    main.className = "rec-main";

    const header = document.createElement("header");
    header.className = "rec-header";
    const moonWrap = document.createElement("div");
    moonWrap.className = "rec-moon-wrap";
    moonWrap.setAttribute("aria-hidden", "true");
    moonWrap.innerHTML = '<span class="rec-star rec-star--left">✧</span><div class="rec-moon"></div><span class="rec-star rec-star--right">✧</span>';

    const titleEn = document.createElement("h1");
    titleEn.className = "rec-title-en";
    titleEn.textContent = "Recollection of Hakugyokurou";

    const titleLoc = document.createElement("p");
    titleLoc.className = "rec-title-loc";
    titleLoc.textContent = chrome.titleLoc;

    const fiveGems = document.createElement("div");
    fiveGems.className = "rec-five-gems";
    fiveGems.setAttribute("aria-hidden", "true");
    for (const color of GEM_COLORS) {
      const s = document.createElement("span");
      s.style.setProperty("--gem-color", color);
      s.textContent = "◆";
      fiveGems.appendChild(s);
    }
    header.append(moonWrap, titleEn, titleLoc, fiveGems);

    const letter = document.createElement("article");
    letter.className = "rec-letter";
    const loadingP = document.createElement("p");
    loadingP.className = "rec-para is-shown";
    loadingP.textContent = chrome.loadingMsg;
    letter.appendChild(loadingP);

    const footer = document.createElement("div");
    footer.className = "rec-footer";
    const returnBtn = document.createElement("button");
    returnBtn.type = "button";
    returnBtn.className = "rec-return-btn";
    returnBtn.textContent = chrome.returnBtn;
    footer.appendChild(returnBtn);

    main.append(header, letter, footer);
    scroll.appendChild(main);

    overlay.append(canvas, mountains, kaleidoCanvas, controls, intro, scroll);
    document.body.appendChild(overlay);
    document.documentElement.classList.add("modal-open");
    document.body.classList.add("modal-open");
    const revealFrame = requestAnimationFrame(() => overlay.classList.add("is-open"));

    const audio = createRecollectionAudio(addTimer);
    if (audio) audio.start();

    let rafId = 0;
    let drawPetals;
    let lastDraw = 0;
    let nextDraw = 0;
    const ctx2d = !reduced && canvas.getContext ? canvas.getContext("2d") : null;
    const petals = [];
    const resizeCanvas = () => {
      if (!ctx2d) return;
      canvas.width = rootScope.innerWidth || 1280;
      canvas.height = rootScope.innerHeight || 720;
    };
    if (ctx2d) {
      resizeCanvas();
      for (let i = 0; i < 28; i += 1) {
        petals.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 2.2 + Math.random() * 2.8,
          vy: 0.35 + Math.random() * 0.55,
          vx: -0.25 - Math.random() * 0.35,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.02,
          alpha: 0.32 + Math.random() * 0.45
        });
      }
      const nav = rootScope.navigator;
      const lowPower = rootScope.matchMedia?.("(pointer: coarse)").matches ||
        nav?.hardwareConcurrency <= 4 || nav?.deviceMemory <= 4;
      const interval = 1000 / (lowPower ? 30 : 60);
      drawPetals = () => {
        if (closed || pausedAt !== null) return;
        rafId = requestAnimationFrame(drawPetals);
        const t = elapsed();
        if (t + 0.5 < nextDraw) return;
        // Retain fractional time on displays whose refresh isn't a multiple of 60.
        nextDraw = (Math.floor((t + 0.5) / interval) + 1) * interval;
        const dt = Math.min(100, t - lastDraw) * 0.06;
        lastDraw = t;
        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of petals) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > canvas.height + 12) { p.y = -12; p.x = Math.random() * canvas.width; }
          if (p.x < -12) p.x = canvas.width + 12;
          ctx2d.save();
          ctx2d.translate(p.x, p.y);
          ctx2d.rotate(p.rot);
          ctx2d.fillStyle = `rgba(245, 169, 199, ${p.alpha})`;
          ctx2d.beginPath();
          ctx2d.ellipse(0, 0, p.r * 1.4, p.r * 0.72, 0, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
        }
      };
      rafId = requestAnimationFrame(drawPetals);
      rootScope.addEventListener("resize", resizeCanvas);
    }

    function renderLetter(instant) {
      if (!letterData || closed) return;
      letterRevealed = true;
      letter.innerHTML = "";
      const sal = document.createElement("h2");
      sal.className = "rec-salutation";
      sal.textContent = letterData.salutation || "";
      letter.appendChild(sal);

      const paraEls = (letterData.paragraphs || []).map((text) => {
        const p = document.createElement("p");
        p.className = "rec-para";
        p.textContent = text;
        letter.appendChild(p);
        return p;
      });

      const sig = document.createElement("p");
      sig.className = "rec-signature";
      sig.textContent = letterData.signature || "— UUZ";
      letter.appendChild(sig);

      if (instant) {
        for (const p of paraEls) p.classList.add("is-shown");
        sig.classList.add("is-shown");
        footer.classList.add("is-shown");
        skipBtn.hidden = true;
        markComplete();
      } else {
        paraEls.forEach((p, idx) => {
          addTimer(() => p.classList.add("is-shown"), 450 + idx * 820);
        });
        addTimer(() => {
          sig.classList.add("is-shown");
          footer.classList.add("is-shown");
          skipBtn.hidden = true;
          markComplete();
        }, 450 + paraEls.length * 820 + 450);
      }
    }

    function renderFetchError() {
      if (closed) return;
      letter.innerHTML = "";
      const errP = document.createElement("p");
      errP.className = "rec-para is-shown";
      errP.textContent = chrome.offlineMsg;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "rec-ctrl-btn";
      retry.textContent = chrome.retryBtn;
      retry.addEventListener("click", () => {
        letter.innerHTML = "";
        const lp = document.createElement("p");
        lp.className = "rec-para is-shown";
        lp.textContent = chrome.loadingMsg;
        letter.appendChild(lp);
        fetchLetterNow();
      });
      letter.append(errP, retry);
      footer.classList.add("is-shown");
    }

    let pendingLetter;
    let deadline;
    let letterFailed = false;
    function fetchLetterNow() {
      letterFailed = false;
      const controller = pendingLetter = new rootScope.AbortController();
      deadline = setTimeout(() => controller.abort(), 15000);
      resolveLetter(options, lang, chrome, controller).then((data) => {
        if (closed) return;
        letterData = data;
        if (introFinished) renderLetter(skipped);
      }).catch(() => {
        if (closed) return;
        letterFailed = true;
        if (introFinished) renderFetchError();
      }).finally(() => clearTimeout(deadline));
    }

    // Six-fold PRiSM opening, followed by a static letter on reduced motion.
    let kaleidoRaf = 0;
    let kaleidoDone = false;
    const kCtx = kaleidoCanvas.getContext ? kaleidoCanvas.getContext("2d") : null;
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
    const easeInOut = (x) => {
      const t = clamp01(x);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    function sizeKaleido() {
      if (!kCtx) return { w: 1280, h: 720 };
      const vw = rootScope.innerWidth || 1280;
      const vh = rootScope.innerHeight || 720;
      const dpr = Math.min(rootScope.devicePixelRatio || 1, vw <= 640 ? 1.25 : 1.5);
      const width = Math.round(vw * dpr);
      const height = Math.round(vh * dpr);
      if (kaleidoCanvas.width !== width) kaleidoCanvas.width = width;
      if (kaleidoCanvas.height !== height) kaleidoCanvas.height = height;
      kCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: vw, h: vh };
    }

    function drawKaleidoFrame(sec) {
      if (!kCtx) return;
      const { w, h } = sizeKaleido();
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.38;

      kCtx.clearRect(0, 0, w, h);
      kCtx.save();
      kCtx.translate(cx, cy);

      // 6-vertex hexagon: 5 collected crystals + 6th visitor crystal at bottom (+90 deg)
      const sixthIn = easeOut((sec - 4.0) / 1.1);
      const prismIn = easeOut((sec - 5.2) / 1.3);
      const sakuraBloom = easeInOut((sec - 7.0) / 1.5);
      const converge = easeInOut((sec - 8.4) / 1.0);
      const fadeOut = 1 - easeOut((sec - 9.3) / 0.9);
      const masterAlpha = clamp01(fadeOut);
      if (masterAlpha <= 0.005) {
        kCtx.restore();
        return;
      }
      kCtx.globalAlpha = masterAlpha;
      kCtx.globalCompositeOperation = "lighter";

      // Hexagonal vertex angles: top(-90), upper-right(-30), lower-right(30), lower-left(150), upper-left(210), bottom(90 = 6th visitor)
      const hexAngles = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6, (5 * Math.PI) / 6, (7 * Math.PI) / 6, Math.PI / 2];
      const crystalScale = 1 - converge * 0.86;

      // Subtle dashed outline for the missing 6th crystal before it awakens
      if (sixthIn < 0.95 && sec > 1.2) {
        const emptyAlpha = easeOut((sec - 1.4) / 0.6) * (1 - sixthIn);
        const ex = Math.cos(hexAngles[5]) * R * 0.44;
        const ey = Math.sin(hexAngles[5]) * R * 0.44;
        kCtx.save();
        kCtx.translate(ex, ey);
        kCtx.globalAlpha = masterAlpha * emptyAlpha * 0.45;
        kCtx.strokeStyle = "#e2e0f7";
        kCtx.lineWidth = 1.2;
        kCtx.setLineDash([3, 3]);
        kCtx.beginPath();
        kCtx.moveTo(0, -11);
        kCtx.lineTo(7, 0);
        kCtx.lineTo(0, 11);
        kCtx.lineTo(-7, 0);
        kCtx.closePath();
        kCtx.stroke();
        kCtx.restore();
      }

      // Draw 5 collected crystals + 6th iridescent visitor crystal
      for (let i = 0; i < 6; i += 1) {
        const appear = i < 5
          ? easeOut((sec - (0.8 + i * 0.22)) / 0.65)
          : sixthIn;
        if (appear <= 0) continue;
        const ang = hexAngles[i] + prismIn * 0.32;
        const dist = R * 0.44 * crystalScale * (1 + sakuraBloom * 0.1);
        const px = Math.cos(ang) * dist;
        const py = Math.sin(ang) * dist;
        const col = SIX_COLORS[i];

        kCtx.save();
        kCtx.translate(px, py);
        kCtx.rotate(ang + Math.PI / 2);
        kCtx.globalAlpha = masterAlpha * appear * (1 - converge * 0.6);
        const haloR = i === 5 ? 36 : 26;
        const halo = kCtx.createRadialGradient(0, 0, 1, 0, 0, haloR);
        halo.addColorStop(0, col);
        halo.addColorStop(0.45, i === 5 ? "rgba(245, 169, 199, 0.45)" : "rgba(0,0,0,0)");
        halo.addColorStop(1, "rgba(0,0,0,0)");
        kCtx.fillStyle = halo;
        kCtx.beginPath();
        kCtx.arc(0, 0, haloR, 0, Math.PI * 2);
        kCtx.fill();

        kCtx.fillStyle = col;
        kCtx.beginPath();
        kCtx.moveTo(0, i === 5 ? -13 : -11);
        kCtx.lineTo(i === 5 ? 8.5 : 7, 0);
        kCtx.lineTo(0, i === 5 ? 13 : 11);
        kCtx.lineTo(i === 5 ? -8.5 : -7, 0);
        kCtx.closePath();
        kCtx.fill();
        kCtx.restore();
      }

      // 5.2-8.8s: 6-fold counter-rotating PRiSM kaleidoscope rings
      const kaleidoAlpha = prismIn * (1 - converge * 0.92);
      if (kaleidoAlpha > 0.01) {
        const ringScale = (0.35 + prismIn * 0.65) * (1 - converge * 0.72);

        // Outer 6-fold hexagonal prism ring (clockwise)
        kCtx.save();
        kCtx.rotate(sec * 0.28);
        for (let i = 0; i < 6; i += 1) {
          kCtx.save();
          kCtx.rotate((i * Math.PI * 2) / 6);
          const col = SIX_COLORS[i];
          const r1 = R * 0.24 * ringScale;
          const r2 = R * (0.9 + sakuraBloom * 0.14) * ringScale;
          kCtx.globalAlpha = masterAlpha * kaleidoAlpha * 0.22;
          kCtx.fillStyle = col;
          kCtx.beginPath();
          kCtx.moveTo(0, -r1);
          kCtx.lineTo(r2 * 0.3, -r2 * 0.64);
          kCtx.lineTo(0, -r2);
          kCtx.lineTo(-r2 * 0.3, -r2 * 0.64);
          kCtx.closePath();
          kCtx.fill();

          kCtx.globalAlpha = masterAlpha * kaleidoAlpha * 0.48;
          kCtx.strokeStyle = col;
          kCtx.lineWidth = 1.1;
          kCtx.stroke();
          kCtx.restore();
        }
        kCtx.restore();

        // Inner 6-fold counter-rotating glass triangles
        kCtx.save();
        kCtx.rotate(-sec * 0.36);
        for (let i = 0; i < 6; i += 1) {
          kCtx.save();
          kCtx.rotate((i * Math.PI * 2) / 6 + Math.PI / 6);
          const col = SIX_COLORS[(i + 2) % 6];
          const rIn = R * 0.14 * ringScale;
          const rOut = R * 0.6 * ringScale;
          kCtx.globalAlpha = masterAlpha * kaleidoAlpha * 0.26;
          kCtx.fillStyle = col;
          kCtx.beginPath();
          kCtx.moveTo(0, -rIn);
          kCtx.lineTo(rOut * 0.28, -rOut);
          kCtx.lineTo(-rOut * 0.28, -rOut);
          kCtx.closePath();
          kCtx.fill();
          kCtx.restore();
        }
        kCtx.restore();

        // Center geometric hexagonal mandala
        kCtx.save();
        kCtx.rotate(sec * 0.16);
        for (let i = 0; i < 6; i += 1) {
          kCtx.save();
          kCtx.rotate((i * Math.PI * 2) / 6);
          kCtx.globalAlpha = masterAlpha * kaleidoAlpha * 0.36;
          kCtx.strokeStyle = SIX_COLORS[i];
          kCtx.lineWidth = 1.2;
          kCtx.beginPath();
          kCtx.ellipse(0, -R * 0.18 * ringScale, R * 0.065 * ringScale, R * 0.16 * ringScale, 0, 0, Math.PI * 2);
          kCtx.stroke();
          kCtx.restore();
        }
        kCtx.restore();
      }

      // 7.0-8.8s: Unfolding luminous 6-fold sakura-prism bloom
      const petalAlpha = sakuraBloom * (1 - converge * 0.88);
      if (petalAlpha > 0.01) {
        const pScale = (0.45 + sakuraBloom * 0.55) * (1 - converge * 0.78);
        kCtx.save();
        kCtx.rotate(sec * 0.1);
        for (let i = 0; i < 6; i += 1) {
          kCtx.save();
          kCtx.rotate(-Math.PI / 2 + (i * Math.PI * 2) / 6);
          const col = SIX_COLORS[i];
          const len = R * 0.96 * pScale;
          const wid = R * 0.3 * pScale;
          kCtx.globalAlpha = masterAlpha * petalAlpha * 0.24;
          kCtx.fillStyle = col;
          kCtx.beginPath();
          kCtx.moveTo(0, 0);
          kCtx.bezierCurveTo(wid, -len * 0.32, wid * 0.88, -len * 0.82, len * 0.05, -len);
          kCtx.lineTo(0, -len * 0.88);
          kCtx.lineTo(-len * 0.05, -len);
          kCtx.bezierCurveTo(-wid * 0.88, -len * 0.82, -wid, -len * 0.32, 0, 0);
          kCtx.closePath();
          kCtx.fill();

          kCtx.globalAlpha = masterAlpha * petalAlpha * 0.5;
          kCtx.strokeStyle = col;
          kCtx.lineWidth = 1.1;
          kCtx.stroke();
          kCtx.restore();
        }
        kCtx.restore();
      }

      // 8.4-10.0s: Converging light coalesces into the radiant full moon
      if (converge > 0.01) {
        const moonR = 26 + converge * 16;
        const glowR = moonR * 3.4;
        const grad = kCtx.createRadialGradient(0, 0, moonR * 0.2, 0, 0, glowR);
        grad.addColorStop(0, "rgba(255, 252, 246, 0.95)");
        grad.addColorStop(0.32, "rgba(245, 214, 238, 0.52)");
        grad.addColorStop(0.65, "rgba(165, 198, 255, 0.18)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        kCtx.globalAlpha = masterAlpha * converge;
        kCtx.fillStyle = grad;
        kCtx.beginPath();
        kCtx.arc(0, 0, glowR, 0, Math.PI * 2);
        kCtx.fill();
      }

      kCtx.restore();
    }

    function stopKaleidoscope(markDone) {
      if (kaleidoRaf) {
        cancelAnimationFrame(kaleidoRaf);
        kaleidoRaf = 0;
      }
      if (markDone && !kaleidoDone) {
        kaleidoDone = true;
        if (typeof options.onKaleidoscopeComplete === "function") {
          options.onKaleidoscopeComplete();
        }
      }
    }

    function releaseKaleidoscope() {
      kaleidoCanvas.width = 0;
      kaleidoCanvas.height = 0;
      kaleidoCanvas.remove();
    }

    function fadeKaleidoscope() {
      if (kaleidoCanvas.classList.contains("is-done")) return;
      kaleidoCanvas.classList.add("is-done");
      // Keep the last frame through the 900 ms CSS fade, including on skip.
      addTimer(releaseKaleidoscope, 950, true);
    }

    function skipAll() {
      skipped = true;
      introFinished = true;
      stopKaleidoscope(false);
      clearTimers(true);
      fadeKaleidoscope();
      intro.classList.add("is-done");
      intro.hidden = true;
      main.classList.add("is-visible");
      skipBtn.hidden = true;
      if (letterData) renderLetter(true);
      else if (letterFailed) renderFetchError();
    }

    function tickKaleido() {
      if (closed || skipped || pausedAt !== null) return;
      const sec = elapsed() / 1000;
      drawKaleidoFrame(sec);
      if (sec < 10.2) {
        kaleidoRaf = requestAnimationFrame(tickKaleido);
      } else {
        fadeKaleidoscope();
        stopKaleidoscope(true);
      }
    }

    const pausedAnimations = [];
    function syncVisibility() {
      if (document.hidden === (pausedAt !== null)) return;
      if (document.hidden) {
        pausedAt = now();
        for (const timer of timers) clearTimeout(timer.id);
        cancelAnimationFrame(rafId);
        cancelAnimationFrame(kaleidoRaf);
        for (const animation of overlay.getAnimations?.({ subtree: true }) || []) {
          if (animation.playState !== "running") continue;
          animation.pause();
          pausedAnimations.push(animation);
        }
      } else {
        startTime += now() - pausedAt;
        pausedAt = null;
        for (const timer of timers) arm(timer);
        for (const animation of pausedAnimations) animation.play();
        pausedAnimations.length = 0;
        if (drawPetals) rafId = requestAnimationFrame(drawPetals);
        if (!skipped && !kaleidoDone) kaleidoRaf = requestAnimationFrame(tickKaleido);
      }
      audio?.setPaused(document.hidden);
    }

    fetchLetterNow();

    if (reduced) {
      // Static 6-fold prism mandala for reduced-motion visitors; still unlocks PRiSM
      kaleidoCanvas.classList.add("is-static");
      drawKaleidoFrame(7.4);
      stopKaleidoscope(true);
      introFinished = true;
      skipped = true;
      intro.classList.add("is-done");
      intro.hidden = true;
      main.classList.add("is-visible");
      skipBtn.hidden = true;
      if (letterData) renderLetter(true);
      else if (letterFailed) renderFetchError();
    } else {
      kaleidoRaf = requestAnimationFrame(tickKaleido);

      addTimer(() => introCaption.classList.add("is-lit"), 2100);
      addTimer(() => { introSub.textContent = chrome.introLine2; }, 3900);
      addTimer(() => introCaption.classList.remove("is-lit"), 5600);
      addTimer(() => {
        introFinished = true;
        intro.classList.add("is-done");
        main.classList.add("is-visible");
        if (letterData && !letterRevealed) renderLetter(skipped);
        else if (letterFailed) renderFetchError();
      }, 9200);
      addTimer(() => {
        intro.hidden = true;
        fadeKaleidoscope();
        stopKaleidoscope(true);
      }, 10300);
    }

    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    skipBtn.addEventListener("click", skipAll);
    muteBtn.addEventListener("click", () => {
      if (!audio) return;
      const nextMuted = !audio.isMuted();
      audio.setMuted(nextMuted);
      muteBtn.textContent = nextMuted ? chrome.unmute : chrome.mute;
    });
    closeBtn.addEventListener("click", close);
    returnBtn.addEventListener("click", close);

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    closeBtn.focus();

    activeCleanup = () => {
      closed = true;
      clearTimeout(deadline);
      pendingLetter?.abort();
      stopKaleidoscope(false);
      document.removeEventListener("visibilitychange", syncVisibility);
      clearTimers();
      cancelAnimationFrame(revealFrame);
      releaseKaleidoscope();
      if (rafId) cancelAnimationFrame(rafId);
      if (ctx2d) rootScope.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("keydown", onKeyDown);
      if (audio) audio.stop();
      overlay.remove();
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
      if (resumeBgm && bgmToggle && !bgmToggle.classList.contains("is-playing")) {
        bgmToggle.click();
      }
      if (prevFocus && typeof prevFocus.focus === "function") {
        prevFocus.focus();
      }
      if (typeof options.onClose === "function") options.onClose();
    };
  }

  const api = { open, close, UI_CHROME };
  rootScope.SaigyoujiRecollection = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
