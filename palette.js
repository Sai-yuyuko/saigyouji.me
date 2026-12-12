// ============================================================================
// Command Palette & Developer Mode Easter Egg for saigyouji.me
// - Always-accessible base commands via Ctrl+K / Cmd+K / `/`
// - Android-style 7-tap avatar unlock for hidden Developer Mode commands
// - Full keyboard navigation, focus restoration, and EN / ZH / JA search
// ============================================================================

(function () {
  const DEV_STORAGE_KEY = "saigyouji-dev";
  const LANG_STORAGE_KEY = "saigyouji-lang";
  const THEME_STORAGE_KEY = "saigyouji-theme";
  const API_BASE = "https://saigyouji-status.saigyouji.workers.dev";
  const EMAIL = "uuz@saigyouji.me";

  const UI_COPY = {
    en: {
      placeholder: "Type a command or search…",
      empty: "No matching commands.",
      hint: "↑↓ Navigate · Enter Run · Esc Close",
      devBadge: "DEV",
      devOn: "Developer Mode unlocked ✦ Try Ctrl+K or tap avatar!",
      devOff: "Developer Mode disabled",
      tapRemaining: (n) => `${n} more tap${n === 1 ? "" : "s"} to enable Developer Mode…`,
      copiedEmail: `Copied: ${EMAIL}`,
      stormStarted: "Sakura storm unleashed 🌸",
      stormReduced: "Reduced motion is enabled — sakura storm skipped",
      loadingApi: "Fetching from saigyouji-api…",
      apiError: "Failed to reach saigyouji-api."
    },
    zh: {
      placeholder: "输入命令或关键词搜索…",
      empty: "没有找到匹配的命令。",
      hint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
      devBadge: "开发者",
      devOn: "已开启开发者模式 ✦ 按 Ctrl+K 或点头像打开面板！",
      devOff: "已关闭开发者模式",
      tapRemaining: (n) => `再点 ${n} 次即可开启开发者模式…`,
      copiedEmail: `已复制: ${EMAIL}`,
      stormStarted: "白玉楼樱吹雪发动 🌸",
      stormReduced: "已开启减少动态效果，跳过樱花暴风雨",
      loadingApi: "正在请求 saigyouji-api…",
      apiError: "无法连接到 saigyouji-api。"
    },
    ja: {
      placeholder: "コマンドやキーワードを検索…",
      empty: "一致するコマンドがありません。",
      hint: "↑↓ 移動 · Enter 実行 · Esc 閉じる",
      devBadge: "開発者",
      devOn: "開発者モードが有効になりました ✦ Ctrl+K またはアイコンタップで開けます！",
      devOff: "開発者モードを無効にしました",
      tapRemaining: (n) => `あと ${n} 回タップで開発者モードを有効化…`,
      copiedEmail: `コピーしました: ${EMAIL}`,
      stormStarted: "桜吹雪モード発動 🌸",
      stormReduced: "視差効果を減らす設定のためスキップしました",
      loadingApi: "saigyouji-api へ問い合わせ中…",
      apiError: "saigyouji-api に接続できませんでした。"
    }
  };

  function getLang() {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && UI_COPY[saved]) return saved;
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    if (htmlLang.startsWith("zh")) return "zh";
    if (htmlLang.startsWith("ja")) return "ja";
    return "en";
  }

  function isDevUnlocked() {
    try {
      return localStorage.getItem(DEV_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  function setDevUnlocked(flag) {
    try {
      if (flag) localStorage.setItem(DEV_STORAGE_KEY, "1");
      else localStorage.removeItem(DEV_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted private modes
    }
  }

  let toastTimer = null;
  function notify(msg) {
    if (!msg) return;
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
    const btn = document.querySelector(`.lang-btn[data-lang="${lang}"]`);
    if (btn) {
      btn.click();
    } else {
      try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch {}
      window.location.reload();
    }
  }

  // Data-driven command registry
  const COMMANDS = [
    {
      id: "nav-home",
      devOnly: false,
      title: { en: "Go to Home", zh: "前往主页", ja: "ホームへ移動" },
      keywords: ["home", "index", "主页", "首页", "ホーム", "top"],
      run: () => { window.location.href = "./index.html"; }
    },
    {
      id: "nav-works",
      devOnly: false,
      title: { en: "Go to Works", zh: "前往作品页", ja: "制作物ページへ" },
      keywords: ["works", "projects", "code", "作品", "项目", "制作物"],
      run: () => { window.location.href = "./projects.html"; }
    },
    {
      id: "nav-play",
      devOnly: false,
      title: { en: "Go to Play (Rhythm Games)", zh: "前往音游之路", ja: "音ゲーページへ" },
      keywords: ["play", "arcade", "rhythm", "arcaea", "maimai", "chunithm", "sdvx", "音游", "音ゲー"],
      run: () => { window.location.href = "./arcade.html"; }
    },
    {
      id: "nav-angya",
      devOnly: false,
      title: { en: "Go to Nationwide Angya Map", zh: "前往全国行脚地图", ja: "全国行脚マップへ" },
      keywords: ["angya", "travel", "map", "japan", "行脚", "地图", "旅行", "全国行脚", "マップ"],
      run: () => { window.location.href = "./travel.html"; }
    },
    {
      id: "nav-colophon",
      devOnly: false,
      title: { en: "Go to Colophon (About Site)", zh: "查看关于本站 (Colophon)", ja: "サイトについて (Colophon)" },
      keywords: ["colophon", "about", "credits", "license", "privacy", "关于", "版权", "隐私", "ライセンス"],
      run: () => { window.location.href = "./colophon.html"; }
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
          await navigator.clipboard.writeText(EMAIL);
          notify(copy.copiedEmail);
        } catch {
          notify(EMAIL);
        }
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
        else window.location.href = "./index.html";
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
        else window.location.href = "./index.html";
      }
    },
    // --- Hidden Developer Mode / Easter Egg Commands ---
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
      run: async ({ showOutput }) => {
        const copy = UI_COPY[getLang()] || UI_COPY.en;
        showOutput(copy.loadingApi);
        try {
          const res = await fetch(`${API_BASE}/version`);
          const data = await res.json();
          showOutput(JSON.stringify(data, null, 2));
        } catch {
          showOutput(copy.apiError);
        }
      }
    },
    {
      id: "dev-api-status",
      devOnly: true,
      keepOpen: true,
      title: { en: "Inspect Raw /status JSON", zh: "查看实时状态原始 JSON", ja: "ステータス生 JSON を表示" },
      keywords: ["status", "json", "steam", "music", "debug", "状态", "调试", "ステータス"],
      run: async ({ showOutput }) => {
        const copy = UI_COPY[getLang()] || UI_COPY.en;
        showOutput(copy.loadingApi);
        try {
          const res = await fetch(`${API_BASE}/status`);
          const data = await res.json();
          showOutput(JSON.stringify(data, null, 2));
        } catch {
          showOutput(copy.apiError);
        }
      }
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

  // Pure fuzzy matcher (exported on window for optional testing)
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
  window.__matchCommands = matchCommands;

  // Build accessible dialog DOM lazily
  let backdrop = null;
  let inputEl = null;
  let listEl = null;
  let hintEl = null;
  let outputEl = null;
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

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closePalette();
    });

    inputEl.addEventListener("input", () => {
      activeIndex = 0;
      if (outputEl) outputEl.hidden = true;
      renderList();
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (visibleCommands.length) {
          activeIndex = (activeIndex + 1) % visibleCommands.length;
          renderList();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (visibleCommands.length) {
          activeIndex = (activeIndex - 1 + visibleCommands.length) % visibleCommands.length;
          renderList();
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

  function showOutput(text) {
    if (!outputEl) return;
    outputEl.textContent = text;
    outputEl.hidden = false;
  }

  function executeCommand(cmd) {
    if (!cmd) return;
    if (!cmd.keepOpen) closePalette();
    cmd.run({ showOutput });
  }

  function renderList() {
    if (!listEl || !inputEl) return;
    const lang = getLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    visibleCommands = matchCommands(COMMANDS, inputEl.value, isDevUnlocked());
    if (activeIndex >= visibleCommands.length) activeIndex = 0;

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
      li.role = "option";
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
        activeIndex = idx;
        renderList();
      });
      li.addEventListener("click", () => executeCommand(cmd));
      listEl.appendChild(li);

      if (idx === activeIndex) {
        inputEl.setAttribute("aria-activedescendant", optId);
        li.scrollIntoView({ block: "nearest" });
      }
    });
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
    backdrop.hidden = false;
    renderList();
    requestAnimationFrame(() => inputEl.focus());
  }

  function closePalette() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  // Global keyboard shortcuts: Ctrl+K / Cmd+K or `/`
  document.addEventListener("keydown", (e) => {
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

  // Android-style 7-tap avatar unlock (supports mouse, touch, and keyboard Enter/Space)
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
        openPalette();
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
        openPalette();
      } else if (tapCount >= 4) {
        notify(copy.tapRemaining(7 - tapCount));
      }
    }

    avatar.addEventListener("click", handleAvatarTap);
    avatar.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleAvatarTap();
      }
    });
  }
})();
