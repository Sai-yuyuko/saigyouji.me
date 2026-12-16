// ============================================================================
// Standalone Rhythm / Play Journey Data (2020 -> 2026, Local Preview)
// ============================================================================

window.ARCADE_DATA = {
  filters: [
    { id: "all",        label: { en: "All",        zh: "全部",     ja: "すべて" } },
    { id: "mobile",     label: { en: "Mobile",     zh: "移动端",   ja: "モバイル" } },
    { id: "arcade",     label: { en: "Arcade",     zh: "街机",     ja: "アーケード" } },
    { id: "controller", label: { en: "Controller", zh: "手台",     ja: "専コン" } },
    { id: "pcvr",       label: { en: "PC & VR",    zh: "PC & VR",  ja: "PC・VR" } }
  ],

  games: [
    {
      id: "bangdream",
      year: "2020",
      name: "BanG Dream!",
      categories: ["mobile"],
      platformLabel: { en: "Mobile · Origin", zh: "移动端 · 音游起点", ja: "モバイル・原点" },
      difficulties: [
        { name: "Easy",    color: "#3b82f6" },
        { name: "Normal",  color: "#22c55e" },
        { name: "Hard",    color: "#eab308" },
        { name: "Expert",  color: "#ef4444" },
        { name: "Special", color: "#a855f7" }
      ],
      badges: [
        { text: { en: "First Rhythm Game", zh: "入坑作", ja: "最初の音ゲー" }, tone: "sakura" },
        { text: { en: "Roselia", zh: "推 · Roselia", ja: "推し・Roselia" }, tone: "cerulean" }
      ],
      servers: [
        { label: { en: "Favorite Band", zh: "最喜欢的乐队", ja: "推しバンド" }, value: { en: "Roselia", zh: "Roselia", ja: "Roselia" } }
      ],
      note: {
        en: "Where everything started back in 2020—my very first rhythm game, drawn in by Roselia's tracks and live energy.",
        zh: "2020 年一切开始的地方——入坑的第一款音游，被 Roselia 的曲风彻底圈粉，从此踏进音游世界。",
        ja: "2020年、すべてが始まった原点。Roselia の楽曲に惹かれて初めて触れた音ゲー。"
      }
    },
    {
      id: "arcaea",
      year: "2021",
      name: "Arcaea",
      categories: ["mobile"],
      platformLabel: { en: "Mobile · Main", zh: "移动端 · 主力", ja: "モバイル・メイン" },
      difficulties: [
        { name: "Past",    color: "#38bdf8" },
        { name: "Present", color: "#4ade80" },
        { name: "Future",  color: "#a855f7" },
        { name: "Beyond",  color: "#e11d48" },
        { name: "Eternal", color: "#818cf8" }
      ],
      rank: "#193",
      rankFrame: "./assets/arcaea-rank-frame.webp",
      rankLabel: { en: "PEAK WORLD RANK", zh: "历史最高排名", ja: "自己ベスト順位" },
      badges: [],
      servers: [
        { label: { en: "Peak Rank", zh: "历史最高", ja: "自己ベスト" }, value: { en: "World #193", zh: "世界排名 #193", ja: "世界順位 #193" } },
        { label: { en: "Site Link", zh: "本站彩蛋", ja: "サイト連動" }, value: { en: "GeosansLight + Exo-Light typography", zh: "本站 GeosansLight + Exo-Light 双字体灵感来源", ja: "本サイトのフォントデザインの原点" } }
      ],
      toolLink: {
        url: "https://sai-yuyuko.github.io/ArcSF/",
        label: {
          en: "My Tool: ArcSF Lost Score Tracker ↗",
          zh: "自制工具：ArcSF 谱面失分查询 ↗",
          ja: "自作ツール：ArcSF 失点チェッカー ↗"
        }
      },
      note: {
        en: "My core rhythm game since 2021—still the title I've poured the most hours and love into.",
        zh: "从 2021 年起投入最深的主力音游，也是陪伴我最久、最有感情的一作。",
        ja: "2021年から最も時間と愛情を注いできたメイン音ゲー。"
      }
    },
    {
      id: "maimai",
      year: "2021 – 2024",
      name: "maimai DX",
      categories: ["arcade"],
      platformLabel: { en: "Arcade · CN & JP", zh: "街机 · 国服 + 日服", ja: "アーケード・中/日" },
      difficulties: [
        { name: "Basic",     color: "#4ade80" },
        { name: "Advanced",  color: "#facc15" },
        { name: "Expert",    color: "#f87171" },
        { name: "Master",    color: "#a855f7" },
        { name: "Re:MASTER", color: "#e9d5ff" }
      ],
      badges: [
        { text: { en: "舞極 (CN)", zh: "国服 · 舞极", ja: "中国版・舞極" }, tone: "gold" },
        { text: { en: "Oshi · Miruku", zh: "推 · Miruku", ja: "推し・みるく" }, tone: "sakura" }
      ],
      servers: [
        { label: { en: "CN · 2021", zh: "国服 · 2021", ja: "中国版・2021" }, value: { en: "Earned 舞極 (Mai-Kiwami)", zh: "达成「舞极」牌子", ja: "「舞極」プレート獲得" } },
        { label: { en: "JP · 2024", zh: "日服 · 2024", ja: "日本版・2024" }, value: { en: "Casual occasional plays", zh: "偶尔佛系打两把", ja: "たまにまったりプレイ" } }
      ],
      plates: [
        { src: "./assets/maimai-maikiwami.webp", alt: "舞極 Plate" },
        { src: "./assets/maimai-milk.webp", alt: "MILK Plate" }
      ],
      note: {
        en: "Pushed hard on CN cabinets back in 2021; nowadays mostly just a casual visit on JP machines whenever the mood strikes.",
        zh: "当年在国服认真冲过舞极，来日本后偶尔路过机厅随缘打两把放松一下。",
        ja: "中国版でしっかりやり込んで舞極を取得。日本に来てからは気まぐれで遊ぶスタイルに。"
      }
    },
    {
      id: "chunithm",
      year: "2022 – 2025",
      name: "CHUNITHM",
      categories: ["controller", "arcade"],
      platformLabel: { en: "TASOLLER & JP Arcade", zh: "手台 + 日服街机", ja: "専コン＆日本版 AC" },
      difficulties: [
        { name: "Basic",    color: "#4ade80" },
        { name: "Advanced", color: "#fb923c" },
        { name: "Expert",   color: "#f43f5e" },
        { name: "Master",   color: "#a855f7" },
        { name: "Ultima",   color: "#94a3b8" }
      ],
      badges: [
        { text: { en: "Rainbow Rating", zh: "虹 RA", ja: "虹レート" }, tone: "rainbow" },
        { text: { en: "LINKED VERSE Cleared", zh: "LINKED VERSE 完走", ja: "LINKED VERSE 完走" }, tone: "gold" }
      ],
      servers: [
        { label: { en: "2022 · Home", zh: "2022 · 手台", ja: "2022・自宅" }, value: { en: "GAMO2 TASOLLER", zh: "GAMO2 TASOLLER", ja: "GAMO2 TASOLLER" } },
        { label: { en: "2025 · JP", zh: "2025 · 日服", ja: "2025・日本版" }, value: { en: "Rainbow Rating · LINKED VERSE complete", zh: "虹 RA + LINKED VERSE 完走", ja: "虹レート＆LINKED VERSE 完走" } }
      ],
      note: {
        en: "Started at home on a TASOLLER in 2022, then took it to Japanese arcades in 2025—and now collecting prefecture stamps across Japan.",
        zh: "2022 年从家用 TASOLLER 入门，2025 年正式征战日服街机，顺便开启了日本全国行脚之旅。",
        ja: "2022年に自宅の TASOLLER から始め、2025年に日本版アーケードへ本格参戦。全国行脚も進行中。"
      }
    },
    {
      id: "sdvx",
      year: "2023",
      name: "SOUND VOLTEX",
      categories: ["controller"],
      platformLabel: { en: "Controller · FAUCETWO", zh: "手台 · FAUCETWO", ja: "専コン・FAUCETWO" },
      difficulties: [
        { name: "NOV", color: "#60a5fa" },
        { name: "ADV", color: "#facc15" },
        { name: "EXH", color: "#f87171" },
        { name: "MXM", color: "#c084fc" }
      ],
      badges: [
        { text: { en: "魔騎士 (Skill Lv.10)", zh: "魔骑士", ja: "魔騎士" }, tone: "sakura" },
        { text: { en: "VF 16.335", zh: "VF 16.335", ja: "VF 16.335" }, tone: "cerulean" }
      ],
      servers: [
        { label: { en: "Controller", zh: "手台设备", ja: "コントローラー" }, value: { en: "GAMO2 FAUCETWO", zh: "GAMO2 FAUCETWO", ja: "GAMO2 FAUCETWO" } }
      ],
      note: {
        en: "Picked up a FAUCETWO in 2023 and fell in love with the tactile rhythm of knobs and FX buttons.",
        zh: "2023 年入手 FAUCETWO 手台入坑，拧旋钮拍 FX 的机械手感实在让人欲罢不能。",
        ja: "2023年に FAUCETWO を迎えてスタート。ツマミと FX ボタンの操作感がたまらない。"
      }
    },
    {
      id: "beatsaber",
      year: "2023",
      name: "Beat Saber",
      categories: ["pcvr"],
      platformLabel: { en: "PCVR · Pico 4", zh: "PCVR · Pico 4", ja: "PCVR・Pico 4" },
      difficulties: [
        { name: "Easy",    color: "#4ade80" },
        { name: "Normal",  color: "#38bdf8" },
        { name: "Hard",    color: "#fb923c" },
        { name: "Expert",  color: "#ef4444" },
        { name: "Expert+", color: "#a855f7" }
      ],
      badges: [
        { text: { en: "BeatLeader 6,163.84pp", zh: "BeatLeader 6,163.84pp", ja: "BeatLeader 6,163.84pp" }, tone: "sakura" }
      ],
      servers: [
        { label: { en: "Headset & Platform", zh: "头显与平台", ja: "環境" }, value: { en: "Pico 4 · PC Steam", zh: "Pico 4 · PC Steam", ja: "Pico 4・PC Steam" } }
      ],
      note: {
        en: "Picked up right after getting a Pico 4 in 2023—nothing beats slicing blocks in VR with full-body momentum.",
        zh: "2023 年入手 Pico 4 时第一时间开砍的 VR 音游，光剑挥砍和全身律动感无可替代。",
        ja: "2023年に Pico 4 を買ったのをきっかけにスタート。VR 空間で全身を使って斬る爽快感が最高。"
      }
    },
    {
      id: "infalsus",
      year: "2026.09",
      name: "In Falsus",
      categories: ["pcvr"],
      platformLabel: { en: "PC (Steam) · lowiro", zh: "PC (Steam) · lowiro", ja: "PC (Steam)・lowiro" },
      difficulties: [
        { name: "Lowiro", color: "#9ec5f8" },
        { name: "Rhythm", color: "#f5a9c7" },
        { name: "Story",  color: "#a855f7" }
      ],
      badges: [
        { text: { en: "Day-1 Player · 2026.09.09", zh: "首发开玩 · 2026.09.09", ja: "発売初日プレイ・2026.09.09" }, tone: "cerulean" }
      ],
      servers: [],
      note: {
        en: "Started on launch day (Sep 9, 2026)—as a longtime Arcaea player, I couldn't miss lowiro's newest title.",
        zh: "2026 年 9 月 9 日 Steam 首发开玩——作为老 Arcaea 玩家，lowiro 的新作第一时间冲了。",
        ja: "2026年9月9日の Steam 発売初日からプレイ。Arcaea 勢として lowiro の新作は外せない。"
      }
    }
  ],

  i18n: {
    en: {
      siteTitle: "Play · Hakugyokurou",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      eyebrow: "RHYTHM GAME TIMELINE · 2020 — 2026",
      title: "Play & Rhythm Journey",
      subtitle: "Six years across mobile, arcade cabinets, home controllers, PC, and VR—from BanG Dream! in 2020 to Arcaea, CHUNITHM, SDVX, Beat Saber, and In Falsus.",
      diffAriaPrefix: "Difficulties:",
      angyaBannerEyebrow: "LINKED PROGRESS",
      angyaBannerTitle: "Nationwide Angya Map · 14 / 47 Prefectures",
      angyaBannerBtn: "View Map →",
      disclaimer: "Game screenshots & character assets belong to their respective owners."
    },
    zh: {
      siteTitle: "音游 · 幽幽子的白玉楼",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      eyebrow: "RHYTHM GAME TIMELINE · 2020 — 2026",
      title: "音游之路",
      subtitle: "从 2020 年 BanG Dream! 入坑至今的六年音游轨迹——横跨移动端、国日街机、家用手台、PC 与 VR。",
      diffAriaPrefix: "难度分级：",
      angyaBannerEyebrow: "联动进度",
      angyaBannerTitle: "全国行脚地图 · 已点亮 14 / 47 都道府县",
      angyaBannerBtn: "查看地图 →",
      disclaimer: "游戏截图及角色形象版权归原权利方所有。"
    },
    ja: {
      siteTitle: "音ゲー · 幽々子の白玉楼",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      eyebrow: "RHYTHM GAME TIMELINE · 2020 — 2026",
      title: "音ゲーの歩み",
      subtitle: "2020年の BanG Dream! から2026年の In Falsus まで——モバイル・アーケード・専コン・PC／VR を巡る6年間の記録。",
      diffAriaPrefix: "難易度：",
      angyaBannerEyebrow: "連動データ",
      angyaBannerTitle: "全国行脚マップ · 14 / 47 都道府県クリア",
      angyaBannerBtn: "マップを見る →",
      disclaimer: "ゲーム内画像およびキャラクターの権利は各権利者に帰属します。"
    }
  }
};
