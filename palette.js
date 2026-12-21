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
  const paletteUrl = isBrowser && document.currentScript?.src;
  const navBase = () => (isBrowser && window.location.protocol === "file:" ? "./" : "/");

  const UI_COPY = {
    en: {
      placeholder: "Search commands, works, recipes and places…",
      paletteDialogAria: "Command palette",
      empty: "No matches. Try another keyword.",
      loading: "Loading site search…",
      needsConnection: "Needs a connection",
      failed: "Content unavailable. Commands still work.",
      groups: { command: "Commands", darkroom: "Darkroom", work: "Works", article: "Writing", arcade: "Rhythm Games", recipe: "Kitchen", travel: "Angya", changelog: "Changelog", visited: "Visited", wishlist: "Wishlist", unvisited: "Not visited" },
      hint: "↑↓ Navigate · Enter Run · Esc Close",
      resultsCount: (n) => `${n} result${n === 1 ? "" : "s"}`,
      devBadge: "DEV",
      devOn: "Developer Mode unlocked ✦ Press Ctrl+K or `/` to explore!",
      devAlready: "Developer Mode is already enabled ✦",
      devOff: "Developer Mode disabled",
      tapRemaining: (n) => `${n} more tap${n === 1 ? "" : "s"} to enable Developer Mode…`,
      copiedEmail: `Copied: ${EMAIL}`,
      stormStarted: "Sakura storm unleashed 🌸",
      stormReduced: "Reduced motion is enabled — sakura storm skipped",
      loadingApi: "Fetching from saigyouji-api…",
      loadingGame: "Loading rhythm game…",
      gameError: "Could not load the game. Check the rhythm/ files and reload the page.",
      apiTimeout: "Request timed out. Please try again.",
      apiError: "Service temporarily unavailable. Please try again shortly.",
      askTitle: "Site Assistant",
      askCloseAria: "Close assistant",
      askFaqAria: "Quick preset questions",
      askWelcome: "Pick a quick question below for an instant answer, or type your own to ask the AI assistant.",
      askPlaceholder: "Ask something else…",
      askSend: "Ask AI",
      askThinking: "Thinking…",
      askSourcePreset: "Owner Preset",
      askSourceAi: "AI Generated · May make mistakes",
      askSessionBadge: (rem, mins) => `${rem}/5 left · ~${mins}m`,
      askComposerMetaPending: "First AI question requires 1 quick visual check (unlocks 5 questions).",
      askComposerMetaActive: (rem, mins) => `Verified · ${rem}/5 left (~${mins}m)`,
      askVerifyHint: "Complete one quick visual check to unlock 5 questions for 10 minutes.",
      askWaking: "Waking up verification server… (~20s on first load)",
      askVerifyBack: "← Cancel",
      askNoteMain: "Experimental AI · Gemini Free Tier · May make mistakes · Do not enter personal info.",
      askNoteMailPrefix: "Prefer skipping visual verification? Email ",
      termTitle: "Hakugyokurou Terminal",
      termWelcome: "Hakugyokurou Read-Only Shell v1.0 — Type 'help' to list commands, or press Esc to close.",
      termPlaceholder: "Type a command (e.g. help, status, ls works)…",
      termHint: "Enter Run · Tab Complete · ↑↓ History · Esc Close",
      termCloseAria: "Close terminal",
      termInputAria: "Terminal command input",
      termQuickAria: "Quick commands",
      termNotFound: (name) => `${name}: command not found. Try 'help'.`,
      termNotFoundSuggest: (name, suggestion) => `${name}: command not found. Did you mean '${suggestion}'? Try 'help'.`,
      termLsUsage: "Available targets: works  (try 'ls works')",
      termLsNotFound: (target) => `ls: cannot access '${target}': No such virtual path. Try 'ls works'.`,
      termCatUsage: "Usage: cat <file>  (try 'cat now' or 'cat blog')",
      termCatNotFound: (target) => `cat: ${target}: No such virtual file. Try 'cat now' or 'cat blog'.`,
      termThemeUsage: "Usage: theme [dark|light|toggle]",
      termThemeSwitched: (label) => `Theme → ${label}`,
      termSeasonUsage: "Usage: season [auto|spring|summer|autumn|winter]",
      termSeasonSwitched: (label) => `Season → ${label}`,
      termLangUsage: (cur) => `Current language: ${cur} · Usage: lang <en|zh|ja>`,
      termLangSwitched: (label) => `Language → ${label}`,
      termWhoami: [
        "Saigyouji UUZ · saigyouji.me (Hakugyokurou)",
        "Interests: Unity · VRChat · Photography · Touhou · Rhythm Games · Coffee & Cooking",
        "Languages: EN · 中文 · 日本語",
        `Contact:   ${EMAIL}`
      ]
    },
    zh: {
      placeholder: "搜索命令、作品、文章、食谱与行脚…",
      paletteDialogAria: "命令面板",
      empty: "没有找到结果，试试其他关键词。",
      loading: "正在加载搜索索引…",
      needsConnection: "需要联网",
      failed: "暂时无法搜索内容，仍可使用命令。",
      groups: { command: "命令", darkroom: "暗房", work: "作品", article: "技术文章", arcade: "音游履历", recipe: "食谱", travel: "全国行脚", changelog: "更新日志", visited: "已到访", wishlist: "计划前往", unvisited: "尚未到访" },
      hint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
      resultsCount: (n) => `找到 ${n} 条结果`,
      devBadge: "开发者",
      devOn: "已开启开发者模式 ✦ 按 Ctrl+K 或 `/` 试试隐藏命令！",
      devAlready: "你已经处于开发者模式了 ✦",
      devOff: "已关闭开发者模式",
      tapRemaining: (n) => `再点 ${n} 次即可开启开发者模式…`,
      copiedEmail: `已复制: ${EMAIL}`,
      stormStarted: "白玉楼樱吹雪发动 🌸",
      stormReduced: "已开启减少动态效果，跳过樱花暴风雨",
      loadingApi: "正在请求 saigyouji-api…",
      loadingGame: "正在加载音游…",
      gameError: "音游加载失败，请检查 rhythm/ 目录中的文件并刷新页面。",
      apiTimeout: "请求超时，请稍后再试。",
      apiError: "服务暂时不可用，请稍后再试。",
      askTitle: "白玉楼小助手",
      askCloseAria: "关闭助手",
      askFaqAria: "常见问题快捷入口",
      askWelcome: "直接点击下方常见问题可秒出预设回答（免验证），或在下方自由提问让 AI 助手回答。",
      askPlaceholder: "还有其他问题？直接输入…",
      askSend: "问 AI",
      askThinking: "正在思考…",
      askSourcePreset: "站长预设回答",
      askSourceAi: "AI 生成 · 仅供参考",
      askSessionBadge: (rem, mins) => `剩余 ${rem}/5 次 · 约 ${mins} 分钟`,
      askComposerMetaPending: "自由提问需先完成 1 次视觉验证（解锁 10 分钟内 5 次提问）。",
      askComposerMetaActive: (rem, mins) => `已通过验证 · 剩余 ${rem}/5 次（约 ${mins} 分钟）`,
      askVerifyHint: "完成一次视觉验证，即可解锁 10 分钟内连续提问 5 次。",
      askWaking: "正在唤醒验证服务…（首次冷启动约 20 秒）",
      askVerifyBack: "← 取消",
      askNoteMain: "实验性 AI · Gemini 免费层 · 可能出错 · 请勿输入个人隐私。",
      askNoteMailPrefix: "不想做视觉验证？可直接发邮件联系：",
      termTitle: "白玉楼终端",
      termWelcome: "白玉楼只读终端 v1.0 — 输入 'help' 查看命令列表，按 Esc 随时退出。",
      termPlaceholder: "输入命令（如 help、status、ls works）…",
      termHint: "Enter 执行 · Tab 补全 · ↑↓ 历史 · Esc 退出",
      termCloseAria: "关闭终端",
      termInputAria: "终端命令输入框",
      termQuickAria: "快捷命令",
      termNotFound: (name) => `${name}: 未找到该命令，请输入 'help' 查看可用命令。`,
      termNotFoundSuggest: (name, suggestion) => `${name}: 未找到该命令。你是想输入 '${suggestion}' 吗？也可输入 'help' 查看全部。`,
      termLsUsage: "可查看目录：works（输入 'ls works' 查看作品列表）",
      termLsNotFound: (target) => `ls: 无法访问 '${target}'：虚拟路径不存在，试试 'ls works'。`,
      termCatUsage: "用法：cat <文件>（试试 'cat now' 或 'cat blog'）",
      termCatNotFound: (target) => `cat: ${target}: 虚拟文件不存在，试试 'cat now' 或 'cat blog'。`,
      termThemeUsage: "用法：theme [dark|light|toggle]",
      termThemeSwitched: (label) => `主题已切换 → ${label}`,
      termSeasonUsage: "用法：season [auto|spring|summer|autumn|winter]",
      termSeasonSwitched: (label) => `季节已切换 → ${label}`,
      termLangUsage: (cur) => `当前语言：${cur} · 用法：lang <en|zh|ja>`,
      termLangSwitched: (label) => `语言已切换 → ${label}`,
      termWhoami: [
        "Saigyouji UUZ · saigyouji.me（幽幽子的白玉楼）",
        "兴趣：Unity · VRChat · 拍照 · 东方 Project · 音游 · 咖啡与烹饪",
        "语言：中文 · EN · 日本語",
        `联系：${EMAIL}`
      ]
    },
    ja: {
      placeholder: "コマンド・作品・記事・レシピ・行脚を検索…",
      paletteDialogAria: "コマンドパレット",
      empty: "見つかりません。別のキーワードをお試しください。",
      loading: "検索データを読み込み中…",
      needsConnection: "通信が必要",
      failed: "コンテンツを検索できません。コマンドは利用できます。",
      groups: { command: "コマンド", darkroom: "暗室", work: "作品", article: "技術記事", arcade: "音ゲー", recipe: "レシピ", travel: "全国行脚", changelog: "更新履歴", visited: "訪問済み", wishlist: "行きたい", unvisited: "未訪問" },
      hint: "↑↓ 移動 · Enter 実行 · Esc 閉じる",
      resultsCount: (n) => `${n} 件の検索結果`,
      devBadge: "開発者",
      devOn: "開発者モードが有効になりました ✦ Ctrl+K または `/` で開けます！",
      devAlready: "すでに開発者モードです ✦",
      devOff: "開発者モードを無効にしました",
      tapRemaining: (n) => `あと ${n} 回タップで開発者モードを有効化…`,
      copiedEmail: `コピーしました: ${EMAIL}`,
      stormStarted: "桜吹雪モード発動 🌸",
      stormReduced: "視差効果を減らす設定のためスキップしました",
      loadingApi: "saigyouji-api へ問い合わせ中…",
      loadingGame: "音楽ゲームを読み込み中…",
      gameError: "読み込みに失敗しました。rhythm/ 内のファイルを確認し、ページを再読み込みしてください。",
      apiTimeout: "タイムアウトしました。もう一度お試しください。",
      apiError: "一時的に接続できませんでした。しばらくしてお試しください。",
      askTitle: "白玉楼アシスタント",
      askCloseAria: "アシスタントを閉じる",
      askFaqAria: "よくある質問",
      askWelcome: "下のよくある質問は認証なしで即答します。自由な質問は下の入力欄から AI に聞けます。",
      askPlaceholder: "他の質問を入力…",
      askSend: "AI に聞く",
      askThinking: "考え中…",
      askSourcePreset: "管理人の定型回答",
      askSourceAi: "AI 生成・誤りの可能性あり",
      askSessionBadge: (rem, mins) => `残り ${rem}/5 回 · 約 ${mins} 分`,
      askComposerMetaPending: "自由質問は初回のみ視覚認証が必要です（10分間・5回分）。",
      askComposerMetaActive: (rem, mins) => `認証済み · 残り ${rem}/5 回（約 ${mins} 分）`,
      askVerifyHint: "視覚認証を1回クリアすると、10分間最大5回まで質問できます。",
      askWaking: "認証サーバーを起動中…（初回は約20秒）",
      askVerifyBack: "← キャンセル",
      askNoteMain: "実験的 AI · Gemini 無料枠 · 誤りの可能性あり · 個人情報は入力しないでください。",
      askNoteMailPrefix: "視覚認証が難しい場合はメールでご連絡ください：",
      termTitle: "白玉楼ターミナル",
      termWelcome: "白玉楼 読み取り専用シェル v1.0 — 'help' でコマンド一覧、Esc で閉じます。",
      termPlaceholder: "コマンドを入力（例: help, status, ls works）…",
      termHint: "Enter 実行 · Tab 補完 · ↑↓ 履歴 · Esc 閉じる",
      termCloseAria: "ターミナルを閉じる",
      termInputAria: "ターミナルコマンド入力",
      termQuickAria: "クイックコマンド",
      termNotFound: (name) => `${name}: コマンドが見つかりません。'help' で一覧を確認してください。`,
      termNotFoundSuggest: (name, suggestion) => `${name}: コマンドが見つかりません。'${suggestion}' の入力ミスですか？ 'help' で一覧を確認できます。`,
      termLsUsage: "利用可能な対象: works（'ls works' で制作物一覧を表示）",
      termLsNotFound: (target) => `ls: '${target}' にアクセスできません。'ls works' をお試しください。`,
      termCatUsage: "使い方: cat <ファイル>（'cat now' や 'cat blog' を試してください）",
      termCatNotFound: (target) => `cat: ${target}: 仮想ファイルが見つかりません。'cat now' や 'cat blog' をお試しください。`,
      termThemeUsage: "使い方: theme [dark|light|toggle]",
      termThemeSwitched: (label) => `テーマ切替 → ${label}`,
      termSeasonUsage: "使い方: season [auto|spring|summer|autumn|winter]",
      termSeasonSwitched: (label) => `季節切替 → ${label}`,
      termLangUsage: (cur) => `現在の言語: ${cur} · 使い方: lang <en|zh|ja>`,
      termLangSwitched: (label) => `言語切替 → ${label}`,
      termWhoami: [
        "Saigyouji UUZ · saigyouji.me（幽々子の白玉楼）",
        "興味：Unity · VRChat · 写真撮影 · 東方Project · 音ゲー · コーヒー・料理",
        "言語：日本語 · EN · 中文",
        `連絡先：${EMAIL}`
      ]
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
      if (flag) {
        localStorage.setItem(DEV_STORAGE_KEY, "1");
        window.SaigyoujiAchievements?.track("dev_unlock");
      } else {
        localStorage.removeItem(DEV_STORAGE_KEY);
      }
    } catch {}
  }

  const ASK_ERRORS = {
    en: {
      verify: "Verification is unavailable. Try a preset question or email me.",
      failed: "The answer was incorrect or the challenge expired. Try a new one.",
      refresh: "New challenge",
      timeout: "The AI request timed out. Try again later or choose a preset.",
      daily: "Today's AI quota is used up. Try again tomorrow or choose a preset.",
      exhausted: "You've used all 5 questions. Verify again to ask more.",
      expired: "Verification expired. Verify again to continue.",
      unavailable: "AI is temporarily unavailable. Try again later or choose a preset.",
      offline: "You're offline. Check your connection or choose a preset."
    },
    zh: {
      verify: "验证服务暂时不可用，请试试预设问题或发邮件联系我。",
      failed: "答案不对或题目已过期，请换一题再试。",
      refresh: "换一题",
      timeout: "AI 响应超时，请稍后再试或选择预设问题。",
      daily: "今天的 AI 提问额度已用完，明天再来，或试试预设问题。",
      exhausted: "本次的 5 次提问已用完，请重新验证后继续。",
      expired: "验证已过期，请重新验证后继续。",
      unavailable: "AI 暂时不可用，请稍后再试或选择预设问题。",
      offline: "网络不可用，请检查连接或选择预设问题。"
    },
    ja: {
      verify: "現在、認証サービスを利用できません。定型質問かメールをご利用ください。",
      failed: "回答が違うか、問題の期限が切れました。新しい問題でお試しください。",
      refresh: "新しい問題",
      timeout: "AI の応答がタイムアウトしました。後でもう一度試すか、定型質問をご利用ください。",
      daily: "本日の AI 質問枠を使い切りました。明日またお試しいただくか、定型質問をご利用ください。",
      exhausted: "5 回の質問枠を使い切りました。続けるには再認証してください。",
      expired: "認証の有効期限が切れました。もう一度認証してください。",
      unavailable: "現在 AI を利用できません。後でもう一度試すか、定型質問をご利用ください。",
      offline: "オフラインです。接続を確認するか、定型質問をご利用ください。"
    }
  };

  function sessionStatus(session, now = Date.now()) {
    if (session?.remaining === 0) return "exhausted";
    if (!session?.token || !(session.remaining > 0)) return "missing";
    return session.expiresAt > now ? "active" : "expired";
  }

  async function requestAnswer(question, auth, {
    send = fetch, controller = new AbortController(), timeout = 18000
  } = {}) {
    const { signal } = controller;
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await send(`${API_BASE}/ask`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, ...auth }), signal
      });
      const data = await res.json();
      // The Worker currently uses 429 for two different conditions.
      if (res.status === 429) {
        return { error: /rate.limit/i.test(data?.error) ? "unavailable" : "daily" };
      }
      if (res.status === 403 && data?.requireVerify) {
        return { error: auth.sessionToken ? "expired" : "failed" };
      }
      if (res.status === 503 && /verification service/i.test(data?.error)) return { error: "verify" };
      if (!res.ok || typeof data?.answer !== "string" || !data.answer.trim()) return { error: "unavailable" };
      return { answer: data.answer, sessionToken: data.sessionToken, remaining: data.remaining, expiresAt: data.expiresAt };
    } catch (err) {
      if (signal.aborted || err?.name === "AbortError") return { error: "timeout" };
      return { error: err instanceof TypeError ? "offline" : "unavailable" };
    } finally {
      clearTimeout(timer);
    }
  }

  let sessionNotice = "";
  function readAskSession() {
    if (!isBrowser) return null;
    try {
      const raw = sessionStorage.getItem(ASK_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const status = sessionStatus(parsed);
      if (status === "active") return parsed;
      if (status !== "missing") sessionNotice = status;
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
      window.SaigyoujiAchievements?.track("lang_change", { lang });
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
  let openTerminalModalFn = () => {};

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
      id: "nav-darkroom",
      devOnly: false,
      title: { en: "Open Darkroom", zh: "打开暗房", ja: "暗室を開く" },
      keywords: ["darkroom", "VRChat", "photography", "摄影", "写真", "暗房", "暗室"],
      run: () => { window.location.href = navBase() + "darkroom.html"; }
    },
    {
      id: "nav-kitchen",
      devOnly: false,
      title: { en: "Go to Hakugyokurou Kitchen", zh: "前往白玉楼厨房", ja: "白玉楼キッチンへ" },
      keywords: ["kitchen", "recipe", "recipes", "cook", "cooking", "food", "pasta", "coffee", "厨房", "食谱", "料理", "キッチン", "レシピ"],
      run: () => { window.location.href = `${navBase()}kitchen.html`; }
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
      title: { en: "Toggle Dark / Light Theme", zh: "切换暗色 / 亮色主题", ja: "ダーク / ライトテーマ切替" },
      keywords: ["theme", "dark", "light", "mode", "主题", "深色", "浅色", "テーマ", "夜桜", "春桜"],
      run: () => {
        const btn = document.getElementById("theme-toggle");
        if (btn) btn.click();
        else {
          const root = document.documentElement;
          const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
          root.setAttribute("data-theme", next);
          try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
          window.SaigyoujiAchievements?.track("theme_change", { theme: next });
        }
      }
    },
    {
      id: "season-auto",
      devOnly: false,
      title: { en: "Season → Auto (JST)", zh: "季节 → 自动（日本时间）", ja: "季節 → 自動（日本時間）" },
      keywords: ["season", "auto", "jst", "季节", "自动", "四季", "季節", "自動"],
      run: () => {
        const res = applySeasonTarget("auto");
        const lang = getLang();
        const meta = getSeasonMeta(res.season);
        const label = (meta && meta[lang]) || res.season;
        notify(lang === "zh" ? `季节：自动 (${label})` : lang === "ja" ? `季節：自動 (${label})` : `Season: Auto (${label})`);
      }
    },
    {
      id: "season-spring",
      devOnly: false,
      title: { en: "Season → Eternal Sakura (Spring)", zh: "季节 → 西行春樱（春）", ja: "季節 → 西行春桜（春）" },
      keywords: ["season", "spring", "sakura", "春", "樱花", "西行春樱", "春桜"],
      run: () => {
        applySeasonTarget("spring");
        const lang = getLang();
        const meta = getSeasonMeta("spring");
        notify((meta && meta[lang]) || "Spring");
      }
    },
    {
      id: "season-summer",
      devOnly: false,
      title: { en: "Season → Firefly Garden (Summer)", zh: "季节 → 幽庭流萤（夏）", ja: "季節 → 幽庭の蛍（夏）" },
      keywords: ["season", "summer", "firefly", "夏", "萤火虫", "幽庭流萤", "蛍"],
      run: () => {
        applySeasonTarget("summer");
        const lang = getLang();
        const meta = getSeasonMeta("summer");
        notify((meta && meta[lang]) || "Summer");
      }
    },
    {
      id: "season-autumn",
      devOnly: false,
      title: { en: "Season → Autumn Reverie (Autumn)", zh: "季节 → 冥界红叶（秋）", ja: "季節 → 冥界の紅葉（秋）" },
      keywords: ["season", "autumn", "fall", "maple", "秋", "红叶", "银杏", "冥界红叶", "紅葉"],
      run: () => {
        applySeasonTarget("autumn");
        const lang = getLang();
        const meta = getSeasonMeta("autumn");
        notify((meta && meta[lang]) || "Autumn");
      }
    },
    {
      id: "season-winter",
      devOnly: false,
      title: { en: "Season → Silent Snow (Winter)", zh: "季节 → 白玉初雪（冬）", ja: "季節 → 白玉の初雪（冬）" },
      keywords: ["season", "winter", "snow", "冬", "雪", "白玉初雪", "初雪"],
      run: () => {
        applySeasonTarget("winter");
        const lang = getLang();
        const meta = getSeasonMeta("winter");
        notify((meta && meta[lang]) || "Winter");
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
    {
      id: "open-journal",
      devOnly: false,
      title: { en: "Open Traveler's Journal", zh: "打开白玉楼旅人手帐", ja: "白玉楼の旅人手帳を開く" },
      keywords: ["journal", "achievements", "badges", "旅人手帐", "成就", "実績", "手帳"],
      run: () => {
        if (window.SaigyoujiAchievements && typeof window.SaigyoujiAchievements.openModal === "function") {
          window.SaigyoujiAchievements.openModal();
        } else {
          const btn = document.getElementById("journal-open");
          if (btn) btn.click();
        }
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
      id: "dev-terminal",
      devOnly: true,
      title: { en: "Open Terminal >_", zh: "打开命令行终端 >_", ja: "ターミナルを開く >_" },
      keywords: ["terminal", "cli", "shell", "console", "bash", "cmd", "终端", "命令行", "ターミナル"],
      run: () => openTerminalModalFn()
    },
    {
      id: "dev-sakura-storm",
      devOnly: true,
      title: { en: "Trigger Sakura Storm 🌸", zh: "发动白玉楼樱吹雪 🌸", ja: "桜吹雪モード発動 🌸" },
      keywords: ["sakura", "storm", "petals", "easter", "樱花", "暴风雨", "彩蛋", "桜吹雪"],
      run: () => {
        const copy = UI_COPY[getLang()] || UI_COPY.en;
        window.SaigyoujiAchievements?.track("sakura_storm");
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

  // Instant preset FAQs (zero CAPTCHA, zero API quota, always available)
  const PRESET_FAQS = [
    {
      id: "works",
      question: { en: "What projects have you built?", zh: "你做过哪些项目？", ja: "どんな制作物がありますか？" },
      answer: {
        en: "12 featured works & articles across VRChat tools, computer vision, AI, and Web: VRC-Darkroom (CPU-only VRChat darkroom & SteamVR wrist overlay), vrchat-whisper-osc (offline Faster-Whisper OSC captions), ArcSF (TypeScript/Wasm Arcaea score tracker), cv-screen-trigger, VRChatCaptureTranslator, gemini-adk-labs, angya-photo-sync (privacy-first EXIF-stripping & R2 photo CLI), web-rhythm-sync (Web Audio sync & calibration note), a torii sunset grading case study, a photography field note, an R2 travel photo pipeline write-up, and the saigyouji.me ecosystem.",
        zh: "共收录 12 组代表作品与技术短文，涵盖 VRChat 工具、计算机视觉、AI 与 Web：VRC-Darkroom（纯 CPU VRChat 暗房与 SteamVR 左手悬浮窗）、vrchat-whisper-osc（本地离线语音转 OSC 字幕）、ArcSF（TypeScript + Wasm Arcaea 查分器）、cv-screen-trigger、VRChatCaptureTranslator、gemini-adk-labs、angya-photo-sync（隐私优先 EXIF 清理与 R2 照片同步 CLI）、web-rhythm-sync（Web Audio 时钟同步与延迟校准短文及演示）、鸟居与夕阳的调色手记、暗房摄影随笔、Cloudflare R2 旅拍隐私处理流程长文，以及 saigyouji.me 四仓库生态。",
        ja: "VRChat ツール・画像処理・AI・Web にまたがる12件の作品・技術記事を公開中：VRC-Darkroom（CPU のみで動く VRChat 現像＆SteamVR 左手パネル）、vrchat-whisper-osc、ArcSF（TypeScript/Wasm 製 Arcaea スコア管理）、cv-screen-trigger、VRChatCaptureTranslator、gemini-adk-labs、angya-photo-sync（EXIF 削除＆R2 同期 CLI）、web-rhythm-sync（Web Audio 同期・校正記事＆デモ）、鳥居と夕焼けの色調補正記事、暗室の撮影記、Cloudflare R2 旅写真パイプライン解説記事、saigyouji.me エコシステム。"
      },
      link: { path: "projects.html", label: { en: "Open Works →", zh: "逛逛作品页 →", ja: "制作物ページへ →" } }
    },
    {
      id: "flagship",
      question: { en: "Which project are you proudest of?", zh: "最得意的作品是哪个？", ja: "一番おすすめの制作物は？" },
      answer: {
        en: "Two highlights: VRC-Darkroom (CPU-only Adaptive Airy v3.7 VRChat photo darkroom with SteamVR wrist overlay & VRCX frames) and ArcSF (browser-local SQLite WebAssembly tracker for 760+ Arcaea charts with zero uploads).",
        zh: "最推荐看两个：一个是主推项目 VRC-Darkroom（纯 CPU 自适应 VRChat 摄影暗房，带 SteamVR 左手悬浮窗与 VRCX 边框）；另一个是可以直接在线体验的 ArcSF（纯浏览器 Wasm 解析 st3 存档，不上传任何数据）。",
        ja: "おすすめは2つ：SteamVR 左手パネル付きの VRChat 現像ツール「VRC-Darkroom」と、ブラウザ内で完結する Arcaea 失点チェッカー「ArcSF」です。"
      },
      link: { url: "https://sai-yuyuko.github.io/ArcSF/", external: true, label: { en: "Try ArcSF Live ↗", zh: "在线体验 ArcSF ↗", ja: "ArcSF を試す ↗" } }
    },
    {
      id: "stack",
      question: { en: "How is this site built?", zh: "这个站是怎么做的？", ja: "このサイトはどう作られていますか？" },
      answer: {
        en: "Zero-build vanilla HTML/CSS/JS on GitHub Pages, paired with a standalone Cloudflare Workers + KV API (saigyouji-api) for live status, Steam/ListenBrainz sync, GitHub Releases, and this assistant—backed by automated Node unit tests and weekly link checks.",
        zh: "前端采用零构建原生 HTML/CSS/JS 托管在 GitHub Pages；后端拆分为独立仓库 saigyouji-api（Cloudflare Workers + KV），负责实时状态、Steam/听歌同步、Release 自动同步与小助手，并配齐自动化单元测试与每周死链巡检。",
        ja: "フロントはゼロビルドの純粋な HTML/CSS/JS（GitHub Pages）、バックエンドは Cloudflare Workers + KV（saigyouji-api）で構成し、自動テスト・自動デプロイ・週次リンクチェックを運用しています。"
      },
      link: { path: "colophon.html", label: { en: "Read Colophon →", zh: "查看关于本站 →", ja: "サイトについて →" } }
    },
    {
      id: "rhythm",
      question: { en: "What rhythm games do you play?", zh: "你玩哪些音游？", ja: "どんな音ゲーを遊びますか？" },
      answer: {
        en: "7 titles from 2020 to 2026: BanG Dream! (first game, Roselia fan), Arcaea (main game, peak #193 world rank), maimai DX (CN 舞極 + JP), CHUNITHM (TASOLLER + JP Rainbow Rating), SOUND VOLTEX (FAUCETWO, VF 16.335), Beat Saber (6163.84pp), and In Falsus.",
        zh: "从 2020 年入坑至今共 7 款：BanG Dream!（入坑作，推 Roselia）、Arcaea（主力，历史最高 #193）、maimai DX（国服舞極 + 日服）、CHUNITHM（抬手乐 + 日服虹 RA）、SDVX（法务司 2，VF 16.335）、Beat Saber（6163.84pp）与 In Falsus。",
        ja: "2020年から7タイトルをプレイ：バンドリ（入門・Roselia推し）、Arcaea（メイン・自己ベスト #193）、maimai DX、CHUNITHM（虹レート）、SDVX（VF 16.335）、Beat Saber（6163.84pp）、In Falsus。"
      },
      link: { path: "arcade.html", label: { en: "View Rhythm Timeline →", zh: "查看音游之路 →", ja: "音ゲーページへ →" } }
    },
    {
      id: "angya",
      question: { en: "Where in Japan have you visited?", zh: "你去过日本哪些地方？", ja: "日本はどこに行きましたか？" },
      answer: {
        en: "14 of 47 Japanese prefectures cleared so far (29.8%), spanning Tohoku (Fukushima), Kanto (Tokyo, Kanagawa), Hokuriku/Chubu (Niigata, Toyama, Ishikawa, Fukui), Kansai (Kyoto, Osaka, Hyogo, Nara), and Chugoku (Hiroshima). The SVG map is also open-sourced as japan-angya-map.",
        zh: "目前已点亮日本 47 都道府县中的 14 个（29.8%），涵盖东北（福岛）、关东（东京/神奈川）、北陆（新泻/富山/石川/福井）、关西（京都/大阪/兵库/奈良）及中国地区（广岛）。地图组件已作为 japan-angya-map 独立开源。",
        ja: "現在47都道府県中14県クリア（29.8%）。福島・東京・神奈川・北陸4県・関西・広島などを巡っています。地図自体は japan-angya-map としてオープンソース公開中です。"
      },
      link: { path: "travel.html", label: { en: "Open Angya Map →", zh: "打开全国行脚地图 →", ja: "全国行脚マップへ →" } }
    },
    {
      id: "contact",
      question: { en: "How can I reach you?", zh: "怎么联系你？", ja: "連絡先を教えてください" },
      answer: {
        en: `You can email ${EMAIL} directly, or connect via VRChat, X (@uuz_arcadexr), Discord, LINE, Steam, and GitHub. Languages: Chinese, English, and Japanese.`,
        zh: `可以直接发邮件到 ${EMAIL}，也可以通过 VRChat、X（@uuz_arcadexr）、Discord、LINE、Steam 或 GitHub 找到我。支持中文、英语和日语交流！`,
        ja: `${EMAIL} 宛てのメール、または VRChat・X（@uuz_arcadexr）・Discord・LINE・Steam・GitHub からお気軽にどうぞ。中国語・英語・日本語に対応しています。`
      },
      links: [
        { url: `mailto:${EMAIL}`, label: { en: `Email ${EMAIL}`, zh: `发邮件 (${EMAIL})`, ja: `メール (${EMAIL})` } },
        { url: "https://x.com/uuz_arcadexr", external: true, label: { en: "X (@uuz_arcadexr) ↗", zh: "X (@uuz_arcadexr) ↗", ja: "X (@uuz_arcadexr) ↗" } },
        { url: "https://github.com/Sai-yuyuko", external: true, label: { en: "GitHub ↗", zh: "GitHub ↗", ja: "GitHub ↗" } },
        { path: "index.html", hash: "#links-title", label: { en: "All Links on Home →", zh: "查看主页全部联系方式 →", ja: "トップの全リンクへ →" } }
      ]
    }
  ];

  function normalizeSearch(value) {
    return String(value || "").normalize("NFKC").toLowerCase().replace(/\s+/gu, "");
  }

  function searchGroups(commands, records, query, devUnlocked) {
    const q = normalizeSearch(query);
    const allowed = matchCommands(commands, query, devUnlocked);
    if (!q) return allowed;
    const words = query.trim().split(/\s+/).map(normalizeSearch);
    const matches = text => normalizeSearch(text).includes(q);
    const ranked = [];
    for (const item of [...allowed, ...records]) {
      const command = !item.type;
      const titles = typeof item.title === "string" ? [item.title] : Object.values(item.title);
      const keys = command ? [item.id, ...item.keywords] : [...(item.aliases || []), ...item.keywords];
      const summary = item.summary || [];
      const names = titles.map(normalizeSearch);
      let score = 0;
      if (names.includes(q) || normalizeSearch(item.code) === q || item.aliases?.some(alias => normalizeSearch(alias) === q)) score = command ? 100 : 95;
      else if (names.some(name => name.startsWith(q))) score = 85;
      else if (command && keys.some(matches)) score = 75;
      else if (names.some(name => name.includes(q))) score = 70;
      else if (keys.some(matches)) score = 60;
      else if (summary.some(matches)) score = 40;
      else if (words.length > 1) {
        const fields = [...names, ...keys.map(normalizeSearch), ...summary.map(normalizeSearch)];
        if (words.every(word => fields.some(field => field.includes(word)))) score = 40;
      }
      if (!score) continue;
      const type = item.type || "command";
      const detail = [...keys, ...titles, ...summary].find(matches);
      ranked.push({ ...item, type, id: item.url || item.id, score, detail });
    }
    // Rank groups by their strongest hit, keeping keyboard and visual order identical.
    const groups = new Map();
    for (const hit of ranked.sort((a, b) => b.score - a.score)) {
      if (!groups.has(hit.type)) groups.set(hit.type, []);
      const group = groups.get(hit.type);
      if (group.length < 3) group.push(hit);
    }
    let remaining = 10;
    return [...groups.values()].flatMap((group, i) => {
      const hits = group.slice(0, remaining - (groups.size - i - 1));
      remaining -= hits.length;
      return hits;
    });
  }

  function matchCommands(commands, query, devUnlocked) {
    const q = normalizeSearch(query);
    const words = String(query || "").trim().split(/\s+/).map(normalizeSearch);
    return commands.filter(cmd => {
      if (cmd.devOnly && !devUnlocked) return false;
      const fields = [cmd.id, ...Object.values(cmd.title), ...cmd.keywords].map(normalizeSearch);
      return !q || fields.some(field => field.includes(q)) ||
        words.every(word => fields.some(field => field.includes(word)));
    });
  }

  // Fallback works summary for pages that do not load projects-data.js (synced by unit test)
  const TERMINAL_WORKS_FALLBACK = [
    { id: "VRC-Darkroom", name: "VRC-Darkroom", language: "Python", stack: ["Python", "NumPy", "OpenVR"] },
    { id: "vrchat-whisper-osc", name: "vrchat-whisper-osc", language: "Python", stack: ["Faster-Whisper", "CUDA", "VRChat OSC"] },
    { id: "ArcSF", name: "ArcSF", language: "TypeScript", stack: ["TypeScript", "React", "WebAssembly"] },
    { id: "cv-screen-trigger", name: "cv-screen-trigger", language: "Python", stack: ["Python", "OpenCV", "mss"] },
    { id: "VRChatCaptureTranslator", name: "VRChatCaptureTranslator", language: "C#", stack: ["C#", ".NET 4.8", "SteamVR"] },
    { id: "gemini-adk-labs", name: "gemini-adk-labs", language: "Python", stack: ["Gemini API", "Function Calling", "ADK"] },
    { id: "angya-photo-sync", name: "angya-photo-sync", language: "Python", stack: ["Python", "Pillow", "Cloudflare R2"] },
    { id: "darkroom-photography", name: "How Building a Photo Editor Made Me Actually Learn Photography", language: "Article", stack: ["VRChat","VRC-Darkroom","Photography","Adaptive Airy"] },
    { id: "torii-sunset", name: "Why Did My Program Mistake a Torii Gate for a Sunset?", language: "Article", stack: ["VRChat", "Python", "NumPy", "Pillow", "Adaptive Airy"] },
    { id: "web-rhythm-sync", name: "Audio Clock Synchronization and Latency Calibration in the Browser", language: "Article", stack: ["Web Audio", "Rhythm Game", "Latency"] },
    { id: "angya-photo-pipeline-article", name: "Building a Privacy-Conscious Travel Photo Pipeline with Cloudflare R2", language: "Article", stack: ["Cloudflare R2", "Pillow", "WebP", "Privacy"] },
    { id: "saigyouji.me", name: "saigyouji.me Ecosystem", language: "JavaScript", stack: ["Cloudflare Workers", "Workers KV", "GitHub Pages"] }
  ];

  // Fallback cleared Angya prefecture count for pages without travel-data.js (synced by unit test)
  const TERMINAL_ANGYA_CLEARED_FALLBACK = 14;
  const TERMINAL_SITE_SINCE = "2026-12-11";

  const SUDO_LINES = {
    en: [
      ["[sudo] password for uuz:", "uuz is not in the sudoers file. This incident will be reported to Yuyuko."],
      ["No root here. Only sakura."],
      ["Permission denied: this action requires Hakugyokurou admin approval."],
      ["sudo: unable to elevate — cherry blossoms do not obey root."],
      ["Nice try! This shell is strictly read-only, even with sudo."],
      ["[sudo] access denied. Have a cup of tea at Hakugyokurou instead."]
    ],
    zh: [
      ["[sudo] uuz 的密码：", "uuz 不在 sudoers 文件中。此事将被报告给幽幽子。"],
      ["这里是白玉楼，没有 root，只有樱花。"],
      ["权限不足：此操作需要冥界管理员批准。"],
      ["sudo: 提权失败——漫天樱吹雪可不听 root 指挥。"],
      ["想得美！哪怕加上 sudo，这里也依然是只读终端。"],
      ["[sudo] 拒绝访问。不如先在白玉楼喝杯热茶吧。"]
    ],
    ja: [
      ["[sudo] uuz のパスワード:", "uuz は sudoers に載っていません。この件は幽々子に報告されます。"],
      ["ここに root はありません。あるのは桜だけです。"],
      ["権限がありません：白玉楼管理者の承認が必要です。"],
      ["sudo: 権限昇格に失敗しました——桜吹雪は root に従いません。"],
      ["おしい！sudo を付けてもここは読み取り専用シェルです。"],
      ["[sudo] アクセス拒否。白玉楼でお茶でもいかがですか？"]
    ]
  };

  let lastSudoIndex = -1;
  function pickSudoLine(pool, randomFn) {
    if (!Array.isArray(pool) || pool.length === 0) return [];
    if (pool.length === 1) return pool[0].slice();
    const raw = typeof randomFn === "function" ? randomFn() : Math.random();
    const clamped = Math.min(0.999999, Math.max(0, Number.isFinite(raw) ? raw : 0));
    const hasPrev = lastSudoIndex >= 0 && lastSudoIndex < pool.length;
    let idx = Math.floor(clamped * (hasPrev ? pool.length - 1 : pool.length));
    if (hasPrev && idx >= lastSudoIndex) idx += 1;
    lastSudoIndex = idx;
    return pool[idx].slice();
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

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
    if (lang === "zh" || lang === "ja") {
      return `${utcStr}（${rel}）`;
    }
    return `${utcStr} (${rel})`;
  }

  function formatSiteUptime(sinceIso, lang = "en", nowMs = Date.now()) {
    const startMs = Date.parse(`${sinceIso}T00:00:00Z`);
    const days = Number.isFinite(startMs) ? Math.max(0, Math.floor((nowMs - startMs) / 86400000)) : 0;
    if (lang === "zh") return days === 0 ? "不足 1 天" : `${days} 天`;
    if (lang === "ja") return days === 0 ? "1 日未満" : `${days} 日`;
    if (days === 0) return "< 1 day";
    return days === 1 ? "1 day" : `${days} days`;
  }

  const NEOFETCH_SAKURA_ART = [
    "      .  *  .",
    "   .  *  ❀  *  .",
    " *   .  ✿  .   *",
    "   .  *  ❀  *  .",
    "      .  *  ."
  ].join("\n");

  const NEOFETCH_LABELS = {
    en: {
      themeDark: "Dark",
      themeLight: "Light",
      langName: "English",
      angya: (n) => `${n} / 47 prefectures`
    },
    zh: {
      themeDark: "暗色",
      themeLight: "亮色",
      langName: "中文",
      angya: (n) => `${n} / 47 都道府县`
    },
    ja: {
      themeDark: "ダーク",
      themeLight: "ライト",
      langName: "日本語",
      angya: (n) => `${n} / 47 都道府県`
    }
  };

  function getAngyaClearedCount(ctx) {
    if (ctx && typeof ctx.angyaCleared === "number") return ctx.angyaCleared;
    if (isBrowser && window.TRAVEL_DATA && window.TRAVEL_DATA.visited && typeof window.TRAVEL_DATA.visited === "object") {
      return Object.keys(window.TRAVEL_DATA.visited).length;
    }
    return TERMINAL_ANGYA_CLEARED_FALLBACK;
  }

  const TERMINAL_VIRTUAL_FILES = {
    now: {
      en: [
        "# now — What I'm tinkering with lately",
        "- Polishing saigyouji.me (Dev Mode terminal, Angya Path2D share cards)",
        "- Maintaining japan-angya-map open-source 47-prefecture template",
        "- Exploring Unity / VRChat tools & rhythm game sessions",
        "- Off-screen: brewing pour-over coffee & trying new recipes"
      ],
      zh: [
        "# now — 最近在折腾什么",
        "- 打磨 saigyouji.me（开发者模式终端、全国行脚 Path2D 分享图）",
        "- 维护独立开源的日本 47 县行脚地图模板 japan-angya-map",
        "- 折腾 Unity / VRChat 小工具与日常打音游",
        "- 线下：手冲咖啡、研究新菜谱，计划下一次行脚"
      ],
      ja: [
        "# now — 最近取り組んでいること",
        "- saigyouji.me の機能拡張（開発者ターミナル・全国行脚シェア画像）",
        "- 47都道府県マップ雛形 japan-angya-map のメンテナンス",
        "- Unity / VRChat ツール制作と音ゲープレイ",
        "- オフライン：ハンドドリップ珈琲と料理、次の行脚計画"
      ]
    },
    blog: {
      en: [
        "# blog — Technical Notes",
        "- Web Audio Clock Sync & Latency Calibration (from Moonlit Steps)",
        "  Real measurements: PC USB (-47 ms) vs Android Speaker (-34 ms) vs Bluetooth (+212 ms)",
        "  Article : https://github.com/Sai-yuyuko/web-rhythm-sync/blob/main/ARTICLE.md",
        "  LiveDemo: https://sai-yuyuko.github.io/web-rhythm-sync/",
        "  Repo    : https://github.com/Sai-yuyuko/web-rhythm-sync",
        "",
        "- Building a Privacy-Conscious Travel Photo Pipeline with Cloudflare R2",
        "  637.05 MB raw originals -> 35.96 MB dual-size WebP on R2 (94.4% smaller, RIFF-verified clean)",
        "  Article : https://github.com/Sai-yuyuko/angya-photo-sync/blob/main/ARTICLE.md",
        "  Gallery : https://saigyouji.me/travel.html",
        "  Repo    : https://github.com/Sai-yuyuko/angya-photo-sync"
      ],
      zh: [
        "# blog — 技术笔记",
        "- 浏览器里的音频时钟同步与延迟校准（源自本站隐藏音游 Moonlit Steps）",
        "  实测中位数：PC USB（-47 ms）· 手机外放（-34 ms）· 蓝牙耳机（+212 ms）",
        "  短文地址：https://github.com/Sai-yuyuko/web-rhythm-sync/blob/main/ARTICLE.md",
        "  在线演示：https://sai-yuyuko.github.io/web-rhythm-sync/",
        "  代码仓库：https://github.com/Sai-yuyuko/web-rhythm-sync",
        "",
        "- 使用 Cloudflare R2 构建注重隐私的个人旅行照片处理流程",
        "  实测压缩：637.05 MB 原图 -> 35.96 MB 双尺寸 WebP（节省 94.4%，RIFF 字节级零 EXIF/GPS 校验）",
        "  文章地址：https://github.com/Sai-yuyuko/angya-photo-sync/blob/main/ARTICLE.md",
        "  实装相册：https://saigyouji.me/travel.html",
        "  代码仓库：https://github.com/Sai-yuyuko/angya-photo-sync"
      ],
      ja: [
        "# blog — 技術ノート",
        "- Web Audio クロック同期とレイテンシ校正（隠し音ゲー Moonlit Steps より）",
        "  実測中央値: PC USB (-47 ms) · スマホスピーカー (-34 ms) · Bluetooth (+212 ms)",
        "  記事    : https://github.com/Sai-yuyuko/web-rhythm-sync/blob/main/ARTICLE.md",
        "  デモ    : https://sai-yuyuko.github.io/web-rhythm-sync/",
        "  リポジトリ: https://github.com/Sai-yuyuko/web-rhythm-sync",
        "",
        "- Cloudflare R2 で構築するプライバシー重視の旅写真パイプライン",
        "  実測データ: 637.05 MB の元画像 -> 35.96 MB の WebP（94.4% 削減・RIFF メタデータ検証済み）",
        "  記事    : https://github.com/Sai-yuyuko/angya-photo-sync/blob/main/ARTICLE.md",
        "  ギャラリー: https://saigyouji.me/travel.html",
        "  リポジトリ: https://github.com/Sai-yuyuko/angya-photo-sync"
      ]
    },
    "/etc/shiroyuki": {
      hidden: true,
      en: [
        "# /etc/shiroyuki — Hakugyokurou Boundary Configuration",
        "realm        = Netherworld · Hakugyokurou",
        "saigyou_ayakashi = sealed",
        "petals       = endless",
        "tea_status   = always_warm",
        "root_access  = denied (only sakura here)",
        "",
        "\"Flowers are beautiful because they fade, yet the moment they bloom is still my favorite.\""
      ],
      zh: [
        "# /etc/shiroyuki — 白玉楼境界配置",
        "realm        = 冥界 · 白玉楼",
        "西行妖       = 封印中",
        "樱吹雪       = 永不停歇",
        "茶席温度     = 恒温微暖",
        "root_access  = denied（此处只有樱花）",
        "",
        "「花因凋零而美，但我最喜欢的还是它绽放的瞬间。」"
      ],
      ja: [
        "# /etc/shiroyuki — 白玉楼 境界設定",
        "realm        = 冥界・白玉楼",
        "西行妖       = 封印中",
        "桜吹雪       = 止まない",
        "お茶の温度   = いつも温かい",
        "root_access  = denied（ここにあるのは桜だけ）",
        "",
        "「花は散るから美しい、でも咲く瞬間が一番好き。」"
      ]
    }
  };

  function applyThemeFromTerminal(target, ctx) {
    const current = getThemeKey(ctx);
    const next = target === "dark" || target === "light"
      ? target
      : (current === "dark" ? "light" : "dark");
    if (ctx && typeof ctx.setTheme === "function") {
      ctx.setTheme(next);
      return next;
    }
    if (isBrowser) {
      if (next !== current) {
        const btn = document.getElementById("theme-toggle");
        if (btn) btn.click();
        else {
          document.documentElement.setAttribute("data-theme", next);
          try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
        }
      }
    }
    return next;
  }

  function applyLangFromTerminal(nextLang, ctx) {
    if (ctx && typeof ctx.setLang === "function") {
      ctx.setLang(nextLang);
      return;
    }
    triggerLangSwitch(nextLang);
  }

  function triggerSakuraFromTerminal(ctx) {
    if (isBrowser) {
      window.SaigyoujiAchievements?.track("sakura_storm");
    }
    const reduced = (ctx && typeof ctx.reducedMotion === "boolean")
      ? ctx.reducedMotion
      : Boolean(isBrowser && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduced) return false;
    if (ctx && typeof ctx.triggerSakura === "function") {
      ctx.triggerSakura();
      return true;
    }
    if (isBrowser) {
      window.dispatchEvent(new CustomEvent("saigyouji:sakura-storm"));
    }
    return true;
  }

  const SEASON_STORAGE_KEY = "saigyouji-season";
  const VALID_SEASONS = ["spring", "summer", "autumn", "winter"];
  const SEASON_INFO = {
    spring: {
      en: "Eternal Sakura",
      zh: "西行春樱",
      ja: "西行春桜",
      short: { en: "Spring", zh: "春", ja: "春" },
      flavor: {
        en: "Midnight sakura drift across Hakugyokurou.",
        zh: "白玉楼的樱花再次随风飘落。",
        ja: "白玉楼に桜の花びらが舞い降ります。"
      }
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
      }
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
      }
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
      }
    }
  };

  function getAutoSeasonJst(nowMs = Date.now()) {
    const jstMonth = new Date(nowMs + 9 * 3600000).getUTCMonth() + 1;
    if (jstMonth >= 3 && jstMonth <= 5) return "spring";
    if (jstMonth >= 6 && jstMonth <= 8) return "summer";
    if (jstMonth >= 9 && jstMonth <= 11) return "autumn";
    return "winter";
  }

  function getSeasonMeta(season) {
    if (isBrowser && window.SiteCore && window.SiteCore.SEASON_META && window.SiteCore.SEASON_META[season]) {
      return window.SiteCore.SEASON_META[season];
    }
    return SEASON_INFO[season] || SEASON_INFO.spring;
  }

  function applySeasonTarget(target) {
    if (isBrowser && window.SiteCore && typeof window.SiteCore.setSeason === "function") {
      return window.SiteCore.setSeason(target);
    }
    const isManual = VALID_SEASONS.includes(target);
    const mode = isManual ? "manual" : "auto";
    const season = isManual ? target : getAutoSeasonJst();
    if (isBrowser) {
      try { localStorage.setItem(SEASON_STORAGE_KEY, isManual ? season : "auto"); } catch {}
      document.documentElement.setAttribute("data-season", season);
      document.documentElement.setAttribute("data-season-mode", mode);
      try { window.dispatchEvent(new CustomEvent("saigyouji:season-change", { detail: { season, mode } })); } catch {}
    }
    return { season, mode };
  }

  function getSeasonStateForTerminal(ctx) {
    if (ctx && VALID_SEASONS.includes(ctx.season)) {
      return {
        season: ctx.season,
        mode: ctx.seasonMode === "manual" ? "manual" : "auto"
      };
    }
    if (isBrowser && window.SiteCore && typeof window.SiteCore.getSeasonState === "function") {
      return window.SiteCore.getSeasonState();
    }
    if (isBrowser && document.documentElement) {
      const attr = document.documentElement.getAttribute("data-season");
      const modeAttr = document.documentElement.getAttribute("data-season-mode");
      if (VALID_SEASONS.includes(attr)) {
        return { season: attr, mode: modeAttr === "manual" ? "manual" : "auto" };
      }
    }
    return { season: getAutoSeasonJst(ctx && typeof ctx.now === "number" ? ctx.now : Date.now()), mode: "auto" };
  }

  function applySeasonFromTerminal(target, ctx) {
    if (ctx && typeof ctx.setSeason === "function") {
      const res = ctx.setSeason(target);
      if (res && VALID_SEASONS.includes(res.season)) return res;
      const isManual = VALID_SEASONS.includes(target);
      return {
        season: isManual ? target : getAutoSeasonJst(ctx && typeof ctx.now === "number" ? ctx.now : Date.now()),
        mode: isManual ? "manual" : "auto"
      };
    }
    return applySeasonTarget(target);
  }

  function getThemeKey(ctx) {
    if (ctx && (ctx.theme === "light" || ctx.theme === "dark")) return ctx.theme;
    if (isBrowser && document.documentElement.getAttribute("data-theme") === "light") return "light";
    return "dark";
  }

  function getTerminalWorks(ctx) {
    if (ctx && Array.isArray(ctx.works)) return ctx.works;
    if (isBrowser && window.PROJECTS_DATA && Array.isArray(window.PROJECTS_DATA.projects)) {
      return window.PROJECTS_DATA.projects;
    }
    return TERMINAL_WORKS_FALLBACK;
  }

  async function fetchTerminalJson(url, ctx) {
    const lang = (ctx && ctx.lang) || getLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    const fetchFn = (ctx && ctx.fetch) || (typeof fetch === "function" ? fetch : null);
    if (!fetchFn) {
      return { ok: false, error: copy.apiError };
    }
    const timeoutMs = (ctx && typeof ctx.timeoutMs === "number") ? ctx.timeoutMs : 4000;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetchFn(url, controller ? { signal: controller.signal } : {});
      if (!res || !res.ok) {
        const status = res && typeof res.status === "number" ? res.status : "ERR";
        return { ok: false, error: `${copy.apiError} (HTTP ${status})` };
      }
      const data = await res.json();
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err && err.name === "AbortError" ? copy.apiTimeout : copy.apiError };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Developer terminal command registry
  const TERMINAL_COMMANDS = [
    {
      name: "help",
      aliases: ["?"],
      help: {
        en: "List available commands",
        zh: "列出所有可用命令",
        ja: "利用可能なコマンド一覧を表示"
      },
      run: (_, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        return TERMINAL_COMMANDS
          .filter((cmd) => !cmd.hidden)
          .map((cmd) => `${cmd.name.padEnd(14)}${cmd.help[lang] || cmd.help.en}`);
      }
    },
    {
      name: "whoami",
      aliases: [],
      help: {
        en: "About the site owner",
        zh: "关于站长",
        ja: "管理人について"
      },
      run: (_, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        return copy.termWhoami.slice();
      }
    },
    {
      name: "ls",
      aliases: [],
      help: {
        en: "List virtual directory (try: ls works)",
        zh: "查看虚拟目录（例如：ls works）",
        ja: "仮想ディレクトリを表示（例: ls works）"
      },
      run: (args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        const target = (args[0] || "").trim().toLowerCase();
        if (!target || target === "." || target === "~") {
          return [copy.termLsUsage];
        }
        if (target === "works" || target === "works/" || target === "projects") {
          const works = getTerminalWorks(ctx);
          return works.map((item) => {
            const label = String(item.name || item.id || "").padEnd(26);
            const langTag = item.language ? `[${item.language}]`.padEnd(13) : "";
            const stack = Array.isArray(item.stack) ? item.stack.slice(0, 3).join(", ") : "";
            return `${label}${langTag}${stack}`.trimEnd();
          });
        }
        return { lines: [copy.termLsNotFound(args[0])], isError: true };
      }
    },
    {
      name: "status",
      aliases: [],
      async: true,
      help: {
        en: "Fetch live /status from saigyouji-api",
        zh: "获取线上实时状态 (/status)",
        ja: "ライブステータス (/status) を取得"
      },
      run: async (_, ctx) => {
        const apiBase = (ctx && ctx.apiBase) || API_BASE;
        const res = await fetchTerminalJson(`${apiBase}/status`, ctx);
        if (!res.ok) return { lines: [res.error], isError: true };
        return JSON.stringify(res.data, null, 2).split("\n");
      }
    },
    {
      name: "version",
      aliases: [],
      async: true,
      help: {
        en: "Fetch backend /version info",
        zh: "查看后端部署版本 (/version)",
        ja: "バックエンドのバージョン (/version) を確認"
      },
      run: async (_, ctx) => {
        const apiBase = (ctx && ctx.apiBase) || API_BASE;
        const res = await fetchTerminalJson(`${apiBase}/version`, ctx);
        if (!res.ok) return { lines: [res.error], isError: true };
        const data = res.data;
        if (data && typeof data === "object" && !Array.isArray(data)) {
          return Object.entries(data).map(([k, v]) => `${String(k).padEnd(12)}${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
        }
        return [String(data)];
      }
    },
    {
      name: "cat",
      aliases: [],
      help: {
        en: "Read a virtual file (try: cat now, cat blog)",
        zh: "读取虚拟文件（例如：cat now、cat blog）",
        ja: "仮想ファイルを表示（例: cat now, cat blog）"
      },
      run: (args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        const rawArg = (args[0] || "").trim();
        if (!rawArg) return [copy.termCatUsage];
        const normalized = rawArg.replace(/^(\.\/|~\/)/, "").toLowerCase();
        const file = TERMINAL_VIRTUAL_FILES[normalized];
        if (!file) return { lines: [copy.termCatNotFound(rawArg)], isError: true };
        return (file[lang] || file.en).slice();
      }
    },
    {
      name: "ping",
      aliases: [],
      async: true,
      help: {
        en: "Measure live RTT latency to saigyouji-api",
        zh: "测试到 saigyouji-api 的实时延迟 (RTT ms)",
        ja: "saigyouji-api への往復遅延 (RTT ms) を計測"
      },
      run: async (_, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        const apiBase = (ctx && ctx.apiBase) || API_BASE;
        const fetchFn = (ctx && ctx.fetch) || (typeof fetch === "function" ? fetch : null);
        if (!fetchFn) return { lines: [copy.apiError], isError: true };
        const nowFn = (ctx && typeof ctx.perfNow === "function")
          ? ctx.perfNow
          : () => (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());
        const timeoutMs = (ctx && typeof ctx.timeoutMs === "number") ? ctx.timeoutMs : 4000;
        const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        const hostLabel = apiBase.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
        const t0 = nowFn();
        try {
          const res = await fetchFn(`${apiBase}/version`, {
            cache: "no-store",
            ...(controller ? { signal: controller.signal } : {})
          });
          const rtt = Math.max(0, Math.round(nowFn() - t0));
          if (!res || !res.ok) {
            const status = res && typeof res.status === "number" ? res.status : "ERR";
            return { lines: [`PING ${hostLabel}`, `${copy.apiError} (HTTP ${status}, ${rtt} ms)`], isError: true };
          }
          return [
            `PING saigyouji-api (${hostLabel})`,
            `HTTP ${res.status} OK · rtt=${rtt} ms`
          ];
        } catch (err) {
          return {
            lines: [err && err.name === "AbortError" ? copy.apiTimeout : copy.apiError],
            isError: true
          };
        } finally {
          if (timer) clearTimeout(timer);
        }
      }
    },
    {
      name: "sakura",
      aliases: [],
      help: {
        en: "Trigger Hakugyokurou sakura storm 🌸",
        zh: "发动白玉楼樱吹雪 🌸",
        ja: "白玉楼の桜吹雪を発動 🌸"
      },
      run: (_, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        const triggered = triggerSakuraFromTerminal(ctx);
        return [triggered ? copy.stormStarted : copy.stormReduced];
      }
    },
    {
      name: "theme",
      aliases: [],
      help: {
        en: "Switch theme (dark | light | toggle)",
        zh: "切换暗色 / 亮色主题 (dark | light)",
        ja: "テーマ切替 (dark | light | toggle)"
      },
      run: (args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        const labels = NEOFETCH_LABELS[lang] || NEOFETCH_LABELS.en;
        const arg = (args[0] || "toggle").trim().toLowerCase();
        if (arg !== "dark" && arg !== "light" && arg !== "toggle") {
          return { lines: [copy.termThemeUsage], isError: true };
        }
        const next = applyThemeFromTerminal(arg, ctx);
        const label = next === "light" ? labels.themeLight : labels.themeDark;
        return [copy.termThemeSwitched(label)];
      }
    },
    {
      name: "season",
      aliases: [],
      help: {
        en: "Inspect or switch season (auto | spring | summer | autumn | winter)",
        zh: "查看或切换四季主题 (auto | spring | summer | autumn | winter)",
        ja: "季節の確認・切替 (auto | spring | summer | autumn | winter)"
      },
      run: (args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const copy = UI_COPY[lang] || UI_COPY.en;
        const arg = (args[0] || "").trim().toLowerCase();

        if (!arg) {
          const state = getSeasonStateForTerminal(ctx);
          const meta = getSeasonMeta(state.season);
          const themeKey = getThemeKey(ctx);
          const seasonName = `${meta.short[lang] || state.season} · ${meta[lang] || state.season}`;
          const modeLabel = state.mode === "auto"
            ? (lang === "zh" ? "自动 (JST)" : lang === "ja" ? "自動 (JST)" : "Automatic (JST)")
            : (lang === "zh" ? "手动" : lang === "ja" ? "手動" : "Manual");
          const themeLabel = themeKey === "light"
            ? (lang === "zh" ? "浅色" : lang === "ja" ? "ライト" : "Light")
            : (lang === "zh" ? "深色" : lang === "ja" ? "ダーク" : "Dark");
          let effectsOn = true;
          if (ctx && typeof ctx.effectsEnabled === "boolean") {
            effectsOn = ctx.effectsEnabled;
          } else if (isBrowser) {
            try { effectsOn = localStorage.getItem("saigyouji-petals") !== "off"; } catch {}
          }
          const effectsLabel = effectsOn
            ? (lang === "zh" ? "开启" : lang === "ja" ? "オン" : "Enabled")
            : (lang === "zh" ? "关闭" : lang === "ja" ? "オフ" : "Disabled");

          if (lang === "zh") {
            return [
              `当前季节：${seasonName}`,
              `模式：${modeLabel}`,
              `明暗：${themeLabel}`,
              `背景动效：${effectsLabel}`
            ];
          }
          if (lang === "ja") {
            return [
              `現在の季節: ${seasonName}`,
              `モード: ${modeLabel}`,
              `テーマ: ${themeLabel}`,
              `背景エフェクト: ${effectsLabel}`
            ];
          }
          return [
            `Current season: ${seasonName}`,
            `Mode: ${modeLabel}`,
            `Theme: ${themeLabel}`,
            `Effects: ${effectsLabel}`
          ];
        }

        if (arg !== "auto" && !VALID_SEASONS.includes(arg)) {
          return { lines: [copy.termSeasonUsage], isError: true };
        }

        const next = applySeasonFromTerminal(arg, ctx);
        const meta = getSeasonMeta(next.season);
        const label = arg === "auto"
          ? `${lang === "zh" ? "自动" : lang === "ja" ? "自動" : "Auto"} (${meta[lang] || next.season})`
          : (meta[lang] || next.season);
        return [
          copy.termSeasonSwitched(label),
          (meta.flavor && meta.flavor[lang]) || ""
        ].filter(Boolean);
      }
    },
    {
      name: "moon",
      aliases: [],
      help: {
        en: "Inspect tonight's real moon phase in Hakugyokurou",
        zh: "查看白玉楼今夜的真实月相",
        ja: "白玉楼の今夜の月相を表示"
      },
      run: (args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const alm = (ctx && ctx.almanac) || (isBrowser && window.Almanac) || (typeof require === "function" ? require("./almanac.js") : null);
        const data = (ctx && ctx.almanacData) || (isBrowser && window.ALMANAC_DATA) || (typeof require === "function" ? require("./almanac-data.js") : null);
        if (!alm || !data) return { lines: ["Almanac module unavailable."], isError: true };

        const sub = (args[0] || "").trim().toLowerCase();
        if (sub === "preview") {
          const allow = Boolean(
            (ctx && ctx.allowPreview) ||
            (isBrowser && (
              window.location.hostname === "localhost" ||
              window.location.hostname === "127.0.0.1" ||
              window.location.protocol === "file:" ||
              localStorage.getItem("saigyouji-owner") === "1"
            ))
          );
          if (!allow) {
            return { lines: ["Preview mode is available only in local or owner mode."], isError: true };
          }
          const target = (args[1] || "").trim().toLowerCase();
          if (!alm.VALID_MOON_PHASES.includes(target)) {
            return { lines: [`Usage: moon preview <${alm.VALID_MOON_PHASES.join("|")}>`], isError: true };
          }
          alm.setPreview({ moon: target });
          const phaseMeta = data.MOON_PHASES[target];
          return [
            `[PREVIEW] Moon phase set to: ${(phaseMeta && (phaseMeta.name[lang] || phaseMeta.name.en)) || target}`,
            "Non-persistent — refresh or run `event reset` to restore."
          ];
        }

        const state = ctx && typeof ctx.now === "number"
          ? alm.resolveState({ nowMs: ctx.now, preview: alm.getPreview ? alm.getPreview() : {} })
          : alm.getState();
        const phaseMeta = data.MOON_PHASES[state.moon.phaseKey] || data.MOON_PHASES.full;
        const phaseName = (phaseMeta.name && (phaseMeta.name[lang] || phaseMeta.name.en)) || state.moon.phaseKey;
        const quote = (phaseMeta.terminalQuote && (phaseMeta.terminalQuote[lang] || phaseMeta.terminalQuote.en)) || "";
        const nextFull = state.moon.daysToNextFullMoon === 0
          ? (lang === "zh" ? "就是今夜" : lang === "ja" ? "今夜" : "Tonight")
          : (lang === "zh" ? `${state.moon.daysToNextFullMoon} 天` : lang === "ja" ? `${state.moon.daysToNextFullMoon} 日` : `${state.moon.daysToNextFullMoon} days`);

        return [
          "☾ Moon Phase",
          `Phase ............ ${phaseName}`,
          `Illumination ..... ${state.moon.illumination.toFixed(1)}%`,
          `Next Full Moon ... ${nextFull}`,
          quote
        ].filter(Boolean);
      }
    },
    {
      name: "almanac",
      aliases: [],
      help: {
        en: "Show Hakugyokurou Almanac (date, season, time of day, next event)",
        zh: "查看白玉楼岁时记（日期、季节、时段与节庆）",
        ja: "白玉楼歳時記（日付・季節・時間帯・次の催し）を表示"
      },
      run: (_args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const alm = (ctx && ctx.almanac) || (isBrowser && window.Almanac) || (typeof require === "function" ? require("./almanac.js") : null);
        const data = (ctx && ctx.almanacData) || (isBrowser && window.ALMANAC_DATA) || (typeof require === "function" ? require("./almanac-data.js") : null);
        if (!alm || !data) return { lines: ["Almanac module unavailable."], isError: true };

        const state = ctx && typeof ctx.now === "number"
          ? alm.resolveState({ nowMs: ctx.now, preview: alm.getPreview ? alm.getPreview() : {} })
          : alm.getState();
        const seasonState = getSeasonStateForTerminal(ctx);
        const seasonMeta = getSeasonMeta(seasonState.season);
        const seasonName = (seasonMeta && (seasonMeta[lang] || seasonMeta.en)) || seasonState.season;
        const periodMeta = data.TIME_PERIODS.find((p) => p.id === state.timePeriod) || data.TIME_PERIODS[1];
        const periodName = (periodMeta.name && (periodMeta.name[lang] || periodMeta.name.en)) || state.timePeriod;
        const moonMeta = data.MOON_PHASES[state.moon.phaseKey] || data.MOON_PHASES.full;
        const moonName = (moonMeta.name && (moonMeta.name[lang] || moonMeta.name.en)) || state.moon.phaseKey;
        const activeName = state.primaryEvent
          ? ((state.primaryEvent.name && (state.primaryEvent.name[lang] || state.primaryEvent.name.en)) || state.primaryEvent.id)
          : (lang === "zh" ? "无" : lang === "ja" ? "なし" : "None");
        const nextName = state.nextEvent
          ? `${(state.nextEvent.event.name && (state.nextEvent.event.name[lang] || state.nextEvent.event.name.en)) || state.nextEvent.event.id} (${state.nextEvent.dateStr})`
          : "—";

        return [
          "HAKUGYOKUROU ALMANAC",
          `Date ............. ${state.jst.dateStr}`,
          "Timezone ......... JST (UTC+9)",
          `Season ........... ${seasonName}`,
          `Time of Day ...... ${periodName}`,
          `Moon Phase ....... ${moonName} (${state.moon.illumination.toFixed(1)}%)`,
          `Active Event ..... ${activeName}`,
          `Next Event ....... ${nextName}`
        ];
      }
    },
    {
      name: "date",
      aliases: [],
      help: {
        en: "Show local time, Hakugyokurou JST time, and site age",
        zh: "显示本地时间、白玉楼时间（JST）与建站天数",
        ja: "ローカル時刻・白玉楼時間（JST）・公開日数を表示"
      },
      run: (_args, ctx) => {
        const alm = (ctx && ctx.almanac) || (isBrowser && window.Almanac) || (typeof require === "function" ? require("./almanac.js") : null);
        const nowMs = ctx && typeof ctx.now === "number" ? ctx.now : Date.now();
        const localDate = new Date(nowMs);
        const p2 = (n) => String(n).padStart(2, "0");
        const localStr = `${p2(localDate.getHours())}:${p2(localDate.getMinutes())}:${p2(localDate.getSeconds())}`;
        const jst = alm ? alm.getJstParts(nowMs) : { timeStr: localStr };
        const ageDays = alm ? alm.getSiteAgeDays(nowMs) : 0;
        return [
          `Local Time ........ ${localStr}`,
          `Hakugyokurou ...... ${jst.timeStr} JST`,
          `Site Age .......... ${ageDays} days`
        ];
      }
    },
    {
      name: "event",
      aliases: [],
      hidden: true,
      help: {
        en: "Owner/local preview for Almanac events and time periods",
        zh: "站长/本地预览岁时记活动与时段",
        ja: "歳時記イベント・時間帯のプレビュー（管理人・ローカル専用）"
      },
      run: (args, ctx) => {
        const allow = Boolean(
          (ctx && ctx.allowPreview) ||
          (isBrowser && (
            window.location.hostname === "localhost" ||
            window.location.hostname === "127.0.0.1" ||
            window.location.protocol === "file:" ||
            localStorage.getItem("saigyouji-owner") === "1"
          ))
        );
        if (!allow) {
          return { lines: ["Preview mode is available only in local or owner mode."], isError: true };
        }
        const alm = (ctx && ctx.almanac) || (isBrowser && window.Almanac) || (typeof require === "function" ? require("./almanac.js") : null);
        const data = (ctx && ctx.almanacData) || (isBrowser && window.ALMANAC_DATA) || (typeof require === "function" ? require("./almanac-data.js") : null);
        if (!alm || !data) return { lines: ["Almanac module unavailable."], isError: true };

        const sub = (args[0] || "").trim().toLowerCase();
        if (sub === "reset") {
          alm.resetPreview();
          return ["Almanac preview reset to real-time JST."];
        }
        if (sub === "preview") {
          const targetId = (args[1] || "").trim().toLowerCase();
          const allIds = [...(data.EVENTS || []), ...(data.PERSONAL_EVENTS || [])].map((e) => e.id);
          if (!allIds.includes(targetId)) {
            return { lines: [`Usage: event preview <${allIds.join("|")}>`], isError: true };
          }
          alm.setPreview({ event: targetId });
          return [
            `[PREVIEW] Event set to: ${targetId}`,
            "Non-persistent — refresh or run `event reset` to restore."
          ];
        }
        if (sub === "time") {
          const period = (args[1] || "").trim().toLowerCase();
          if (!alm.VALID_TIME_PERIODS.includes(period)) {
            return { lines: [`Usage: event time <${alm.VALID_TIME_PERIODS.join("|")}>`], isError: true };
          }
          alm.setPreview({ time: period });
          return [
            `[PREVIEW] Time of day set to: ${period}`,
            "Non-persistent — refresh or run `event reset` to restore."
          ];
        }
        return { lines: ["Usage: event preview <id> | event time <period> | event reset"], isError: true };
      }
    },
    {
      name: "lang",
      aliases: [],
      help: {
        en: "Switch site language (en | zh | ja)",
        zh: "切换站点语言 (en | zh | ja)",
        ja: "表示言語を切替 (en | zh | ja)"
      },
      run: (args, ctx) => {
        const curLang = (ctx && ctx.lang) || getLang();
        const curCopy = UI_COPY[curLang] || UI_COPY.en;
        const arg = (args[0] || "").trim().toLowerCase();
        if (!arg) return [curCopy.termLangUsage(curLang)];
        if (!UI_COPY[arg]) return { lines: [curCopy.termLangUsage(curLang)], isError: true };
        applyLangFromTerminal(arg, ctx);
        const nextCopy = UI_COPY[arg];
        const nextLabels = NEOFETCH_LABELS[arg] || NEOFETCH_LABELS.en;
        if (ctx && typeof ctx.refreshUi === "function") ctx.refreshUi(arg);
        return [nextCopy.termLangSwitched(nextLabels.langName)];
      }
    },
    {
      name: "play",
      aliases: [],
      async: true,
      help: {
        en: "Play a 30-second rhythm game (D F J K)",
        zh: "玩一局 30 秒音游（D F J K）",
        ja: "30秒の音楽ゲームを遊ぶ（D F J K）"
      },
      run: async (_, ctx) => {
        try {
          await ctx.play(ctx.lang);
          return [];
        } catch (error) {
          if (error.name === "AbortError") return [];
          if (isBrowser) console.error("[rhythm] play", error);
          return { lines: [UI_COPY[ctx.lang].gameError], isError: true };
        }
      }
    },
    {
      name: "clear",
      aliases: ["cls"],
      help: {
        en: "Clear terminal output",
        zh: "清空终端输出",
        ja: "ターミナル出力をクリア"
      },
      run: (_, ctx) => {
        if (ctx && typeof ctx.clear === "function") ctx.clear();
        return [];
      }
    },
    {
      name: "exit",
      aliases: ["quit"],
      help: {
        en: "Close terminal window",
        zh: "关闭终端窗口",
        ja: "ターミナルを閉じる"
      },
      run: (_, ctx) => {
        if (ctx && typeof ctx.close === "function") ctx.close();
        return [];
      }
    },
    {
      name: "sudo",
      aliases: [],
      hidden: true,
      help: {
        en: "Nice try (read-only shell)",
        zh: "彩蛋：白玉楼没有 root",
        ja: "イースターエッグ（root 権限なし）"
      },
      run: (_, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const pool = SUDO_LINES[lang] || SUDO_LINES.en;
        return pickSudoLine(pool, ctx && ctx.random);
      }
    },
    {
      name: "neofetch",
      aliases: [],
      async: true,
      help: {
        en: "Display site info card",
        zh: "显示站点信息卡片",
        ja: "サイト情報カードを表示"
      },
      run: async (_, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const labels = NEOFETCH_LABELS[lang] || NEOFETCH_LABELS.en;
        const host = (ctx && ctx.host) || (isBrowser && window.location && window.location.host) || "saigyouji.me";
        const themeKey = getThemeKey(ctx);
        const themeLabel = themeKey === "light" ? labels.themeLight : labels.themeDark;
        const seasonState = getSeasonStateForTerminal(ctx);
        const seasonMeta = getSeasonMeta(seasonState.season);
        const seasonLabel = `${seasonMeta[lang] || seasonState.season}${seasonState.mode === "auto" ? (lang === "zh" ? "（自动）" : lang === "ja" ? "（自動）" : " (Auto)") : ""}`;
        const apiBase = (ctx && ctx.apiBase) || API_BASE;
        const nowMs = (ctx && typeof ctx.now === "number") ? ctx.now : Date.now();

        let apiCommit = "offline";
        let deployedAt = "—";
        const res = await fetchTerminalJson(`${apiBase}/version`, ctx);
        if (res.ok && res.data && typeof res.data === "object") {
          apiCommit = String(res.data.commit || res.data.version || "online");
          if (res.data.deployedAt) {
            deployedAt = formatDeployedTime(res.data.deployedAt, lang, nowMs);
          }
        }

        const rows = [
          ["Site", host],
          ["Season", seasonLabel],
          ["Theme", themeLabel],
          ["Lang", labels.langName],
          ["API", apiCommit],
          ["Deployed", deployedAt],
          ["Angya", labels.angya(getAngyaClearedCount(ctx))],
          ["Uptime", formatSiteUptime(TERMINAL_SITE_SINCE, lang, nowMs)],
          ["Since", TERMINAL_SITE_SINCE]
        ];

        return {
          lines: rows.map(([k, v]) => `${k}: ${v}`),
          twoColumn: {
            art: NEOFETCH_SAKURA_ART,
            title: "uuz@saigyouji.me",
            rows
          }
        };
      }
    },
    {
      name: "achievements",
      aliases: ["ach", "journal"],
      help: {
        en: "Traveler's Journal [list|open]",
        zh: "白玉楼旅人手帐 [list|open]",
        ja: "白玉楼の旅人手帳 [list|open]"
      },
      run: (args, ctx) => {
        const lang = (ctx && ctx.lang) || getLang();
        const sub = (args && args[0] ? String(args[0]).toLowerCase() : "");
        const api = (ctx && ctx.achievements) || (isBrowser ? window.SaigyoujiAchievements : null);
        if (sub === "open") {
          if (ctx && typeof ctx.close === "function") ctx.close();
          if (api && typeof api.openModal === "function") api.openModal();
          return lang === "zh"
            ? ["已打开白玉楼旅人手帐。"]
            : lang === "ja"
              ? ["白玉楼の旅人手帳を開きました。"]
              : ["Opened Traveler's Journal."];
        }
        if (!api) {
          return lang === "zh"
            ? ["旅人手帐模块尚未加载。"]
            : lang === "ja"
              ? ["旅人手帳モジュールが読み込まれていません。"]
              : ["Traveler's Journal module is unavailable."];
        }
        if (sub === "list") {
          return api.formatTerminalList(lang);
        }
        return api.formatTerminalSummary(lang);
      }
    }
  ];

  function parseTerminalLine(line) {
    const trimmed = String(line || "").trim();
    if (!trimmed) return { name: "", args: [], raw: "" };
    const parts = trimmed.split(/\s+/);
    return {
      name: parts[0].toLowerCase(),
      args: parts.slice(1),
      raw: trimmed
    };
  }

  function findTerminalCommand(name) {
    const key = String(name || "").toLowerCase();
    if (!key) return null;
    return TERMINAL_COMMANDS.find(
      (cmd) => cmd.name === key || (Array.isArray(cmd.aliases) && cmd.aliases.includes(key))
    ) || null;
  }

  function levenshteinDistance(a, b) {
    const s = String(a || "");
    const t = String(b || "");
    if (s === t) return 0;
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    let prev = Array.from({ length: t.length + 1 }, (_, i) => i);
    for (let i = 1; i <= s.length; i++) {
      const curr = [i];
      for (let j = 1; j <= t.length; j++) {
        const cost = s[i - 1] === t[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      prev = curr;
    }
    return prev[t.length];
  }

  function suggestTerminalCommand(input) {
    const key = String(input || "").trim().toLowerCase();
    if (!key) return null;
    let bestName = null;
    let bestDist = Infinity;
    for (const cmd of TERMINAL_COMMANDS) {
      if (cmd.hidden) continue;
      const dist = levenshteinDistance(key, cmd.name);
      if (dist <= 2 && dist < cmd.name.length && dist < bestDist) {
        bestDist = dist;
        bestName = cmd.name;
      }
    }
    return bestName;
  }

  async function execTerminalLine(line, ctx = {}) {
    const parsed = parseTerminalLine(line);
    if (!parsed.name) {
      return { lines: [], isError: false, empty: true };
    }
    const lang = ctx.lang || getLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    // Deliberately outside the command registry, including help and autocomplete.
    if (parsed.name === "unlockall" && !parsed.args.length) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      if (journal?.enablePreview) {
        ctx.close?.();
        journal.enablePreview();
        journal.openModal();
        return { lines: [], isError: false, empty: false };
      }
    }
    if (!parsed.args.length && ["neweye", "hungry", "cook"].includes(parsed.name)) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      const local = (en, zh, ja) => ({ en, zh, ja })[lang] || en;
      const preview = journal?.isPreview?.();
      const unlocked = preview ? [] : journal?.track?.("terminal_command", { command: parsed.name });
      if (parsed.name === "neweye") {
        const first = unlocked?.some(item => item.id === "nullified");
        return { lines: [first ? "NEWEYE · The Nullified" : local("Time won’t turn back.", "时间不会倒流。", "刻まれた時は戻らない。")], isError: false };
      }
      if (parsed.name === "hungry") {
        return { lines: [
          local("Fridge inventory · 0", "冰箱库存 · 0", "冷蔵庫の在庫 · 0"),
          local("Last visitor · Yuyuko Saigyouji", "最后访问者 · 西行寺幽幽子", "最後の訪問者 · 西行寺幽々子"),
          local("Youmu: I just went shopping yesterday…", "妖梦：我明明昨天才去采购过啊……", "妖夢「昨日買い出しに行ったばかりなのに……」")
        ], isError: false };
      }
      const data = isBrowser ? window.ACHIEVEMENTS_DATA : require("./achievements-data.js");
      const recipe = data?.pickRecipe?.();
      if (!recipe) return { lines: [local("Kitchen closed.", "厨房暂未开放。", "準備中です。")], isError: true };
      if (!preview) journal?.track?.("recipe_suggest");
      return { lines: [recipe.title[lang] || recipe.title.en], recipeId: recipe.id, isError: false };
    }
    if (parsed.raw === "727") {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      journal?.track?.("terminal_command", { command: "727" });
      const alm = (ctx && ctx.almanac) || (isBrowser && window.Almanac) || (typeof require === "function" ? require("./almanac.js") : null);
      if (alm) {
        const state = ctx && typeof ctx.now === "number"
          ? alm.resolveState({ nowMs: ctx.now, preview: alm.getPreview ? alm.getPreview() : {} })
          : alm.getState();
        const is727Day = state && ((state.primaryEvent && state.primaryEvent.id === "day_727") || (state.jst && state.jst.mmdd === "07-27"));
        if (is727Day) {
          const isExactMinute = state.jst && (state.jst.hmStr === "07:27" || state.jst.hmStr === "19:27");
          return {
            lines: [
              "WHEN YOU SEE IT!",
              `Today is 7/27.${isExactMinute ? ` Time: ${state.jst.hmStr} JST.` : ""}`,
              "You can't unsee it."
            ],
            isError: false,
            empty: false
          };
        }
      }
      return { lines: ["WYSI!"], isError: false, empty: false };
    }
    if (parsed.raw === "115") {
      const alm = (ctx && ctx.almanac) || (isBrowser && window.Almanac) || (typeof require === "function" ? require("./almanac.js") : null);
      const state = alm
        ? (ctx && typeof ctx.now === "number"
            ? alm.resolveState({ nowMs: ctx.now, preview: alm.getPreview ? alm.getPreview() : {} })
            : alm.getState())
        : null;
      const is115Day = state && ((state.primaryEvent && state.primaryEvent.id === "day_115") || (state.jst && state.jst.mmdd === "01-15"));
      if (is115Day) {
        return {
          lines: [
            "[ GROUP 935 ]",
            "Date ............ 01/15",
            "Element ......... 115",
            "Location ........ Hakugyokurou",
            "Happy 115 Day."
          ],
          isError: false,
          empty: false
        };
      }
      return {
        lines: [
          "[ GROUP 935 ]",
          "Element 115 containment nominal.",
          "Return on January 15 for full resonance."
        ],
        isError: false,
        empty: false
      };
    }
    if (parsed.name === "pi" && !parsed.args.length) {
      return {
        lines: [
          "3.1415926535897932384626433832795028841971...",
          "Calculation interrupted. Yuyuko has eaten the pie."
        ],
        isError: false,
        empty: false
      };
    }
    if (parsed.name === "anomaly" && parsed.args.length === 0) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      const currentTheme = ctx.theme
        || (isBrowser && document.documentElement ? document.documentElement.getAttribute("data-theme") : "dark")
        || "dark";
      const isLight = currentTheme === "light";
      journal?.track?.("terminal_command", { command: "anomaly", theme: isLight ? "light" : "dark" });
      if (isBrowser) {
        const dialog = document.querySelector(".term-dialog");
        const backdrop = dialog && dialog.parentElement;
        if (dialog) {
          const cls = isLight ? "is-anomaly-light" : "is-anomaly";
          dialog.classList.remove("is-anomaly", "is-anomaly-light");
          dialog.classList.add(cls);
          const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          let layer = null;
          if (!reduced && backdrop) {
            const oldLayer = backdrop.querySelector(".term-anomaly-layer");
            if (oldLayer) oldLayer.remove();
            layer = document.createElement("div");
            layer.className = `term-anomaly-layer${isLight ? " is-light" : ""}`;
            layer.setAttribute("aria-hidden", "true");
            for (let i = 0; i < 12; i += 1) {
              const shard = document.createElement("span");
              shard.className = "term-anomaly-shard";
              layer.appendChild(shard);
            }
            backdrop.insertBefore(layer, dialog);
          }
          const t = setTimeout(() => {
            dialog.classList.remove(cls);
            if (layer && layer.parentNode) layer.remove();
          }, 1500);
          if (t && typeof t.unref === "function") t.unref();
        }
      }
      return {
        lines: isLight
          ? [
            "[!] Anomaly detected.",
            "",
            "Side ............ Light",
            "Memory .......... Fractured",
            "",
            "> Fracture Ray"
          ]
          : [
            "[!] Anomaly detected.",
            "",
            "Side ............ Conflict",
            "Memory .......... Fragmented",
            "",
            "> Grievous Lady"
          ],
        isError: false,
        empty: false
      };
    }
    if (parsed.name === "recollection" && parsed.args.length === 0) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      const mem = journal && typeof journal.getMemoryState === "function"
        ? journal.getMemoryState()
        : { collected: [], total: 5, complete: false };
      const set = new Set(mem.collected || []);
      const count = set.size;
      if (count >= 5) {
        if (isBrowser && journal && typeof journal.openRecollection === "function") {
          const t = setTimeout(() => {
            if (typeof ctx.closeTerminal === "function") ctx.closeTerminal();
            else if (typeof closeTerminal === "function") closeTerminal();
            journal.openRecollection();
          }, 900);
          if (t && typeof t.unref === "function") t.unref();
        }
        return {
          lines: [
            "[ Memory Archive ]",
            "",
            "Fragments recovered: 5/5",
            "Restoring memories...",
            "",
            "Welcome back, traveler."
          ],
          isError: false,
          empty: false
        };
      }
      return {
        lines: [
          "[ Memory Archive ]",
          "",
          `Origin ............ ${set.has("origin") ? "FOUND" : "MISSING"}`,
          `Creation .......... ${set.has("creation") ? "FOUND" : "MISSING"}`,
          `Melody ............ ${set.has("melody") ? "FOUND" : "MISSING"}`,
          `Journey ........... ${set.has("journey") ? "FOUND" : "MISSING"}`,
          `Time .............. ${set.has("time") ? "FOUND" : "MISSING"}`,
          "",
          `Fragments recovered: ${count}/5`,
          "",
          "Some memories are still scattered."
        ],
        isError: false,
        empty: false
      };
    }
    if (parsed.name === "testify" && parsed.args.length === 0) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      const hasLight = Boolean(journal && typeof journal.isUnlocked === "function" && journal.isUnlocked("fracture_ray"));
      const hasConflict = Boolean(journal && typeof journal.isUnlocked === "function" && journal.isUnlocked("grievous_lady"));
      journal?.track?.("terminal_command", { command: "testify" });
      if (hasLight && hasConflict) {
        return {
          lines: [
            "Light ........... FOUND",
            "Conflict ........ FOUND",
            "",
            "[✓] All conditions satisfied.",
            "",
            "> Testify"
          ],
          isError: false,
          empty: false
        };
      }
      return {
        lines: [
          "[!] Axiom of the End",
          "",
          `Light ........... ${hasLight ? "FOUND" : "MISSING"}`,
          `Conflict ........ ${hasConflict ? "FOUND" : "MISSING"}`,
          "",
          "The story is not yet complete."
        ],
        isError: false,
        empty: false
      };
    }
    if (parsed.name === "performance" && parsed.args.length === 0) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      journal?.track?.("terminal_command", { command: "performance" });
      const lines = lang === "zh"
        ? [
          "VRChat Avatar 性能评级报告",
          "──────────────────────────────",
          "综合评级     : Very Poor",
          "多边形数     : 184,727 tris (上限 70,000)",
          "材质槽       : 42 slots",
          "PhysBones    : 64 components / 312 transforms",
          "灯光组件     : 4 active lights",
          "备注         : 「但是我的 Avatar 真的很好看。」"
        ]
        : lang === "ja"
          ? [
            "VRChat アバターパフォーマンス評価",
            "──────────────────────────────",
            "総合ランク   : Very Poor",
            "ポリゴン数   : 184,727 tris (上限 70,000)",
            "マテリアル   : 42 slots",
            "PhysBones    : 64 components / 312 transforms",
            "ライト数     : 4 active lights",
            "メモ         : 「でも、私のアバター本当にかわいいから。」"
          ]
          : [
            "VRChat Avatar Performance Report",
            "──────────────────────────────",
            "Overall Rank : Very Poor",
            "Polygons     : 184,727 tris (limit 70,000)",
            "Materials    : 42 slots",
            "PhysBones    : 64 components / 312 transforms",
            "Light Sources: 4 active lights",
            "Note         : \"But my avatar really does look great.\""
          ];
      return { lines, isError: false, empty: false };
    }
    if (parsed.name === "kronorium" && parsed.args.length === 0) {
      const journal = ctx.achievements || (isBrowser && window.SaigyoujiAchievements);
      journal?.track?.("terminal_command", { command: "kronorium" });
      if (isBrowser) {
        window.dispatchEvent(new CustomEvent("saigyouji:open-kronorium"));
      }
      const hasChangelog = isBrowser && Boolean(document.getElementById("changelog-modal"));
      const lines = lang === "zh"
        ? [
          "THE KRONORIUM // 档案已解封",
          "──────────────────────────────",
          "「一本记载过去与未来的书——里面怎么全是更新日志？」",
          hasChangelog ? "已翻开白玉楼特殊更新日志。" : "提示：在首页终端输入 kronorium 可直接翻开特殊更新日志。"
        ]
        : lang === "ja"
          ? [
            "THE KRONORIUM // 封印解除",
            "──────────────────────────────",
            "「過去と未来を記す書物——中身が全部更新履歴なのはなぜ？」",
            hasChangelog ? "特別な更新履歴を開きました。" : "ヒント：トップページの端末で実行すると特別な更新履歴が開きます。"
          ]
          : [
            "THE KRONORIUM // ARCHIVE UNSEALED",
            "──────────────────────────────",
            "\"A tome recording past and future—why is it full of changelogs?\"",
            hasChangelog ? "Opened the forbidden changelog." : "Tip: run kronorium on the Home page to open the forbidden changelog."
          ];
      return { lines, isError: false, empty: false };
    }
    const cmd = findTerminalCommand(parsed.name);
    if (!cmd) {
      const suggestion = suggestTerminalCommand(parsed.name);
      const msg = suggestion
        ? copy.termNotFoundSuggest(parsed.name, suggestion)
        : copy.termNotFound(parsed.name);
      return { lines: [msg], isError: true, empty: false };
    }
    const result = await cmd.run(parsed.args, { ...ctx, lang });
    const isErr = Boolean(result && !Array.isArray(result) && typeof result === "object" && result.isError);
    if (!isErr && isBrowser && window.SaigyoujiAchievements) {
      window.SaigyoujiAchievements.track("terminal_command", { command: cmd.name });
    }
    if (result && !Array.isArray(result) && typeof result === "object") {
      const lines = Array.isArray(result.lines) ? result.lines.map(String) : [];
      return {
        lines,
        isError: Boolean(result.isError),
        empty: false,
        twoColumn: result.twoColumn || null
      };
    }
    if (Array.isArray(result)) {
      return { lines: result.map(String), isError: false, empty: false, twoColumn: null };
    }
    return { lines: result ? [String(result)] : [], isError: false, empty: false, twoColumn: null };
  }

  function completeTerminalInput(input) {
    const raw = String(input || "");
    const visibleNames = TERMINAL_COMMANDS.filter((c) => !c.hidden).map((c) => c.name);
    const trimmedStart = raw.replace(/^\s+/, "");
    if (!trimmedStart) return { value: raw, candidates: visibleNames };

    const endsWithSpace = /\s$/.test(trimmedStart);
    const parts = trimmedStart.split(/\s+/);

    if (parts.length === 1 && !endsWithSpace) {
      const prefix = parts[0].toLowerCase();
      const matches = visibleNames.filter((n) => n.startsWith(prefix));
      if (matches.length === 0) return { value: raw, candidates: [] };
      if (matches.length === 1) {
        const needsArg = ["ls", "cat", "theme", "season", "lang", "achievements"].includes(matches[0]);
        return { value: `${matches[0]}${needsArg ? " " : ""}`, candidates: matches };
      }
      let common = matches[0];
      for (let i = 1; i < matches.length; i++) {
        while (common && !matches[i].startsWith(common)) {
          common = common.slice(0, -1);
        }
      }
      return { value: common || raw, candidates: matches };
    }

    const cmdKey = parts[0].toLowerCase();
    const argPrefix = endsWithSpace ? "" : (parts[1] || "").toLowerCase();
    const argTargets = {
      ls: ["works"],
      cat: ["now", "blog"],
      theme: ["dark", "light", "toggle"],
      season: ["auto", "spring", "summer", "autumn", "winter"],
      lang: ["en", "zh", "ja"],
      achievements: ["list", "open"]
    };
    if (argTargets[cmdKey]) {
      const matches = argTargets[cmdKey].filter((t) => t.startsWith(argPrefix));
      if (matches.length === 1) {
        return { value: `${cmdKey} ${matches[0]}`, candidates: matches };
      }
      return { value: raw, candidates: matches };
    }

    return { value: raw, candidates: [] };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      ASK_ERRORS, sessionStatus, requestAnswer,
      COMMANDS,
      PRESET_FAQS,
      matchCommands, searchGroups, normalizeSearch,
      TERMINAL_COMMANDS,
      TERMINAL_WORKS_FALLBACK,
      TERMINAL_ANGYA_CLEARED_FALLBACK,
      TERMINAL_VIRTUAL_FILES,
      SUDO_LINES,
      formatRelativeTime,
      formatDeployedTime,
      formatSiteUptime,
      parseTerminalLine,
      suggestTerminalCommand,
      execTerminalLine,
      completeTerminalInput
    };
  }
  if (!isBrowser) return;

  window.SaiUtil = Object.assign(window.SaiUtil || {}, {
    formatRelativeTime,
    formatDeployedTime
  });
  window.__matchCommands = matchCommands;

  let prevBodyPaddingRight = "";
  let isScrollLocked = false;

  function setModalOverlayState(activeOverlay) {
    const isOpen = Boolean(activeOverlay);
    Array.from(document.body.children).forEach((el) => {
      const tag = (el.tagName || "").toLowerCase();
      if (tag === "script" || tag === "style" || el.id === "toast") return;
      if (isOpen && el !== activeOverlay) {
        if (!el.hasAttribute("data-modal-inert")) {
          el.setAttribute("data-modal-inert", el.getAttribute("aria-hidden") || "");
        }
        el.inert = true;
        el.setAttribute("aria-hidden", "true");
      } else if (el.hasAttribute("data-modal-inert")) {
        const prevAria = el.getAttribute("data-modal-inert");
        el.removeAttribute("data-modal-inert");
        el.inert = false;
        if (prevAria) el.setAttribute("aria-hidden", prevAria);
        else el.removeAttribute("aria-hidden");
      }
    });

    if (isOpen) {
      if (!isScrollLocked) {
        const sbWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
        prevBodyPaddingRight = document.body.style.paddingRight;
        if (sbWidth > 0) document.body.style.paddingRight = `${sbWidth}px`;
        document.documentElement.classList.add("modal-open");
        document.body.classList.add("modal-open");
        isScrollLocked = true;
      }
    } else if (isScrollLocked) {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
      document.body.style.paddingRight = prevBodyPaddingRight;
      isScrollLocked = false;
    }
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

  function paletteLang() {
    const lang = document.documentElement.lang.toLowerCase().split("-")[0];
    return UI_COPY[lang] ? lang : getLang();
  }

  let searchIndex = null;
  let searchPending = false;
  let searchFailed = false;
  let selectionId = null;
  let pendingEnter = false;

  async function loadSearchIndex() {
    searchPending = true;
    const startedAt = window.performance?.now();
    try {
      let rows;
      if (window.location.protocol === "file:") {
        rows = await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "./assets/search-index.local.js?v=48aa5665c8acd756";
          script.onload = () => resolve(window.SITE_SEARCH_INDEX);
          script.onerror = reject;
          document.head.appendChild(script);
        });
      } else {
        const response = await fetch("/assets/search-index.json?v=48aa5665c8acd756", {
          cache: "no-cache", signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) throw Error("Search index unavailable");
        rows = await response.json();
      }
      if (!Array.isArray(rows) || !rows.every(row =>
        row?.title && Array.isArray(row.keywords) &&
        /^(index|projects|arcade|kitchen|darkroom|travel|article-[\w-]+)\.html#[\w.-]+$/.test(row.url))) throw Error("Invalid index");
      searchIndex = rows;
    } catch {
      searchFailed = true;
    } finally {
      searchPending = false;
      if (!backdrop.hidden && normalizeSearch(inputEl.value)) {
        renderList();
        if (!searchFailed && startedAt !== undefined) {
          window.performance?.measure("site-search:results", { start: startedAt });
        }
        if (pendingEnter && !searchFailed) executeCommand(visibleCommands[activeIndex]);
      }
      pendingEnter = false;
    }
  }

  function visitResult(url) {
    const [page, hash] = url.split("#");
    const isSamePage = window.location.pathname.endsWith("/" + page) ||
      (page === "index.html" && window.location.pathname === "/");
    if (isSamePage) {
      if (window.location.hash === "#" + hash) window.dispatchEvent(new Event("hashchange"));
      else window.location.hash = hash;
      return;
    }
    window.location.href = navBase() + page + "?lang=" + paletteLang() + "#" + hash;
  }

  const onlineCommandPages = { "nav-works": "projects.html", "nav-play": "arcade.html", "nav-angya": "travel.html", "nav-darkroom": "darkroom.html", "nav-colophon": "colophon.html" };
  function needsConnection(item) {
    if (navigator.onLine !== false || !window.SaigyoujiPwa) return false;
    const page = item.url?.split("#")[0] || onlineCommandPages[item.id];
    return Boolean(page && !window.SaigyoujiPwa.isOfflinePage(`/${page}`) &&
      (!item.url || window.location.pathname !== `/${page}`));
  }

  function appendMatch(el, value, query) {
    const q = normalizeSearch(query);
    const start = q ? normalizeSearch(value).indexOf(q) : -1;
    if (start < 0) {
      el.textContent = value;
      return;
    }
    // Map normalized offsets back to the original spelling, including full-width text.
    let from = 0, to = 0;
    for (const char of value) {
      to += char.length;
      const length = normalizeSearch(value.slice(0, to)).length;
      if (length <= start) from = to;
      if (length >= start + q.length) break;
    }
    const mark = document.createElement("mark");
    mark.textContent = value.slice(from, to);
    el.append(value.slice(0, from), mark, value.slice(to));
  }

  function addGroup(type, label) {
    const group = document.createElement("li");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    const heading = document.createElement("div");
    heading.className = "cmd-group";
    heading.setAttribute("aria-hidden", "true");
    const paths = {
      command: "M4 5l7 7-7 7M13 19h7",
      work: "M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18",
      article: "M5 3h14v18H5zM8 8h8M8 12h8M8 16h5",
      darkroom: "M3 6h4l2-3h6l2 3h4v14H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
      recipe: "M5 3v7h6V3M8 3v18M18 21V3q-5 3-4 11h4",
      travel: "M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0"
    };
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    const path = document.createElementNS(icon.namespaceURI, "path");
    path.setAttribute("d", paths[type]);
    icon.append(path);
    heading.append(icon, label);
    group.append(heading);
    listEl.append(group);
    return group;
  }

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
      selectionId = null;
      pendingEnter = false;
      searchFailed = false;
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
          pendingEnter = false;
          selectionId = visibleCommands[activeIndex].id;
          updateActiveItem();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (visibleCommands.length) {
          activeIndex = (activeIndex - 1 + visibleCommands.length) % visibleCommands.length;
          pendingEnter = false;
          selectionId = visibleCommands[activeIndex].id;
          updateActiveItem();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        // Wait for the first ranking before accepting an implicit selection.
        if (searchPending && !selectionId && normalizeSearch(inputEl.value)) pendingEnter = true;
        else executeCommand(visibleCommands[activeIndex]);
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
    if (needsConnection(cmd)) {
      liveCountEl.textContent = (UI_COPY[paletteLang()] || UI_COPY.en).needsConnection;
      return;
    }
    if (!cmd.keepOpen) closePalette();
    if (cmd.url) visitResult(cmd.url);
    else cmd.run({ showOutput });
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
    const lang = paletteLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    const query = inputEl.value;
    const searching = Boolean(normalizeSearch(query));
    if (searching && !searchIndex && !searchPending && !searchFailed) loadSearchIndex();
    visibleCommands = searchGroups(COMMANDS, searchIndex || [], query, isDevUnlocked());
    activeIndex = Math.max(0, visibleCommands.findIndex(item => item.id === selectionId));
    const count = copy.resultsCount(visibleCommands.length);
    const status = searching && (searchPending ? copy.loading : searchFailed ? copy.failed : "");
    liveCountEl.textContent = status || (visibleCommands.length ? count : copy.empty);
    hintEl.textContent = searching ? copy.hint + " · " + count : copy.hint;
    listEl.replaceChildren();
    inputEl.removeAttribute("aria-activedescendant");
    let parent = listEl;
    let previousType;
    visibleCommands.forEach((cmd, idx) => {
      if (searching && previousType !== cmd.type) {
        parent = addGroup(cmd.type, copy.groups[cmd.type]);
        previousType = cmd.type;
      }
      const li = document.createElement(searching ? "div" : "li");
      li.id = "cmd-opt-" + idx;
      li.setAttribute("role", "option");
      li.className = "cmd-item";
      const title = typeof cmd.title === "string" ? cmd.title : cmd.title[lang] || cmd.title.en;
      const titleSpan = document.createElement("span");
      titleSpan.className = "cmd-item-title";
      appendMatch(titleSpan, title, query);
      if (cmd.url && cmd.detail && !normalizeSearch(title).includes(normalizeSearch(query))) {
        const detail = document.createElement("small");
        appendMatch(detail, cmd.detail, query);
        titleSpan.append(detail);
      }
      if (needsConnection(cmd)) {
        li.setAttribute("aria-disabled", "true");
        const label = document.createElement("small");
        label.textContent = copy.needsConnection;
        titleSpan.append(label);
      }
      li.append(titleSpan);
      const badgeText = cmd.devOnly ? copy.devBadge : cmd.code || cmd.badge || copy.groups[cmd.status];
      if (badgeText) {
        const badge = document.createElement("span");
        badge.className = cmd.devOnly ? "cmd-badge-dev" : "cmd-meta";
        appendMatch(badge, badgeText, query);
        li.append(badge);
      }
      li.addEventListener("mouseenter", () => {
        if (activeIndex !== idx) {
          pendingEnter = false;
          selectionId = cmd.id;
          activeIndex = idx;
          updateActiveItem();
        }
      });
      li.addEventListener("mousedown", e => e.preventDefault());
      li.addEventListener("click", () => executeCommand(cmd));
      parent.append(li);
    });
    if (status || !visibleCommands.length) {
      const message = document.createElement("li");
      message.className = "cmd-empty";
      message.setAttribute("role", "presentation");
      message.textContent = status || copy.empty;
      listEl.append(message);
    }
    updateActiveItem();
  }

  for (const event of ["online", "offline"]) {
    window.addEventListener(event, () => {
      if (backdrop && !backdrop.hidden) {
        if (event === "online") searchFailed = false;
        renderList();
      }
    });
  }

  function openPalette() {
    ensurePaletteDom();
    lastFocused = document.activeElement;
    const copy = UI_COPY[paletteLang()] || UI_COPY.en;
    const dialogEl = backdrop.querySelector(".cmd-dialog");
    if (dialogEl) dialogEl.setAttribute("aria-label", copy.paletteDialogAria);
    selectionId = null;
    inputEl.setAttribute("aria-label", copy.placeholder);
    inputEl.placeholder = copy.placeholder;
    hintEl.textContent = copy.hint;
    inputEl.value = "";
    if (outputEl) outputEl.hidden = true;
    activeIndex = 0;
    setModalOverlayState(backdrop);
    backdrop.hidden = false;
    renderList();
    requestAnimationFrame(() => inputEl.focus());
  }

  function closePalette() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    pendingEnter = false;
    inputEl.value = "";
    setModalOverlayState(null);
    if (lastFocused && document.contains(lastFocused) && typeof lastFocused.focus === "function") {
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
  let askFaqRowEl = null;
  let askInputEl = null;
  let askSendBtn = null;
  let askComposerMetaEl = null;
  let askNoteEl = null;
  let askVerifyHintEl = null;
  let askVerifySlot = null;
  let askVerifyBackBtn = null;
  let askLastFocused = null;
  let verifyScriptPromise = null;
  let verifyAttempt = null;
  let askRequest = null;
  const askedFaqIds = new Set();
  let askHasConversation = false;

  function preloadVerifyScript() {
    if (typeof customElements !== "undefined" && customElements.get("awmc-verify")) {
      return Promise.resolve();
    }
    if (verifyScriptPromise) return verifyScriptPromise;
    verifyScriptPromise = new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        verifyScriptPromise = null;
        reject(new Error("verify script timeout"));
      }, 25000);
      const s = document.createElement("script");
      s.src = `${VERIFY_BASE}/static/awmc-verify.js`;
      s.async = true;
      s.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        verifyScriptPromise = null;
        reject(new Error("verify script failed"));
      };
      document.head.appendChild(s);
    });
    return verifyScriptPromise;
  }

  function updateAskSessionBadge() {
    const sess = readAskSession();
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    if (!sess) {
      if (askBadgeEl) askBadgeEl.hidden = true;
      if (askComposerMetaEl) {
        askComposerMetaEl.textContent = ASK_ERRORS[getLang()][sessionNotice] || copy.askComposerMetaPending;
        askComposerMetaEl.classList.remove("is-verified");
        askComposerMetaEl.classList.toggle("is-dimmed", askHasConversation && !sessionNotice);
      }
      return;
    }
    const mins = Math.max(1, Math.ceil((sess.expiresAt - Date.now()) / 60000));
    if (askBadgeEl) {
      askBadgeEl.textContent = copy.askSessionBadge(sess.remaining, mins);
      askBadgeEl.hidden = false;
    }
    if (askComposerMetaEl) {
      askComposerMetaEl.textContent = copy.askComposerMetaActive(sess.remaining, mins);
      askComposerMetaEl.classList.add("is-verified");
      askComposerMetaEl.classList.remove("is-dimmed");
    }
  }

  function appendAskMessage(role, text, opts = {}) {
    if (!askMessagesEl) return null;
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    const bubble = document.createElement("div");
    bubble.className = `ask-msg ask-msg--${role}`;

    if (role === "bot") {
      const head = document.createElement("div");
      head.className = "ask-msg-head";
      const avatarDot = document.createElement("span");
      avatarDot.className = "ask-bot-avatar";
      avatarDot.setAttribute("aria-hidden", "true");
      avatarDot.textContent = "🌸";
      const nameSpan = document.createElement("span");
      nameSpan.className = "ask-bot-name";
      nameSpan.textContent = copy.askTitle;
      head.append(avatarDot, nameSpan);

      if (opts.sourceBadge) {
        const badge = document.createElement("span");
        badge.className = `ask-msg-source${opts.isAi ? " ask-msg-source--ai" : ""}`;
        badge.textContent = opts.sourceBadge;
        head.appendChild(badge);
      }
      bubble.appendChild(head);
    }

    const body = document.createElement("div");
    body.className = "ask-msg-body";
    body.textContent = text;
    bubble.appendChild(body);

    const linkItems = Array.isArray(opts.links) ? opts.links : (opts.link ? [opts.link] : []);
    if (linkItems.length > 0) {
      const lang = getLang();
      const linksWrap = document.createElement("div");
      linksWrap.className = "ask-msg-links";
      linkItems.forEach((item) => {
        const a = document.createElement("a");
        a.className = "ask-msg-link";
        const suffix = item.hash || "";
        a.href = item.url || `${navBase()}${item.path}${suffix}`;
        if (item.external) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        if (item.hash) {
          a.addEventListener("click", () => closeAskModal());
        }
        a.textContent = item.label[lang] || item.label.en;
        linksWrap.appendChild(a);
      });
      bubble.appendChild(linksWrap);
    }

    askMessagesEl.appendChild(bubble);
    if (role === "bot" && !opts.isWelcome) {
      askMessagesEl.scrollTop = Math.max(0, bubble.offsetTop - askMessagesEl.offsetTop - 6);
    } else {
      askMessagesEl.scrollTop = askMessagesEl.scrollHeight;
    }
    return body;
  }

  function renderAskFaqs() {
    if (!askFaqRowEl) return;
    const lang = getLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    askFaqRowEl.innerHTML = "";
    const ordered = askHasConversation
      ? [...PRESET_FAQS.filter((f) => !askedFaqIds.has(f.id)), ...PRESET_FAQS.filter((f) => askedFaqIds.has(f.id))]
      : PRESET_FAQS;
    ordered.forEach((faq) => {
      const isAsked = askedFaqIds.has(faq.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ask-faq-chip${isAsked ? " is-asked" : ""}`;
      if (isAsked) btn.setAttribute("aria-pressed", "true");
      const qText = faq.question[lang] || faq.question.en;
      btn.textContent = isAsked ? `✓ ${qText}` : qText;
      btn.addEventListener("click", () => {
        askedFaqIds.add(faq.id);
        askHasConversation = true;
        appendAskMessage("user", qText);
        appendAskMessage("bot", faq.answer[lang] || faq.answer.en, {
          sourceBadge: copy.askSourcePreset,
          isAi: false,
          link: faq.link,
          links: faq.links
        });
        askFaqRowEl.classList.add("is-compact");
        renderAskFaqs();
        askFaqRowEl.scrollLeft = 0;
        updateAskSessionBadge();
      });
      askFaqRowEl.appendChild(btn);
    });
  }

  function showAskStage(stage) {
    verifyAttempt?.abort();
    verifyAttempt = null;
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
          <div id="ask-messages" class="ask-messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
          <div id="ask-faq-row" class="ask-faq-row" aria-label="Quick preset questions"></div>
          <div class="ask-composer">
            <input id="ask-input" class="cmd-ask-input" type="text" maxlength="200" autocomplete="off" />
            <button id="ask-send" class="cmd-ask-btn" type="button" disabled>Send</button>
          </div>
          <div id="ask-composer-meta" class="ask-composer-meta"></div>
          <div id="ask-note" class="ask-note-box"></div>
        </div>

        <div id="ask-stage-verify" class="ask-stage" hidden>
          <div class="ask-verify-top">
            <button id="ask-verify-back" class="ask-back-btn" type="button">← Back</button>
            <span id="ask-verify-hint" class="ask-verify-hint" role="status"></span>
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
    askFaqRowEl = askBackdrop.querySelector("#ask-faq-row");
    askInputEl = askBackdrop.querySelector("#ask-input");
    askSendBtn = askBackdrop.querySelector("#ask-send");
    askComposerMetaEl = askBackdrop.querySelector("#ask-composer-meta");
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
    if (askFaqRowEl) {
      askFaqRowEl.addEventListener("wheel", (e) => {
        if (!askFaqRowEl.classList.contains("is-compact")) return;
        if (askFaqRowEl.scrollWidth <= askFaqRowEl.clientWidth) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          askFaqRowEl.scrollLeft += e.deltaY;
        }
      }, { passive: false });
    }

    async function callAskApi(question, authPayload) {
      if (askRequest) return;
      askRequest = new AbortController();
      const copy = UI_COPY[getLang()] || UI_COPY.en;
      showAskStage("chat");
      appendAskMessage("user", question);
      const pendingBody = appendAskMessage("bot", copy.askThinking, {
        sourceBadge: copy.askSourceAi,
        isAi: true
      });
      if (askInputEl) askInputEl.value = "";
      if (askSendBtn) askSendBtn.disabled = true;

      const controller = askRequest;
      try {
        const data = await requestAnswer(question, authPayload, { controller });
        if (askRequest !== controller) {
          pendingBody.parentElement.remove();
          return;
        }
        if (data.error === "expired" || data.error === "failed") {
          sessionNotice = data.error === "expired" ? "expired" : "";
          writeAskSession(null, 0, 0);
          updateAskSessionBadge();
          pendingBody.parentElement.remove();
          askInputEl.value = question;
          startVerifyStage(question, data.error === "failed");
          return;
        }
        if (data.error) {
          pendingBody.textContent = ASK_ERRORS[getLang()][data.error];
          if (!askInputEl.value) askInputEl.value = question;
          return;
        }
        pendingBody.textContent = data.answer;
        sessionNotice = data.remaining === 0 ? "exhausted" : "";
        writeAskSession(data.sessionToken, data.remaining, data.expiresAt);
        updateAskSessionBadge();
      } finally {
        if (askRequest === controller) askRequest = null;
        syncSendButtonState();
        if (askMessagesEl) askMessagesEl.scrollTop = askMessagesEl.scrollHeight;
      }
    }

    function startVerifyStage(pendingQuestion, failed = false) {
      const copy = UI_COPY[getLang()] || UI_COPY.en;
      const errors = ASK_ERRORS[getLang()];
      showAskStage("verify");
      verifyAttempt = new AbortController();
      const { signal } = verifyAttempt;
      let watchdog;
      signal.addEventListener("abort", () => clearTimeout(watchdog));
      function unavailable() {
        if (signal.aborted) return;
        showAskStage("chat");
        appendAskMessage("bot", navigator.onLine === false ? errors.offline : errors.verify);
        askInputEl.focus();
      }
      function retry() {
        if (signal.aborted) return;
        verifyAttempt.abort();
        askVerifyHintEl.textContent = errors.failed;
        const refresh = document.createElement("button");
        refresh.type = "button";
        refresh.className = "ask-back-btn";
        refresh.textContent = errors.refresh;
        refresh.onclick = () => startVerifyStage(pendingQuestion);
        askVerifySlot.replaceChildren(refresh);
        refresh.focus();
      }
      if (askVerifyBackBtn) askVerifyBackBtn.textContent = copy.askVerifyBack;
      askVerifyBackBtn.focus();
      if (failed) return retry();
      askVerifyHintEl.textContent = errors[sessionNotice] || copy.askVerifyHint;
      if (askVerifySlot) {
        askVerifySlot.innerHTML = "";
        const wakingCard = document.createElement("div");
        wakingCard.className = "ask-waking-card";
        const dot = document.createElement("span");
        dot.className = "ask-waking-dot";
        dot.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = copy.askWaking;
        wakingCard.append(dot, label);
        askVerifySlot.appendChild(wakingCard);
      }

      preloadVerifyScript().then(() => {
        if (signal.aborted) return;
        if (!customElements.get("awmc-verify")) {
          verifyScriptPromise = null;
          return unavailable();
        }
        askVerifySlot.innerHTML = "";
        const widget = document.createElement("awmc-verify");
        widget.setAttribute("api-base", VERIFY_BASE);
        widget.setAttribute("types", "wire,note,motion");
        widget.setAttribute("difficulty", "easy");
        const theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        widget.setAttribute("theme", theme);
        watchdog = setTimeout(unavailable, 25000);
        widget.addEventListener("loaded", () => {
          clearTimeout(watchdog);
          watchdog = setTimeout(retry, 180000);
        }, { signal });
        widget.addEventListener("failed", e => {
          if (e.detail?.status === "network_error") unavailable();
          else retry();
        }, { signal });
        widget.addEventListener("expired", retry, { signal });
        widget.addEventListener("verified", e => {
          if (!e.detail?.passToken) return retry();
          callAskApi(pendingQuestion, { passToken: e.detail.passToken });
        }, { signal });
        askVerifySlot.appendChild(widget);
      }).catch(unavailable);
    }

    function syncSendButtonState() {
      if (!askInputEl || !askSendBtn) return;
      const hasText = !askRequest && askInputEl.value.trim().length > 0;
      askSendBtn.disabled = !hasText;
      askSendBtn.classList.toggle("is-ready", hasText);
    }

    function handleAskSubmit() {
      if (!askInputEl || !askSendBtn || askSendBtn.disabled) return;
      const q = askInputEl.value.trim();
      if (!q) return;
      if (navigator.onLine === false) {
        appendAskMessage("bot", ASK_ERRORS[getLang()].offline);
        return;
      }
      askHasConversation = true;
      if (askFaqRowEl) askFaqRowEl.classList.add("is-compact");
      updateAskSessionBadge();
      const sess = readAskSession();
      if (sess) {
        callAskApi(q, { sessionToken: sess.token });
      } else {
        startVerifyStage(q);
      }
    }

    if (askSendBtn) askSendBtn.addEventListener("click", handleAskSubmit);
    if (askInputEl) {
      askInputEl.addEventListener("input", syncSendButtonState);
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
      if (e.key === "Tab" && askVerifyStage && askVerifyStage.hidden) {
        const dialog = askBackdrop.querySelector(".ask-dialog");
        if (dialog) {
          const focusables = Array.from(
            dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
          ).filter((el) => el.offsetParent !== null);
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }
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
    const askCloseBtn = askBackdrop.querySelector("#ask-close");
    if (askCloseBtn) askCloseBtn.setAttribute("aria-label", copy.askCloseAria);
    if (askFaqRowEl) askFaqRowEl.setAttribute("aria-label", copy.askFaqAria);
    if (askInputEl) askInputEl.placeholder = copy.askPlaceholder;
    if (askSendBtn) askSendBtn.textContent = copy.askSend;
    if (askNoteEl) {
      askNoteEl.innerHTML = "";
      const line1 = document.createElement("p");
      line1.className = "ask-note-line";
      line1.textContent = copy.askNoteMain;
      const line2 = document.createElement("p");
      line2.className = "ask-note-line ask-note-mail";
      line2.appendChild(document.createTextNode(copy.askNoteMailPrefix));
      const mailLink = document.createElement("a");
      mailLink.href = `mailto:${EMAIL}`;
      mailLink.textContent = EMAIL;
      line2.appendChild(mailLink);
      askNoteEl.append(line1, line2);
    }

    if (askSendBtn && askInputEl) {
      const hasText = askInputEl.value.trim().length > 0;
      askSendBtn.disabled = !hasText;
      askSendBtn.classList.toggle("is-ready", hasText);
    }

    if (askMessagesEl && askMessagesEl.children.length === 0) {
      appendAskMessage("bot", copy.askWelcome, { isWelcome: true });
    }

    renderAskFaqs();
    showAskStage("chat");
    updateAskSessionBadge();
    setModalOverlayState(askBackdrop);
    askBackdrop.hidden = false;

    // Quietly pre-warm Render verification server while user types
    if (!readAskSession()) {
      preloadVerifyScript().catch(() => {});
    }

    requestAnimationFrame(() => askInputEl && askInputEl.focus());
  }

  function closeAskModal() {
    if (!askBackdrop || askBackdrop.hidden) return;
    askRequest?.abort();
    askRequest = null;
    askBackdrop.hidden = true;
    showAskStage("chat");
    setModalOverlayState(null);
    if (askLastFocused && document.contains(askLastFocused) && typeof askLastFocused.focus === "function") {
      askLastFocused.focus();
    }
  }

  openAskModalFn = openAskModal;

  // ==========================================================================
  // 3. Developer Mode Read-Only Terminal Dialog
  // ==========================================================================
  let termBackdrop = null;
  let termTitleEl = null;
  let termCloseBtn = null;
  let termLogEl = null;
  let termInputEl = null;
  let termQuickRowEl = null;
  let termHintEl = null;
  let termLastFocused = null;
  let termHistory = [];
  let termHistoryIndex = -1;
  let termDraft = "";
  let termBusy = false;
  let gameLoad = null;
  let localGame = null;

  // Local files can load classic sibling scripts without module imports or fetch.
  function loadLocalGame(base, signal) {
    if (localGame) return localGame;
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("local.js", base);
      function cleanup() {
        script.remove();
        signal.removeEventListener("abort", abort);
      }
      function abort() {
        cleanup();
        reject(signal.reason);
      }
      script.onload = script.onerror = () => {
        cleanup();
        if (!script.game?.openGame) return reject(new Error("Cannot load rhythm/local.js"));
        localGame = script.game;
        resolve(localGame);
      };
      signal.addEventListener("abort", abort, { once: true });
      document.head.append(script);
    });
  }

  async function openRhythmGame(lang) {
    const controller = gameLoad = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => controller.abort(new DOMException("Game load timed out", "TimeoutError")), 15000);
    const cancelled = new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
    try {
      const base = new URL("./rhythm/", paletteUrl || document.baseURI);
      const module = base.protocol === "file:" ? loadLocalGame(base, signal) : import("./rhythm/game.js");
      const { openGame, chart } = await Promise.race([module, cancelled]);
      signal.throwIfAborted();
      await Promise.race([openGame(lang, signal, () => termInputEl.focus(), base, chart), cancelled]);
    } finally {
      clearTimeout(timer);
      if (gameLoad === controller) gameLoad = null;
    }
  }

  const TERM_PROMPT = "uuz@saigyouji:~$";
  const TERM_QUICK_CMDS = ["help", "play", "whoami", "ls works", "status", "version", "clear"];

  function appendTermLine(text, variant = "") {
    if (!termLogEl) return null;
    const line = document.createElement("div");
    line.className = variant ? `term-line term-line--${variant}` : "term-line";
    line.textContent = text;
    termLogEl.appendChild(line);
    termLogEl.scrollTop = termLogEl.scrollHeight;
    syncTermScrollFade();
    return line;
  }

  function appendTermCommandEcho(raw) {
    if (!termLogEl) return;
    const row = document.createElement("div");
    row.className = "term-line term-line--cmd";
    const promptSpan = document.createElement("span");
    promptSpan.className = "term-prompt";
    promptSpan.textContent = TERM_PROMPT;
    const cmdSpan = document.createElement("span");
    cmdSpan.className = "term-cmd-text";
    cmdSpan.textContent = ` ${raw}`;
    row.append(promptSpan, cmdSpan);
    termLogEl.appendChild(row);
    termLogEl.scrollTop = termLogEl.scrollHeight;
  }

  function appendTermTwoColumn(block) {
    if (!termLogEl || !block) return;
    const card = document.createElement("div");
    card.className = "term-neofetch";

    const artPre = document.createElement("pre");
    artPre.className = "term-neofetch-art";
    artPre.setAttribute("aria-hidden", "true");
    artPre.textContent = block.art || "";

    const info = document.createElement("div");
    info.className = "term-neofetch-info";

    if (block.title) {
      const titleEl = document.createElement("div");
      titleEl.className = "term-neofetch-title";
      titleEl.textContent = block.title;
      const sepEl = document.createElement("div");
      sepEl.className = "term-neofetch-sep";
      sepEl.textContent = "-".repeat(Math.max(12, String(block.title).length));
      info.append(titleEl, sepEl);
    }

    const grid = document.createElement("dl");
    grid.className = "term-neofetch-grid";
    (block.rows || []).forEach(([k, v]) => {
      const dt = document.createElement("dt");
      dt.textContent = String(k);
      const dd = document.createElement("dd");
      dd.textContent = String(v);
      grid.append(dt, dd);
    });
    info.appendChild(grid);

    card.append(artPre, info);
    termLogEl.appendChild(card);
    termLogEl.scrollTop = termLogEl.scrollHeight;
    syncTermScrollFade();
  }

  function syncTermScrollFade() {
    if (!termLogEl) return;
    termLogEl.classList.toggle("is-scrolled", termLogEl.scrollTop > 4);
  }

  function clearTermLog() {
    if (termLogEl) {
      termLogEl.textContent = "";
      termLogEl.classList.remove("is-scrolled");
    }
  }

  async function runTermCommand(rawLine) {
    if (termBusy) return;
    const parsed = parseTerminalLine(rawLine);
    if (!parsed.name) return;

    appendTermCommandEcho(parsed.raw);
    if (termHistory[termHistory.length - 1] !== parsed.raw) {
      termHistory.push(parsed.raw);
      if (termHistory.length > 50) termHistory.shift();
    }
    termHistoryIndex = -1;
    termDraft = "";
    if (termInputEl) termInputEl.value = "";

    const cmd = findTerminalCommand(parsed.name);
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    let loadingLine = null;
    if (cmd && cmd.async) {
      termBusy = true;
      if (termInputEl) termInputEl.disabled = true;
      if (cmd.name === "play") termCloseBtn.focus();
      loadingLine = appendTermLine(cmd.name === "play" ? copy.loadingGame : copy.loadingApi, "muted");
    }

    try {
      const result = await execTerminalLine(parsed.raw, {
        lang: getLang(),
        clear: clearTermLog,
        play: openRhythmGame,
        close: closeTerminalModal,
        refreshUi: syncTerminalCopy
      });
      if (loadingLine && loadingLine.parentNode) loadingLine.remove();
      if (result.twoColumn) {
        appendTermTwoColumn(result.twoColumn);
      } else {
        if (result.recipeId) {
          const link = document.createElement("a");
          link.textContent = result.lines[0];
          link.href = navBase() + "kitchen.html?lang=" + getLang() + "#" + result.recipeId;
          link.style.textDecoration = "underline";
          if (document.getElementById("recipes-grid")) {
            link.addEventListener("click", event => {
              event.preventDefault();
              closeTerminalModal();
              window.dispatchEvent(new CustomEvent("saigyouji:open-recipe", { detail: result.recipeId }));
            });
          }
          appendTermLine("").appendChild(link);
          termLogEl.scrollTop = termLogEl.scrollHeight;
        } else result.lines.forEach((l) => appendTermLine(l, result.isError ? "error" : ""));
      }
    } finally {
      if (loadingLine && loadingLine.parentNode) loadingLine.remove();
      termBusy = false;
      if (termInputEl) {
        termInputEl.disabled = false;
        if (termBackdrop && !termBackdrop.hidden && !document.querySelector("dialog[open]")) {
          termInputEl.focus();
        }
      }
    }
  }

  function ensureTerminalDom() {
    if (termBackdrop) return;
    termBackdrop = document.createElement("div");
    termBackdrop.className = "term-backdrop";
    termBackdrop.hidden = true;
    termBackdrop.innerHTML = `
      <div class="card term-dialog" role="dialog" aria-modal="true" aria-labelledby="term-modal-title">
        <div class="term-head">
          <div class="term-head-left">
            <span class="term-dots" aria-hidden="true"><span></span><span></span><span></span></span>
            <h2 id="term-modal-title" class="term-title">Hakugyokurou Terminal</h2>
          </div>
          <button id="term-close" class="icon-btn" type="button" aria-label="Close terminal">✕</button>
        </div>
        <div id="term-log" class="term-log" role="log" aria-live="polite" aria-relevant="additions text"></div>
        <div class="term-input-row">
          <span class="term-prompt" aria-hidden="true">${TERM_PROMPT}</span>
          <input id="term-input" class="term-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />
        </div>
        <div id="term-quick-row" class="term-quick-row" aria-label="Quick commands"></div>
        <div id="term-hint" class="term-hint"></div>
      </div>
    `;
    document.body.appendChild(termBackdrop);

    termTitleEl = termBackdrop.querySelector("#term-modal-title");
    termCloseBtn = termBackdrop.querySelector("#term-close");
    termLogEl = termBackdrop.querySelector("#term-log");
    termInputEl = termBackdrop.querySelector("#term-input");
    termQuickRowEl = termBackdrop.querySelector("#term-quick-row");
    termHintEl = termBackdrop.querySelector("#term-hint");

    if (termQuickRowEl) {
      TERM_QUICK_CMDS.forEach((cmdText) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "term-quick-chip";
        btn.textContent = cmdText;
        btn.addEventListener("click", () => runTermCommand(cmdText));
        termQuickRowEl.appendChild(btn);
      });
    }

    if (termCloseBtn) termCloseBtn.addEventListener("click", closeTerminalModal);
    termBackdrop.addEventListener("click", (e) => {
      if (e.target === termBackdrop) closeTerminalModal();
    });

    if (termLogEl) {
      termLogEl.addEventListener("scroll", syncTermScrollFade, { passive: true });
      termLogEl.addEventListener("click", () => {
        const sel = window.getSelection ? String(window.getSelection()) : "";
        if (!sel && termInputEl && !termInputEl.disabled) termInputEl.focus();
      });
    }

    if (termInputEl) {
      termInputEl.addEventListener("keydown", (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") {
          e.preventDefault();
          runTermCommand(termInputEl.value);
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
          e.preventDefault();
          clearTermLog();
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          if (!termHistory.length) return;
          if (termHistoryIndex === -1) {
            termDraft = termInputEl.value;
            termHistoryIndex = termHistory.length - 1;
          } else if (termHistoryIndex > 0) {
            termHistoryIndex -= 1;
          }
          termInputEl.value = termHistory[termHistoryIndex];
          return;
        }
        if (e.key === "ArrowDown") {
          e.preventDefault();
          if (termHistoryIndex === -1) return;
          if (termHistoryIndex < termHistory.length - 1) {
            termHistoryIndex += 1;
            termInputEl.value = termHistory[termHistoryIndex];
          } else {
            termHistoryIndex = -1;
            termInputEl.value = termDraft;
          }
          return;
        }
        if (e.key === "Tab" && !e.shiftKey && termInputEl.value.trim().length > 0) {
          const comp = completeTerminalInput(termInputEl.value);
          if (comp.value !== termInputEl.value) {
            e.preventDefault();
            termInputEl.value = comp.value;
          } else if (comp.candidates.length > 1) {
            e.preventDefault();
            appendTermLine(comp.candidates.join("   "), "muted");
          }
        }
      });
    }

    termBackdrop.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeTerminalModal();
        return;
      }
      if (e.key === "Tab") {
        const dialog = termBackdrop.querySelector(".term-dialog");
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    });
  }

  function syncTerminalCopy(langOverride) {
    const lang = langOverride || getLang();
    const copy = UI_COPY[lang] || UI_COPY.en;
    if (termTitleEl) termTitleEl.textContent = copy.termTitle;
    if (termCloseBtn) termCloseBtn.setAttribute("aria-label", copy.termCloseAria);
    if (termInputEl) {
      termInputEl.placeholder = copy.termPlaceholder;
      termInputEl.setAttribute("aria-label", copy.termInputAria);
    }
    if (termHintEl) termHintEl.textContent = copy.termHint;
    if (termQuickRowEl) termQuickRowEl.setAttribute("aria-label", copy.termQuickAria);
    if (termLogEl) {
      const welcomeEl = termLogEl.querySelector(".term-line--welcome");
      if (welcomeEl) welcomeEl.textContent = copy.termWelcome;
    }
  }

  function openTerminalModal() {
    ensureTerminalDom();
    termLastFocused = document.activeElement;
    const copy = UI_COPY[getLang()] || UI_COPY.en;
    syncTerminalCopy();

    if (termLogEl && termLogEl.children.length === 0) {
      appendTermLine(copy.termWelcome, "welcome");
    }

    setModalOverlayState(termBackdrop);
    termBackdrop.hidden = false;
    requestAnimationFrame(() => termInputEl && !termInputEl.disabled && termInputEl.focus());
  }

  function closeTerminalModal() {
    if (!termBackdrop || termBackdrop.hidden) return;
    gameLoad?.abort();
    termBackdrop.hidden = true;
    setModalOverlayState(null);
    if (termLastFocused && document.contains(termLastFocused) && typeof termLastFocused.focus === "function") {
      termLastFocused.focus();
    }
  }

  openTerminalModalFn = openTerminalModal;

  window.__saiPalette = {
    openPalette,
    togglePalette: () => {
      if (backdrop && !backdrop.hidden) closePalette();
      else openPalette();
    },
    openAskModal,
    openTerminalModal,
    isSubmodalOpen: () => Boolean((askBackdrop && !askBackdrop.hidden) || (termBackdrop && !termBackdrop.hidden))
  };

  if (window.__saiPaletteLoader) return;

  // Direct #ask hash entry on any page (initial load + in-page links like Changelog)
  function checkAskHash() {
    if (window.location.hash === "#ask") {
      openAskModal();
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }
  }
  checkAskHash();
  window.addEventListener("hashchange", checkAskHash);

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
    if (termBackdrop && !termBackdrop.hidden) return;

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

    // Xterfusion, ~1:17.27 in the label's recording. Two beats, then two half beats.
    const taps = [];
    const maxBeatMs = 560;
    const tolerance = 0.2;

    function matchesAvatarRhythm() {
      // Estimate the beat from the two long gaps. The fourth tap already
      // tells us whether to suppress the developer-mode countdown.
      if (taps.length < 4) return false;
      const beat = (taps[2] - taps[0]) / 2;
      if (beat < 180 || beat > maxBeatMs) return false;
      for (let i = 1; i < taps.length; i++) {
        const expected = i <= 2 ? beat : beat / 2;
        if (Math.abs(taps[i] - taps[i - 1] - expected) > expected * tolerance) return false;
      }
      return true;
    }

    let tapCount = 0;
    let tapResetTimer = null;
    let devHintTimer = null;

    function resetTaps() {
      clearTimeout(tapResetTimer);
      clearTimeout(devHintTimer);
      tapCount = 0;
      taps.length = 0;
    }

    function handleAvatarTap() {
      const copy = UI_COPY[getLang()] || UI_COPY.en;
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] >= 2000) resetTaps();
      taps.push(now);
      if (taps.length > 5) taps.shift();
      clearTimeout(tapResetTimer);
      tapResetTimer = setTimeout(resetTaps, 2000);

      // Match only the avatar gesture, even after Developer Mode has been enabled.
      const matchesRhythm = matchesAvatarRhythm();
      if (taps.length === 5 && matchesRhythm && window.SaigyoujiAchievements) {
        resetTaps();
        window.SaigyoujiAchievements.track("avatar_rhythm");
        return;
      }
      if (isDevUnlocked()) {
        // Wait through the longest valid gap so a rhythm never flashes the dev hint.
        clearTimeout(devHintTimer);
        devHintTimer = setTimeout(() => notify(copy.devAlready), maxBeatMs * (1 + tolerance) + 50);
        return;
      }

      tapCount += 1;
      if (tapCount >= 7) {
        resetTaps();
        setDevUnlocked(true);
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
