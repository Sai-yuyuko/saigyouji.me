// ============================================================================
// Hakugyokurou Traveler's Journal — Achievement Definitions & Trilingual Copy
// Pure data module (UMD: attaches window.ACHIEVEMENTS_DATA and exports in Node)
// ============================================================================

(function (rootScope) {
  "use strict";

  const HIDDEN_COLOR = "#817990";
  const DEFAULT_VISITED_PREFECTURES = 14;

  const SERIES = [
    {
      id: "encounter",
      label: { en: "First Encounter", zh: "初遇", ja: "初めまして" }
    },
    {
      id: "wanderlust",
      label: { en: "Wanderlust", zh: "行脚", ja: "全国行脚" }
    },
    {
      id: "resonance",
      label: { en: "Resonance", zh: "音律", ja: "音律" }
    },
    {
      id: "hidden",
      label: { en: "Hidden Realm", zh: "秘境", ja: "秘境" }
    },
    {
      id: "seasons",
      label: { en: "Four Seasons", zh: "四季", ja: "四季" }
    }
  ];

  const RARITIES = {
    common: {
      id: "common",
      color: "#C5CCDE",
      label: { en: "Common", zh: "普通", ja: "コモン" }
    },
    rare: {
      id: "rare",
      color: "#8DBDF7",
      label: { en: "Rare", zh: "稀有", ja: "レア" }
    },
    epic: {
      id: "epic",
      color: "#C3A1EE",
      label: { en: "Epic", zh: "史诗", ja: "エピック" }
    },
    legendary: {
      id: "legendary",
      color: "#E7C47E",
      label: { en: "Legendary", zh: "传说", ja: "レジェンダリー" }
    }
  };

  const ICONS = {
    sakura: [
      '<path d="M12 3c2.1 2.6 3.5 5.1 2 8-1.1 2.2-2 2.9-2 2.9s-.9-.7-2-2.9c-1.5-2.9-.1-5.4 2-8z"/>',
      '<path d="M12 13.9c3-1.2 6-1 8 1-2.5 2-5.5 2.4-8 1"/>',
      '<path d="M12 13.9c-3-1.2-6-1-8 1 2.5 2 5.5 2.4 8 1"/>',
      '<path d="M12 13.9c1.8 2.4 2 5.1.5 7.1-2-1.5-2.5-4.3-.5-7.1"/>'
    ].join(""),
    fan: [
      '<path d="M4 15.5a9.5 9.5 0 0 1 16 0L12 20z"/>',
      '<path d="M12 20V8.2"/>',
      '<path d="M12 20L7.2 10.2"/>',
      '<path d="M12 20l4.8-9.8"/>'
    ].join(""),
    moon: [
      '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a7.5 7.5 0 1 0 11 11z"/>'
    ].join(""),
    compass: [
      '<circle cx="12" cy="12" r="9"/>',
      '<polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>'
    ].join(""),
    torii: [
      '<path d="M4 7h16"/>',
      '<path d="M5.5 10.5h13"/>',
      '<path d="M7.5 7v13"/>',
      '<path d="M16.5 7v13"/>',
      '<path d="M12 7v3.5"/>'
    ].join(""),
    camera: [
      '<path d="M4 8.5h3.2l1.6-2h6.4l1.6 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5z"/>',
      '<circle cx="12" cy="13.8" r="3.2"/>'
    ].join(""),
    wind: [
      '<path d="M3 9h11.5a2.5 2.5 0 1 0-2.5-2.5"/>',
      '<path d="M3 13h15a2.5 2.5 0 1 1-2.5 2.5"/>',
      '<path d="M3 17h7.5a2 2 0 1 1-2 2"/>'
    ].join(""),
    map: [
      '<polygon points="3 6 9 3.5 15 6 21 3.5 21 18 15 20.5 9 18 3 20.5 3 6"/>',
      '<path d="M9 3.5V18"/>',
      '<path d="M15 6v14.5"/>'
    ].join(""),
    music: [
      '<path d="M9 17.5V6l11-2v11.5"/>',
      '<circle cx="6.5" cy="17.5" r="2.5"/>',
      '<circle cx="17.5" cy="15.5" r="2.5"/>'
    ].join(""),
    moon_note: [
      '<path d="M10.5 4.5a6.5 6.5 0 1 0 6.5 11 5.5 5.5 0 0 1-6.5-11z"/>',
      '<path d="M16 14V5.5l4-1"/>',
      '<circle cx="14" cy="14" r="2"/>'
    ].join(""),
    sparkle_note: [
      '<path d="M9 18V6.5l8-1.8V16"/>',
      '<circle cx="7" cy="18" r="2"/>',
      '<circle cx="15" cy="16" r="2"/>',
      '<path d="M19 4v3M17.5 5.5h3"/>'
    ].join(""),
    crown_note: [
      '<path d="M4.5 9.5l3-3.5 4.5 3.5L16.5 6l3 3.5-1.5 6.5H6z"/>',
      '<path d="M6 19h12"/>'
    ].join(""),
    key: [
      '<circle cx="8" cy="14" r="4"/>',
      '<path d="M11 11l8.5-8.5"/>',
      '<path d="M16.5 5.5l2.5 2.5"/>',
      '<path d="M14.5 7.5l2 2"/>'
    ].join(""),
    terminal: [
      '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/>',
      '<path d="M7.5 10l3 2.5-3 2.5"/>',
      '<path d="M12.5 15h4"/>'
    ].join(""),
    storm: [
      '<path d="M12 4c1.6 2 2.4 3.8 1.2 5.8-.7 1.2-1.2 1.7-1.2 1.7s-.5-.5-1.2-1.7C9.6 7.8 10.4 6 12 4z"/>',
      '<path d="M4 13.5c2.2-1 4.4-.8 6 .7-1.9 1.3-4.2 1.6-6-.7z"/>',
      '<path d="M20 13.5c-2.2-1-4.4-.8-6 .7 1.9 1.3 4.2 1.6 6-.7z"/>',
      '<path d="M6 19.5c3-1.4 9-1.4 12 0"/>'
    ].join(""),
    shield: [
      '<path d="M12 3l7.5 3v5.5c0 4.8-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.7-7.5-9.5V6L12 3z"/>',
      '<path d="M9.5 12l5 0"/>'
    ].join(""),
    seasons: [
      '<circle cx="12" cy="12" r="8.5"/>',
      '<path d="M12 3.5v17M3.5 12h17"/>'
    ].join(""),
    lantern: [
      '<path d="M12 3v2.5"/>',
      '<rect x="7" y="5.5" width="10" height="12" rx="4"/>',
      '<path d="M7 9.5h10M7 13.5h10"/>',
      '<path d="M12 17.5V21"/>'
    ].join(""),
    hourglass: [
      '<path d="M6.5 4h11M6.5 20h11"/>',
      '<path d="M7.5 4c0 4.2 4.5 5.2 4.5 8s-4.5 3.8-4.5 8"/>',
      '<path d="M16.5 4c0 4.2-4.5 5.2-4.5 8s4.5 3.8 4.5 8"/>'
    ].join(""),
    snowflake: [
      '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
      '<path d="M10 5l2 2 2-2M10 19l2-2 2 2"/>'
    ].join(""),
    lock: [
      '<circle cx="12" cy="12" r="9"/>',
      '<path d="M9.6 9.2a2.5 2.5 0 0 1 4.8.8c0 1.6-2.4 2-2.4 3.4"/>',
      '<circle cx="12" cy="16.8" r="0.6" fill="currentColor"/>'
    ].join("")
  };

  const ACHIEVEMENTS = [
    // 1. First Encounter
    {
      id: "first_visit",
      series: "encounter",
      rarity: "common",
      hidden: false,
      silent: true,
      icon: "sakura",
      title: {
        en: "First Visit to Hakugyokurou",
        zh: "初访白玉楼",
        ja: "白玉楼へようこそ"
      },
      desc: {
        en: "Visit saigyouji.me for the first time.",
        zh: "第一次访问白玉楼。",
        ja: "初めて白玉楼を訪れる。"
      },
      flavor: {
        en: "A single cherry blossom petal came to rest upon your shoulder.",
        zh: "一片樱花，落在了你的肩上。",
        ja: "一枚の桜の花びらが、そっと肩に舞い落ちた。"
      }
    },
    {
      id: "courtyard_stroll",
      series: "encounter",
      rarity: "common",
      hidden: false,
      icon: "fan",
      progressKey: "pages",
      target: 5,
      title: {
        en: "Courtyard Stroll",
        zh: "庭院漫步",
        ja: "庭園散策"
      },
      desc: {
        en: "Visit Home, Works, Play, Angya, and Colophon.",
        zh: "访问首页、Works、Play、Angya 与 Colophon。",
        ja: "ホーム・Works・Play・Angya・Colophon をすべて訪れる。"
      },
      flavor: {
        en: "Every corner of the courtyard now holds your footprints.",
        zh: "庭院的每一处角落，都留下了你的足迹。",
        ja: "庭園のすみずみまで、あなたの足跡が残った。"
      }
    },
    {
      id: "day_and_night",
      series: "encounter",
      rarity: "common",
      hidden: false,
      icon: "moon",
      title: {
        en: "Day & Night",
        zh: "昼与夜",
        ja: "昼と夜"
      },
      desc: {
        en: "Switch between dark and light themes.",
        zh: "主动切换一次明暗主题。",
        ja: "ダーク・ライトテーマを切り替える。"
      },
      flavor: {
        en: "Whether bathed in daylight or moonlit dusk, the garden endures.",
        zh: "无论白昼晴光还是夜幕星垂，庭院静候如初。",
        ja: "昼の光にも夜の月影にも、白玉楼は静かに佇む。"
      }
    },
    {
      id: "trilingual_traveler",
      series: "encounter",
      rarity: "rare",
      hidden: false,
      icon: "compass",
      progressKey: "languages",
      target: 3,
      title: {
        en: "Trilingual Traveler",
        zh: "三语旅人",
        ja: "三言語の旅人"
      },
      desc: {
        en: "Experience the site in English, Chinese, and Japanese.",
        zh: "使用过中、英、日三种语言浏览。",
        ja: "英語・中国語・日本語の三言語すべてを体験する。"
      },
      flavor: {
        en: "Different words, the very same breeze beneath the sakura.",
        zh: "不同言语之间，吹拂着同一缕樱风。",
        ja: "言葉は違えど、桜の下を吹き抜ける風はひとつ。"
      }
    },

    // 2. Wanderlust
    {
      id: "journey_begins",
      series: "wanderlust",
      rarity: "common",
      hidden: false,
      icon: "torii",
      title: {
        en: "Journey's Start",
        zh: "旅途的起点",
        ja: "旅の始まり"
      },
      desc: {
        en: "Inspect the travel record of a visited prefecture.",
        zh: "查看一个已点亮都道府县的旅行记录。",
        ja: "訪れた都道府県の旅の記録を開く。"
      },
      flavor: {
        en: "Every long journey begins with a single pin on the map.",
        zh: "千里之行，始于地图上点亮的第一处坐标。",
        ja: "長い旅路も、地図に灯したひとつの印から始まる。"
      }
    },
    {
      id: "scenery_collector",
      series: "wanderlust",
      rarity: "common",
      hidden: false,
      icon: "camera",
      progressKey: "photos",
      target: 10,
      title: {
        en: "Scenery Collector",
        zh: "风景收藏家",
        ja: "風景コレクター"
      },
      desc: {
        en: "View 10 different travel photographs in Angya.",
        zh: "浏览 10 张不同的旅行照片。",
        ja: "行脚マップで異なる旅の写真を 10 枚見る。"
      },
      flavor: {
        en: "Distant horizons you have never walked became your memories too.",
        zh: "素未谋面的远方，也成为了你的回忆。",
        ja: "まだ見ぬ遠い景色も、いつしかあなたの記憶になった。"
      }
    },
    {
      id: "with_the_wind",
      series: "wanderlust",
      rarity: "common",
      hidden: false,
      icon: "wind",
      title: {
        en: "Follow the Wind",
        zh: "随风而行",
        ja: "風の向くまま"
      },
      desc: {
        en: "Use the Random Prefecture button on the Angya map.",
        zh: "在行脚地图使用一次「随机一县」。",
        ja: "全国行脚マップのランダム機能を使う。"
      },
      flavor: {
        en: "Let the breeze decide where the next destination lies.",
        zh: "下一站要去哪里，不妨交给风来决定。",
        ja: "次の目的地は、吹き抜ける風に委ねてみよう。"
      }
    },
    {
      id: "across_the_land",
      series: "wanderlust",
      rarity: "rare",
      hidden: false,
      icon: "map",
      progressKey: "prefectures",
      dynamicTarget: "visitedPrefectures",
      title: {
        en: "Across the Land",
        zh: "遍览山河",
        ja: "山河を巡る"
      },
      desc: {
        en: "Inspect all currently lit prefectures on the Angya map.",
        zh: "查看全部已点亮的都道府县记录。",
        ja: "現在点灯しているすべての都道府県記録を見る。"
      },
      flavor: {
        en: "Mountains, coasts, and city lights—all gathered in one scroll.",
        zh: "山川湖海与万家灯火，尽数收入这一卷行脚图。",
        ja: "山も海も街の灯りも、すべてひと巻きの地図に収まった。"
      }
    },

    // 3. Resonance
    {
      id: "courtyard_echo",
      series: "resonance",
      rarity: "common",
      hidden: false,
      icon: "music",
      title: {
        en: "Courtyard Echo",
        zh: "庭院回响",
        ja: "庭園の響き"
      },
      desc: {
        en: "Play the background music on the home page.",
        zh: "主动播放一次首页背景音乐。",
        ja: "トップページで BGM を再生する。"
      },
      flavor: {
        en: "A gentle melody drifts quietly across the quiet veranda.",
        zh: "熟悉的旋律在安静的廊檐下缓缓流淌。",
        ja: "穏やかな旋律が、静かな縁側にそっと響き渡る。"
      }
    },
    {
      id: "first_moonlit_dance",
      series: "resonance",
      rarity: "rare",
      hidden: false,
      icon: "moon_note",
      title: {
        en: "First Moonlit Dance",
        zh: "月下初舞",
        ja: "月下の初舞"
      },
      desc: {
        en: "Complete a round of Moonlit Steps.",
        zh: "完成一局《Moonlit Steps》迷你音游。",
        ja: "「Moonlit Steps」を 1 曲クリアする。"
      },
      flavor: {
        en: "Beneath the moonlight, the very first note fell softly.",
        zh: "月光之下，第一枚音符悄然落下。",
        ja: "月明かりの下、最初の音符が静かに舞い降りた。"
      }
    },
    {
      id: "full_combo",
      series: "resonance",
      rarity: "epic",
      hidden: false,
      icon: "sparkle_note",
      title: {
        en: "Full Combo",
        zh: "一气呵成",
        ja: "フルコンボ"
      },
      desc: {
        en: "Achieve a Full Combo in Moonlit Steps.",
        zh: "在《Moonlit Steps》中达成 Full Combo。",
        ja: "「Moonlit Steps」でフルコンボを達成する。"
      },
      flavor: {
        en: "Every single beat answered without a single falter.",
        zh: "七十一拍连绵不绝，节奏如流水般顺畅。",
        ja: "途切れることのない連撃が、月夜の旋律を紡ぎ切った。"
      }
    },
    {
      id: "all_perfect",
      series: "resonance",
      rarity: "legendary",
      hidden: false,
      icon: "crown_note",
      title: {
        en: "Flawless Dance",
        zh: "无瑕之舞",
        ja: "無瑕の舞"
      },
      desc: {
        en: "Achieve All Perfect in Moonlit Steps.",
        zh: "在《Moonlit Steps》中达成 All Perfect。",
        ja: "「Moonlit Steps」で All Perfect を達成する。"
      },
      flavor: {
        en: "Seventy-one notes, and not a single petal missed its mark.",
        zh: "七十一枚音符，没有一片花瓣落空。",
        ja: "七十一の音符、一枚の花びらも零れることはなかった。"
      }
    },

    // 4. Hidden Realm (all hidden: true, with orthogonal rarities)
    {
      id: "behind_the_gate",
      series: "hidden",
      rarity: "rare",
      hidden: true,
      icon: "key",
      title: {
        en: "Behind the Gate",
        zh: "门扉之后",
        ja: "扉の向こう"
      },
      desc: {
        en: "Discover and unlock Developer Mode.",
        zh: "发现并开启隐藏的开发者模式。",
        ja: "隠された開発者モードを発見する。"
      },
      flavor: {
        en: "You found another gate tucked deep within the courtyard.",
        zh: "你发现了庭院深处的另一扇门。",
        ja: "あなたは庭園の奥に隠された、もうひとつの扉を見つけた。"
      }
    },
    {
      id: "netherworld_terminal",
      series: "hidden",
      rarity: "rare",
      hidden: true,
      icon: "terminal",
      title: {
        en: "Netherworld Terminal",
        zh: "冥界终端",
        ja: "冥界ターミナル"
      },
      desc: {
        en: "Execute your first command in the Hakugyokurou terminal.",
        zh: "在白玉楼终端中成功执行第一条命令。",
        ja: "白玉楼ターミナルで最初のコマンドを実行する。"
      },
      flavor: {
        en: "A faint prompt blinks behind the veil of cherry blossoms.",
        zh: "樱雾背后，幽蓝的光标正在静静闪烁。",
        ja: "桜霞の向こうで、静かにカーソルが点滅している。"
      }
    },
    {
      id: "sakura_storm",
      series: "hidden",
      rarity: "epic",
      hidden: true,
      icon: "storm",
      title: {
        en: "Sakura Storm",
        zh: "樱吹雪",
        ja: "桜吹雪"
      },
      desc: {
        en: "Unleash the hidden sakura storm.",
        zh: "触发隐藏的樱花风暴。",
        ja: "隠された桜吹雪を発動させる。"
      },
      flavor: {
        en: "A sudden gale sweeps ten thousand petals across the sky.",
        zh: "风起之时，满树落樱化作漫天飞雪。",
        ja: "風とともに、幾千もの花びらが夜空へと舞い上がった。"
      }
    },
    {
      id: "no_root_here",
      series: "hidden",
      rarity: "rare",
      hidden: true,
      icon: "shield",
      title: {
        en: "No Root Here",
        zh: "这里没有 Root",
        ja: "ここに Root はない"
      },
      desc: {
        en: "Try running sudo inside the Hakugyokurou terminal.",
        zh: "在白玉楼终端中尝试执行 sudo。",
        ja: "白玉楼ターミナルで sudo を試してみる。"
      },
      flavor: {
        en: "Hakugyokurou has no administrator—only falling blossoms.",
        zh: "白玉楼没有管理员，只有满庭落樱。",
        ja: "白玉楼に管理者はいない。あるのはただ、舞い散る桜だけ。"
      }
    },

    // 5. Four Seasons
    {
      id: "four_seasons_tour",
      series: "seasons",
      rarity: "rare",
      hidden: false,
      icon: "seasons",
      progressKey: "seasons",
      target: 4,
      title: {
        en: "Four Seasons Tour",
        zh: "四季巡礼",
        ja: "四季巡礼"
      },
      desc: {
        en: "Experience all four seasonal themes.",
        zh: "体验全部四种季节主题。",
        ja: "四季すべての季節テーマを体験する。"
      },
      flavor: {
        en: "Sakura, fireflies, crimson maple, and first snow—each in turn.",
        zh: "春樱、夏萤、秋枫、冬雪，一次揽尽四时风物。",
        ja: "春桜、夏蛍、秋紅葉、冬初雪——四つの景色を巡り終えた。"
      }
    },
    {
      id: "dead_of_night",
      series: "seasons",
      rarity: "rare",
      hidden: false,
      icon: "lantern",
      title: {
        en: "Dead of Night",
        zh: "夜深人静",
        ja: "深夜の静寂"
      },
      desc: {
        en: "Visit between 00:00 and 05:00 local time.",
        zh: "在本地时间 0–5 点期间访问白玉楼。",
        ja: "現地時間の午前 0 時〜5 時の間に訪れる。"
      },
      flavor: {
        en: "Even when the world sleeps, a warm lantern still burns here.",
        zh: "万籁俱寂的深夜，廊下的石灯笼依然为你亮着。",
        ja: "世界が眠りにつく深夜にも、庭の灯籠は静かに灯っている。"
      }
    },
    {
      id: "long_awaited_reunion",
      series: "seasons",
      rarity: "rare",
      hidden: false,
      icon: "hourglass",
      title: {
        en: "Long-Awaited Reunion",
        zh: "久别重逢",
        ja: "久しぶりの再会"
      },
      desc: {
        en: "Return at least 7 days after your first visit.",
        zh: "在首次访问的七天之后再次回到白玉楼。",
        ja: "最初の訪問から 7 日以上経って再び訪れる。"
      },
      flavor: {
        en: "Long time no see—the tea is still warm.",
        zh: "好久不见，茶还是温的。",
        ja: "お久しぶりですね。お茶はまだ温かいですよ。"
      }
    },
    {
      id: "through_the_seasons",
      series: "seasons",
      rarity: "legendary",
      hidden: false,
      icon: "snowflake",
      progressKey: "naturalSeasons",
      target: 4,
      title: {
        en: "Through the Seasons",
        zh: "春夏秋冬",
        ja: "春夏秋冬"
      },
      desc: {
        en: "Visit naturally across all four calendar seasons.",
        zh: "在四个不同的自然季节里真实造访白玉楼。",
        ja: "四つの自然な季節すべてで白玉楼を訪れる。"
      },
      flavor: {
        en: "Blossoms bloom and fade—thank you for walking every season with us.",
        zh: "花开花落，感谢你陪白玉楼走过四季。",
        ja: "花は咲き、散りゆく——四季を共に歩んでくれてありがとう。"
      }
    }
  ];

  const UI_COPY = {
    en: {
      eyebrow: "TRAVELER'S JOURNAL",
      title: "Hakugyokurou Journal",
      intro: "Petals bloom and fall as the seasons turn.\nMay every footprint you leave in this courtyard become a memory worth keeping.",
      closeLabel: "Close Traveler's Journal",
      allTab: "All",
      collected: "Collected",
      lockedLabel: "Not yet unlocked",
      earlierRecord: "Earlier record",
      hiddenTitle: "?????",
      hiddenDesc: "Hidden achievement",
      hiddenStatus: "Waiting to be discovered…",
      toastTitle: "ACHIEVEMENT UNLOCKED",
      toastLegendary: "LEGENDARY",
      toastsToggle: "Notifications",
      toastsOn: "ON",
      toastsOff: "OFF",
      privacyNote: "Saved only in this browser — no login, explore at your own pace.",
      clearBtn: "Reset data",
      visitedRegionsOnly: (n) => `${n} visited`,
      clearConfirmPrompt: "Clear all local journal progress?",
      clearConfirmYes: "Confirm reset",
      clearCancel: "Cancel",
      clearedToast: "Traveler's Journal data cleared",
      footerBtn: "Traveler's Journal",
      termHeader: "HAKUGYOKUROU · TRAVELER'S JOURNAL",
      termCollection: "Collection",
      termProgress: "Progress",
      termLatest: "Latest achievement:",
      termNone: "No achievements unlocked yet.",
      termLocked: "Locked",
      termHidden: "????? (Hidden)"
    },
    zh: {
      eyebrow: "TRAVELER'S JOURNAL",
      title: "白玉楼旅人手帐",
      intro: "花开花落，四季流转。\n愿你在这座庭院中留下的足迹，都能成为值得珍藏的回忆。",
      closeLabel: "关闭旅人手帐",
      allTab: "全部",
      collected: "已收集",
      lockedLabel: "尚未获得",
      earlierRecord: "往昔记录",
      hiddenTitle: "?????",
      hiddenDesc: "隐藏成就",
      hiddenStatus: "等待发现……",
      toastTitle: "ACHIEVEMENT UNLOCKED",
      toastLegendary: "LEGENDARY",
      toastsToggle: "解锁通知",
      toastsOn: "开",
      toastsOff: "关",
      privacyNote: "旅途记录仅保存在此浏览器，无需登录，随心探索。",
      clearBtn: "清除记录",
      visitedRegionsOnly: (n) => `已浏览 ${n} 个地区`,
      clearConfirmPrompt: "确认清除所有手帐记录？",
      clearConfirmYes: "确认清除",
      clearCancel: "取消",
      clearedToast: "已清除本地旅人手帐数据",
      footerBtn: "旅人手帐",
      termHeader: "HAKUGYOKUROU · TRAVELER'S JOURNAL",
      termCollection: "已收集",
      termProgress: "收集进度",
      termLatest: "最近解锁：",
      termNone: "尚未解锁任何成就。",
      termLocked: "尚未获得",
      termHidden: "?????（隐藏成就）"
    },
    ja: {
      eyebrow: "TRAVELER'S JOURNAL",
      title: "白玉楼の旅人手帳",
      intro: "花は咲き、散り、四季は巡る。\nこの庭に残したあなたの足跡が、大切な思い出となりますように。",
      closeLabel: "旅人手帳を閉じる",
      allTab: "すべて",
      collected: "獲得済み",
      lockedLabel: "未獲得",
      earlierRecord: "以前の記録",
      hiddenTitle: "?????",
      hiddenDesc: "隠し実績",
      hiddenStatus: "発見を待っています……",
      toastTitle: "ACHIEVEMENT UNLOCKED",
      toastLegendary: "LEGENDARY",
      toastsToggle: "通知",
      toastsOn: "ON",
      toastsOff: "OFF",
      privacyNote: "記録はこのブラウザ内のみに保存。ログイン不要で気ままに探索できます。",
      clearBtn: "記録を消去",
      visitedRegionsOnly: (n) => `${n} 県を閲覧`,
      clearConfirmPrompt: "すべての実績記録を消去しますか？",
      clearConfirmYes: "消去する",
      clearCancel: "キャンセル",
      clearedToast: "旅人手帳のローカルデータを消去しました",
      footerBtn: "旅人手帳",
      termHeader: "HAKUGYOKUROU · TRAVELER'S JOURNAL",
      termCollection: "コレクション",
      termProgress: "進捗",
      termLatest: "最新の実績：",
      termNone: "まだ解除された実績はありません。",
      termLocked: "未獲得",
      termHidden: "?????（隠し実績）"
    }
  };

  const payload = {
    HIDDEN_COLOR,
    DEFAULT_VISITED_PREFECTURES,
    SERIES,
    RARITIES,
    ICONS,
    ACHIEVEMENTS,
    UI_COPY
  };

  if (rootScope && typeof rootScope === "object") {
    rootScope.ACHIEVEMENTS_DATA = payload;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = payload;
  }
})(typeof window !== "undefined" ? window : globalThis);
