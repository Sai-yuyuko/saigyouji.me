(function () {
  const PROMPT = "uuz@saigyouji:~$";
  const MAX_PATH_LEN = 60;

  const COPY = {
    en: {
      htmlLang: "en",
      pageTitle: "404 · No such room in Hakugyokurou · saigyouji.me",
      termTitle: "Hakugyokurou Terminal",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      descParts: ["The path you followed doesn't exist in Hakugyokurou — try a command above or pick a destination below."],
      homeBtn: "← Back to Home",
      inputAria: "Terminal command input",
      inputPlaceholder: "Type 'help' or 'cd works'…",
      tryHint: "Try 'help' or press Ctrl+K",
      tryHintTouch: "Tap a button below or type 'help'",
      seasonQuotes: {
        spring: "Cherry blossoms veiled the path home; the traveler seems lost.",
        summer: "Fireflies drifted deep into the garden, where no path remains.",
        autumn: "Crimson leaves buried the trail, and the page you sought has blown away.",
        winter: "Fresh snow covered every footprint; this path leads only to quietude."
      },
      sudoReply: "No root here. Only sakura.",
      helpLines: [
        "Available commands:",
        "  help              Show this help",
        "  ls                List available pages",
        "  cd <page>         Navigate to a page (e.g. cd works)",
        "  home              Go to /",
        "  works             Go to /projects.html",
        "  play              Go to /arcade.html",
        "  angya             Go to /travel.html",
        "  kitchen           Go to /kitchen.html",
        "  colophon          Go to /colophon.html",
        "  clear             Clear output"
      ]
    },
    zh: {
      htmlLang: "zh-CN",
      pageTitle: "404 · 白玉楼里没有这个房间 · saigyouji.me",
      termTitle: "白玉楼终端",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      descParts: [
        { nb: "你访问的路径不存在于白玉楼中——" },
        { nb: "可以在上方终端输入命令，" },
        { nb: "或直接点击下方按钮返回。" }
      ],
      homeBtn: "← 返回白玉楼主页",
      inputAria: "终端输入",
      inputPlaceholder: "输入 help 或 cd works…",
      tryHint: "试试 help 或按 Ctrl+K",
      tryHintTouch: "点下方按钮或输入 help",
      seasonQuotes: {
        spring: "樱花遮住了归途，旅人似乎迷路了。",
        summer: "流萤飞向了庭院深处，这里却没有路。",
        autumn: "红叶掩埋了小径，你寻找的页面已随风而去。",
        winter: "白雪覆盖了足迹，这条路通往一片寂静。"
      },
      sudoReply: "这里是白玉楼，没有 root，只有樱花。",
      helpLines: [
        "可用命令：",
        "  help              查看命令列表",
        "  ls                列出可访问页面",
        "  cd <page>         跳转到对应页面（如 cd works）",
        "  home              返回主页 /",
        "  works             前往作品页 /projects.html",
        "  play              前往音游页 /arcade.html",
        "  angya             前往全国行脚 /travel.html",
        "  kitchen           前往白玉楼厨房 /kitchen.html",
        "  colophon          查看关于本站 /colophon.html",
        "  clear             清空终端输出"
      ]
    },
    ja: {
      htmlLang: "ja",
      pageTitle: "404 · 白玉楼にその部屋はありません · saigyouji.me",
      termTitle: "白玉楼ターミナル",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      descParts: [
        { nb: "お探しのパスは白玉楼に存在しません。" },
        { nb: "上のターミナルでコマンドを入力するか、" },
        { nb: "下のボタンから移動できます。" }
      ],
      homeBtn: "← ホームへ戻る",
      inputAria: "ターミナル入力",
      inputPlaceholder: "help または cd works を入力…",
      tryHint: "help を入力するか、Ctrl+K を押してみてください",
      tryHintTouch: "下のボタンをタップするか、help を入力してみてください",
      seasonQuotes: {
        spring: "桜の花びらが帰り道を隠し、旅人は迷ってしまったようです。",
        summer: "蛍は庭の奥へと飛び去り、その先に道はありませんでした。",
        autumn: "紅葉が小道を埋め尽くし、お探しのページは風と共に消えました。",
        winter: "降り積もる雪が足跡を隠し、この道は静寂へと続いています。"
      },
      sudoReply: "ここに root はありません。あるのは桜だけです。",
      helpLines: [
        "使用可能なコマンド：",
        "  help              このヘルプを表示",
        "  ls                移動先ページを一覧表示",
        "  cd <page>         ページへ移動（例：cd works）",
        "  home              ホーム / へ移動",
        "  works             制作物 /projects.html へ移動",
        "  play              音ゲー /arcade.html へ移動",
        "  angya             全国行脚 /travel.html へ移動",
        "  kitchen           白玉楼キッチン /kitchen.html へ移動",
        "  colophon          サイトについて /colophon.html へ移動",
        "  clear             出力をクリア"
      ]
    }
  };

  const ROUTE_TARGETS = {
    home: "/",
    index: "/",
    top: "/",
    "~": "/",
    "/": "/",
    works: "/projects.html",
    work: "/projects.html",
    projects: "/projects.html",
    project: "/projects.html",
    repo: "/projects.html",
    repos: "/projects.html",
    code: "/projects.html",
    play: "/arcade.html",
    arcade: "/arcade.html",
    game: "/arcade.html",
    games: "/arcade.html",
    rhythm: "/arcade.html",
    music: "/arcade.html",
    angya: "/travel.html",
    travel: "/travel.html",
    map: "/travel.html",
    japan: "/travel.html",
    trip: "/travel.html",
    trips: "/travel.html",
    kitchen: "/kitchen.html",
    recipe: "/kitchen.html",
    recipes: "/kitchen.html",
    cook: "/kitchen.html",
    cooking: "/kitchen.html",
    food: "/kitchen.html",
    colophon: "/colophon.html",
    about: "/colophon.html",
    credits: "/colophon.html",
    privacy: "/colophon.html",
    license: "/colophon.html"
  };

  function formatDisplayPath(rawPathname) {
    const raw = typeof rawPathname === "string" && rawPathname ? rawPathname : "/";
    let decoded = raw;
    try {
      decoded = decodeURIComponent(raw);
    } catch (_) {
      decoded = raw;
    }
    if (decoded.length > MAX_PATH_LEN) {
      return decoded.slice(0, MAX_PATH_LEN) + "…";
    }
    return decoded;
  }

  function suggestRoute(rawPathname) {
    const raw = typeof rawPathname === "string" ? rawPathname : "";
    let decoded = raw;
    try {
      decoded = decodeURIComponent(raw);
    } catch (_) {
      decoded = raw;
    }
    const segment = decoded
      .split("/")
      .filter(Boolean)[0];
    if (!segment) return null;
    const key = segment
      .toLowerCase()
      .replace(/\.(html?|php|aspx?)$/, "");
    return ROUTE_TARGETS[key] || null;
  }

  const root = document.documentElement;
  const savedTheme = window.SiteCore?.getStorage?.("saigyouji-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      window.SiteCore?.setStorage?.("saigyouji-theme", next);
      window.SaigyoujiAchievements?.track("theme_change", { theme: next });
    });
  }

  function detectLang() {
    const saved = window.SiteCore?.getStorage?.("saigyouji-lang");
    if (saved && COPY[saved]) return saved;
    const browser = (navigator.language || "").toLowerCase();
    if (browser.startsWith("zh")) return "zh";
    if (browser.startsWith("ja")) return "ja";
    return "en";
  }

  let currentLang = detectLang();
  const termCardEl = document.querySelector(".nf-terminal");
  const logEl = document.getElementById("nf-term-log");
  const inputEl = document.getElementById("nf-term-input");
  const isCoarsePointer = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const displayPath = formatDisplayPath(window.location.pathname);
  const suggestedTarget = suggestRoute(window.location.pathname);
  const history = [];
  let historyIdx = -1;

  function getTryHint(loc) {
    return isCoarsePointer ? loc.tryHintTouch : loc.tryHint;
  }

  function renderDesc(parts) {
    const el = document.getElementById("nf-desc");
    if (!el) return;
    el.textContent = "";
    parts.forEach((part) => {
      if (typeof part === "string") {
        el.appendChild(document.createTextNode(part));
      } else if (part && part.nb) {
        const span = document.createElement("span");
        span.className = "nb";
        span.textContent = part.nb;
        el.appendChild(span);
      }
    });
  }

  function scrollLog() {
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }

  function appendLine(text, variant) {
    if (!logEl) return null;
    const div = document.createElement("div");
    div.className = variant ? `term-line term-line--${variant}` : "term-line";
    div.textContent = text;
    logEl.appendChild(div);
    scrollLog();
    return div;
  }

  function appendCmdEcho(rawCmd) {
    if (!logEl) return;
    const row = document.createElement("div");
    row.className = "term-line term-line--cmd";
    const promptSpan = document.createElement("span");
    promptSpan.className = "term-prompt";
    promptSpan.textContent = PROMPT;
    const cmdSpan = document.createElement("span");
    cmdSpan.className = "term-cmd-text";
    cmdSpan.textContent = ` ${rawCmd}`;
    row.append(promptSpan, cmdSpan);
    logEl.appendChild(row);
    scrollLog();
  }

  function getActiveSeason() {
    if (window.SiteCore && typeof window.SiteCore.getSeasonState === "function") {
      return window.SiteCore.getSeasonState().season;
    }
    const attr = root.getAttribute("data-season");
    return (attr === "spring" || attr === "summer" || attr === "autumn" || attr === "winter") ? attr : "spring";
  }

  function getSeasonQuote(loc) {
    const quotes = (loc && loc.seasonQuotes) || COPY.en.seasonQuotes;
    const season = getActiveSeason();
    return quotes[season] || quotes.spring;
  }

  function renderBanner() {
    if (!logEl) return;
    logEl.textContent = "";
    appendCmdEcho(`cd ${displayPath}`);
    appendLine(`bash: ${displayPath}: No such file or directory`, "error");

    if (suggestedTarget) {
      const hintRow = document.createElement("div");
      hintRow.className = "term-line nf-term-hint";
      const prefix = document.createTextNode("hint: did you mean ");
      const link = document.createElement("a");
      link.className = "nf-term-link";
      link.href = suggestedTarget;
      link.textContent = suggestedTarget;
      const suffix = document.createTextNode(" ?");
      hintRow.append(prefix, link, suffix);
      logEl.appendChild(hintRow);
    }

    const loc = COPY[currentLang] || COPY.en;
    const seasonQuoteEl = appendLine(getSeasonQuote(loc), "muted");
    if (seasonQuoteEl) seasonQuoteEl.id = "nf-season-quote";
    const hintEl = appendLine(getTryHint(loc), "muted");
    if (hintEl) hintEl.id = "nf-try-hint";
    scrollLog();
  }

  function navigateTo(target) {
    appendLine(`-> ${target}`, "muted");
    window.location.href = target;
  }

  // Standalone mini command table (intentionally independent of palette.js)
  const MINI_COMMANDS = {
    help() {
      const loc = COPY[currentLang] || COPY.en;
      loc.helpLines.forEach((line) => appendLine(line));
    },
    "?"() {
      MINI_COMMANDS.help();
    },
    ls() {
      appendLine("home/   works/   play/   angya/   kitchen/   colophon/");
    },
    cd(arg) {
      if (!arg) {
        navigateTo("/");
        return;
      }
      const cleaned = arg.replace(/^\/+|\/+$/g, "").toLowerCase().replace(/\.html?$/, "");
      const target = ROUTE_TARGETS[arg.toLowerCase()] || ROUTE_TARGETS[cleaned];
      if (target) {
        navigateTo(target);
      } else {
        appendLine(`bash: cd: ${arg}: No such file or directory`, "error");
      }
    },
    home() {
      navigateTo("/");
    },
    works() {
      navigateTo("/projects.html");
    },
    play() {
      navigateTo("/arcade.html");
    },
    angya() {
      navigateTo("/travel.html");
    },
    kitchen() {
      navigateTo("/kitchen.html");
    },
    colophon() {
      navigateTo("/colophon.html");
    },
    sudo() {
      const loc = COPY[currentLang] || COPY.en;
      appendLine(loc.sudoReply, "muted");
    },
    clear() {
      if (logEl) logEl.textContent = "";
    }
  };

  function runInput(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return;
    history.push(trimmed);
    historyIdx = history.length;
    appendCmdEcho(trimmed);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ");
    const handler = Object.prototype.hasOwnProperty.call(MINI_COMMANDS, cmd)
      ? MINI_COMMANDS[cmd]
      : null;

    if (handler) {
      handler(arg);
    } else {
      appendLine(`bash: ${parts[0]}: command not found`, "error");
    }
  }

  function applyLang() {
    const loc = COPY[currentLang] || COPY.en;
    root.lang = loc.htmlLang;
    document.title = loc.pageTitle;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set("nf-term-title", loc.termTitle);
    set("nav-home", loc.navHome);
    set("nav-projects", loc.navProjects);
    set("nav-arcade", loc.navArcade);
    set("nav-travel", loc.navTravel);
    set("nav-kitchen", loc.navKitchen);
    renderDesc(loc.descParts);
    set("nf-home", loc.homeBtn);
    set("nf-projects", loc.navProjects);
    set("nf-arcade", loc.navArcade);
    set("nf-travel", loc.navTravel);

    const seasonQuoteEl = document.getElementById("nf-season-quote");
    if (seasonQuoteEl) seasonQuoteEl.textContent = getSeasonQuote(loc);

    const tryHintEl = document.getElementById("nf-try-hint");
    if (tryHintEl) tryHintEl.textContent = getTryHint(loc);

    if (inputEl) {
      inputEl.setAttribute("aria-label", loc.inputAria);
      inputEl.placeholder = loc.inputPlaceholder;
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });
  }

  if (inputEl) {
    inputEl.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") {
        e.preventDefault();
        const val = inputEl.value;
        inputEl.value = "";
        runInput(val);
        return;
      }
      if (e.key === "ArrowUp") {
        if (!history.length) return;
        e.preventDefault();
        historyIdx = Math.max(0, historyIdx - 1);
        inputEl.value = history[historyIdx] || "";
        return;
      }
      if (e.key === "ArrowDown") {
        if (!history.length) return;
        e.preventDefault();
        historyIdx = Math.min(history.length, historyIdx + 1);
        inputEl.value = history[historyIdx] || "";
      }
    });
  }

  if (termCardEl && inputEl) {
    termCardEl.addEventListener("click", (e) => {
      if (e.target && e.target.closest("a, button, input")) return;
      const sel = window.getSelection ? String(window.getSelection()) : "";
      if (!sel) inputEl.focus();
    });
  }

  document.querySelectorAll("#nf-quick-row .term-quick-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.dataset.cmd;
      if (cmd) runInput(cmd);
    });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!next || !COPY[next] || next === currentLang) return;
      currentLang = next;
      window.SiteCore?.setStorage?.("saigyouji-lang", currentLang);
      applyLang();
      window.SaigyoujiAchievements?.track("lang_change", { lang: currentLang });
    });
  });

  window.addEventListener("saigyouji:season-change", () => {
    const loc = COPY[currentLang] || COPY.en;
    const seasonQuoteEl = document.getElementById("nf-season-quote");
    if (seasonQuoteEl) seasonQuoteEl.textContent = getSeasonQuote(loc);
  });

  if (window.SiteCore && window.SiteCore.initSakura) {
    window.SiteCore.initSakura({
      petalCount: 12,
      ignoreSelector: "button, a, input, .nf-terminal"
    });
  }

  renderBanner();
  applyLang();

  // Auto-focus only on fine-pointer (desktop) devices so mobile keyboards don't pop up
  if (inputEl && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    inputEl.focus();
  }
})();
