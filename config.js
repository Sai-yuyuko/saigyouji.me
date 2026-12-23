// ============================================================================
// Site Configuration for saigyouji.me (EN / 中文 / 日本語)
// Edit shared URLs/images below, and customize text per language inside i18n.
// ============================================================================

window.SITE_CONFIG = {
  brandText: "saigyouji.me",
  email: "uuz@saigyouji.me",
  avatar: "./assets/avatar.webp",
  defaultLang: "en",             // Fallback if visitor browser language is not zh/ja
  showGallery: false,            // Set to true when you want to display VRChat snapshots

  // Live status & aggregate visit counter Cloudflare Worker endpoints
  statusApi: "https://saigyouji-status.saigyouji.workers.dev/status",
  viewsApi: "https://saigyouji-status.saigyouji.workers.dev/views",
  viewsMinDisplay: 100,          // Keep collecting quietly; only display publicly once >= 100
  statusPresets: {
    coffee:  { en: "Brewing coffee ☕",           zh: "正在手冲咖啡 ☕",         ja: "コーヒーを淹れ中 ☕" },
    cooking: { en: "Cooking something good 🍳",   zh: "正在研究做饭 🍳",         ja: "料理中 🍳" },
    vrchat:  { en: "Exploring VRChat",            zh: "正在 VRChat 逛图",        ja: "VRChat でワールド巡り中" },
    rhythm:  { en: "Playing rhythm games ♪",      zh: "正在打音游 ♪",            ja: "音ゲープレイ中 ♪" },
    coding:  { en: "Tinkering with Unity / code", zh: "正在折腾 Unity / 写代码", ja: "Unity・コード作業中" }
  },

  // Fixed owner timezone for the hero clock (e.g. "Asia/Tokyo" or "Asia/Shanghai")
  timezone: "Asia/Tokyo",
  timezoneLabel: "UTC+9",
  languagesText: "中文 · EN · 日本語",

  // Mini BGM player
  // Leave audioUrl empty to use the built-in soft Hakugyokurou music-box synth,
  // or drop an MP3 into assets/ and set audioUrl: "./assets/bgm.mp3"
  bgm: {
    audioUrl: "./assets/bgm.m4a",
    cover: "./assets/bgm-cover.webp"
  },

  // Shared social links (descriptions are localized inside i18n.linksDesc)
  links: [
    {
      id: "vrchat",
      name: "VRChat",
      icon: "vrchat",
      type: "link",
      url: "https://vrchat.com/home/user/usr_580eb207-7eda-4b2d-9dca-74e80f0c4b38",
      accent: "sakura"
    },
    {
      id: "twitter",
      name: "X",
      icon: "twitter",
      type: "link",
      url: "https://x.com/uuz_arcadexr",
      accent: "cerulean"
    },
    {
      id: "discord",
      name: "Discord",
      icon: "discord",
      type: "link",
      url: "https://discord.com/users/1346426737222877196",
      accent: "cerulean"
    },
    {
      id: "line",
      name: "LINE",
      icon: "line",
      type: "link",
      url: "https://line.me/ti/p/cDgYkKmQtM",
      accent: "sakura"
    },
    {
      id: "steam",
      name: "Steam",
      icon: "steam",
      type: "link",
      url: "https://steamcommunity.com/profiles/76561199182283731/",
      accent: "sakura"
    },
    {
      id: "github",
      name: "GitHub",
      icon: "github",
      type: "link",
      url: "https://github.com/Sai-yuyuko",
      accent: "cerulean"
    }
  ],

  // Shared gallery image paths (titles & captions are localized inside i18n.gallery)
  galleryImages: [
    "", // e.g. "./assets/photo1.jpg"
    "", // e.g. "./assets/photo2.jpg"
    ""  // e.g. "./assets/photo3.jpg"
  ],

  // Localized content for English, Simplified Chinese, and Japanese
  changelog: [
    {
      version: "v2.8.5",
      date: "2026.12.23",
      type: "new",
      items: {
        zh: ["白玉楼厨房新增「意外发现」分类与首道食谱 D04 巧克力碎煎饼，可通过食谱内链接回到 D03 可丽饼的面糊配方。全部 13 道食谱已同步至全站搜索和离线内容。"],
        en: ["Added the Happy Accidents category to Hakugyokurou Kitchen, starting with D04 Chocolate Pancake Bites. A link opens the D03 crêpe batter recipe. All 13 recipes are included in site search and offline content."],
        ja: ["白玉楼キッチンに「偶然の発見」カテゴリを追加し、D04 チョコソースのひと口パンケーキを掲載しました。記事内リンクからD03のクレープ生地レシピを開けます。全13品をサイト内検索とオフラインコンテンツに反映しました。"]
      }
    },
    {
      version: "v2.8.4",
      date: "2026.12.23",
      type: "new",
      items: {
        zh: ["白玉楼厨房新增 D03 法式迷你可丽饼，收录松饼粉、脱脂牛奶与鸡蛋的实测配方，以及 IH 三挡煎制和 V1.1 改良笔记。全部 12 道食谱已同步至全站搜索和离线内容。"],
        en: ["Added D03 Mini Crêpes to Hakugyokurou Kitchen, with the tested pancake-mix, skim-milk and egg recipe, IH level 3 instructions, and notes for V1.1. All 12 recipes are included in site search and offline content."],
        ja: ["白玉楼キッチンに D03 フレンチ風ミニクレープを追加しました。ホットケーキミックス・無脂肪牛乳・卵の実作済み配合、IH 火力3での焼き方、V1.1 の改善メモを掲載。全12品をサイト内検索とオフラインコンテンツに反映しました。"]
      }
    },
    {
      version: "v2.8.3",
      date: "2026.12.20",
      type: "new",
      items: {
        zh: ["新增鸟居篇续篇《为了测试自己写的调色软件，我开始认真学摄影了》。从三张暗房样片聊站位、暗部与景深。"],
        en: ["A follow-up to the torii article looks at framing, shadows and depth of field in three Darkroom photographs."],
        ja: ["鳥居の検証記事の続編を公開しました。暗室の3枚から、立ち位置、暗部、被写界深度を振り返ります。"]
      }
    },
    {
      version: "v2.8.2",
      date: "2026.12.20",
      type: "new",
      items: {
        zh: ["暗房新增「冬夜蓝调」三张照片。从「12月3日」里遥望地球，再到「Respite」的便利店檐下看雪。地球背影和雪夜近景支持原片对比。"],
        en: ["Darkroom adds three photos in shades of winter blue. Look out at Earth in 12月3日, then watch the snow from a convenience store in Respite. Compare the Earth portrait and the snowy close-up with their originals."],
        ja: ["暗室に「冬の夜の青」3枚を追加しました。「12月3日」で地球を眺め、「Respite」ではコンビニの軒下で雪を見上げます。地球を望む後ろ姿と雪夜のポートレートは現像前後を比較できます。"]
      }
    },
    {
      version: "v2.8.1",
      date: "2026.12.20",
      type: "new",
      items: {
        zh: ["白玉楼厨房新增 D02 蜂蜜黄油司康（平底锅版），收录实测配方、1.5 kW IH 火力参考与红茶搭配建议。食谱总数增至 11 道，并同步至全站搜索和离线内容。"],
        en: ["Added D02 Honey Butter Scones (skillet edition) to Hakugyokurou Kitchen, with tested ingredients, a 1.5 kW IH heat guide, and tea-pairing suggestions. All 11 recipes are included in site search and offline content."],
        ja: ["白玉楼キッチンに D02 はちみつバタースコーン（フライパン版）を追加しました。実作済みの分量、1.5 kW IH の火加減、紅茶との組み合わせを掲載。全11品をサイト内検索とオフラインコンテンツに反映しました。"]
      }
    },
    {
      version: "v2.8.0",
      date: "2026.12.20",
      type: "new",
      items: {
        zh: ["新增 VRChat 摄影页「暗房」。首卷收录 9 个世界的 9 张照片，动态画框随四季和深浅主题变色。", "可在画册流与接触印相之间切换，按预设和氛围筛选。灯箱中有 3 张作品支持拖动 RAW 滑块对比原片与成片，每张照片都可通过传送门前往对应的 VRChat 世界页。"],
        en: ["Darkroom opens with nine VRChat photographs from nine worlds. Each frame changes color with the season and light or dark mode.", "Switch between Editorial and Contact Sheet views, or filter by preset and mood. In the lightbox, drag the RAW slider on three selected photos to compare the original and the edit. Every photo has a portal to its VRChat world page."],
        ja: ["VRChat 写真ページ「暗室」を公開しました。最初のロールには、9 つのワールドで撮った写真を 1 枚ずつ収録。フレームの色は季節とライト・ダークモードに合わせて変わります。", "写真集とコンタクトシートを切り替え、プリセットや雰囲気で絞り込めます。ライトボックスでは、選んだ 3 枚の写真で RAW スライダーを動かして現像前後を比較できます。どの写真からもポータルを通じて VRChat のワールドページを開けます。"]
      }
    },
    {
      version: "v2.7.0",
      date: "2026.12.17",
      type: "new",
      items: {
        zh: ["白玉楼现可安装到设备。首次在线加载完成后，首页、全站搜索、旅人手帐、厨房与两篇站内文章可离线打开。搜索会标出需要联网的页面。", "两篇英文技术文章新增站内阅读页。CHUNITHM 与 maimai DX 的街机行脚记录可在音游履历和都道府县详情之间双向跳转。", "页面资源、搜索索引和离线缓存使用同一发布版本。新版本下载并校验完成后才会切换。"],
        en: ["Hakugyokurou can now be installed. After the first online load completes, Home, site search, Traveler’s Journal, Kitchen and both articles are available offline. Search marks pages that need a connection.", "Both English technical articles can now be read on the site. CHUNITHM and maimai DX arcade stamps link the Rhythm Journey cards to their prefecture details and back.", "Page assets, the search index and the offline cache share one release version. Updates switch over after all new files download and pass verification."],
        ja: ["白玉楼を端末にインストールできるようになりました。初回オンライン読み込み完了後は、ホーム、サイト内検索、旅人手帳、キッチン、サイト内の技術記事2本をオフラインで利用できます。接続が必要な検索結果にはその旨が表示されます。", "英語の技術記事2本をサイト内で読めるようになりました。CHUNITHM と maimai DX のアーケード行脚記録から、音ゲーのカードと都道府県詳細を相互に開けます。", "ページのリソース、検索インデックス、オフラインキャッシュのバージョンを統一しました。新しいファイルの取得と検証が完了してから切り替わります。"]
      }
    },
    {
      version: "v2.6.0",
      date: "2026.12.16",
      type: "new",
      items: {
        zh: ["全站搜索二期上线：新增 7 款音游履历（支持按 193、16.76、舞極、FAUCETWO、Pico 4 等成绩与设备直达）及全部 Changelog 版本记录。", "音游页支持 #game-* 锚点平滑定位与高亮，搜索结果可直达对应游戏卡片或更新日志弹窗。"],
        en: ["Site Search Phase 2: indexed all 7 rhythm game titles (searchable by scores, ranks, and hardware like 193, 16.76, 舞極, FAUCETWO, Pico 4) plus all public Changelog releases.", "Added #game-* hash navigation with highlight flash on the Play page and direct Changelog modal jumps."],
        ja: ["サイト内検索フェーズ2：音ゲー7作品（193・16.76・舞極・FAUCETWO・Pico 4 などの成績や機材でも検索可能）と全 Changelog 履歴をインデックスに追加しました。", "音ゲーページに #game-* のハッシュ遷移とハイライト表示を追加し、検索結果から該当カードや更新履歴へ直接移動できるようになりました。"]
      }
    },
    {
      version: "v2.5.2",
      date: "2026.12.16",
      type: "improve",
      items: {
        zh: ["首页铭牌新增四季限定装饰：春樱枝、夏风铃与萤火、秋月见与枫叶银杏、冬积雪与六角冰晶，纯 CSS 随季节自动切换。"],
        en: ["Added seasonal SVG decorations to the homepage nameplate—cherry branches in spring, wind chime & fireflies in summer, harvest moon & maple/ginkgo in autumn, and snowdrifts & ice crystals in winter."],
        ja: ["ホームのネームプレートに四季限定の装飾を追加。春は桜枝、夏は風鈴と蛍、秋は月見と紅葉・銀杏、冬は積雪と雪の結晶が季節に合わせて切り替わります。"]
      }
    },
    {
      version: "v2.5.1",
      date: "2026.12.16",
      type: "improve",
      items: {
        zh: ["全站补齐「跳转到正文」快捷入口、当前导航 aria-current 与 ARIA 地标修复，并将 axe-core 与四季 × 亮暗八种配色 WCAG 对比度检查接入 CI。", "命令面板、终端与 AI 助手改为按需懒加载，全站首屏 Gzip 体积减少约 40 KiB（首页降至 157.5 KiB）。"],
        en: ["Added trilingual Skip-to-Content links, aria-current=\"page\" navigation markers, and ARIA landmark fixes across all pages, with axe-core and 8-theme WCAG contrast checks wired into CI.", "Split the command palette, terminal, and AI assistant into an on-demand bundle, trimming ~40 KiB Gzip from initial page loads (home down to 157.5 KiB)."],
        ja: ["全ページに「本文へスキップ」リンクと現在ページの aria-current を追加し、ARIA ランドマークを整備。axe-core と四季×明暗8テーマの WCAG コントラスト検証を CI に組み込みました。", "コマンドパレット・ターミナル・AI アシスタントをオンデマンド読み込みに分離し、初回読み込みの Gzip 容量を約 40 KiB 削減しました（ホームは 157.5 KiB へ）。"]
      }
    },
    {
      version: "v2.5.0",
      date: "2026.12.16",
      type: "new",
      items: {
        zh: ["音游页全新升级为「音游履历馆」，桌面端宽度统一至 1004px，顶部新增一体化街机轨道插画与六年统计。", "新增三张可点击的高光成绩卡（Arcaea #193、CHUNITHM 虹 Rating 16.76、maimai DX 舞極），搭配光剪影与街机实机线稿。", "重塑六年时间轴与七款游戏专属线稿，底部以「从音游到全国行脚」横幅自然衔接行脚地图。"],
        en: ["Redesigned the Play page into the Rhythm Journey Hall at 1004px desktop width, with an emerging arcade-highway Hero illustration and six-year stats.", "Added three interactive highlight cards (Arcaea #193, CHUNITHM Rainbow Rating 16.76, maimai DX 舞極) featuring a vectorized Hikari silhouette and arcade cabinet line-art.", "Refreshed the six-year timeline with custom SVG motifs for all seven titles and a Fuji & torii banner bridging into the Japan Angya map."],
        ja: ["音ゲーページを「音ゲーの歩み」展示館として刷新。デスクトップ幅を1004pxに統一し、筐体からレーンが伸びるヒーローイラストと6年間の記録を配置しました。", "クリックで該当ゲームへ移動できる3枚のハイライトカード（Arcaea #193・CHUNITHM 虹レート 16.76・maimai DX 舞極）を追加し、光のシルエットと実機筐体の線画を描き下ろしました。", "6年間のタイムラインと7作品の専用SVGモチーフを一新し、下部バナーから全国行脚マップへ自然につながる構成にしました。"]
      }
    },
    {
      version: "v2.4.0",
      date: "2026.12.16",
      type: "new",
      items: {
        zh: ["异象 · 昨日的白玉楼。旅人手帐里出现了一个模糊的日期，四季的风景偶尔也会倒流。", "新增两项秘藏。异象可跳过、解锁后可重播，并遵循减少动态效果设置。"],
        en: ["Anomaly · Yesterday’s Hakugyokurou. A date is taking shape in the journal. Sometimes even the seasons run backwards.", "Two new secrets await. Skip the scene or replay it after unlocking it. Reduced motion is supported."],
        ja: ["異象・昨日の白玉楼。旅人手帳に日付が浮かび始めました。四季の風景も、ときどき時をさかのぼります。", "秘蔵実績を2つ追加。演出はスキップでき、解放後は再生できます。視差効果を減らす設定にも対応しました。"]
      }
    },
    {
      version: "v2.3.0",
      date: "2026.12.16",
      type: "new",
      items: {
        zh: ["首页新增「探索白玉楼」，从四张插画卡片直达作品、音游、全国行脚和厨房，查看行脚进度与食谱数量。", "头像、昵称和动态状态合为一枚随四季变化的铭牌。宽屏下，社交链接分三列，音乐和语录并排显示。", "补齐中文标题字形，统一各页的双行页脚。初版首页的布局也悄悄留了下来。"],
        en: ["Explore Hakugyokurou from four illustrated cards for projects, rhythm games, travel and recipes. See trip progress and recipe counts at a glance.", "A seasonal nameplate brings the avatar, name and activity together. Wide screens show three columns of links with music and quotes side by side below.", "Added missing Chinese title glyphs and aligned the two-row footers. The original home layout is still tucked away somewhere."],
        ja: ["ホームに「白玉楼を巡る」を追加。4枚のイラストから制作物、音ゲー、全国行脚、キッチンへ移動でき、行脚の進み具合やレシピ数も確認できます。", "アバター、名前、近況を四季に合わせたネームプレートにまとめました。広い画面ではリンクを3列にし、音楽とひとことを左右に並べました。", "中国語の見出しに足りなかった文字を補い、フッターを2段に統一しました。初代ホームのレイアウトもどこかに残してあります。"]
      }
    },
    {
      version: "v2.2.4",
      date: "2026.12.16",
      type: "new",
      items: {
        zh: ["按 Ctrl / ⌘ + K，用中文、日文或英文搜索作品、技术文章、食谱和全国行脚。", "输入食材、食谱编号、技术栈或都道府县假名，即可直达对应内容。搜索在浏览器内完成，本站不保存搜索记录。"],
        en: ["Press Ctrl / ⌘ + K to search works, articles, recipes and prefectures in English, Chinese or Japanese.", "Jump to a result by ingredient, recipe code, technology or kana. Searches run in your browser and the site keeps no query history."],
        ja: ["Ctrl / ⌘ + K で作品・技術記事・レシピ・全国行脚を日本語、中国語、英語で検索できます。", "食材、レシピ番号、使用技術、都道府県の読みから目的の項目に移動できます。検索はブラウザ内で行い、検索履歴は保存しません。"]
      }
    },
    {
      version: "v2.2.3",
      date: "2026.12.16",
      type: "improve",
      items: {
        zh: ["厨房保留水彩插画，列表使用轻量缩略图。随机推荐跟随分类，食材勾选在当前标签页刷新后保留。", "从列表打开食谱后可用返回键关闭。优化键盘操作与复制链接提示，查看详情时暂停背景粒子。", "浏览器限制本地存储时仍可浏览各页面。"],
        en: ["Kitchen keeps its watercolors with lighter thumbnails. Suggestions follow the selected category and checked ingredients survive a tab refresh.", "Use Back to close a recipe opened from the list. Improved keyboard navigation and link copying. Particles pause while a recipe is open.", "Pages remain usable when browser storage is blocked."],
        ja: ["白玉楼キッチンの水彩画を軽量なサムネイルで表示。選択中のカテゴリからおすすめを選び、同じタブで再読み込みしても食材のチェックが残ります。", "一覧から開いたレシピは戻る操作で閉じられます。キー操作とリンクのコピーを改善し、詳細表示中は背景の演出を一時停止します。", "ブラウザの保存機能が制限されていても各ページを閲覧できます。"]
      }
    },
    {
      version: "v2.2.2",
      date: "2026.12.16",
      type: "improve",
      items: {
        zh: ["白玉楼厨房收录了 10 道食谱，可勾选食材、复制链接，也可以让厨房随机推荐一道菜。", "旅人手帐新增厨房与音游秘藏，存档支持合并厨房探索进度。", "首页首次显示时即可看到简介、兴趣标签和社交链接，并为问候语预留空间，减少音乐播放器在加载时的跳动。"],
        en: ["Explore ten Kitchen recipes, check off ingredients, share links or ask for a random pick.", "New Kitchen and rhythm secrets await in the journal. Backups can now merge Kitchen progress.", "The homepage now includes the bio, interests and social links from the first paint and reserves space for the greeting to keep the music player in place."],
        ja: ["白玉楼の台所にレシピを10品掲載しました。食材のチェック、リンクのコピー、ランダムなおすすめが使えます。", "旅人手帳に料理と音楽ゲームの秘蔵実績を追加し、バックアップの統合時にレシピの閲覧記録も引き継げるようにしました。", "ホームの初回表示から自己紹介、趣味、SNS リンクを表示し、挨拶のスペースを確保して音楽プレーヤーの位置ずれを抑えました。"]
      }
    },
    {
      version: "v2.2.1",
      date: "2026.12.16",
      type: "improve",
      items: {
        zh: ["弱网下减少图片预加载，加载失败可重试。旅行照片仅在前台显示原图后计入手帐。", "实时状态过期后恢复日常问候，音乐播放失败、来信或存档管理加载超时后可重试。", "手帐导出支持 SHA-256 校验，导入时可发现文件损坏，仍兼容旧存档。"],
        en: ["Fewer image preloads on slow connections. Retry failed images. Travel photos count only when you view the original in the foreground.", "Stale live status clears automatically. Retry failed music playback or a timeout when opening the letter or backup manager.", "Journal backups support SHA-256 checks for file damage. Older backups still work."],
        ja: ["低速回線では画像の先読みを抑え、失敗時に再試行できます。旅の写真は表示中のタブで元画像を開いたときに記録します。", "古いステータスは自動で通常表示に戻ります。音楽の再生失敗や、手紙・データ管理の読み込みがタイムアウトしたときに再試行できます。", "手帳のバックアップに SHA-256 による破損チェックを追加しました。以前のファイルも読み込めます。"]
      }
    },
    {
      version: "v2.2.0",
      date: "2026.12.16",
      type: "new",
      items: {
        en: [
          "Open Manage backups in the Traveler’s Journal to export a local JSON file. You can leave out private Tanabata wishes and Moonlit Steps records.",
          "Preview changes before merging or replacing records. If two wishes or fortunes differ for the same year, you can choose which to keep. Imported fragments remain keepsakes. Collect them again on a new device to verify access to the letter.",
          "Clear achievements and exploration, the Almanac, or game records separately. The confirmation dialog starts with nothing selected and lets you export a backup first."
        ],
        zh: [
          "在旅人手帐中打开「管理存档」，就能将旅途记录导出为本地 JSON 文件。七夕愿望和 Moonlit Steps 最佳成绩可自行选择是否包含。",
          "导入前可以预览变化，再选择合并或覆盖。同一年的短册或御神签有冲突时，可逐项选择保留哪一份。导入的记忆碎片会作为纪念保存，换设备后需重新收集并验证才能阅读来信。",
          "成就与探索记录、岁时记、音游成绩可以分别清除。确认弹窗默认不勾选任何项目，也可以先导出存档。"
        ],
        ja: [
          "旅人手帳の「データ管理」から、旅の記録を JSON ファイルに書き出せます。七夕の願い事と Moonlit Steps の自己ベストは、含めるかどうかを選べます。",
          "読み込み前に変更内容を確認し、統合か上書きかを選べます。同じ年の短冊やおみくじが異なる場合は、残す記録を選べます。読み込んだ記憶のかけらは記念に残ります。新しい端末で手紙を読むには、再収集と認証が必要です。",
          "実績と探索記録、歳時記、ゲームの成績を個別に消去できます。確認画面では初めは何も選択されていません。消去前にバックアップも取れます。"
        ]
      }
    },
    {
      version: "v2.1.0",
      date: "2026.12.16",
      type: "new",
      items: {
        en: [
          "The Hakugyokurou Almanac is here. Tap the moon beside the homepage greeting to see today’s phase. The sky changes with the time of day in Japan, and Angya share cards now carry a moon stamp.",
          "Visit for cherry blossoms, Tanabata wishes, moon viewing, Christmas, the New Year countdown and your first fortune of the year. The garden also remembers the site’s birthday and the anniversary of your first visit.",
          "The Traveler’s Journal now has tabs. The Almanac keeps the moon from your first visit and a record of festivals you’ve seen in this browser. There’s a new secret to discover, too.",
          "Try moon, almanac and date in the terminal. Background particles and the homepage clock now do less work, and closing the journal frees up its cards."
        ],
        zh: [
          "「白玉楼岁时记」上线了。点开首页问候语旁的小月亮，看看今天的月相。庭院的天色随日本时间变化，全国行脚分享卡也多了一枚月相印记。",
          "春日赏樱，七夕写短册，十五夜赏月。冬日还有圣诞赠礼、跨年倒计时和新年御神签。建站周年和你初访白玉楼的纪念日也有特别问候。",
          "旅人手帐改为分页浏览。「岁时记」会在当前浏览器里留住初遇那天的月亮，记下你在庭院度过的节日。还有一枚新秘藏，等你发现。",
          "终端新增 moon、almanac 和 date 命令。减少了背景粒子与首页时钟的重复计算，关闭手帐后也会释放卡片占用的资源。"
        ],
        ja: [
          "「白玉楼歳時記」を公開しました。トップページの挨拶の横にある月を押すと、今日の月相を確認できます。庭の空は日本時間に合わせて移り変わり、全国行脚のシェアカードにも月の印が入ります。",
          "春のお花見、七夕の短冊、十五夜のお月見に加え、クリスマスの贈り物、年越しのカウントダウン、新年のおみくじを用意しました。サイト開設日と初訪問の記念日には特別な挨拶も届きます。",
          "旅人手帳をタブで切り替えられるようになりました。「歳時記」には初めて訪れた日の月と、庭で過ごした季節の行事がこのブラウザに記録されます。新しい秘蔵もひとつ、どこかに隠れています。",
          "端末に moon、almanac、date コマンドを追加しました。背景の粒子とトップページの時計の処理を軽くし、手帳を閉じるとカードをメモリから解放するようにしました。"
        ]
      }
    },
    {
      version: "v2.0.0",
      date: "2026.12.16",
      type: "new",
      items: {
        en: [
          "Five fragments of memory lie scattered throughout Hakugyokurou."
        ],
        zh: [
          "有五片记忆，散落在白玉楼的某处。"
        ],
        ja: [
          "五つの記憶のかけらが、白玉楼のどこかに散らばっている。"
        ]
      }
    },
    {
      version: "v1.18",
      date: "2026.12.16",
      type: "new",
      items: {
        en: [
          "Rumors say a few unnumbered pages have quietly slipped behind the Traveler's Journal—some answer only to a near-miss beat, some to mirrors and silence, some to blossoms in the dark, and some to a cycle that refuses to end.",
          "Added a unified Traveler's Journal entry to the footer of all main pages and unified trilingual accessibility labels across previews and modals."
        ],
        zh: [
          "听说旅人手帐的夹页深处，悄悄多出了几页没有编号的空白——有的只回应差之一毫的拍点，有的偏爱镜前独坐与失声的旋律，有的藏在花下长夜里，还有的被锁进一段永不落幕的轮回。",
          "全站主要页面页脚统一新增「旅人手帐」入口，并补齐项目预览与各类弹窗的三语无障碍标注。"
        ],
        ja: [
          "旅人手帳の奥に、番号の振られていない頁がいくつか静かに紛れ込んだらしい——あるものは一拍の惜しさに、あるものは鏡の前や音のない旋律に、あるものは闇夜の桜に、そしてあるものは終わらぬ輪廻にだけ応えるという。",
          "主要ページのフッターに「旅人手帳」への共通入口を追加し、プレビューやモーダルの三言語アクセシビリティ表記を統一。"
        ]
      }
    },
    {
      version: "v1.17.1",
      date: "2026.12.16",
      type: "improve",
      items: {
        en: [
          "Paused background seasonal particles (preserving the last frame) whenever modals, lightboxes, terminal, assistant, or rhythm game dialogs are open, and added frame-rate throttling (60 FPS cap on desktop, 30 FPS on mobile/low-power devices) with dt-normalized motion.",
          "Skipped redundant localStorage writes in Traveler's Journal when achievement progress and unlock state have not changed."
        ],
        zh: [
          "弹窗、旅行灯箱、终端、AI 助手或音游界面打开时自动暂停背景四季粒子（保留最后一帧并在关闭后恢复），并新增帧率节流（桌面 60 FPS 上限、移动端/低算力设备 30 FPS）与按帧间隔归一化的飘落速度。",
          "旅人手帐状态未发生实际变化时跳过冗余的 localStorage 写入，减少重复浏览照片等高频事件的同步存储开销。"
        ],
        ja: [
          "モーダル・ライトボックス・ターミナル・アシスタント・音ゲー画面が開いている間は背景の季節パーティクルを自動一時停止（最終フレームを保持）し、フレームレート制御（デスクトップ上限 60 FPS・モバイル／省電力端末 30 FPS）と経過時間補正を導入。",
          "旅人手帳の実績状態に変化がない場合は冗長な localStorage 書き込みをスキップするよう最適化。"
        ]
      }
    },
    {
      version: "v1.17",
      date: "2026.12.15",
      type: "new",
      items: {
        en: [
          "Introduced the Hakugyokurou Traveler’s Journal: 20 local-only commemorative achievements across 5 series (First Encounter, Wanderlust, Resonance, Hidden Realm, Four Seasons) with linear SVG icons, 4 rarities, orthogonal hidden flags, poetic flavor lines, and silent retroactive backfill for existing Moonlit Steps records.",
          "Added a 2-column glassmorphism Journal modal with series tabs, 3px progress bars, non-intrusive top-layer unlock toasts (deferred during rhythm gameplay), multi-tab localStorage sync, and entry points in the homepage footer, Ctrl+K palette, and terminal (`achievements [list|open]`)."
        ],
        zh: [
          "上线「白玉楼旅人手帐」：包含初遇、行脚、音律、秘境、四季 5 个系列共 20 项本地纪念成就，配备自制线性 SVG 图标、4 档稀有度与独立隐藏属性、专属诗意文案，并支持静默追溯补发已有的 Moonlit Steps 音游记录。",
          "新增两栏毛玻璃手帐弹窗（支持系列筛选、卡片细进度条、多标签页进度同步与二次确认清除）、不抢焦点的顶层队列解锁通知（音游游玩期间自动延后），并在首页页脚、Ctrl+K 命令面板与终端（`achievements [list|open]`）提供入口。"
        ],
        ja: [
          "「白玉楼の旅人手帳」を公開：初めまして・全国行脚・音律・秘境・四季の 5 シリーズ計 20 個のローカル記念実績を搭載し、線形 SVG アイコン・4 段階レアリティ・独立した隠しフラグ・詩的フレーバー文、および既存の Moonlit Steps 記録のサイレント遡及付与に対応。",
          "シリーズ別タブや 3px 進捗バーを備えた 2 カラムのすりガラス手帳モーダル、音ゲー中は自動遅延するトップレイヤー通知キュー、マルチタブ同期、フッター・Ctrl+K パレット・ターミナル（`achievements [list|open]`）からの導線を追加。"
        ]
      }
    },
    {
      version: "v1.16.1",
      date: "2026.12.15",
      type: "improve",
      items: {
        en: [
          "Synced the idle homepage status pill with the Four Seasons theme (while preserving Manual > Steam > ListenBrainz > Seasonal Idle priority).",
          "Refreshed the trilingual homepage Bio with a separate seasonal welcome line & linear SVG icon, and decoupled Dark/Light theme labels in the terminal & command palette."
        ],
        zh: [
          "首页空闲状态栏同步接入四季文案（严格保留 手动预设 > Steam > ListenBrainz > 四季空闲 的优先级）。",
          "更新三语首页 Bio 并拆出独立的季节欢迎语与线性图标，同时解耦终端与命令面板中的暗色 / 亮色主题命名。"
        ],
        ja: [
          "トップページの待機ステータスを四季テーマと連動（手動＞Steam＞ListenBrainz＞四季デフォルトの優先度を維持）。",
          "三言語のプロフィール Bio を刷新して季節ごとの挨拶行とアイコンを分離し、ターミナル・コマンドパレットのダーク／ライト表記を統一。"
        ]
      }
    },
    {
      version: "v1.16",
      date: "2026.12.15",
      type: "new",
      link: { url: "./colophon.html", label: { en: "Open Colophon →", zh: "查看关于本站 →", ja: "サイトについて →" } },
      items: {
        en: [
          "Launched Four Seasons of Hakugyokurou (Eternal Sakura, Firefly Garden, Autumn Reverie, Silent Snow) — 4 orthogonal seasonal palettes × Dark/Light modes with JST-based automatic detection in theme-init.js.",
          "Upgraded the topbar petals button into a seasonal & background-effects popover across all 6 pages with custom seasonal Canvas particles (petals, rising fireflies, maple/ginkgo leaves, snow & ice crystals), added Ctrl+K & terminal `season` commands, interactive Colophon swatches, and seasonal 404 quotes."
        ],
        zh: [
          "上线「白玉楼的四季」（春·西行春樱、夏·幽庭流萤、秋·冥界红叶、冬·白玉初雪）：四季配色与暗色/亮色模式正交组合，并在 theme-init.js 中按日本时间自动匹配当前季节。",
          "全站 6 个页面同步升级顶栏四季与动效设置面板及专属粒子特效（春樱、夏夜流萤上浮、秋枫银杏、冬雪冰晶），补齐命令面板与终端 `season` 命令、Colophon 可点击四季色板以及 404 季节限定迷途文案。"
        ],
        ja: [
          "「白玉楼の四季」（春・西行春桜／夏・幽庭の蛍／秋・冥界の紅葉／冬・白玉の初雪）を公開。4季節×ダーク／ライトの8パターンと、theme-init.js による日本時間ベースの自動季節判定を実装。",
          "全6ページのトップバーに季節・背景エフェクト設定ポップオーバーと季節別パーティクル（桜・上へ舞う蛍・紅葉と銀杏・雪と氷晶）を導入し、コマンドパレット・ターミナル `season` コマンド、Colophon インタラクティブ色見本、404 季節限定メッセージを追加。"
        ]
      }
    },
    {
      version: "v1.15",
      date: "2026.12.15",
      type: "improve",
      link: { url: "./projects.html", label: { en: "Open Works →", zh: "逛逛作品页 →", ja: "制作物ページへ →" } },
      items: {
        en: [
          "Redesigned the Works page (1040px wide layout) with a dedicated horizontal Writing section, added the Cloudflare R2 travel photo pipeline article, upgraded the header to dynamic project/article counts, and streamlined the Ecosystem card into two primary buttons plus compact secondary links.",
          "Shipped site-wide performance and polish upgrades: compressed media with lazy-loaded BGM, synchronous theme-init.js to eliminate FOUC, unified site-core.js sakura canvas (cross-page sakura-storm, reduced-motion & idle rAF pause), completed trilingual captions for all 102 Angya photos, and expanded CI/a11y test coverage."
        ],
        zh: [
          "升级 Works 作品页为 1040px 宽版布局，新增独立的横向 Writing 技术文章分区并收录 Cloudflare R2 旅拍照片流水线文章，顶部升级为项目与文章动态计数，Ecosystem 卡片精简为双主按钮与一行紧凑次级链接。",
          "落地全站性能与工程体验优化：媒体压缩与 BGM 按需加载、同步 theme-init.js 消除主题与字体闪烁、抽离 site-core.js 统一全站樱花 Canvas（跨页樱吹雪、减少动态效果与静默停帧）、补齐全部 102 张行脚照片三语配文并扩展 CI 与无障碍测试。"
        ],
        ja: [
          "Works ページを 1040px ワイド幅へ刷新し、横長コンパクトな Writing（技術記事）セクションと Cloudflare R2 旅写真パイプライン記事を追加。件数表示を作品・記事の動的カウントに改め、Ecosystem カードを主ボタン2つ＋補助リンク行へ整理。",
          "サイト全体の性能・品質を強化：メディア圧縮と BGM 遅延読み込み、theme-init.js による FOUC 解消、site-core.js での桜 Canvas 統合（全ページ桜吹雪・視差軽減・非表示時 rAF 停止）、全国行脚102枚の三言語キャプション完備、CI・アクセシビリティテスト拡充。"
        ]
      }
    },
    {
      version: "v1.14.1",
      date: "2026.12.15",
      type: "improve",
      items: {
        en: [
          "Extracted the last remaining inline scripts (404.js and colophon.js) and added a strict <meta> Content Security Policy across all 6 pages (blocking inline scripts/eval and restricting fonts, images, and API connections to explicit allowlists), verified by automated CI tests."
        ],
        zh: [
          "抽离全站最后两处内联脚本（404.js 与 colophon.js），并在全部 6 个页面上线严格 <meta> 内容安全策略（CSP，禁止内联脚本与 eval，仅放行白名单域名），配套新增 CI 自动校验测试。"
        ],
        ja: [
          "残っていたインラインスクリプト（404.js / colophon.js）を外部ファイルへ分離し、全6ページに厳格な <meta> Content Security Policy（インラインスクリプト・eval 禁止、明示的な許可リストのみ）を導入・CI テストを追加。"
        ]
      }
    },
    {
      version: "v1.14",
      date: "2026.12.15",
      type: "improve",
      link: { url: "./colophon.html", label: { en: "Open Colophon →", zh: "查看关于本站 →", ja: "サイトについて →" } },
      items: {
        en: [
          "Migrated all web fonts to self-hosted WOFF2 assets (Inter Variable, Exo-Light, GeosansLight, and a static Noto Serif SC Bold subset) and removed all Google Fonts requests, with OFL license texts archived in LICENSES/.",
          "Split :lang(zh) and :lang(ja) CJK font stacks so body text uses native system sans-serif and Japanese headings & share cards render in native Mincho, backed by automated CI subset-coverage tests."
        ],
        zh: [
          "全站字体迁移为本地自托管 WOFF2（Inter 可变字体、Exo-Light、GeosansLight 与按需裁剪的思源宋体 Noto Serif SC 粗体子集），彻底移除 Google Fonts 外部请求并在 LICENSES/ 归档 OFL 许可全文。",
          "按 :lang(zh) 与 :lang(ja) 拆分中日文字体栈，正文改用系统无衬线字体，日文标题与分享卡统一走原生明朝体，并新增 CI 衬线子集缺字自动校验。"
        ],
        ja: [
          "Web フォントをすべて WOFF2 形式でセルフホスト化（Inter 可変フォント、Exo-Light、GeosansLight、サブセット版 Noto Serif SC Bold）して Google Fonts への外部通信を廃止し、OFL ライセンス全文を LICENSES/ に収録。",
          ":lang(zh) / :lang(ja) ごとにシステムゴシック・明朝スタックを分離して日本語見出しとシェア画像の字形を明朝体に統一し、CI でのサブセット文字カバレッジ検証を追加。"
        ]
      }
    },
    {
      version: "v1.13",
      date: "2026.12.15",
      type: "new",
      link: { url: "./travel.html", label: { en: "Open Angya →", zh: "逛逛全国行脚 →", ja: "全国行脚へ →" } },
      items: {
        en: [
          "Redesigned the 404 page as a standalone Hakugyokurou Terminal with mini navigation commands and automatic route suggestions for common mistyped paths.",
          "Added live backend API build info (commit hash & relative deploy time from /version) to the Colophon architecture card.",
          "Added a Wishlist state (dashed cerulean highlight), a Random unvisited prefecture picker, and a desktop sticky detail card to the Nationwide Angya map."
        ],
        zh: [
          "404 页面升级为独立「白玉楼终端」风格，支持轻量跳转命令与常见误拼路径自动猜想提示。",
          "Colophon「技术栈与基础设施」卡片底部接入后端 /version 实时构建信息（commit 外链与相对部署时间）。",
          "全国行脚地图新增「想去」状态（淡天蓝虚线描边）、未去过地区「随机一县」抽取与宽屏详情卡吸顶跟随。"
        ],
        ja: [
          "404 ページを独立した「白玉楼ターミナル」風に刷新し、ミニ移動コマンドとよくある入力ミスURLの候補提示を追加。",
          "Colophon の技術構成カードにバックエンド /version のライブビルド情報（コミットリンクと相対デプロイ時刻）を表示。",
          "全国行脚マップに「行きたい」状態（破線ハイライト）、未訪問の「ランダム」抽選、ワイド画面での詳細カード追従を追加。"
        ]
      }
    },
    {
      version: "v1.12",
      date: "2026.12.15",
      type: "new",
      link: { url: "./travel.html", label: { en: "Open Angya →", zh: "逛逛全国行脚 →", ja: "全国行脚へ →" } },
      items: {
        en: [
          "Added curated travel photo albums across all 14 visited prefectures on the Angya page (102 photos), hosted as EXIF-stripped WebP images on Cloudflare R2 (img.saigyouji.me).",
          "Redesigned the Angya card with an adaptive 1–6+ photo grid, refreshed trilingual notes, and a full-screen lightbox supporting keyboard navigation, mobile swipe, and adjacent preloading."
        ],
        zh: [
          "全国行脚页 14 个已点亮都道府县全面上线旅行照片合集（共 102 张），清除 EXIF/GPS 后托管至 Cloudflare R2（img.saigyouji.me）。",
          "升级行脚卡片为自适应 1–6+ 网格排版与三语随笔，补齐全屏灯箱（支持键盘方向键、Esc 关闭、手机左右滑动与大图预加载）。"
        ],
        ja: [
          "全国行脚ページの訪問済み14都道府県すべてに旅の写真アルバム（全102枚）を公開。EXIF/GPS を削除した WebP 画像を Cloudflare R2（img.saigyouji.me）から配信。",
          "1〜6+枚の可変アルバムグリッドと三言語メモへ刷新し、キーボード操作・スワイプ・先読み対応のライトボックスを実装。"
        ]
      }
    },
    {
      version: "v1.11",
      date: "2026.12.14",
      type: "new",
      items: {
        en: [
          "Added an Articles filter to the Works page, featuring a technical write-up on Web Audio clock synchronization and latency calibration."
        ],
        zh: [
          "Works 页新增「文章」分类筛选，收录英文技术短文《Audio Clock Synchronization and Latency Calibration in the Browser》。"
        ],
        ja: [
          "Works ページに「記事」フィルターを追加し、Web Audio クロック同期とレイテンシ校正に関する英語技術記事を掲載しました。"
        ]
      }
    },
    {
      version: "v1.10",
      date: "2026.12.14",
      type: "new",
      items: {
        en: [
          "A 30-second tune called “Moonlit Steps” is hiding in the Hakugyokurou terminal. Which four-letter word starts both a song and a game?",
          "Press D F J K or tap the four pads on your phone. Calibrate the timing, preview the note speed and see if you can hit all 71 notes in a row. Your best score and longest combo stay on this device."
        ],
        zh: [
          "白玉楼的终端里藏着一首 30 秒的小曲《Moonlit Steps》。有个英文单词，既能让音乐响起，也能让游戏开始。猜猜是哪四个字母？",
          "跟拍校准延迟，预览并调好流速，再用键盘上的 D F J K 或手机屏幕下方的四个按键挑战 71 连击。最高分和最大连击只保存在本机。"
        ],
        ja: [
          "白玉楼のターミナルに、30秒の小曲「Moonlit Steps」が隠れています。曲を再生するときにも、ゲームで遊ぶときにも使う、英字4文字の言葉は？",
          "音に合わせて遅延を補正し、プレビューでノーツ速度を調整したら、キーボードの D F J K やスマホ画面下の4つのボタンで71コンボに挑戦。ハイスコアと最大コンボはこの端末にだけ保存されます。"
        ]
      }
    },
    {
      version: "v1.9.1",
      date: "2026.12.13",
      type: "new",
      items: {
        en: [
          "Where petals fall in silence, a single line waits for you to speak. No clicking, just typing. It knows only a few words, and never lies. Ask for root, and it will politely decline: only sakura here."
        ],
        zh: [
          "樱落无声的地方，有一行灯在等你开口。不必点按，只需输入；它只懂几个词，却从不说谎。想要最高权限？抱歉，这里只有樱花。"
        ],
        ja: [
          "桜の散る静けさの奥に、話しかけを待つ一行の灯り。クリックはいらない、打ち込むだけ。知る言葉は少なくても、嘘はつかない。root を求めても、返ってくるのは桜だけ。"
        ]
      }
    },
    {
      version: "v1.9",
      date: "2026.12.13",
      type: "new",
      link: { url: "./colophon.html", label: { en: "Open Colophon →", zh: "查看关于本站 →", ja: "サイトについて →" } },
      items: {
        en: [
          "Added /colophon page, cross-document CSS View Transitions, relative visitor timezone clock, and Ctrl+K / `/` quick-nav palette across all pages.",
          "A hidden door appeared beneath the midnight sakura… “Seven gentle knocks upon the portrait may awaken a quiet whisper.”"
        ],
        zh: [
          "新增 /colophon 关于本站页、跨页面 CSS 视图过渡动画、访客本地时差对照与全站 Ctrl+K / `/` 快速跳转面板。",
          "白玉楼的夜樱深处似乎多了一扇暗门——「若对画中人轻叩七声，或许能唤醒一段不曾写进目录的私语。」"
        ],
        ja: [
          "/colophon ページ、View Transitions 画面遷移、訪問者との時差表示、全ページ対応の Ctrl+K / `/` クイック移動を導入。",
          "白玉楼の夜桜の奥に小さな隠し扉が増えたようです——「肖像を七度そっと叩けば、目録にない囁きが目覚めるかもしれません。」"
        ]
      }
    },
    {
      version: "v1.8",
      date: "2026.12.13",
      type: "new",
      link: { url: "./projects.html", label: { en: "Open Works →", zh: "逛逛作品页 →", ja: "制作物ページへ →" } },
      items: {
        en: [
          "Published japan-angya-map as a standalone open-source GitHub template repository and added it to Works.",
          "Added per-page 1200×630 OG share cards, hreflang, ?lang= URL support, sitemap.xml, and robots.txt."
        ],
        zh: [
          "将日本 47 都道府县行脚地图拆分为独立开源模板仓库 japan-angya-map，并收录进作品页。",
          "全站 4 页补齐 1200×630 定制社交分享大图、hreflang、?lang= 链接直达、sitemap.xml 与 robots.txt。"
        ],
        ja: [
          "47都道府県行脚マップを独立オープンソーステンプレート japan-angya-map として公開し、制作物ページに追加。",
          "各ページ専用の 1200×630 OGP 画像、hreflang、?lang= パラメータ、sitemap.xml・robots.txt を整備。"
        ]
      }
    },
    {
      version: "v1.7.1",
      date: "2026.12.13",
      type: "new",
      items: {
        en: [
          "Added custom Yuyuko-themed 404 page (EN / ZH / JA) for mistyped routes.",
          "Added privacy-first, cookie-free footer visit counter via Cloudflare Workers KV and weekly automated broken-link checks."
        ],
        zh: [
          "新增白玉楼主题自定义 404 页面（支持三语与明暗主题切换）。",
          "页脚接入无 Cookie 隐私友好访问计数（Cloudflare KV），并新增每周自动失效外链巡检。"
        ],
        ja: [
          "白玉楼テーマのカスタム 404 ページ（三言語・テーマ切替対応）を追加。",
          "Cookie 不使用の訪問カウンター（Cloudflare KV）と週次リンク切れ自動チェックを導入。"
        ]
      }
    },
    {
      version: "v1.7",
      date: "2026.12.13",
      type: "improve",
      link: { url: "https://github.com/Sai-yuyuko/saigyouji-api", external: true, label: { en: "View saigyouji-api ↗", zh: "查看后端仓库 ↗", ja: "バックエンドを見る ↗" } },
      items: {
        en: [
          "Extracted backend into standalone saigyouji-api repo with automated CI/CD testing, deployment, and post-deploy smoke checks.",
          "Added automatic GitHub Release version sync (/releases) for Works cards and long-title tap-to-expand on the status pill."
        ],
        zh: [
          "后端独立拆分为 saigyouji-api 仓库，接入 GitHub Actions 自动化单元测试、Cloudflare 部署与上线冒烟检查。",
          "作品页接入 GitHub Release 版本号自动同步（/releases），首页状态胶囊支持超长歌名点击展开。"
        ],
        ja: [
          "バックエンドを独立リポジトリ saigyouji-api へ分離し、自動テスト・自動デプロイ・スモークテストを構築。",
          "制作物ページの GitHub Release 自動同期（/releases）と、長文曲名のタップ展開に対応。"
        ]
      }
    },
    {
      version: "v1.6.1",
      date: "2026.12.12",
      type: "new",
      link: { url: "#top", label: { en: "Status Pill ↑", zh: "查看状态栏 ↑", ja: "ステータスを見る ↑" } },
      items: {
        en: [
          "Added ListenBrainz live now-playing music sync to the status pill (Priority: Manual > Steam > Music).",
          "Upgraded Changelog modal with Latest highlight, type tags, folding, and quick-jump links."
        ],
        zh: [
          "状态栏新增 ListenBrainz 实时听歌同步（优先级：手机手动 > Steam 游戏 > 正在听的歌）。",
          "升级更新日志弹窗：金色最新徽章、分类标签、默认折叠与功能直达链接。"
        ],
        ja: [
          "ListenBrainz のリアルタイム再生中楽曲をステータス欄に連携（手動＞Steam＞音楽の優先度）。",
          "更新履歴モーダルを改善（最新バッジ・タグ・折りたたみ・ページ直リンク）。"
        ]
      }
    },
    {
      version: "v1.6",
      date: "2026.12.12",
      type: "new",
      link: { url: "#top", label: { en: "Status Pill ↑", zh: "查看状态栏 ↑", ja: "ステータスを見る ↑" } },
      items: {
        en: [
          "Connected Cloudflare Workers + KV live status API (manual presets + auto Steam in-game).",
          "Added 60s cache, hidden-tab pause, and 4s silent fallback timeout."
        ],
        zh: [
          "接入 Cloudflare Workers + KV 实时状态胶囊（手机快捷指令预设 + Steam 游戏中自动同步）。",
          "内置 60 秒缓存、后台标签页暂停轮询与 4 秒超时静默回退。"
        ],
        ja: [
          "Cloudflare Workers + KV のリアルタイムステータス連携（手動プリセット＋Steam プレイ中自動反映）。",
          "60秒キャッシュ、非表示タブ停止、4秒タイムアウトの静かなフォールバックを実装。"
        ]
      }
    },
    {
      version: "v1.5",
      date: "2026.12.12",
      type: "new",
      link: { url: "https://sai-yuyuko.github.io/ArcSF/", external: true, label: { en: "Open ArcSF ↗", zh: "体验 ArcSF ↗", ja: "ArcSF を開く ↗" } },
      items: {
        en: [
          "Added ArcSF (local-first Arcaea 99.5% & Lost Score tracker) with preview to Works.",
          "Linked ArcSF directly inside the Play page's Arcaea card & added subpage click sakura bursts."
        ],
        zh: [
          "作品页新增自制工具 ArcSF（Arcaea 99.5% 大 P 与失分本地查询器）与预览图。",
          "在音游页 Arcaea 卡片加入直达联动，并为所有子页面补齐点击樱花特效。"
        ],
        ja: [
          "制作物ページに自作ツール「ArcSF（Arcaea 失点チェッカー）」とプレビューを追加。",
          "音ゲーページの Arcaea カードから連動＆全サブページにクリック桜エフェクトを追加。"
        ]
      }
    },
    {
      version: "v1.4",
      date: "2026.12.12",
      type: "new",
      link: { url: "./arcade.html", label: { en: "Open Play →", zh: "逛逛音游页 →", ja: "音ゲーページへ →" } },
      items: {
        en: [
          "Launched Play rhythm game timeline (2020–2026) covering 7 titles across Mobile, Arcade, Controller & PC/VR.",
          "Added Arcaea #194 emblem and maimai DX plates with muted rest / hover bloom."
        ],
        zh: [
          "正式上线「音游」时间轴页（2020–2026），收录横跨移动端、街机、手台与 PC/VR 的 7 款音游。",
          "加入 Arcaea #194 徽章与 maimai 姓名框（平时柔和降饱和，悬停恢复鲜亮）。"
        ],
        ja: [
          "「音ゲー」タイムライン（2020–2026）を公開。全7タイトルをプラットフォーム別に整理。",
          "Arcaea #194 バッジと maimai プレート（ホバーで鮮やかに光る演出）を追加。"
        ]
      }
    },
    {
      version: "v1.3",
      date: "2026.12.12",
      type: "improve",
      link: { url: "./projects.html", label: { en: "Open Works →", zh: "逛逛作品页 →", ja: "制作物ページへ →" } },
      items: {
        en: [
          "Launched Works showcase page with multi-tag filtering & direct GitHub Release links.",
          "Enriched all 14 Angya prefecture notes and refined homepage BGM disc crop & contrast."
        ],
        zh: [
          "上线「作品」展示页，支持多标签筛选与 GitHub Release 最新版直达。",
          "补全 14 个都道府县的三语行脚小记，并优化首页播放器封面裁切与对比度。"
        ],
        ja: [
          "「制作物」ページを公開（タグ絞り込み＆リリース直リンク対応）。",
          "14都道府県の行脚メモを充実し、トップの BGM 盤面とコントラストを調整。"
        ]
      }
    },
    {
      version: "v1.2",
      date: "2026.12.12",
      type: "new",
      link: { url: "./travel.html", label: { en: "Open Angya →", zh: "逛逛全国行脚 →", ja: "全国行脚へ →" } },
      items: {
        en: [
          "Launched Japan 47-prefecture Nationwide Angya interactive SVG map (14 cleared).",
          "Added LINE link, official brand SVGs, and Arcaea GeosansLight + Exo-Light typography."
        ],
        zh: [
          "上线日本 47 都道府县「全国行脚」互动矢量地图（已点亮 14 县 + 区域进度条）。",
          "新增 LINE 链接、官方品牌图标与 Arcaea 双字体组合。"
        ],
        ja: [
          "日本47都道府県「全国行脚」マップ（14県クリア＋エリア別達成度）を公開。",
          "LINE リンク、公式ブランドアイコン、Arcaea フォントを導入。"
        ]
      }
    },
    {
      version: "v1.1",
      date: "2026.12.12",
      type: "new",
      items: {
        en: [
          "Added TAMUSIC mini BGM player with seekable progress bar & custom album disc.",
          "Added clickable custom email (uuz@saigyouji.me), 10 curated quotes, and sakura click burst."
        ],
        zh: [
          "新增 TAMUSIC 迷你播放器（带可拖动进度条与专辑旋转封面）。",
          "新增点击复制专属邮箱 uuz@saigyouji.me、10 句精选语录与点击樱花特效。"
        ],
        ja: [
          "シークバー付き TAMUSIC ミニ BGM プレイヤーを追加。",
          "独自ドメインメールコピー、10種のひとこと、クリック桜エフェクトを実装。"
        ]
      }
    },
    {
      version: "v1.0",
      date: "2026.12.11",
      type: "new",
      items: {
        en: ["Launched saigyouji.me with Yuyuko Midnight/Spring Sakura dual themes and EN / ZH / JA switcher."],
        zh: ["saigyouji.me 正式上线，搭载幽幽子夜樱/春樱双主题与 EN / 中 / 日三语切换。"],
        ja: ["saigyouji.me を公開。西行寺幽々子テーマ（夜桜／春桜）と三言語切替を実装。"]
      }
    }
  ],

  i18n: {
    en: {
      htmlLang: "en",
      siteTitle: "Hakugyokurou",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      name: "Saigyouji UUZ",
      statusText: "Admiring sakura at Hakugyokurou",
      seasonStatus: {
        spring: "Admiring sakura at Hakugyokurou",
        summer: "Enjoying the summer breeze",
        autumn: "Admiring the autumn leaves",
        winter: "Watching the snowfall"
      },
      bio: "Hi, I'm UUZ! I enjoy coding, tinkering with Unity, and capturing scenery in VRChat and the real world. A Touhou and rhythm game enthusiast, I'm slowly exploring all 47 prefectures of Japan. In my downtime, you'll find me brewing coffee or experimenting in the kitchen.",
      seasonWelcomes: {
        spring: "The sakura are in bloom — make yourself at home in Hakugyokurou!",
        summer: "Fireflies are glowing in the garden — come cool off in Hakugyokurou.",
        autumn: "Autumn leaves are turning crimson — come share a cup of warm tea in Hakugyokurou.",
        winter: "Snow is settling in the garden — come grab a warm coffee in Hakugyokurou."
      },
      tags: ["Unity", "Photography", "Cooking", "Coffee", "Touhou", "Rhythm Games"],
      clockTzSuffix: "My Time",
      languagesLabel: "Languages:",
      bgmTitle: "幽雅に咲かせ、墨染の桜",
      bgmArtist: "TAMUSIC",
      linksTitle: "Find Me Here",
      linksDesc: {
        vrchat: "Add me / View profile",
        twitter: "Photos & daily posts",
        discord: "View profile / Add friend",
        line: "Add me on LINE",
        steam: "Let's play together",
        github: "Repos & source · See Works"
      },
      shuffleBtn: "Shuffle ↻",
      quotes: [
        {
          text: "Let me rest beneath the spring blossoms, on that night of the full moon in the second month.",
          source: "Saigyo · Sankashu"
        },
        {
          text: "Flowers are beautiful because they fade, yet the moment they bloom is still my favorite.",
          source: "Hakugyokurou Notes"
        },
        {
          text: "The border between life and death is no wider than a single falling cherry petal.",
          source: "Perfect Cherry Blossom"
        },
        {
          text: "The midnight sakura of Hakugyokurou are blooming especially bright tonight.",
          source: "Saigyouji UUZ"
        },
        {
          text: "Even before the spring breeze arrives, the tea and sweets at Hakugyokurou are always warm.",
          source: "Hakugyokurou"
        },
        {
          text: "Between melodies of light and conflict, find the rhythm that belongs to you.",
          source: "Arcaea Resonance"
        },
        {
          text: "Only that radiance, I never forgot.",
          source: "Summer Pockets"
        },
        {
          text: "Warm coffee, the click of a shutter, and the quiet world at two in the morning.",
          source: "Late Night Log"
        },
        {
          text: "The instant you press the shutter, time pauses to keep that piece of the night for you.",
          source: "Snapshot Journal"
        },
        {
          text: "Let's 牛乳 Dance!",
          source: "Oshama Scramble!"
        }
      ],
      galleryTitle: "VRChat Gallery",
      galleryPlaceholder: "Add a VRChat snapshot",
      changelogBtn: "Changelog",
      journalBtn: "Traveler's Journal",
      colophonBtn: "Colophon",
      quickNavBtn: "Site search",
      viewsUnit: "visits",
      changelogTitle: "Site Updates",
      changelogLatest: "LATEST",
      changelogTypes: { new: "NEW", improve: "IMPROVE", fix: "FIX" },
      changelogShowMore: "Show earlier updates",
      changelogShowLess: "Collapse",
      gallery: [
        { title: "Midnight Sakura", caption: "Reserved for a favorite VRChat world view" },
        { title: "Spirit Butterflies", caption: "Moments captured with friends in VRChat" },
        { title: "Quiet Stroll", caption: "Late-night world hopping snapshot" }
      ],
      ui: {
        petalsTitle: "Seasons & background effects",
        themeTitle: "Toggle theme",
        copied: "Copied",
        quoteRefreshed: "Quote refreshed ✦",
        galleryHint: "Drop screenshots into assets/ and set their paths in config.js",
        themeDark: "Dark theme",
        themeLight: "Light theme",
        petalsOn: "Background effects enabled",
        petalsOff: "Background effects paused",
        bgmBlocked: "Playback blocked. Press play to retry.",
        bgmOffline: "Offline. Reconnect and press play.",
        bgmUnsupported: "Audio source or format unavailable. Try another browser.",
        bgmFailed: "Could not load music. Press play to retry.",
        bgmPlay: "BGM playing ♪",
        bgmPause: "BGM paused",
        langSwitched: "Language: English"
      }
    },

    zh: {
      htmlLang: "zh-CN",
      siteTitle: "幽幽子的白玉楼",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      name: "Saigyouji UUZ",
      statusText: "在白玉楼赏樱中",
      seasonStatus: {
        spring: "在白玉楼赏樱中",
        summer: "在白玉楼纳凉中",
        autumn: "在白玉楼赏枫中",
        winter: "在白玉楼赏雪中"
      },
      bio: "你好，我是 UUZ！喜欢写代码、折腾 Unity，也喜欢在 VRChat 与现实世界里记录风景。东方和音游爱好者，正在慢慢点亮日本的 47 个都道府县。闲暇时煮煮咖啡、研究料理。",
      seasonWelcomes: {
        spring: "樱花正好，欢迎来白玉楼坐坐！",
        summer: "庭院里流萤正盛，来白玉楼乘个凉吧。",
        autumn: "红叶渐染，来白玉楼喝杯热茶吧。",
        winter: "庭院落雪了，来白玉楼喝杯热咖啡吧。"
      },
      tags: ["Unity", "拍照", "烹饪", "咖啡", "东方 Project", "音游"],
      clockTzSuffix: "当地时间",
      languagesLabel: "交流语言：",
      bgmTitle: "幽雅に咲かせ、墨染の桜",
      bgmArtist: "TAMUSIC",
      linksTitle: "在这里找到我",
      linksDesc: {
        vrchat: "加好友 / 查看主页",
        twitter: "日常 / VRC 照片与动态",
        discord: "查看主页 / 添加好友",
        line: "添加 LINE 好友",
        steam: "一起联机打游戏",
        github: "源码仓库 · 详见作品页"
      },
      shuffleBtn: "换一句 ↻",
      quotes: [
        {
          text: "愿于春花之下死去，在那二月的望月之时。",
          source: "西行法师 ·《山家集》"
        },
        {
          text: "花因凋零而美，但我最喜欢的还是它绽放的瞬间。",
          source: "白玉楼随笔"
        },
        {
          text: "生与死的境界，不过是樱花飘落的一瞬。",
          source: "东方妖妖梦"
        },
        {
          text: "今晚白玉楼的夜樱，开得格外漂亮呢。",
          source: "Saigyouji UUZ"
        },
        {
          text: "就算春风还没来，白玉楼的茶与点心也一直温着。",
          source: "白玉楼茶席"
        },
        {
          text: "在光芒的记忆与纷争的旋律之间，寻找属于自己的节拍。",
          source: "Arcaea 共鸣"
        },
        {
          text: "唯有那份眩目，未曾忘却。",
          source: "Summer Pockets"
        },
        {
          text: "热咖啡、快门声，和凌晨两点安静的世界。",
          source: "深夜记录"
        },
        {
          text: "按下快门的那一秒，时间就替你把这片夜色留住了。",
          source: "光影日记"
        },
        {
          text: "Let's 牛乳 Dance!",
          source: "Oshama Scramble!"
        }
      ],
      galleryTitle: "白玉楼相册",
      galleryPlaceholder: "等待放入 VRC 截图",
      changelogBtn: "更新日志",
      journalBtn: "旅人手帐",
      colophonBtn: "关于本站",
      quickNavBtn: "全站搜索",
      viewsUnit: "次造访",
      changelogTitle: "站点更新日志",
      changelogLatest: "最新",
      changelogTypes: { new: "新增", improve: "优化", fix: "修复" },
      changelogShowMore: "查看更早的更新",
      changelogShowLess: "收起历史",
      gallery: [
        { title: "白玉楼 · 夜樱", caption: "留给第一张最喜欢的 VRC 风景照" },
        { title: "幽蝶 · 邂逅", caption: "和好友们在地图里拍的合影" },
        { title: "微光 · 漫游", caption: "某个安静夜晚的闲逛记录" }
      ],
      ui: {
        petalsTitle: "切换四季与背景动效",
        themeTitle: "切换明暗主题",
        copied: "已复制",
        quoteRefreshed: "已切换一句漫语 ✦",
        galleryHint: "把 VRC 截图放到 assets 文件夹并在 config.js 里填写路径即可展示",
        themeDark: "已切换到暗色模式",
        themeLight: "已切换到亮色模式",
        petalsOn: "已开启背景动效",
        petalsOff: "已暂停背景动效",
        bgmBlocked: "浏览器阻止了播放，请再点一次播放。",
        bgmOffline: "当前离线，联网后请重新播放。",
        bgmUnsupported: "音源或格式不可用，请尝试其他浏览器。",
        bgmFailed: "音乐加载失败，请点播放重试。",
        bgmPlay: "正在播放氛围音乐 ♪",
        bgmPause: "已暂停音乐",
        langSwitched: "已切换为简体中文"
      }
    },

    ja: {
      htmlLang: "ja",
      siteTitle: "幽々子の白玉楼",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      name: "Saigyouji UUZ",
      statusText: "白玉楼でお花見中",
      seasonStatus: {
        spring: "白玉楼でお花見中",
        summer: "白玉楼で夕涼み中",
        autumn: "白玉楼で紅葉狩り中",
        winter: "白玉楼で雪見中"
      },
      bio: "こんにちは、UUZ です！コードを書いたり、Unity を触ったり、VRChat や現実の世界で風景を撮ったりしています。東方と音ゲーが好きで、のんびり全国47都道府県を行脚中。暇なときはコーヒーを淹れたり、料理を研究したりしています。",
      seasonWelcomes: {
        spring: "桜が見頃です。白玉楼でごゆっくりどうぞ！",
        summer: "庭に蛍が舞っています。白玉楼で涼んでいってくださいね。",
        autumn: "紅葉が色づいてきました。白玉楼で温かいお茶でもどうぞ。",
        winter: "庭に雪が降ってきました。白玉楼で温かいコーヒーでもどうぞ。"
      },
      tags: ["Unity", "写真撮影", "料理", "コーヒー", "東方Project", "音ゲー"],
      clockTzSuffix: "現地時間",
      languagesLabel: "対応言語：",
      bgmTitle: "幽雅に咲かせ、墨染の桜",
      bgmArtist: "TAMUSIC",
      linksTitle: "リンク集",
      linksDesc: {
        vrchat: "プロフィール / フレンド申請",
        twitter: "写真や日常のポスト",
        discord: "プロフィール / フレンド申請",
        line: "LINE で友だち追加",
        steam: "一緒にゲームしよう",
        github: "ソースコード・制作物ページへ"
      },
      shuffleBtn: "もう一句 ↻",
      quotes: [
        {
          text: "願はくは花の下にて春死なん、その如月の望月のころ。",
          source: "西行法師・『山家集』"
        },
        {
          text: "花は散るから美しい、でも咲く瞬間が一番好き。",
          source: "白玉楼メモ"
        },
        {
          text: "生と死の境界は、桜の花びらが舞い落ちるほんの一瞬。",
          source: "東方妖々夢"
        },
        {
          text: "今夜の白玉楼の夜桜は、ひときわ綺麗に咲いているわね。",
          source: "Saigyouji UUZ"
        },
        {
          text: "春風がまだ届かなくても、白玉楼のお茶とお菓子はいつでも温かい。",
          source: "白玉楼の縁側"
        },
        {
          text: "光の記憶と紛争の旋律のあいだで、自分だけのリズムを探す。",
          source: "Arcaea の記憶"
        },
        {
          text: "眩しさだけは、忘れなかった。",
          source: "Summer Pockets"
        },
        {
          text: "温かいコーヒーとシャッター音、そして午前二時の静かな世界。",
          source: "深夜の記録"
        },
        {
          text: "シャッターを切ったその一秒が、今夜の景色を閉じ込めてくれる。",
          source: "ファインダー越し"
        },
        {
          text: "Let's 牛乳 Dance!",
          source: "Oshama Scramble!"
        }
      ],
      galleryTitle: "VRChat アルバム",
      galleryPlaceholder: "VRC スクショを追加予定",
      changelogBtn: "更新履歴",
      journalBtn: "旅人手帳",
      colophonBtn: "サイトについて",
      quickNavBtn: "サイト内検索",
      viewsUnit: "回の訪問",
      changelogTitle: "サイト更新履歴",
      changelogLatest: "最新",
      changelogTypes: { new: "追加", improve: "改善", fix: "修正" },
      changelogShowMore: "過去の更新を見る",
      changelogShowLess: "折りたたむ",
      gallery: [
        { title: "白玉楼・夜桜", caption: "お気に入りのワールド風景用" },
        { title: "幽蝶・出会い", caption: "フレンドとの記念写真用" },
        { title: "微光・散策", caption: "静かな夜のワールド巡り記録" }
      ],
      ui: {
        petalsTitle: "季節と背景エフェクト",
        themeTitle: "ライト / ダーク切替",
        copied: "コピーしました",
        quoteRefreshed: "ことばを更新しました ✦",
        galleryHint: "assets フォルダに画像を入れて config.js にパスを設定してください",
        themeDark: "ダークテーマに切替",
        themeLight: "ライトテーマに切替",
        petalsOn: "背景エフェクトをオンにしました",
        petalsOff: "背景エフェクトを一時停止しました",
        bgmBlocked: "再生がブロックされました。もう一度再生してください。",
        bgmOffline: "オフラインです。接続後に再生してください。",
        bgmUnsupported: "音源または形式が利用できません。別のブラウザをお試しください。",
        bgmFailed: "音楽を読み込めません。再生ボタンで再試行してください。",
        bgmPlay: "BGM 再生中 ♪",
        bgmPause: "BGM を一時停止しました",
        langSwitched: "日本語に切り替えました"
      }
    }
  }
};
