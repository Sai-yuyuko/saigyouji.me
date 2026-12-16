(function () {
  const VERSION_API = "https://saigyouji-status.saigyouji.workers.dev/version";
  const API_COMMIT_BASE = "https://github.com/Sai-yuyuko/saigyouji-api/commit/";
  const COMMIT_HASH_RE = /^[0-9a-f]{7,40}$/i;
  let cachedApiBuild = null;
  const pageNowMs = Date.now();
  const COPY = {
    en: {
      htmlLang: "en",
      pageTitle: "Colophon · saigyouji.me",
      navHome: "Home", navProjects: "Works", navArcade: "Play", navTravel: "Angya", navKitchen: "Kitchen",
      footerHome: "Back to Home",
      title: "About This Site",
      subtitle: "How saigyouji.me is built, where the map, fonts, and music come from, how licenses are split, and how visitor privacy is respected.",
      archTitle: "Stack & Infrastructure",
      arch: [
        'Frontend: Zero-build static HTML, CSS, and vanilla JavaScript hosted on GitHub Pages (<a href="https://github.com/Sai-yuyuko/saigyouji.me" target="_blank" rel="noopener noreferrer">saigyouji.me</a>).',
        'Backend API: Serverless Cloudflare Workers + KV (<a href="https://github.com/Sai-yuyuko/saigyouji-api" target="_blank" rel="noopener noreferrer">saigyouji-api</a>) powering live status (authenticated mobile presets, Steam in-game, ListenBrainz now-playing), GitHub Release sync, and anonymous aggregate views.',
        'Automation: GitHub Actions runs automated tests using Node.js’s built-in test runner and happy-dom for DOM integration tests, Cloudflare deploys with post-deploy smoke checks, and weekly automated broken-link scans via lychee.'
      ],
      designTitle: "Palette & Typography",
      design: [
        "Four Seasons of Hakugyokurou (Spring · Eternal Sakura, Summer · Firefly Garden, Autumn · Autumn Reverie, Winter · Silent Snow), each paired independently with Dark and Light modes and fixed Angya Gold accents.",
        "Typography: Self-hosted Inter Variable & subsetted Noto Serif SC (SIL Open Font License 1.1; license texts in LICENSES/), Exo-Light (by Natanael Gama, SIL OFL 1.1), and GeosansLight (by Manfred Klein, free for personal non-commercial use), paired with language-specific system sans-serif and Mincho stacks."
      ],
      creditsTitle: "Data Sources, Music & Rights",
      credits: [
        "“Moonlit Steps” is an original track for this site’s rhythm game. The browser synthesizes the melody and percussion with the Web Audio API.",
        'Source Code License: Site source code, backend API, and the standalone <a href="https://github.com/Sai-yuyuko/japan-angya-map" target="_blank" rel="noopener noreferrer">japan-angya-map</a> template are licensed under the MIT License. Personal prose, travel notes, and personal photos remain all rights reserved.',
        'Japan 47-Prefecture SVG Map: Derived from <a href="https://github.com/geolonia/japanese-prefectures" target="_blank" rel="noopener noreferrer">geolonia/japanese-prefectures</a> by Geolonia (MIT License, Copyright © Geolonia Inc.).',
        'Visual Anti-VLM Verification: Optional Developer Mode assistant verification powered by <a href="https://github.com/AWMC-TEAM/awmc-verify" target="_blank" rel="noopener noreferrer">AWMC-TEAM/awmc-verify</a> (MIT License, procedural wire / note / motion modes only).',
        "Background Music & Touhou Project Notice: “幽雅に咲かせ、墨染の桜” — original composition by ZUN / Team Shanghai Alice (上海アリス幻樂団), arranged by TAMUSIC. This is an unofficial, non-commercial fan site; Touhou Project, its characters, and original music belong to Team Shanghai Alice (ZUN).",
        "Game Screenshots & Assets: Rhythm game plates, rank frames, and character illustrations displayed on the Play page are personal gameplay records; all trademarks and artwork belong to their respective rights holders (lowiro, SEGA, KONAMI, Craft Egg / Bushiroad, Beat Games, etc.)."
      ],
      privacyTitle: "Privacy & Data Transparency",
      privacy: [
        "Site search loads a public index on first input. Queries stay in your browser and the site stores no search history.",
        "Our own code sets no cookies, loads no ad or behavioral analytics scripts, and does not log visitor IP addresses, User-Agents, or browser fingerprints.",
        "Infrastructure Note: Static hosting (GitHub Pages, which also serves all self-hosted fonts with zero third-party font requests) and the edge API (Cloudflare Workers) necessarily receive standard HTTP request metadata (including IP addresses) under their respective privacy policies.",
        "The homepage status pill shows only the site owner’s activity (manual presets, Steam, ListenBrainz). Your language, theme, sakura effects, Developer Mode and rhythm game settings stay in your browser’s localStorage. The game saves your best score and longest combo there too. Traveler’s Journal achievements (saigyouji-achievements-v1) are also stored solely in localStorage and can be cleared anytime from inside the Journal.",
        "Journal backups are exported and restored locally. The readable JSON can include wishes and game records. It excludes the hidden letter and verification credentials. Keep backups private.",
        "Aggregate Counter: The background visit counter stores only a single anonymous integer in Cloudflare KV, with session-level deduplication.",
        "Optional AI Assistant (Developer Mode): Instant preset FAQ chips run 100% locally in your browser and send zero data to any server. Free-text AI questions are sent via saigyouji-api to the Google Gemini API Free Tier (which Google may use to improve products under its free-tier terms). Visual verification is self-hosted by the site owner on a separate Render instance (awmc-verify-deploy.onrender.com, powered by MIT-licensed AWMC-TEAM/awmc-verify), and your 10-minute / 5-question session token is kept strictly in browser sessionStorage (cleared when the tab closes). Questions are not stored by this site — please avoid entering personal information."
      ]
    },
    zh: {
      htmlLang: "zh-CN",
      pageTitle: "关于本站 · 幽幽子的白玉楼",
      navHome: "主页", navProjects: "作品", navArcade: "音游", navTravel: "全国行脚", navKitchen: "厨房",
      footerHome: "返回主页",
      title: "关于本站（Colophon）",
      subtitle: "记录 saigyouji.me 的技术架构、视觉字体、地图与音乐素材署名、各部分许可证边界以及隐私承诺。",
      archTitle: "技术栈与基础设施",
      arch: [
        '前端：纯静态零构建的原生 HTML / CSS / JavaScript，托管于 GitHub Pages（<a href="https://github.com/Sai-yuyuko/saigyouji.me" target="_blank" rel="noopener noreferrer">saigyouji.me</a>）。',
        '后端 API：基于 Cloudflare Workers + KV 的 Serverless 服务（<a href="https://github.com/Sai-yuyuko/saigyouji-api" target="_blank" rel="noopener noreferrer">saigyouji-api</a>），负责实时状态（手机密钥预设 / Steam 游戏中 / ListenBrainz 正在听）、GitHub Release 自动同步与匿名访问计数。',
        '工程自动化：通过 GitHub Actions 使用 Node.js 内置测试框架与 happy-dom 进行单元测试及 DOM 集成测试，并完成 Cloudflare 自动部署与上线冒烟检查，以及每周定时全站失效外链巡检（lychee）。'
      ],
      designTitle: "配色与字体",
      design: [
        "视觉灵感源自《东方 Project》西行寺幽幽子，推出「白玉楼的四季」（春·西行春樱、夏·幽庭流萤、秋·冥界红叶、冬·白玉初雪），并与暗色 / 亮色模式正交组合。",
        "字体与许可：全站采用自托管字体——Inter 可变字体、按需子集化的思源宋体 Noto Serif SC（SIL Open Font License 1.1，许可全文见仓库 LICENSES/ 目录）与 Exo-Light（Natanael Gama，SIL OFL 1.1），以及 GeosansLight（Manfred Klein，仅供个人非商业用途使用），并按页面语言匹配系统无衬线与明朝体回退栈。"
      ],
      creditsTitle: "素材来源、音乐与版权声明",
      credits: [
        "《Moonlit Steps》是为本站迷你音游创作的原创曲目，旋律与鼓点均由浏览器通过 Web Audio API 实时合成。",
        '开源许可：本站前端源码、后端 API 及独立模板仓库 <a href="https://github.com/Sai-yuyuko/japan-angya-map" target="_blank" rel="noopener noreferrer">japan-angya-map</a> 均采用 MIT 许可证开源；个人原创文案、旅行小记与个人照片保留所有权利。',
        '日本 47 都道府县矢量地图：源自 Geolonia 开源项目 <a href="https://github.com/geolonia/japanese-prefectures" target="_blank" rel="noopener noreferrer">geolonia/japanese-prefectures</a>（MIT 许可证，Copyright © Geolonia Inc.）。',
        '视觉抗 VLM 验证码：开发者模式小助手的视觉验证采用 <a href="https://github.com/AWMC-TEAM/awmc-verify" target="_blank" rel="noopener noreferrer">AWMC-TEAM/awmc-verify</a>（MIT 许可证，仅启用纯算法 wire / note / motion 题型）。',
        "背景音乐与东方二次创作声明：《幽雅に咲かせ、墨染の桜》原曲作者为 ZUN / 上海アリス幻樂団，编曲为 TAMUSIC。本站为非官方、非商业性质的个人同人网站，《东方 Project》相关角色、世界观与原曲版权均归原作者所有。",
        "音游截图与资产：音游页展示的姓名框、排名徽章与角色形象仅作为个人游玩记录展示，相关商标与美术资产版权归原权利方（lowiro、SEGA、KONAMI、Craft Egg / Bushiroad、Beat Games 等）所有。"
      ],
      privacyTitle: "隐私与数据透明说明",
      privacy: [
        "首次输入时加载公开搜索索引。关键词仅在浏览器内匹配，本站不上传关键词，也不保存搜索历史。",
        "本站自身代码不设置 Cookie，不接入任何广告或第三方行为统计脚本，也不记录访客的 IP 地址、User-Agent 或设备指纹。",
        "托管说明：全站字体均由本站自托管，不向 Google Fonts 等第三方字体服务发起请求；静态托管（GitHub Pages）与边缘接口（Cloudflare Workers）在响应请求时会按各自基础设施政策处理标准 HTTP 请求信息（包括 IP 地址）。",
        "首页状态胶囊仅展示站长本人的公开状态（预设、Steam、ListenBrainz），不收集访客信息。语言、明暗主题、樱花特效、开发者模式和音游设置，以及音游最高分与最大连击，仅保存在你浏览器的 localStorage 中。白玉楼旅人手帐的成就进度（saigyouji-achievements-v1）同样仅保存在本地浏览器中，可随时在手帐弹窗内清除。",
        "手帐存档在本机导出与恢复。JSON 文件可直接阅读，可能包含七夕愿望和音游成绩，不包含隐藏来信及验证凭据。请妥善保管。",
        "聚合计数：后台访问计数仅在 Cloudflare KV 中保存一个匿名整数，并按浏览器会话去重。",
        "可选 AI 小助手（开发者模式）：预设问题按钮 100% 在本地浏览器运行，不向任何服务器发送数据；自由提问内容会经由 saigyouji-api 发送至 Google Gemini API 免费层（按 Google 免费层条款可能用于产品改进）。视觉验证由站长自托管在独立的 Render 实例（awmc-verify-deploy.onrender.com，基于 MIT 协议的 AWMC-TEAM/awmc-verify），10 分钟 / 5 题的短期会话令牌仅存于浏览器 sessionStorage（关闭标签页即销毁）。本站不保存提问记录，请勿输入个人隐私信息。"
      ]
    },
    ja: {
      htmlLang: "ja",
      pageTitle: "サイトについて · 幽々子の白玉楼",
      navHome: "ホーム", navProjects: "制作物", navArcade: "音ゲー", navTravel: "全国行脚", navKitchen: "キッチン",
      footerHome: "ホームへ戻る",
      title: "サイトについて（Colophon）",
      subtitle: "saigyouji.me の技術構成、フォント・配色、地図や音楽のクレジット、ライセンス範囲、プライバシー方針をまとめています。",
      archTitle: "技術構成・インフラ",
      arch: [
        'フロントエンド：ゼロビルドの純粋な HTML / CSS / JavaScript で構築し、GitHub Pages で配信（<a href="https://github.com/Sai-yuyuko/saigyouji.me" target="_blank" rel="noopener noreferrer">saigyouji.me</a>）。',
        'バックエンド API：Cloudflare Workers + KV（<a href="https://github.com/Sai-yuyuko/saigyouji-api" target="_blank" rel="noopener noreferrer">saigyouji-api</a>）により、リアルタイムステータス（手動プリセット／Steam／ListenBrainz）、GitHub Release 自動同期、匿名カウンターを稼働。',
        '自動化：GitHub Actions で Node.js 標準テストランナーと happy-dom によるユニット・DOM 統合テスト、Cloudflare 自動デプロイ＆スモークテスト、週次リンク切れ巡回（lychee）を運用。'
      ],
      designTitle: "配色とタイポグラフィ",
      design: [
        "東方Project・西行寺幽々子をイメージした「白玉楼の四季」（春・西行春桜／夏・幽庭の蛍／秋・冥界の紅葉／冬・白玉の初雪）の4季節を、ダーク／ライトの両モードと独立して切り替えられます。",
        "フォントとライセンス：Inter 可変フォント・サブセット化 Noto Serif SC（SIL OFL 1.1、ライセンス全文は LICENSES/ に収録）・Exo-Light（Natanael Gama、SIL OFL 1.1）をセルフホストし、GeosansLight（Manfred Klein、個人・非商用利用向け）および言語別のシステムゴシック・明朝フォントスタックと組み合わせています。"
      ],
      creditsTitle: "クレジット・ライセンス・権利表記",
      credits: [
        "「Moonlit Steps」は当サイトの音楽ゲーム用のオリジナル曲です。メロディーと打楽器の音はブラウザが Web Audio API でリアルタイムに合成します。",
        'ソースコードライセンス：本サイト本体、API、独立テンプレート <a href="https://github.com/Sai-yuyuko/japan-angya-map" target="_blank" rel="noopener noreferrer">japan-angya-map</a> のコードは MIT ライセンスです。個人の文章・行脚メモ・写真の権利は制作者に帰属します。',
        '日本47都道府県 SVG 地図：Geolonia の <a href="https://github.com/geolonia/japanese-prefectures" target="_blank" rel="noopener noreferrer">geolonia/japanese-prefectures</a>（MIT ライセンス、Copyright © Geolonia Inc.）を利用しています。',
        '視覚認証（Anti-VLM）：開発者モードのアシスタント認証には <a href="https://github.com/AWMC-TEAM/awmc-verify" target="_blank" rel="noopener noreferrer">AWMC-TEAM/awmc-verify</a>（MIT ライセンス、アルゴリズム生成の wire / note / motion モードのみ）を使用しています。',
        "BGM・東方二次創作表記：『幽雅に咲かせ、墨染の桜』原曲：ZUN / 上海アリス幻樂団、アレンジ：TAMUSIC。本サイトは非公式・非営利の個人ファンサイトであり、東方Project の著作権は原作者に帰属します。",
        "ゲーム画像・アセット：音ゲーページのプレートやランキング枠等は個人のプレイ記録として掲載しており、著作権・商標権は各権利元（lowiro、SEGA、KONAMI、Craft Egg / Bushiroad、Beat Games 等）に帰属します。"
      ],
      privacyTitle: "プライバシーと透明性",
      privacy: [
        "初回入力時に公開検索データを読み込みます。検索語はブラウザ内でのみ使用し、外部への送信や履歴の保存は行いません。",
        "本サイト自身のコードでは Cookie を設定せず、広告・行動解析トラッカーを使用せず、訪問者の IP アドレスやフィンガープリントを記録しません。",
        "ホスティングについて：フォントはすべて自サイトから配信しており、Google Fonts などの外部フォントサービスへの通信は発生しません。静的配信（GitHub Pages）およびエッジ API（Cloudflare Workers）では、各基盤のポリシーに従い通常の HTTP リクエスト情報（IP アドレス等）が処理されます。",
        "トップのステータス欄は管理人本人の状態のみを表示し、訪問者の情報は保存しません。言語・テーマ・桜吹雪・開発者モードの設定と、音楽ゲームの設定・ハイスコア・最大コンボはお使いのブラウザの localStorage にのみ保存されます。白玉楼の旅人手帳の実績記録（saigyouji-achievements-v1）も同様にローカル保存のみで、手帳内からいつでも消去できます。",
        "手帳の書き出しと復元は端末内で行います。JSON は誰でも読める形式で、七夕の願い事やゲームの記録を含む場合があります。手紙の本文や認証情報は含みません。大切に保管してください。",
        "訪問カウンター：Cloudflare KV には匿名の合計整数のみを保存し、セッション単位で重複カウントを防いでいます。",
        "実験的 AI アシスタント（開発者モード）：定型 FAQ ボタンはブラウザ内で完結し外部送信は一切行いません。自由質問のみ saigyouji-api 経由で Google Gemini API 無料枠へ送信されます（Google の無料枠規約により品質向上に利用される場合があります）。視覚認証は管理人が Render 上で独自運用するインスタンス（awmc-verify-deploy.onrender.com、AWMC-TEAM/awmc-verify）で動作し、10分・5回分のセッショントークンはブラウザの sessionStorage のみに保持されます。個人情報は入力しないでください。"
      ]
    }
  };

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
      renderSeasonSwatches();
      window.SaigyoujiAchievements?.track("theme_change", { theme: next });
    });
  }

  const SEASON_CARDS = [
    {
      id: "spring",
      name: { en: "Eternal Sakura", zh: "春 · 西行春樱", ja: "春 · 西行春桜" },
      desc: { en: "Sakura Pink · Cerulean", zh: "樱花粉 · 天青蓝", ja: "桜ピンク · 天青" },
      dark: ["#f5a9c7", "#8dbdf7"],
      light: ["#b83c72", "#2c62b0"]
    },
    {
      id: "summer",
      name: { en: "Firefly Garden", zh: "夏 · 幽庭流萤", ja: "夏 · 幽庭の蛍" },
      desc: { en: "Emerald Teal · Moonlight", zh: "翡翠青 · 月光蓝", ja: "翡翠青 · 月光" },
      dark: ["#82e4cb", "#91c8ff"],
      light: ["#087661", "#1e62a8"]
    },
    {
      id: "autumn",
      name: { en: "Autumn Reverie", zh: "秋 · 冥界红叶", ja: "秋 · 冥界の紅葉" },
      desc: { en: "Maple Red · Amber Gold", zh: "枫叶红 · 琥珀金", ja: "紅葉 · 琥珀金" },
      dark: ["#f2ab81", "#f2c977"],
      light: ["#a24726", "#9a6510"]
    },
    {
      id: "winter",
      name: { en: "Silent Snow", zh: "冬 · 白玉初雪", ja: "冬 · 白玉の初雪" },
      desc: { en: "Ice Blue · Frost Violet", zh: "冰晶蓝 · 淡雪紫", ja: "氷晶青 · 淡雪紫" },
      dark: ["#addaff", "#c7bef8"],
      light: ["#3266a0", "#594e9e"]
    }
  ];

  function renderSeasonSwatches() {
    const grid = document.getElementById("season-swatches");
    if (!grid) return;
    const isLight = root.getAttribute("data-theme") === "light";
    const activeSeason = (window.SiteCore && typeof window.SiteCore.getSeasonState === "function")
      ? window.SiteCore.getSeasonState().season
      : (root.getAttribute("data-season") || "spring");

    grid.textContent = "";
    for (const card of SEASON_CARDS) {
      const isActive = card.id === activeSeason;
      const colors = isLight ? card.light : card.dark;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `season-swatch-card${isActive ? " is-active" : ""}`;
      btn.dataset.season = card.id;
      btn.setAttribute("aria-pressed", String(isActive));

      const info = document.createElement("span");
      info.className = "season-swatch-info";
      const nameEl = document.createElement("span");
      nameEl.className = "season-swatch-name";
      nameEl.textContent = card.name[currentLang] || card.name.en;
      const descEl = document.createElement("span");
      descEl.className = "season-swatch-desc";
      descEl.textContent = card.desc[currentLang] || card.desc.en;
      info.append(nameEl, descEl);

      const dots = document.createElement("span");
      dots.className = "season-swatch-dots";
      for (const hex of colors) {
        const dot = document.createElement("span");
        dot.className = "season-swatch-dot";
        dot.style.background = hex;
        dots.appendChild(dot);
      }

      btn.append(info, dots);
      btn.addEventListener("click", () => {
        if (window.SiteCore && typeof window.SiteCore.setSeason === "function") {
          window.SiteCore.setSeason(card.id);
        } else {
          root.setAttribute("data-season", card.id);
          root.setAttribute("data-season-mode", "manual");
          try { localStorage.setItem("saigyouji-season", card.id); } catch {}
          renderSeasonSwatches();
        }
      });
      grid.appendChild(btn);
    }
  }

  function detectLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && COPY[param]) return param;
    const saved = window.SiteCore?.getStorage?.("saigyouji-lang");
    if (saved && COPY[saved]) return saved;
    const browser = (navigator.language || "").toLowerCase();
    if (browser.startsWith("zh")) return "zh";
    if (browser.startsWith("ja")) return "ja";
    return "en";
  }

  let currentLang = detectLang();

  function fillList(id, items) {
    const ul = document.getElementById(id);
    if (!ul) return;
    ul.innerHTML = items.map((html) => `<li>${html}</li>`).join("");
  }

  function render() {
    const loc = COPY[currentLang] || COPY.en;
    root.lang = loc.htmlLang;
    document.title = loc.pageTitle;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set("footer-year", String(new Date().getFullYear()));
    set("nav-home", loc.navHome);
    set("nav-projects", loc.navProjects);
    set("nav-arcade", loc.navArcade);
    set("nav-travel", loc.navTravel);
    set("nav-kitchen", loc.navKitchen);
    set("footer-home", loc.footerHome);
    set("col-title", loc.title);
    set("col-subtitle", loc.subtitle);
    set("sec-arch-title", loc.archTitle);
    set("sec-design-title", loc.designTitle);
    set("sec-credits-title", loc.creditsTitle);
    set("sec-privacy-title", loc.privacyTitle);

    fillList("sec-arch-list", loc.arch);
    fillList("sec-design-list", loc.design);
    fillList("sec-credits-list", loc.credits);
    fillList("sec-privacy-list", loc.privacy);
    renderSeasonSwatches();
    renderBuildInfo();

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });
  }

  function renderBuildInfo() {
    const el = document.getElementById("api-build-info");
    if (!el) return;
    if (!cachedApiBuild || !cachedApiBuild.commit) {
      el.hidden = true;
      el.textContent = "";
      return;
    }

    const util = window.SaiUtil || {};
    const commit = String(cachedApiBuild.commit).trim();
    const shortHash = commit.slice(0, 7);
    const deployedAt = cachedApiBuild.deployedAt ? String(cachedApiBuild.deployedAt) : "";
    const hasValidDate = deployedAt && Number.isFinite(Date.parse(deployedAt));
    const rel = hasValidDate && typeof util.formatRelativeTime === "function"
      ? util.formatRelativeTime(deployedAt, currentLang, pageNowMs)
      : "";
    const fullTitle = hasValidDate && typeof util.formatDeployedTime === "function"
      ? util.formatDeployedTime(deployedAt, currentLang, pageNowMs)
      : deployedAt;

    el.textContent = "";

    const prefixText = currentLang === "zh"
      ? "API 版本 "
      : currentLang === "ja"
        ? "API ビルド "
        : "API build ";
    el.appendChild(document.createTextNode(prefixText));

    if (COMMIT_HASH_RE.test(commit)) {
      const link = document.createElement("a");
      link.href = `${API_COMMIT_BASE}${encodeURIComponent(commit)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = shortHash;
      el.appendChild(link);
    } else {
      el.appendChild(document.createTextNode(shortHash));
    }

    if (rel) {
      el.appendChild(document.createTextNode(" · "));
      const timeEl = document.createElement("time");
      timeEl.dateTime = deployedAt;
      if (fullTitle) timeEl.title = fullTitle;
      timeEl.textContent = rel;

      if (currentLang === "zh") {
        el.append(timeEl, document.createTextNode("部署"));
      } else if (currentLang === "ja") {
        const suffix = rel === "たった今" ? "デプロイ" : "にデプロイ";
        el.append(timeEl, document.createTextNode(suffix));
      } else {
        el.append(document.createTextNode("deployed "), timeEl);
      }
    }

    el.hidden = false;
  }

  async function fetchApiBuildInfo() {
    if (typeof fetch !== "function") return;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(VERSION_API, {
        ...(controller ? { signal: controller.signal } : {})
      });
      if (!res || !res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== "object") return;
      const commit = data.commit || data.version;
      if (!commit) return;
      cachedApiBuild = {
        commit: String(commit),
        deployedAt: data.deployedAt ? String(data.deployedAt) : ""
      };
      renderBuildInfo();
    } catch (_) {
      // Silent fallback: keep build meta hidden on timeout or network error
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!next || !COPY[next] || next === currentLang) return;
      currentLang = next;
      window.SiteCore?.setStorage?.("saigyouji-lang", currentLang);
      render();
      window.SaigyoujiAchievements?.track("lang_change", { lang: currentLang });
    });
  });

  window.addEventListener("saigyouji:season-change", () => {
    renderSeasonSwatches();
  });

  if (window.SiteCore && window.SiteCore.initSakura) {
    window.SiteCore.initSakura({
      petalCount: 8,
      ignoreSelector: "button, a, input"
    });
  }

  render();
  fetchApiBuildInfo();
})();
