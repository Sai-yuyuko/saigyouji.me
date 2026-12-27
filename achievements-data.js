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
    pulse: '<path d="M2 12h3l2-7 4 14 3-11 2 8 2-4h4"/>',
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
    rewind_bloom: '<path d="M4 6v5h5M4 11a8 8 0 1 1 2 7M12 7v5l3 2M3 17q-2-4 3-4 1 4-3 4Z"/>',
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
    ].join(""),
    last_note: [
      '<path d="M4 17h16"/>',
      '<path d="M9 14V6l7-1.5v7"/>',
      '<circle cx="7" cy="14" r="2"/>',
      '<path d="M15.5 13l3 3M18.5 13l-3 3"/>'
    ].join(""),
    mirror: [
      '<rect x="5.5" y="3" width="13" height="18" rx="6.5"/>',
      '<path d="M9 7.5l6-2.5"/>',
      '<path d="M8.5 12l4.5-2"/>'
    ].join(""),
    mic_off: [
      '<rect x="9" y="3.5" width="6" height="10" rx="3"/>',
      '<path d="M6.5 11.5a5.5 5.5 0 0 0 11 0"/>',
      '<path d="M12 17v3.5M9.5 20.5h5"/>',
      '<path d="M4 4l16 16"/>'
    ].join(""),
    gauge: [
      '<path d="M4.5 16.5a8.5 8.5 0 1 1 15 0"/>',
      '<path d="M12 14l4.5-4.5"/>',
      '<circle cx="12" cy="14" r="1.5"/>',
      '<path d="M7.5 18.5h9"/>'
    ].join(""),
    portal: [
      '<ellipse cx="12" cy="12" rx="7.5" ry="9.5"/>',
      '<ellipse cx="12" cy="12" rx="3.8" ry="5.5"/>',
      '<path d="M12 2.5v2M12 19.5v2"/>'
    ].join(""),
    butterfly: [
      '<path d="M12 8.5c-2-3.5-7-4.5-7.5-.5-.4 3 2.5 4.5 5.5 4"/>',
      '<path d="M12 8.5c2-3.5 7-4.5 7.5-.5.4 3-2.5 4.5-5.5 4"/>',
      '<path d="M12 12c-2.5.5-5.5 2.5-4.5 5.5.8 2 4 1.5 4.5-1.5"/>',
      '<path d="M12 12c2.5.5 5.5 2.5 4.5 5.5-.8 2-4 1.5-4.5-1.5"/>',
      '<path d="M12 7v11"/>'
    ].join(""),
    thaw: [
      '<path d="M7.5 4v10M4 7l7 4M11 7l-7 4"/>',
      '<path d="M15.5 10c2 2.2 3 4.2 1.8 6.4-.8 1.5-1.8 2.1-1.8 2.1s-1-.6-1.8-2.1c-1.2-2.2-.2-4.2 1.8-6.4z"/>',
      '<path d="M11 18.5c2.2-1 4.8-1 7 0"/>'
    ].join(""),
    crescent_bgm: [
      '<path d="M14.5 4.5a7 7 0 1 0 5 11.8 5.8 5.8 0 0 1-5-11.8z"/>',
      '<path d="M16.5 12V6.5l3.5-.8"/>',
      '<circle cx="15" cy="12" r="1.5"/>'
    ].join(""),
    sakura_crown: [
      '<path d="M5 10.5l3-3.5 4 3 4-3 3 3.5-1.5 5.5h-11z"/>',
      '<path d="M7 19h10"/>',
      '<circle cx="12" cy="5" r="1.2"/>'
    ].join(""),
    cycle: [
      '<path d="M18.5 8.5A7.5 7.5 0 0 0 6 7.5"/>',
      '<path d="M5.5 15.5A7.5 7.5 0 0 0 18 16.5"/>',
      '<path d="M18.5 4.5v4h-4"/>',
      '<path d="M5.5 19.5v-4h4"/>'
    ].join(""),
    bus: [
      '<rect x="4.5" y="5" width="15" height="12" rx="2.5"/>',
      '<path d="M4.5 11h15"/>',
      '<circle cx="8" cy="14.5" r="1"/>',
      '<circle cx="16" cy="14.5" r="1"/>',
      '<path d="M7 17v2.5M17 17v2.5"/>'
    ].join(""),
    meteor: [
      '<polygon points="12 3 18.5 8 16.5 17 10 20.5 5 14 7 6.5"/>',
      '<path d="M12 3l1 7 5.5-2"/>',
      '<path d="M13 10l-3 10.5"/>',
      '<path d="M7 6.5l6 3.5"/>'
    ].join(""),
    book: [
      '<path d="M5.5 4.5h11a2 2 0 0 1 2 2v13h-11a2 2 0 0 0-2 2v-15a2 2 0 0 1 2-2z"/>',
      '<path d="M5.5 17.5h13"/>',
      '<path d="M9.5 8.5h5M9.5 12h4"/>'
    ].join(""),
    uuz_star: [
      '<path d="M12 3l2.2 6.2L20.5 11l-6.3 1.8L12 19l-2.2-6.2L3.5 11l6.3-1.8z"/>',
      '<circle cx="12" cy="11" r="8.5" stroke-dasharray="2.5 2.5"/>'
    ].join(""),
    shattered_crystal: [
      '<polygon points="12 2.5 18.5 10 12 21.5 5.5 10"/>',
      '<path d="M12 2.5l-1.5 7 3.5 2.5-2 9.5"/>',
      '<path d="M5.5 10l5-0.5"/>',
      '<path d="M18.5 10l-4.5 2"/>',
      '<polygon points="19.5 4.5 21.5 6.5 19.5 8.5 18.2 6.5"/>',
      '<polygon points="4 16 5.5 17.5 4 19 2.8 17.5"/>'
    ].join(""),
    prism_crystal: [
      '<polygon points="12 2.5 18.5 12 12 21.5 5.5 12"/>',
      '<path d="M12 2.5v19"/>',
      '<path d="M5.5 12h13"/>',
      '<path d="M2.5 7.5l3 1.5M21.5 7.5l-3 1.5M2.5 16.5l3-1.5M21.5 16.5l-3-1.5"/>'
    ].join(""),
    lunar_orbit: [
      '<path d="M14.5 7.2a5 5 0 1 0 0 9.6 3.8 3.8 0 0 1 0-9.6z"/>',
      '<ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-26 12 12)"/>',
      '<ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(26 12 12)" stroke-dasharray="2.2 2.2"/>',
      '<circle cx="19" cy="6.2" r="1"/>',
      '<circle cx="5.2" cy="17.8" r="0.9"/>'
    ].join(""),
    dual_diamond: [
      '<polygon points="9.5 4 15.5 12 9.5 20 3.5 12"/>',
      '<polygon points="14.5 4 20.5 12 14.5 20 8.5 12"/>'
    ].join(""),
    converging_crystal: [
      '<polygon points="8.5 5 12.2 12 8.5 19 4.8 12"/>',
      '<polygon points="15.5 5 19.2 12 15.5 19 11.8 12"/>',
      '<path d="M10.5 12h3"/>'
    ].join(""),
    fading_crystal: [
      '<polygon points="8 5 11.5 12 8 19 4.5 12"/>',
      '<polygon points="16.5 4.5 19.5 9.5 16.5 14.5 13.5 9.5"/>',
      '<polygon points="17.5 15.5 19.5 18 17.5 20.5 15.5 18"/>'
    ].join(""),
    memory_moon: [
      '<circle cx="12" cy="11.5" r="5.5"/>',
      '<path d="M12 10.5c-1.5-2.2-4.8-2.5-5 0-.2 1.8 1.8 2.6 3.8 2.2"/>',
      '<path d="M12 10.5c1.5-2.2 4.8-2.5 5 0 .2 1.8-1.8 2.6-3.8 2.2"/>',
      '<circle cx="12" cy="3" r="0.9" fill="currentColor"/>',
      '<circle cx="4.5" cy="7.5" r="0.8" fill="currentColor"/>',
      '<circle cx="19.5" cy="7.5" r="0.8" fill="currentColor"/>',
      '<circle cx="7" cy="19.5" r="0.8" fill="currentColor"/>',
      '<circle cx="17" cy="19.5" r="0.8" fill="currentColor"/>'
    ].join(""),
    prism_hex: [
      '<polygon points="12 2.5 20 7.2 20 16.8 12 21.5 4 16.8 4 7.2"/>',
      '<polygon points="12 6.5 16.5 9.2 16.5 14.8 12 17.5 7.5 14.8 7.5 9.2"/>',
      '<path d="M12 2.5v4M20 7.2l-3.5 2M20 16.8l-3.5-2M12 21.5v-4M4 16.8l3.5-2M4 7.2l3.5 2"/>'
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

  // Separate from the public collection so totals and locked entries never reveal bonuses.
  const SECRET_LABEL = { en: "Secret", zh: "秘藏", ja: "秘蔵" };
  const MEMORY_LABEL = { en: "Memory", zh: "追忆", ja: "追憶" };
  const ULTIMATE_SERIES = ["rhythm", "vrchat", "touhou", "zombies"];
  const SECRET_SERIES = [...ULTIMATE_SERIES, "kitchen"];

  // Small index for offline terminal suggestions without loading recipe details.
  const ORIGINAL_KITCHEN_MENU = [
    { id: "tuna-pasta", noodles: true, title: {"en":"Japanese Garlic Soy Tuna Pasta","zh":"日式蒜香酱油金枪鱼意面","ja":"和風にんにく醤油ツナパスタ"} },
    { id: "pancakes", noodles: false, title: {"en":"Japanese Skillet Pancakes","zh":"日式松饼","ja":"ホットケーキ"} },
    { id: "oshiruko", noodles: false, title: {"en":"Oshiruko (Red Bean Mochi Soup)","zh":"日式红豆年糕汤","ja":"おしるこ"} },
    { id: "clam-miso", noodles: false, title: {"en":"Clam, Shimeji & Mochi Miso Soup","zh":"蛤蜊蟹味菇年糕味噌汤","ja":"あさりとぶなしめじのお餅入り味噌汁"} },
    { id: "yakisoba", noodles: true, title: {"en":"Festival-Style Garlic Pork Yakisoba","zh":"祭典风蒜香猪肉炒面","ja":"お祭り風にんにく豚肉焼きそば"} },
    { id: "naporitan", noodles: true, title: {"en":"Japanese Naporitan Pasta","zh":"日式拿坡里意面","ja":"ナポリタン"} },
    { id: "cheese-ham-pasta", noodles: true, title: {"en":"Creamy Cheese & Ham Pasta","zh":"芝士奶香火腿意面","ja":"チーズクリームハムパスタ"} },
    { id: "verona-mocha", noodles: false, title: {"en":"Verona Mocha","zh":"Verona Mocha 摩卡咖啡","ja":"ヴェローナ・モカ"} },
    { id: "yakitori", noodles: false, title: {"en":"Pan-Seared Yakitori (Shio / Tare)","zh":"盐味／照烧烧鸟","ja":"焼き鳥（塩／たれ）"} },
    { id: "gochujang-yakisoba", noodles: true, title: {"en":"Gochujang Pork Yakisoba","zh":"韩式辣酱炒面","ja":"コチュジャン焼きそば"} }
  ];
  const KITCHEN_MENU = [
    ...ORIGINAL_KITCHEN_MENU,
    { id: "honey-butter-scones", noodles: false, title: {"en":"Honey Butter Scones","zh":"蜂蜜黄油司康","ja":"はちみつバタースコーン"} },
    { id: "mini-crepes", noodles: false, title: {"en":"Mini Crêpes","zh":"法式迷你可丽饼","ja":"フレンチ風ミニクレープ"} },
    { id: "chocolate-pancake-bites", noodles: false, title: {"en":"Chocolate Pancake Bites","zh":"巧克力碎煎饼","ja":"チョコソースのひと口パンケーキ"} },
    { id: "honig-kaiserschmarrn", noodles: false, title: {"en":"Honey Caramel Kaiserschmarrn","zh":"蜂蜜焦糖皇帝煎饼","ja":"はちみつキャラメルのカイザーシュマーレン"} }
  ];
  const FESTIVAL_MENU = ["yakisoba", "yakitori"];
  function kitchenAwards(progress) {
    const ids = [];
    const seen = item => progress.recipes.includes(item.id);
    if (ORIGINAL_KITCHEN_MENU.every(seen)) ids.push("ghost_appetite");
    if (ORIGINAL_KITCHEN_MENU.filter(item => item.noodles).every(seen)) ids.push("noodle_master");
    if (FESTIVAL_MENU.every(id => progress.summerRecipes.includes(id))) ids.push("summer_stall");
    return ids;
  }
  const MEMORY_FRAGMENTS = [
    {
      id: "origin",
      page: "home",
      color: "#f5a9c7",
      lightColor: "#c4457b",
      label: { en: "Origin", zh: "初遇之忆", ja: "初遇の記憶" },
      quote: {
        en: "Through countless coincidences, you found your way here.",
        zh: "在无数次偶然之中，你来到了这里。",
        ja: "数えきれない偶然の果てに、あなたはここへ辿り着いた。"
      }
    },
    {
      id: "creation",
      page: "works",
      color: "#7ec8f2",
      lightColor: "#2575a8",
      label: { en: "Creation", zh: "创造之忆", ja: "創造の記憶" },
      quote: {
        en: "Some ideas only reveal how far they can go once you build them yourself.",
        zh: "有些想法，只有亲手实现之后，才知道它们能走多远。",
        ja: "いくつかの想いは、自分の手で形にして初めて、どこまで届くかを知ることができる。"
      }
    },
    {
      id: "melody",
      page: "play",
      color: "#c3a1ee",
      lightColor: "#7546b3",
      label: { en: "Melody", zh: "音律之忆", ja: "音律の記憶" },
      quote: {
        en: "Those melodies practiced over and over have long become part of my youth.",
        zh: "那些反复练习的旋律，早已成为青春的一部分。",
        ja: "何度も練習を重ねた旋律は、いつしか青春の一部になっていた。"
      }
    },
    {
      id: "journey",
      page: "angya",
      color: "#f0be6e",
      lightColor: "#a66d12",
      label: { en: "Journey", zh: "远行之忆", ja: "遠行の記憶" },
      quote: {
        en: "Some landscapes would never be met if you never set out.",
        zh: "有些风景，如果没有出发，就永远不会遇见。",
        ja: "旅立たなければ、決して出会うことのなかった景色がある。"
      }
    },
    {
      id: "time",
      page: "colophon",
      color: "#e2e0f7",
      lightColor: "#5e5a85",
      label: { en: "Time", zh: "岁月之忆", ja: "歳月の記憶" },
      quote: {
        en: "In the beginning, even this place was nothing more than a blank page.",
        zh: "最初的这里，也只是一张空白的网页。",
        ja: "最初、この場所もただ一枚の空白のページにすぎなかった。"
      }
    }
  ];
  const sample = "Only feels like nothing could be better…";
  const SECRETS = [

    // Rhythm
    {
      id: "xterfusion", series: "secret", secretSeries: "rhythm", icon: "pulse",
      title: { en: "X X XXX", zh: "X X XXX", ja: "X X XXX" },
      desc: {
        en: "Tap the Xterfusion rhythm on the avatar.",
        zh: "在头像上敲出 Xterfusion 的五拍。",
        ja: "アイコンで Xterfusion のリズムを5打刻む。"
      },
      flavor: { en: sample, zh: sample, ja: sample }
    },
    {
      id: "wysi", series: "secret", secretSeries: "rhythm", icon: "terminal",
      title: { en: "727", zh: "727", ja: "727" },
      desc: { en: "Enter 727 in the terminal.", zh: "在白玉楼终端输入 727。", ja: "白玉楼の端末で 727 と入力する。" },
      flavor: { en: "When you see it!", zh: "一旦看见，就到处都是了。", ja: "一度見たら、もうどこにでも見える。" }
    },
    {
      id: "grievous_lady", series: "secret", secretSeries: "rhythm", icon: "shattered_crystal",
      title: { en: "Grievous Lady", zh: "Grievous Lady", ja: "Grievous Lady" },
      desc: {
        en: "Trigger the Conflict anomaly in the terminal under Dark mode.",
        zh: "暗色模式下在白玉楼终端输入 anomaly。",
        ja: "ダークモードで白玉楼ターミナルに anomaly と入力する。"
      },
      flavor: {
        en: "At the end of your memories, you found her.",
        zh: "在记忆的尽头，你遇见了她。",
        ja: "記憶の果てで、あなたは彼女に出会った。"
      }
    },
    {
      id: "fracture_ray", series: "secret", secretSeries: "rhythm", icon: "prism_crystal",
      title: { en: "Fracture Ray", zh: "Fracture Ray", ja: "Fracture Ray" },
      desc: {
        en: "Trigger the Light anomaly in the terminal under Light mode.",
        zh: "亮色模式下在白玉楼终端输入 anomaly。",
        ja: "ライトモードで白玉楼ターミナルに anomaly と入力する。"
      },
      flavor: {
        en: "Even when shattered, the light still reaches the other shore.",
        zh: "即使支离破碎，光依然能够抵达彼岸。",
        ja: "砕け散っても、光はなお彼岸へと届く。"
      }
    },
    {
      id: "testify", series: "secret", secretSeries: "rhythm", icon: "dual_diamond",
      title: { en: "Testify", zh: "Testify", ja: "Testify" },
      desc: {
        en: "Unlock both Grievous Lady and Fracture Ray, then enter testify in the terminal.",
        zh: "集齐 Grievous Lady 与 Fracture Ray 后，在终端输入 testify。",
        ja: "Grievous Lady と Fracture Ray を解除後、ターミナルで testify と入力する。"
      },
      flavor: {
        en: "You witnessed the Light, and you witnessed the Conflict.",
        zh: "你见证了光，也见证了对立。",
        ja: "あなたは光を見届け、そして対立も見届けた。"
      }
    },
    {
      id: "last_moment", series: "secret", secretSeries: "rhythm", icon: "converging_crystal",
      title: { en: "Last | Moment", zh: "Last | Moment", ja: "Last | Moment" },
      desc: {
        en: "After unlocking Testify, finish Moonlit Steps, wait on the results screen, and choose Refuse Fate.",
        zh: "解锁 Testify 后，完成一局《Moonlit Steps》，在结算页静候并选择 Refuse Fate。",
        ja: "Testify を解除後、Moonlit Steps をクリアし、リザルト画面で待って Refuse Fate を選ぶ。"
      },
      flavor: {
        en: "Even if only for a fleeting moment, I still want to meet you once more.",
        zh: "即使只有一瞬，我也想再次与你相遇。",
        ja: "たとえ一瞬だけでも、もう一度あなたに会いたい。"
      }
    },
    {
      id: "last_eternity", series: "secret", secretSeries: "rhythm", icon: "fading_crystal",
      title: { en: "Last | Eternity", zh: "Last | Eternity", ja: "Last | Eternity" },
      desc: {
        en: "After unlocking Last | Moment, finish Moonlit Steps with 0 score and 71 Miss, wait past Refuse Fate, and choose Accept Arcaea.",
        zh: "解锁 Last | Moment 后，以 0 分、71 Miss 完成《Moonlit Steps》，静候 Refuse Fate 褪变并选择 Accept Arcaea。",
        ja: "Last | Moment を解除後、0 点・71 Miss で Moonlit Steps を終え、Refuse Fate が変わるのを待って Accept Arcaea を選ぶ。"
      },
      flavor: {
        en: "If time could stand still, let this moment become eternity.",
        zh: "如果时间能够停留，就让这一刻成为永恒。",
        ja: "もし時が止められるのなら、この瞬間を永遠にしてしまおう。"
      }
    },
    {
      id: "one_good", series: "secret", secretSeries: "rhythm", icon: "music",
      title: { en: "1 GOOD", zh: "1 GOOD", ja: "1 GOOD" },
      desc: {
        en: "Finish Moonlit Steps with 70 Perfect and 1 Good.",
        zh: "以 70 Perfect、1 Good 完成 Moonlit Steps。",
        ja: "Moonlit Steps を Perfect 70、Good 1 でクリア。"
      },
      flavor: { en: "So close. Just one note away.", zh: "差一点，真的就差一点。", ja: "あと一音。たった一音だけ。" }
    },
    {
      id: "max_minus_one", series: "secret", secretSeries: "rhythm", icon: "last_note",
      title: { en: "MAX -1", zh: "MAX -1", ja: "MAX -1" },
      desc: {
        en: "Perfect the first 70 notes of Moonlit Steps, then miss the very last one.",
        zh: "《Moonlit Steps》前 70 个音符全部 Perfect，最后一个 Miss。",
        ja: "Moonlit Steps の最初の 70 音をすべて Perfect にし、最後の 1 音だけ Miss する。"
      },
      flavor: {
        en: "So close. Truly, just that one last note.",
        zh: "就差那么一点点。真的，就那么一点点。",
        ja: "あとほんの少し。本当に、あと一音だけだったのに。"
      }
    },
    {
      id: "prism_kaleidoscope", series: "secret", secretSeries: "rhythm", icon: "prism_hex",
      title: { en: "PRiSM", zh: "PRiSM", ja: "PRiSM" },
      desc: {
        en: "Watch the kaleidoscope opening of Recollection of Hakugyokurou to the end.",
        zh: "完整观看一次《白玉楼的记忆》万花筒开场动画。",
        ja: "「白玉楼の記憶」の万華鏡オープニングを最後まで見届ける。"
      },
      flavor: {
        en: "Every beam of light carries a color of its own.",
        zh: "每一束光，都有属于自己的颜色。",
        ja: "すべての光に、それぞれの色がある。"
      }
    },

    // VRChat
    {
      id: "mirror_dweller", series: "secret", secretSeries: "vrchat", icon: "mirror",
      title: { en: "Mirror Dweller", zh: "Mirror Dweller", ja: "Mirror Dweller" },
      desc: {
        en: "Keep the home page avatar visible with no interaction for 5 minutes.",
        zh: "首页头像区域保持可见且无操作 5 分钟。",
        ja: "トップページのアバターを表示したまま 5 分間操作せずに過ごす。"
      },
      flavor: {
        en: "Another fulfilling day spent gazing into the mirror.",
        zh: "今天也在镜子前度过了充实的一天。",
        ja: "今日も鏡の前で充実した一日を過ごした。"
      }
    },
    {
      id: "youre_on_mute", series: "secret", secretSeries: "vrchat", icon: "mic_off",
      title: { en: "You're on mute", zh: "You're on mute", ja: "You're on mute" },
      desc: {
        en: "Try playing the home BGM repeatedly while muted.",
        zh: "静音状态下连续尝试播放首页 BGM。",
        ja: "ミュート状態でトップページの BGM 再生を繰り返し試みる。"
      },
      flavor: {
        en: "You talked for five minutes straight—none of us heard a word.",
        zh: "你刚才说了五分钟，我们什么都没听见。",
        ja: "さっき 5 分ずっと喋ってたけど、誰にも聞こえてなかったよ。"
      }
    },
    {
      id: "very_poor", series: "secret", secretSeries: "vrchat", icon: "gauge",
      title: { en: "Very Poor", zh: "Very Poor", ja: "Very Poor" },
      desc: {
        en: "Run performance in the terminal to trigger the hidden report.",
        zh: "在终端输入 performance，触发隐藏性能评级报告。",
        ja: "ターミナルで performance を入力し、隠しパフォーマンス評価を開く。"
      },
      flavor: {
        en: "But my avatar really does look great.",
        zh: "但是我的 Avatar 真的很好看。",
        ja: "でも、私のアバター本当にかわいいから。"
      }
    },
    {
      id: "just_one_more_world", series: "secret", secretSeries: "vrchat", icon: "portal",
      title: { en: "Just One More World", zh: "Just One More World", ja: "Just One More World" },
      desc: {
        en: "Use Random Prefecture 10 times in a row on the Angya map.",
        zh: "在行脚地图连续使用「随机一县」10 次。",
        ja: "全国行脚マップで「ランダム」を 10 回連続で使う。"
      },
      flavor: {
        en: "\"Just one more world,\" you said—two hours ago.",
        zh: "说好的最后一个图，已经是两个小时前的事了。",
        ja: "「あと 1 ワールドだけ」と言ってから、もう 2 時間経っている。"
      }
    },

    // Touhou
    {
      id: "saigyou_ayakashi", series: "secret", secretSeries: "touhou", icon: "butterfly",
      title: { en: "Saigyou Ayakashi", zh: "西行妖", ja: "西行妖" },
      desc: {
        en: "Trigger the sakura storm in Spring, Dark mode, with BGM playing.",
        zh: "春季主题、暗色模式且 BGM 播放中主动触发樱吹雪。",
        ja: "春テーマ・ダークモード・BGM 再生中に桜吹雪を発動させる。"
      },
      flavor: {
        en: "May I rest beneath the blossoms in spring, under that second-month full moon.",
        zh: "愿春死于花下，于那如月的望月之时。",
        ja: "願はくは花の下にて春死なん その如月の望月のころ。"
      }
    },
    {
      id: "spring_snow_incident", series: "secret", secretSeries: "touhou", icon: "thaw",
      title: { en: "Spring Snow Incident", zh: "春雪异变", ja: "春雪異変" },
      desc: {
        en: "Switch the seasonal theme directly from Winter to Spring.",
        zh: "从冬季主题直接切换至春季主题。",
        ja: "冬テーマから直接春テーマへ切り替える。"
      },
      flavor: {
        en: "Who quietly stole away the spring?",
        zh: "春天被谁偷偷拿走了？",
        ja: "春は一体、誰にさらわれてしまったのだろう？"
      }
    },
    {
      id: "imperishable_night", series: "secret", secretSeries: "touhou", icon: "crescent_bgm",
      title: { en: "Imperishable Night", zh: "永夜抄", ja: "永夜抄" },
      desc: {
        en: "Play BGM in Dark mode after midnight (00:00–05:00 local time).",
        zh: "午夜后开启暗色模式并播放首页 BGM。",
        ja: "深夜（0:00〜5:00）にダークモードで BGM を再生する。"
      },
      flavor: {
        en: "Tonight, the moon has no intention of setting.",
        zh: "今夜，月亮似乎不打算落下。",
        ja: "今宵、月は沈む気がないらしい。"
      }
    },
    {
      id: "perfect_cherry_blossom", series: "secret", secretSeries: "touhou", icon: "sakura_crown",
      title: { en: "Perfect Cherry Blossom", zh: "Perfect Cherry Blossom", ja: "Perfect Cherry Blossom" },
      desc: {
        en: "Achieve All Perfect in Moonlit Steps under the Spring theme.",
        zh: "在春季主题下完成《Moonlit Steps》All Perfect。",
        ja: "春テーマのまま Moonlit Steps で All Perfect を達成する。"
      },
      flavor: {
        en: "Every note bloomed in full beneath the drifting spring petals.",
        zh: "漫天春樱之下，每一枚音符都恰如其分地绽放。",
        ja: "舞い散る春桜のもと、すべての音符が完璧に咲き誇った。"
      }
    },
    {
      id: "yesterday_hakugyokurou", series: "secret", secretSeries: "touhou", icon: "rewind_bloom",
      title: { zh: "昨日的白玉楼", en: "Yesterday’s Hakugyokurou", ja: "昨日の白玉楼" },
      desc: { zh: "穿过异象，找到了白玉楼最初的模样。", en: "Followed the anomaly to the original home.", ja: "異象をくぐり、かつての白玉楼にたどり着いた。" },
      flavor: { zh: "时间不会倒流，但有人悄悄保存了那一天。", en: "Time won’t turn back. But someone quietly kept that day alive.", ja: "時は戻らない。けれど、誰かがあの日をそっと残してくれた。" }
    },
    {
      id: "tadaima", series: "secret", secretSeries: "touhou", ultimateExcluded: true, icon: "hourglass",
      title: { zh: "ただいま", en: "I’m Home", ja: "ただいま" },
      desc: { zh: "从昨日的白玉楼回到了今天。", en: "Returned to today from yesterday’s garden.", ja: "昨日の白玉楼から、今日に帰ってきた。" },
      flavor: { zh: "绕了一圈，还是回到了这里。欢迎回来。", en: "All that way, and here you are again. Welcome home.", ja: "遠回りして、またここへ。おかえりなさい。" }
    },
    {
      id: "other_side_moon", series: "secret", secretSeries: "touhou", icon: "lunar_orbit",
      title: { en: "向こう側の月", zh: "向こう側の月", ja: "向こう側の月" },
      desc: {
        en: "Observe today's moon on the homepage, then rotate the Moon of First Encounter in Almanac to see its far side.",
        zh: "在首页查看今日月相，并在岁时记中转动「初遇之月」，望见月之背面。",
        ja: "トップで今日の月相を眺め、歳時記の「初訪問の月」を回して月の裏側を見つける。"
      },
      flavor: {
        en: "Even in different worlds, perhaps we still gaze upon the same moon.",
        zh: "即使身处不同的世界，我们所仰望的，或许仍是同一轮月亮。",
        ja: "たとえ違う世界にいても、見上げる月はきっと同じ。"
      }
    },

    {
      id: "nullified", series: "secret", secretSeries: "rhythm", ultimateExcluded: true, icon: "lunar_orbit",
      title: { en: "Nullified", zh: "Nullified", ja: "Nullified" },
      desc: { en: "Type neweye in the terminal.", zh: "在终端输入 neweye。", ja: "端末で neweye と入力する。" },
      flavor: { en: "The Nullified was already waiting in the room.", zh: "房间里，The Nullified 早已在等你。", ja: "部屋ではすでに The Nullified が待っていた。" }
    },
    {
      id: "no_rewind", series: "secret", secretSeries: "rhythm", ultimateExcluded: true, icon: "hourglass",
      title: { en: "Time Won’t Turn Back", zh: "时间不会倒流", ja: "刻まれた時は戻らない" },
      desc: { en: "Type neweye again after Nullified.", zh: "解锁 Nullified 后，再次输入 neweye。", ja: "Nullified 解放後、もう一度 neweye と入力する。" },
      flavor: { en: "The room code is the same. The moment is gone.", zh: "房间码没有变。那一刻却已留在了过去。", ja: "ルームコードは同じ。あの瞬間はもう過去に。" }
    },

    // Kitchen
    {
      id: "ghost_appetite", series: "secret", secretSeries: "kitchen", icon: "butterfly",
      title: { en: "亡霊令嬢の食欲", zh: "亡霊令嬢の食欲", ja: "亡霊令嬢の食欲" },
      desc: { en: "Open the ten original recipes.", zh: "查看厨房最初的十道食谱。", ja: "最初のレシピ十品をすべて開く。" },
      flavor: { en: "Only the menu cover remains.", zh: "菜单只剩封面了。", ja: "お品書きは表紙だけになった。" }
    },
    {
      id: "noodle_master", series: "secret", secretSeries: "kitchen", icon: "wind",
      title: { en: "麺類制覇", zh: "麺類制覇", ja: "麺類制覇" },
      desc: { en: "Explore all five original noodle dishes.", zh: "翻过五道面食的食谱。", ja: "最初の麺料理五品をすべて開く。" },
      flavor: { en: "Still torn between pasta and yakisoba.", zh: "今天也没能在意面和炒面之间做出选择。", ja: "今日もパスタと焼きそばで迷う。" }
    },
    {
      id: "summer_stall", series: "secret", secretSeries: "kitchen", icon: "lantern",
      title: { en: "夏祭り", zh: "夏祭り", ja: "夏祭り" },
      desc: { en: "Open festival yakisoba and yakitori in the summer theme.", zh: "夏季主题下查看祭典炒面和烧鸟。", ja: "夏のテーマで屋台の焼きそばと焼き鳥を開く。" },
      flavor: { en: "My hands were full before the first firework.", zh: "烟花还没响，手里已经拿满了。", ja: "花火が上がる前に、両手がふさがった。" }
    },
    {
      id: "snow_zenzai", series: "secret", secretSeries: "kitchen", icon: "snowflake",
      title: { en: "雪見ぜんざい", zh: "雪見ぜんざい", ja: "雪見ぜんざい" },
      desc: { en: "Open oshiruko in the winter theme.", zh: "冬季主题下查看红豆年糕汤。", ja: "冬のテーマでおしるこを開く。" },
      flavor: { en: "Warm bowl in hand, waiting for snow.", zh: "捧着碗，等第一片雪。", ja: "お椀を抱えて初雪を待つ。" }
    },
    {
      id: "coffee_break", series: "secret", secretSeries: "kitchen", icon: "hourglass",
      title: { en: "Coffee Break", zh: "Coffee Break", ja: "Coffee Break" },
      desc: { en: "Open Verona Mocha between 3 and 4 pm local time.", zh: "当地时间下午三点到四点之间查看 Verona Mocha。", ja: "現地時間の15時台に Verona Mocha を開く。" },
      flavor: { en: "Minimize the editor for a while.", zh: "先把编辑器最小化吧。", ja: "少しだけエディタを閉じよう。" }
    },
    {
      id: "midnight_diner", series: "secret", secretSeries: "kitchen", icon: "moon",
      title: { en: "深夜食堂", zh: "深夜食堂", ja: "深夜食堂" },
      desc: { en: "Open a recipe from midnight to before 4 am local time.", zh: "当地时间零点至凌晨四点前查看食谱。", ja: "現地時間の午前0時から4時前にレシピを開く。" },
      flavor: { en: "Hungry at this hour too?", zh: "这么晚了，你也饿了吗？", ja: "こんな時間に、お腹すいたの？" }
    },
    {
      id: "empty_fridge", series: "secret", secretSeries: "kitchen", icon: "terminal",
      title: { en: "空っぽの冷蔵庫", zh: "空っぽの冷蔵庫", ja: "空っぽの冷蔵庫" },
      desc: { en: "Type hungry in the terminal.", zh: "在终端输入 hungry。", ja: "端末で hungry と入力する。" },
      flavor: { en: "Another grocery run for Youmu.", zh: "妖梦又要出门采购了。", ja: "妖夢はまた買い出しへ。" }
    },
    {
      id: "indecisive", series: "secret", secretSeries: "kitchen", icon: "cycle",
      title: { en: "優柔不断", zh: "優柔不断", ja: "優柔不断" },
      desc: { en: "Roll ten suggestions on one page without opening a recipe.", zh: "在同一页连续随机推荐十次，期间不打开食谱。", ja: "同じページでレシピを開かず、おすすめを10回引く。" },
      flavor: { en: "Let’s go with the first one.", zh: "还是第一道吧。", ja: "やっぱり最初のにしよう。" }
    },

    // COD Zombies
    {
      id: "cycle_continues", series: "secret", secretSeries: "zombies", icon: "cycle",
      title: { en: "The Cycle Continues", zh: "The Cycle Continues", ja: "The Cycle Continues" },
      desc: {
        en: "Shift the seasons in sequence: Summer → Autumn → Spring → Winter.",
        zh: "按「夏 → 秋 → 春 → 冬」顺序切换四季主题。",
        ja: "夏 → 秋 → 春 → 冬の順に季節を切り替える。"
      },
      flavor: {
        en: "The seasons turn. Haven't we been here before?",
        zh: "四季轮转。我们是不是曾经来过这里？",
        ja: "季節は巡る。私たちは前にもここにいたのではないか？"
      }
    },
    {
      id: "bus_route_b", series: "secret", secretSeries: "zombies", icon: "bus",
      title: { en: "Bus Route B", zh: "Bus Route B", ja: "Bus Route B" },
      desc: {
        en: "Tour the site in hidden reverse order: Colophon → Angya → Play → Works → Home.",
        zh: "按隐藏逆向路线环游全站：Colophon → Angya → Play → Works → 首页。",
        ja: "隠された逆順ルートで全ページを巡る：Colophon → Angya → Play → Works → ホーム。"
      },
      flavor: {
        en: "All those years searching for Route B—and the final stop was Hakugyokurou.",
        zh: "找了这么多年的 B 线，终点居然是白玉楼。",
        ja: "何年も探し続けたルート B の終点は、まさかの白玉楼だった。"
      }
    },
    {
      id: "element_115", series: "secret", secretSeries: "zombies", icon: "meteor",
      title: { en: "Element 115", zh: "Element 115", ja: "Element 115" },
      desc: {
        en: "Find all three hidden meteorite shards across the site.",
        zh: "找齐三个页面中的隐藏陨石碎片。",
        ja: "3 つのページに隠された隕石のかけらをすべて見つける。"
      },
      flavor: {
        en: "Suddenly, the spirits of the Netherworld have another explanation.",
        zh: "冥界的亡灵，似乎有了另一种解释。",
        ja: "冥界の亡霊たちにも、別の説明がつきそうだ。"
      }
    },
    {
      id: "the_kronorium", series: "secret", secretSeries: "zombies", icon: "book",
      title: { en: "The Kronorium", zh: "The Kronorium", ja: "The Kronorium" },
      desc: {
        en: "Enter kronorium in the terminal to open the special changelog.",
        zh: "在终端输入 kronorium 打开特殊更新日志。",
        ja: "ターミナルで kronorium を入力し、特別な更新履歴を開く。"
      },
      flavor: {
        en: "A tome recording past and future—why is it full of changelogs?",
        zh: "一本记载过去与未来的书，里面怎么全是更新日志？",
        ja: "過去と未来を記す書物——中身が全部更新履歴なのはなぜ？"
      }
    },

    // Memory (independent from regular 20 and UUZ 4-series)
    {
      id: "recollection_hakugyokurou",
      series: "secret",
      secretSeries: "memory",
      memorySpecial: true,
      icon: "memory_moon",
      title: {
        en: "Recollection of Hakugyokurou",
        zh: "白玉楼的记忆",
        ja: "白玉楼の記憶"
      },
      desc: {
        en: "Gather all five fragments of memory and read the letter to the end.",
        zh: "收集全部五片记忆碎片，并读完白玉楼的来信。",
        ja: "五つの記憶のかけらをすべて集め、手紙を最後まで読む。"
      },
      flavor: {
        en: "Thank you for taking the time to know the person on the other side of the screen.",
        zh: "谢谢你愿意花时间，了解屏幕另一端的我。",
        ja: "画面の向こう側にいる私を知ろうとしてくれて、ありがとう。"
      }
    },

    // Ultimate
    {
      id: "uuz", series: "secret", secretSeries: "ultimate", ultimate: true, icon: "uuz_star",
      title: { en: "UUZ", zh: "UUZ", ja: "UUZ" },
      desc: {
        en: "Unlock at least three secrets in each of the four hidden series.",
        zh: "四个秘藏系列各解锁至少三个秘藏。",
        ja: "四つの秘蔵シリーズそれぞれで 3 つ以上の秘蔵を解除する。"
      },
      flavor: {
        en: "Rhythm games, Gensokyo, virtual worlds, and an endless cycle.\nLooks like we share quite a few favorite things.\nWant to play together sometime?",
        zh: "音游、幻想乡、虚拟世界，还有无尽的轮回。\n看来，我们有不少共同爱好。\n下次要一起玩吗？",
        ja: "音ゲー、幻想郷、バーチャルの世界、そして終わらない輪廻。\nどうやら私たち、好きなものがずいぶん似ているみたい。\n今度、一緒に遊びませんか？"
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
      previewLabel: "Preview",
      previewNote: "Local preview only. No unlocks are saved. Refresh to see your progress.",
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
      termHidden: "????? (Hidden)",
      secretsSection: "Secrets",
      shardFound: (n) => `Element 115 shard resonated (${n}/3)`,
      shardLabel: "Glowing meteorite shard",
      memorySection: "Fragments of Memory",
      memoryScattered: "Some memories still lie scattered somewhere in the courtyard.",
      memoryComplete: "All memories have been restored.",
      memorySixthLabel: "Encounter",
      memorySixthQuote: "It is the day you arrived here.",
      memoryBadgeComplete: "Complete",
      memoryReadAgain: "Read letter again →",
      memoryCrystalLabel: "Floating fragment of memory"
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
      previewLabel: "站长预览",
      previewNote: "仅在本页预览全部成就，不写入解锁记录。刷新后恢复真实进度。",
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
      termHidden: "?????（隐藏成就）",
      secretsSection: "秘藏 · Secrets",
      shardFound: (n) => `发现 115 号元素陨石碎片 (${n}/3)`,
      shardLabel: "微光陨石碎片",
      memorySection: "记忆碎片 · Fragments of Memory",
      memoryScattered: "有些记忆，仍散落在庭院的某处。",
      memoryComplete: "记忆已经完整。",
      memorySixthLabel: "相遇之忆",
      memorySixthQuote: "那便是，你来到这里的这一天。",
      memoryBadgeComplete: "记忆完整",
      memoryReadAgain: "重读来信 →",
      memoryCrystalLabel: "漂浮的记忆碎片"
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
      previewLabel: "管理者プレビュー",
      previewNote: "全実績のプレビューです。解除記録は保存されません。再読み込みで元の表示に戻ります。",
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
      termHidden: "?????（隠し実績）",
      secretsSection: "秘蔵 · Secrets",
      shardFound: (n) => `エレメント 115 の欠片が共鳴した (${n}/3)`,
      shardLabel: "微かに光る隕石のかけら",
      memorySection: "記憶のかけら · Fragments of Memory",
      memoryScattered: "いくつかの記憶が、まだ庭園のどこかに散らばっている。",
      memoryComplete: "すべての記憶が揃った。",
      memorySixthLabel: "出会いの記憶",
      memorySixthQuote: "それは、あなたがここへ訪れた今日という日。",
      memoryBadgeComplete: "記憶完結",
      memoryReadAgain: "手紙を読み返す →",
      memoryCrystalLabel: "宙に漂う記憶のかけら"
    }
  };

  const payload = {
    HIDDEN_COLOR,
    DEFAULT_VISITED_PREFECTURES,
    SERIES,
    RARITIES,
    ICONS,
    ACHIEVEMENTS,
    SECRETS,
    pickRecipe: () => KITCHEN_MENU[Math.floor(Math.random() * KITCHEN_MENU.length)],
    SECRET_SERIES, ULTIMATE_SERIES, KITCHEN_MENU, FESTIVAL_MENU, kitchenAwards,
    SECRET_LABEL,
    MEMORY_LABEL,
    MEMORY_FRAGMENTS,
    UI_COPY
  };

  if (rootScope && typeof rootScope === "object") {
    rootScope.ACHIEVEMENTS_DATA = payload;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = payload;
  }
})(typeof window !== "undefined" ? window : globalThis);
