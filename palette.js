// ============================================================================
// Command Palette, Developer Mode & Standalone AI Assistant Dialog
// - Base commands via Ctrl+K / Cmd+K / `/`
// - Android-style 7-tap avatar unlock for hidden Developer Mode commands
// - Dedicated standalone Ask Modal (chat / verify stages, pre-warming,
//   5-question 10-min sessionStorage token, #ask direct entry)
// ============================================================================

(function () {
  const DEV_STORAGE_KEY = "saigyouji-dev";
  const LANG_STORAGE_KEY = "saigyouji-lang";
  const THEME_STORAGE_KEY = "saigyouji-theme";
  const ASK_SESSION_KEY = "saigyouji-ask-session";
  const API_BASE = "https://saigyouji-status.saigyouji.workers.dev";
  const VERIFY_BASE = "https://awmc-verify-deploy.onrender.com";
  const EMAIL = "uuz@saigyouji.me";

  const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
  const navBase = () => (isBrowser && window.location.protocol === "file:" ? "./" : "/");

  const UI_COPY = {
    en: {
      placeholder: "Type a command or search…",
      empty: "No matching commands.",
      hint: "↑↓ Navigate · Enter Run · Esc Close",
      resultsCount: (n) => `${n} command${n === 1 ? "" : "s"} available`,
      devBadge: "DEV",
      devOn: "Developer Mode unlocked ✦ Press Ctrl+K or `/` to explore!",
      devAlready: "Developer Mode is already enabled ✦",
      devOff: "Developer Mode disabled",
      tapRemaining: (n) => `${n} more tap${n === 1 ? "" : "s"} to enable Developer Mode…`,
      copiedEmail: `Copied: ${EMAIL}`,
      stormStarted: "Sakura storm unleashed 🌸",
      stormReduced: "Reduced motion is enabled — sakura storm skipped",
      loadingApi: "Fetching from saigyouji-api…",
      apiTimeout: "Request timed out. Please try again.",
      apiError: "Service temporarily unavailable. Please try again shortly.",
      askTitle: "Site Assistant",
      askWelcome: "Ask anything about Saigyouji UUZ's works, rhythm games, or Japan Angya map.",
      askPlaceholder: "Ask a question (max 200 chars)…",
      askSend: "Send",
      askThinking: "Thinking…",
      askSessionBadge: (rem, mins) => `${rem} left · ~${mins}m`,
      askVerifyHint: "Complete one quick visual check to unlock 5 questions for 10 minutes.",
      askWaking: "Waking up verification server (first load may take ~20s)…",
      askVerifyBack: "← Back",
      askNote: `Experimental AI assistant (Gemini Free Tier) · May make mistakes · Do not enter personal info · Prefer direct contact without visual CAPTCHA? Email ${EMAIL}.`
    },
    zh: {
      placeholder: "输入命令或关键词搜索…",
      empty: "没有找到匹配的命令。",
      hint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
      resultsCount: (n) => `找到 ${n} 条可用命令`,
      devBadge: "开发者",
      devOn: "已开启开发者模式 ✦ 按 Ctrl+K 或 `/` 试试隐藏命令！",
      devAlready: "你已经处于开发者模式了 ✦",
      devOff: "已关闭开发者模式",
      tapRemaining: (n) => `再点 ${n} 次即可开启开发者模式…`,
      copiedEmail: `已复制: ${EMAIL}`,
      stormStarted: "白玉楼樱吹雪发动 🌸",
      stormReduced: "已开启减少动态效果，跳过樱花暴风雨",
      loadingApi: "正在请求 saigyouji-api…",
      apiTimeout: "请求超时，请稍后再试。",
      apiError: "服务暂时不可用，请稍后再试。",
      askTitle: "白玉楼小助手",
      askWelcome: "可以问我关于站长作品、音游历程、全国行脚或本站架构的任何公开内容。",
      askPlaceholder: "输入问题（200 字以内）…",
      askSend: "提问",
      askThinking: "正在思考…",
      askSessionBadge: (rem, mins) => `还可提问 ${rem} 次 · 约 ${mins} 分钟`,
      askVerifyHint: "完成一次视觉验证，即可解锁 10 分钟内连续提问 5 次。",
      askWaking: "正在唤醒验证服务（免费容器首次唤醒可能需要约 20 秒）…",
      askVerifyBack: "← 返回对话",
      askNote: `实验性 AI 小助手（Gemini 免费层，提问可能用于改进产品）· 回答仅供参考，请勿输入个人隐私 · 不便完成视觉验证可直接发邮件至 ${EMAIL}。`
    },
    ja: {
      placeholder: "コマンドやキーワードを検索…",
      empty: "一致するコマンドがありません。",
      hint: "↑↓ 移動 · Enter 実行 · Esc 閉じる",
      resultsCount: (n) => `${n} 件のコマンドが利用可能`,
      devBadge: "開発者",
      devOn: "開発者モードが有効になりました ✦ Ctrl+K または `/` で開けます！",
      devAlready: "すでに開発者モードです ✦",
      devOff: "開発者モードを無効にしました",
      tapRemaining: (n) => `あと ${n} 回タップで開発者モードを有効化…`,
      copiedEmail: `コピーしました: ${EMAIL}`,
      stormStarted: "桜吹雪モード発動 🌸",
      stormReduced: "視差効果を減らす設定のためスキップしました",
      loadingApi: "saigyouji-api へ問い合わせ中…",
      apiTimeout: "タイムアウトしました。もう一度お試しください。",
      apiError: "一時的に接続できませんでした。しばらくしてお試しください。",
      askTitle: "白玉楼アシスタント",
      askWelcome: "制作物・音ゲー・全国行脚・サイト構成について質問できます。",
      askPlaceholder: "質問を入力（200文字以内）…",
      askSend: "送信",
      askThinking: "考え中…",
      askSessionBadge: (rem, mins) => `残り ${rem} 回 · 約 ${mins} 分`,
      askVerifyHint: "視覚認証を1回クリアすると、10分間最大5回まで質問できます。",
      askWaking: "認証サーバーを起動中（初回は20秒ほどかかる場合があります）…",
      askVerifyBack: "← 戻る",
      askNote: `実験的 AI アシスタント（Gemini 無料枠）· 誤りがある場合があります。個人情報は入力しないでください · 視覚認証が難しい場合は ${EMAIL} までご連絡ください。`
    }
  };

  function getLang() {
    if (!isBrowser) return "en";
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && UI_COPY[saved]) return saved;
    } catch {}
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    if (htmlLang.startsWith("zh")) return "zh";
    if (htmlLang.startsWith("ja")) return "ja";
    return "en";
  }

  function isDevUnlocked() {
    if (!isBrowser) return false;
    try {
      return localStorage.getItem(DEV_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  function setDevUnlocked(flag) {
    if (!isBrowser) return;
    try {
      if (flag) localStorage.setItem(DEV_STORAGE_KEY, "1");
      else localStorage.removeItem(DEV_STORAGE_KEY);
    } catch {}
  }

  function readAskSession() {
    if (!isBrowser) return null;
    try {
      const raw = sessionStorage.getItem(ASK_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token && parsed.remaining > 0 && parsed.expiresAt > Date.now()) {
        return parsed;
      }
      sessionStorage.removeItem(ASK_SESSION_KEY);
    } catch {}
    return null;
  }

  function writeAskSession(token, remaining, expiresAt) {
    if (!isBrowser) return;
    try {
      if (token && remaining > 0 && expiresAt > Date.now()) {
        sessionStorage.setItem(ASK_SESSION_KEY, JSON.stringify({ token, remaining, expiresAt }));
      } else {
        sessionStorage.removeItem(ASK_SESSION_KEY);
      }
    } catch {}
  }

  let toastTimer = null;
  function notify(msg) {
    if (!isBrowser || !msg) return;
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  function triggerLangSwitch(lang) {
    if (!isBrowser) return;
    const btn = document.querySelector(`.lang-btn[data-lang="${lang}"]`);
    if (btn) btn.click();
    else {
      try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch {}
      window.location.reload();
    }
  }

  async function fetchJsonWithTimeout(url, showOutput) {
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    showOutput(copy.loadingApi, false);
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : {});
      if (!res.ok) {
        showOutput(`${copy.apiError} (HTTP ${res.status})`, false);
        return;
      }
      const data = await res.json();
      showOutput(JSON.stringify(data, null, 2), true);
    } catch (err) {
      showOutput(err && err.name === "AbortError" ? copy.apiTimeout : copy.apiError, false);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  let openAskModalFn = () => {};

  // Data-driven command registry
  const COMMANDS = [
    {
      id: "nav-home",
      devOnly: false,
      title: { en: "Go to Home", zh: "前往主页", ja: "ホームへ移動" },
      keywords: ["home", "index", "主页", "首页", "ホーム", "top"],
      run: () => { window.location.href = `${navBase()}index.html`; }
    },
    {
      id: "nav-works",
      devOnly: false,
      title: { en: "Go to Works", zh: "前往作品页", ja: "制作物ページへ" },
      keywords: ["works", "projects", "code", "作品", "项目", "制作物"],
      run: () => { window.location.href = `${navBase()}projects.html`; }
    },
    {
      id: "nav-play",
      devOnly: false,
      title: { en: "Go to Play (Rhythm Games)", zh: "前往音游之路", ja: "音ゲーページへ" },
      keywords: ["play", "arcade", "rhythm", "arcaea", "maimai", "chunithm", "sdvx", "音游", "音ゲー"],
      run: () => { window.location.href = `${navBase()}arcade.html`; }
    },
    {
      id: "nav-angya",
      devOnly: false,
      title: { en: "Go to Nationwide Angya Map", zh: "前往全国行脚地图", ja: "全国行脚マップへ" },
      keywords: ["angya", "travel", "map", "japan", "行脚", "地图", "旅行", "全国行脚", "マップ"],
      run: () => { window.location.href = `${navBase()}travel.html`; }
    },
    {
      id: "nav-colophon",
      devOnly: false,
      title: { en: "Go to Colophon (About Site)", zh: "查看关于本站 (Colophon)", ja: "サイトについて (Colophon)" },
      keywords: ["colophon", "about", "credits", "license", "privacy", "关于", "版权", "隐私", "ライセンス"],
      run: () => { window.location.href = `${navBase()}colophon.html`; }
    },
    {
      id: "toggle-theme",
      devOnly: false,
      title: { en: "Toggle Dark / Light Theme", zh: "切换夜樱 / 春樱主题", ja: "ダーク / ライトテーマ切替" },
      keywords: ["theme", "dark", "light", "mode", "主题", "深色", "浅色", "テーマ", "夜桜", "春桜"],
      run: () => {
        const btn = document.getElementById("theme-toggle");
        if (btn) btn.click();
        else {
          const root = document.documentElement;
          const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
          root.setAttribute("data-theme", next);
          try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
        }
      }
    },
    {
      id: "lang-en",
      devOnly: false,
      title: { en: "Switch Language → English", zh: "切换语言 → English", ja: "言語を切り替え → English" },
      keywords: ["english", "en", "language", "英文", "英语", "语言", "英語", "言語"],
      run: () => triggerLangSwitch("en")
    },
    {
      id: "lang-zh",
      devOnly: false,
      title: { en: "Switch Language → 中文", zh: "切换语言 → 简体中文", ja: "言語を切り替え → 中国語" },
      keywords: ["chinese", "zh", "cn", "language", "中文", "汉语", "语言", "中国語", "言語"],
      run: () => triggerLangSwitch("zh")
    },
    {
      id: "lang-ja",
      devOnly: false,
      title: { en: "Switch Language → 日本語", zh: "切换语言 → 日本語", ja: "言語を切り替え → 日本語" },
      keywords: ["japanese", "ja", "jp", "language", "日文", "日语", "语言", "日本語", "言語"],
      run: () => triggerLangSwitch("ja")
    },
    {
      id: "copy-email",
      devOnly: false,
      title: { en: `Copy Email (${EMAIL})`, zh: `复制邮箱 (${EMAIL})`, ja: `メールをコピー (${EMAIL})` },
      keywords: ["email", "mail", "contact", "copy", "邮箱", "联系", "复制", "メール"],
      run: async () => {
        const copy = UI_COPY[getLang()] || UI_COPY.en;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(EMAIL);
            notify(copy.copiedEmail);
            return;
          }
        } catch {}
        notify(EMAIL);
      }
    },
    {
      id: "toggle-bgm",
      devOnly: false,
      title: { en: "Play / Pause BGM", zh: "播放 / 暂停背景音乐", ja: "BGM を再生 / 一時停止" },
      keywords: ["bgm", "music", "audio", "play", "pause", "音乐", "播放", "音楽"],
      run: () => {
        const btn = document.getElementById("bgm-toggle");
        if (btn) btn.click();
        else window.location.href = `${navBase()}index.html`;
      }
    },
    {
      id: "open-changelog",
      devOnly: false,
      title: { en: "Open Site Changelog", zh: "打开站点更新日志", ja: "更新履歴を開く" },
      keywords: ["changelog", "updates", "version", "更新", "日志", "履歴"],
      run: () => {
        const btn = document.getElementById("changelog-open");
        if (btn) btn.click();
        else window.location.href = `${navBase()}index.html#changelog`;
      }
    },
    // --- Hidden Developer Mode / Easter Egg Commands (strictly read-only) ---
    {
      id: "dev-ask-assistant",
      devOnly: true,
      title: { en: "Ask Site Assistant ✨", zh: "问问白玉楼小助手 ✨", ja: "サイトアシスタントに質問 ✨" },
      keywords: ["ask", "ai", "gemini", "assistant", "chat", "rag", "助手", "提问", "问答", "質問"],
      run: () => openAskModalFn()
    },
    {
      id: "dev-sakura-storm",
      devOnly: true,
      title: { en: "Trigger Sakura Storm 🌸", zh: "发动白玉楼樱吹雪 🌸", ja: "桜吹雪モード発動 🌸" },
      keywords: ["sakura", "storm", "petals", "easter", "樱花", "暴风雨", "彩蛋", "桜吹雪"],
      run: () => {
        const copy = UI_COPY[getLang()] || UI_COPY.en;
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
          notify(copy.stormReduced);
          return;
        }
        window.dispatchEvent(new CustomEvent("saigyouji:sakura-storm"));
        notify(copy.stormStarted);
      }
    },
    {
      id: "dev-shuffle-quote",
      devOnly: true,
      title: { en: "Shuffle Yuyuko Whisper ✦", zh: "随机一句白玉楼漫语 ✦", ja: "白玉楼のひとことをシャッフル ✦" },
      keywords: ["quote", "whisper", "yuyuko", "语录", "漫语", "幽幽子", "ひとこと"],
      run: () => {
        const btn = document.getElementById("quote-refresh");
        if (btn) btn.click();
        else notify("“花因凋零而美，但我最喜欢的还是它绽放的瞬间。”");
      }
    },
    {
      id: "dev-api-version",
      devOnly: true,
      keepOpen: true,
      title: { en: "Inspect Live API /version", zh: "查看线上后端 /version", ja: "API /version を確認" },
      keywords: ["version", "commit", "deploy", "api", "debug", "版本", "后端", "バージョン"],
      run: ({ showOutput }) => fetchJsonWithTimeout(`${API_BASE}/version`, showOutput)
    },
    {
      id: "dev-api-status",
      devOnly: true,
      keepOpen: true,
      title: { en: "Inspect Raw /status JSON", zh: "查看实时状态原始 JSON", ja: "ステータス生 JSON を表示" },
      keywords: ["status", "json", "steam", "music", "debug", "状态", "调试", "ステータス"],
      run: ({ showOutput }) => fetchJsonWithTimeout(`${API_BASE}/status`, showOutput)
    },
    {
      id: "dev-reset",
      devOnly: true,
      title: { en: "Disable Developer Mode", zh: "退出开发者模式", ja: "開発者モードを終了" },
      keywords: ["disable", "exit", "reset", "dev", "关闭", "退出", "重置", "終了"],
      run: () => {
        setDevUnlocked(false);
        const copy = UI_COPY[getLang()] || UI_COPY.en;
        notify(copy.devOff);
      }
    }
  ];

  function matchCommands(commands, query, devUnlocked) {
    const q = String(query || "").trim().toLowerCase();
    return commands.filter((cmd) => {
      if (cmd.devOnly && !devUnlocked) return false;
      if (!q) return true;
      const haystack = [
        cmd.id,
        cmd.title.en,
        cmd.title.zh,
        cmd.title.ja,
        ...(cmd.keywords || [])
      ].join(" ").toLowerCase();
      return q.split(/\s+/).every((part) => haystack.includes(part));
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { COMMANDS, matchCommands };
  }
  if (!isBrowser) return;

  window.__matchCommands = matchCommands;

  function setBackgroundInert(inertFlag) {
    document.querySelectorAll("body > header, body > main").forEach((el) => {
      el.inert = inertFlag;
      if (inertFlag) el.setAttribute("aria-hidden", "true");
      else el.removeAttribute("aria-hidden");
    });
  }

  // ==========================================================================
  // 1. Command Palette Dialog
  // ==========================================================================
  let backdrop = null;
  let inputEl = null;
  let listEl = null;
  let hintEl = null;
  let outputEl = null;
  let liveCountEl = null;
  let visibleCommands = [];
  let activeIndex = 0;
  let lastFocused = null;

  function ensurePaletteDom() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "cmd-backdrop";
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="card cmd-dialog" role="dialog" aria-modal="true" aria-label="Command palette">
        <div class="cmd-input-wrap">
          <span class="cmd-icon" aria-hidden="true">⌘</span>
          <input id="cmd-input" class="cmd-input" type="text" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" />
          <kbd class="cmd-kbd">ESC</kbd>
        </div>
        <div id="cmd-live-count" class="sr-only" aria-live="polite" aria-atomic="true"></div>
        <ul id="cmd-list" class="cmd-list" role="listbox"></ul>
        <pre id="cmd-output" class="cmd-output" hidden></pre>
        <div id="cmd-hint" class="cmd-hint"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    inputEl = backdrop.querySelector("#cmd-input");
    listEl = backdrop.querySelector("#cmd-list");
    hintEl = backdrop.querySelector("#cmd-hint");
    outputEl = backdrop.querySelector("#cmd-output");
    liveCountEl = backdrop.querySelector("#cmd-live-count");

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closePalette();
    });

    inputEl.addEventListener("input", () => {
      activeIndex = 0;
      if (outputEl) outputEl.hidden = true;
      renderList();
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Tab") {
        e.preventDefault();
        inputEl.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (visibleCommands.length) {
          activeIndex = (activeIndex + 1) % visibleCommands.length;
          updateActiveItem();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (visibleCommands.length) {
          activeIndex = (activeIndex - 1 + visibleCommands.length) % visibleCommands.length;
          updateActiveItem();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (visibleCommands[activeIndex]) executeCommand(visibleCommands[activeIndex]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closePalette();
      }
    });
  }

  function showOutput(text, isCode = false) {
    if (!outputEl) return;
    outputEl.classList.toggle("cmd-output--code", Boolean(isCode));
    outputEl.textContent = text;
    outputEl.hidden = false;
  }

  function executeCommand(cmd) {
    if (!cmd) return;
    if (!cmd.keepOpen) closePalette();
    cmd.run({ showOutput });
  }

  function updateActiveItem() {
    if (!listEl || !inputEl) return;
    const items = listEl.querySelectorAll(".cmd-item");
    items.forEach((li, idx) => {
      const isAct = idx === activeIndex;
      li.classList.toggle("is-active", isAct);
      li.setAttribute("aria-selected", isAct ? "true" : "false");
      if (isAct) {
        inputEl.setAttribute("aria-activedescendant", li.id);
        li.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderList() {
    if (!listEl || !inputEl) return;
    const lang = getLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    visibleCommands = matchCommands(COMMANDS, inputEl.value, isDevUnlocked());
    if (activeIndex >= visibleCommands.length) activeIndex = 0;

    if (liveCountEl) liveCountEl.textContent = copy.resultsCount(visibleCommands.length);

    listEl.innerHTML = "";
    if (!visibleCommands.length) {
      const li = document.createElement("li");
      li.className = "cmd-empty";
      li.textContent = copy.empty;
      listEl.appendChild(li);
      inputEl.removeAttribute("aria-activedescendant");
      return;
    }

    visibleCommands.forEach((cmd, idx) => {
      const li = document.createElement("li");
      const optId = `cmd-opt-${cmd.id}`;
      li.id = optId;
      li.setAttribute("role", "option");
      li.className = `cmd-item${idx === activeIndex ? " is-active" : ""}`;
      li.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");

      const titleSpan = document.createElement("span");
      titleSpan.className = "cmd-item-title";
      titleSpan.textContent = cmd.title[lang] || cmd.title.en;
      li.appendChild(titleSpan);

      if (cmd.devOnly) {
        const badge = document.createElement("span");
        badge.className = "cmd-badge-dev";
        badge.textContent = copy.devBadge;
        li.appendChild(badge);
      }

      li.addEventListener("mouseenter", () => {
        if (activeIndex !== idx) {
          activeIndex = idx;
          updateActiveItem();
        }
      });
      li.addEventListener("mousedown", (e) => e.preventDefault());
      li.addEventListener("click", () => executeCommand(cmd));
      listEl.appendChild(li);
    });

    updateActiveItem();
  }

  function openPalette() {
    ensurePaletteDom();
    lastFocused = document.activeElement;
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    inputEl.placeholder = copy.placeholder;
    hintEl.textContent = copy.hint;
    inputEl.value = "";
    if (outputEl) outputEl.hidden = true;
    activeIndex = 0;
    setBackgroundInert(true);
    backdrop.hidden = false;
    renderList();
    requestAnimationFrame(() => inputEl.focus());
  }

  function closePalette() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    setBackgroundInert(false);
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  // ==========================================================================
  // 2. Standalone Ask Assistant Modal (Clean single-stage chat / verify UI)
  // ==========================================================================
  let askBackdrop = null;
  let askTitleEl = null;
  let askBadgeEl = null;
  let askChatStage = null;
  let askVerifyStage = null;
  let askMessagesEl = null;
  let askInputEl = null;
  let askSendBtn = null;
  let askNoteEl = null;
  let askVerifyHintEl = null;
  let askVerifySlot = null;
  let askVerifyBackBtn = null;
  let askLastFocused = null;
  let verifyScriptPromise = null;

  function preloadVerifyScript() {
    if (typeof customElements !== "undefined" && customElements.get("awmc-verify")) {
      return Promise.resolve();
    }
    if (verifyScriptPromise) return verifyScriptPromise;
    verifyScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `${VERIFY_BASE}/static/awmc-verify.js`;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        verifyScriptPromise = null;
        reject(new Error("verify script failed"));
      };
      document.head.appendChild(s);
    });
    return verifyScriptPromise;
  }

  function updateAskSessionBadge() {
    if (!askBadgeEl) return;
    const sess = readAskSession();
    if (!sess) {
      askBadgeEl.hidden = true;
      return;
    }
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    const mins = Math.max(1, Math.ceil((sess.expiresAt - Date.now()) / 60000));
    askBadgeEl.textContent = copy.askSessionBadge(sess.remaining, mins);
    askBadgeEl.hidden = false;
  }

  function appendAskMessage(role, text) {
    if (!askMessagesEl) return null;
    const bubble = document.createElement("div");
    bubble.className = `ask-msg ask-msg--${role}`;
    bubble.textContent = text;
    askMessagesEl.appendChild(bubble);
    askMessagesEl.scrollTop = askMessagesEl.scrollHeight;
    return bubble;
  }

  function showAskStage(stage) {
    if (!askChatStage || !askVerifyStage) return;
    const isVerify = stage === "verify";
    askChatStage.hidden = isVerify;
    askVerifyStage.hidden = !isVerify;
    if (!isVerify && askVerifySlot) {
      askVerifySlot.innerHTML = "";
    }
  }

  function ensureAskModalDom() {
    if (askBackdrop) return;
    askBackdrop = document.createElement("div");
    askBackdrop.className = "ask-backdrop";
    askBackdrop.hidden = true;
    askBackdrop.innerHTML = `
      <div class="card ask-dialog" role="dialog" aria-modal="true" aria-labelledby="ask-modal-title">
        <div class="ask-head">
          <div class="ask-head-left">
            <h2 id="ask-modal-title" class="ask-title">Site Assistant</h2>
            <span id="ask-session-badge" class="ask-session-badge" hidden></span>
          </div>
          <button id="ask-close" class="icon-btn" type="button" aria-label="Close assistant">✕</button>
        </div>

        <div id="ask-stage-chat" class="ask-stage">
          <div id="ask-messages" class="ask-messages" aria-live="polite"></div>
          <div class="ask-composer">
            <input id="ask-input" class="cmd-ask-input" type="text" maxlength="200" autocomplete="off" />
            <button id="ask-send" class="cmd-ask-btn" type="button">Send</button>
          </div>
          <p id="ask-note" class="cmd-ask-note"></p>
        </div>

        <div id="ask-stage-verify" class="ask-stage" hidden>
          <div class="ask-verify-top">
            <button id="ask-verify-back" class="ask-back-btn" type="button">← Back</button>
            <span id="ask-verify-hint" class="ask-verify-hint"></span>
          </div>
          <div id="ask-verify-slot" class="ask-verify-slot"></div>
        </div>
      </div>
    `;
    document.body.appendChild(askBackdrop);

    askTitleEl = askBackdrop.querySelector("#ask-modal-title");
    askBadgeEl = askBackdrop.querySelector("#ask-session-badge");
    askChatStage = askBackdrop.querySelector("#ask-stage-chat");
    askVerifyStage = askBackdrop.querySelector("#ask-stage-verify");
    askMessagesEl = askBackdrop.querySelector("#ask-messages");
    askInputEl = askBackdrop.querySelector("#ask-input");
    askSendBtn = askBackdrop.querySelector("#ask-send");
    askNoteEl = askBackdrop.querySelector("#ask-note");
    askVerifyHintEl = askBackdrop.querySelector("#ask-verify-hint");
    askVerifySlot = askBackdrop.querySelector("#ask-verify-slot");
    askVerifyBackBtn = askBackdrop.querySelector("#ask-verify-back");

    const closeBtn = askBackdrop.querySelector("#ask-close");
    if (closeBtn) closeBtn.addEventListener("click", closeAskModal);
    askBackdrop.addEventListener("click", (e) => {
      if (e.target === askBackdrop) closeAskModal();
    });
    if (askVerifyBackBtn) {
      askVerifyBackBtn.addEventListener("click", () => {
        showAskStage("chat");
        if (askInputEl) askInputEl.focus();
      });
    }

    async function callAskApi(question, authPayload) {
      const copy = UI_COPY[getLang()] || UI_COPY.en;
      showAskStage("chat");
      appendAskMessage("user", question);
      const pendingBubble = appendAskMessage("bot", copy.askThinking);
      if (askInputEl) askInputEl.value = "";
      if (askSendBtn) askSendBtn.disabled = true;

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 18000) : null;
      try {
        const res = await fetch(`${API_BASE}/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, ...authPayload }),
          ...(controller ? { signal: controller.signal } : {})
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 403 && data.requireVerify) {
          writeAskSession(null, 0, 0);
          updateAskSessionBadge();
          if (pendingBubble) pendingBubble.remove();
          startVerifyStage(question);
          return;
        }
        if (!res.ok) {
          if (pendingBubble) pendingBubble.textContent = data.error || `${copy.apiError} (HTTP ${res.status})`;
          return;
        }
        if (pendingBubble) pendingBubble.textContent = data.answer || copy.apiError;
        writeAskSession(data.sessionToken, data.remaining, data.expiresAt);
        updateAskSessionBadge();
      } catch (err) {
        if (pendingBubble) {
          pendingBubble.textContent = err && err.name === "AbortError" ? copy.apiTimeout : copy.apiError;
        }
      } finally {
        if (timer) clearTimeout(timer);
        if (askSendBtn) askSendBtn.disabled = false;
        if (askMessagesEl) askMessagesEl.scrollTop = askMessagesEl.scrollHeight;
      }
    }

    function startVerifyStage(pendingQuestion) {
      const copy = UI_COPY[getLang()] || UI_COPY.en;
      showAskStage("verify");
      if (askVerifyBackBtn) askVerifyBackBtn.textContent = copy.askVerifyBack;
      if (askVerifyHintEl) askVerifyHintEl.textContent = copy.askWaking;
      if (askVerifySlot) askVerifySlot.innerHTML = "";

      preloadVerifyScript().then(() => {
        if (!askVerifySlot || askVerifyStage.hidden) return;
        if (askVerifyHintEl) askVerifyHintEl.textContent = copy.askVerifyHint;
        const widget = document.createElement("awmc-verify");
        widget.setAttribute("api-base", VERIFY_BASE);
        widget.setAttribute("types", "wire,note,motion");
        widget.setAttribute("difficulty", "easy");
        const theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        widget.setAttribute("theme", theme);
        widget.addEventListener("verified", (e) => {
          const token = e && e.detail ? e.detail.passToken : null;
          if (token) callAskApi(pendingQuestion, { passToken: token });
        });
        askVerifySlot.appendChild(widget);
      }).catch(() => {
        showAskStage("chat");
        appendAskMessage("bot", copy.apiError);
      });
    }

    function handleAskSubmit() {
      if (!askInputEl || !askSendBtn || askSendBtn.disabled) return;
      const q = askInputEl.value.trim();
      if (!q) return;
      const sess = readAskSession();
      if (sess) {
        callAskApi(q, { sessionToken: sess.token });
      } else {
        startVerifyStage(q);
      }
    }

    if (askSendBtn) askSendBtn.addEventListener("click", handleAskSubmit);
    if (askInputEl) {
      askInputEl.addEventListener("keydown", (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") {
          e.preventDefault();
          handleAskSubmit();
        }
      });
    }

    askBackdrop.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (askVerifyStage && !askVerifyStage.hidden) {
          showAskStage("chat");
          if (askInputEl) askInputEl.focus();
        } else {
          closeAskModal();
        }
      }
    });
  }

  function openAskModal() {
    ensureAskModalDom();
    askLastFocused = document.activeElement;
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    if (askTitleEl) askTitleEl.textContent = copy.askTitle;
    if (askInputEl) askInputEl.placeholder = copy.askPlaceholder;
    if (askSendBtn) askSendBtn.textContent = copy.askSend;
    if (askNoteEl) askNoteEl.textContent = copy.askNote;

    if (askMessagesEl && askMessagesEl.children.length === 0) {
      appendAskMessage("bot", copy.askWelcome);
    }

    showAskStage("chat");
    updateAskSessionBadge();
    setBackgroundInert(true);
    askBackdrop.hidden = false;

    // Quietly pre-warm Render verification server while user types
    if (!readAskSession()) {
      preloadVerifyScript().catch(() => {});
    }

    requestAnimationFrame(() => askInputEl && askInputEl.focus());
  }

  function closeAskModal() {
    if (!askBackdrop || askBackdrop.hidden) return;
    askBackdrop.hidden = true;
    showAskStage("chat");
    setBackgroundInert(false);
    if (askLastFocused && typeof askLastFocused.focus === "function") {
      askLastFocused.focus();
    }
  }

  openAskModalFn = openAskModal;

  // Direct #ask hash entry on any page
  if (window.location.hash === "#ask") {
    openAskModal();
    if (history.replaceState) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  // Optional discoverability trigger button (adapts ⌘ K on Apple vs Ctrl K on Windows/Linux)
  const triggerBtn = document.getElementById("cmd-trigger");
  if (triggerBtn) {
    const kbdEl = triggerBtn.querySelector(".footer-kbd");
    if (kbdEl) {
      const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
      kbdEl.textContent = isApple ? "⌘ K" : "Ctrl K";
    }
    triggerBtn.addEventListener("click", openPalette);
  }

  // Global keyboard shortcuts: Ctrl+K / Cmd+K or `/`
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (askBackdrop && !askBackdrop.hidden) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop && !backdrop.hidden) closePalette();
      else openPalette();
      return;
    }

    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      openPalette();
    }
  });

  // Android-style 7-tap avatar unlock (mouse, touch, and keyboard Enter/Space)
  const avatar = document.getElementById("profile-avatar");
  if (avatar) {
    avatar.setAttribute("tabindex", "0");
    avatar.setAttribute("role", "button");
    avatar.style.cursor = "pointer";

    let tapCount = 0;
    let tapResetTimer = null;

    function handleAvatarTap() {
      const copy = UI_COPY[getLang()] || UI_COPY.en;
      if (isDevUnlocked()) {
        notify(copy.devAlready);
        return;
      }

      tapCount += 1;
      clearTimeout(tapResetTimer);
      tapResetTimer = setTimeout(() => { tapCount = 0; }, 2000);

      if (tapCount >= 7) {
        tapCount = 0;
        clearTimeout(tapResetTimer);
        setDevUnlocked(true);
        notify(copy.devOn);
      } else if (tapCount >= 4) {
        notify(copy.tapRemaining(7 - tapCount));
      }
    }

    avatar.addEventListener("click", handleAvatarTap);
    avatar.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleAvatarTap();
      }
    });
  }
})();
