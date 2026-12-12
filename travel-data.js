// ============================================================================
// Nationwide Pilgrimage (全国行脚) Data for saigyouji.me/travel.html
// Edit `visited` below: add or remove prefecture codes (1..47) and photos.
// ============================================================================

window.TRAVEL_DATA = {
  // All 47 Japanese Prefectures (ISO / JIS X 0401 codes 1..47)
  prefectures: {
    1:  { en: "Hokkaido",  zh: "北海道",   ja: "北海道" },
    2:  { en: "Aomori",    zh: "青森县",   ja: "青森県" },
    3:  { en: "Iwate",     zh: "岩手县",   ja: "岩手県" },
    4:  { en: "Miyagi",    zh: "宫城县",   ja: "宮城県" },
    5:  { en: "Akita",     zh: "秋田县",   ja: "秋田県" },
    6:  { en: "Yamagata",  zh: "山形县",   ja: "山形県" },
    7:  { en: "Fukushima", zh: "福岛县",   ja: "福島県" },
    8:  { en: "Ibaraki",   zh: "茨城县",   ja: "茨城県" },
    9:  { en: "Tochigi",   zh: "栃木县",   ja: "栃木県" },
    10: { en: "Gunma",     zh: "群马县",   ja: "群馬県" },
    11: { en: "Saitama",   zh: "埼玉县",   ja: "埼玉県" },
    12: { en: "Chiba",     zh: "千叶县",   ja: "千葉県" },
    13: { en: "Tokyo",     zh: "东京都",   ja: "東京都" },
    14: { en: "Kanagawa",  zh: "神奈川县", ja: "神奈川県" },
    15: { en: "Niigata",   zh: "新泻县",   ja: "新潟県" },
    16: { en: "Toyama",    zh: "富山县",   ja: "富山県" },
    17: { en: "Ishikawa",  zh: "石川县",   ja: "石川県" },
    18: { en: "Fukui",     zh: "福井县",   ja: "福井県" },
    19: { en: "Yamanashi", zh: "山梨县",   ja: "山梨県" },
    20: { en: "Nagano",    zh: "长野县",   ja: "長野県" },
    21: { en: "Gifu",      zh: "岐阜县",   ja: "岐阜県" },
    22: { en: "Shizuoka",  zh: "静冈县",   ja: "静岡県" },
    23: { en: "Aichi",     zh: "爱知县",   ja: "愛知県" },
    24: { en: "Mie",       zh: "三重县",   ja: "三重県" },
    25: { en: "Shiga",     zh: "滋贺县",   ja: "滋賀県" },
    26: { en: "Kyoto",     zh: "京都府",   ja: "京都府" },
    27: { en: "Osaka",     zh: "大阪府",   ja: "大阪府" },
    28: { en: "Hyogo",     zh: "兵库县",   ja: "兵庫県" },
    29: { en: "Nara",      zh: "奈良县",   ja: "奈良県" },
    30: { en: "Wakayama",  zh: "和歌山县", ja: "和歌山県" },
    31: { en: "Tottori",   zh: "鸟取县",   ja: "鳥取県" },
    32: { en: "Shimane",   zh: "岛根县",   ja: "島根県" },
    33: { en: "Okayama",   zh: "冈山县",   ja: "岡山県" },
    34: { en: "Hiroshima", zh: "广岛县",   ja: "広島県" },
    35: { en: "Yamaguchi", zh: "山口县",   ja: "山口県" },
    36: { en: "Tokushima", zh: "德岛县",   ja: "徳島県" },
    37: { en: "Kagawa",    zh: "香川县",   ja: "香川県" },
    38: { en: "Ehime",     zh: "爱媛县",   ja: "愛媛県" },
    39: { en: "Kochi",     zh: "高知县",   ja: "高知県" },
    40: { en: "Fukuoka",   zh: "福冈县",   ja: "福岡県" },
    41: { en: "Saga",      zh: "佐贺县",   ja: "佐賀県" },
    42: { en: "Nagasaki",  zh: "长崎县",   ja: "長崎県" },
    43: { en: "Kumamoto",  zh: "熊本县",   ja: "熊本県" },
    44: { en: "Oita",      zh: "大分县",   ja: "大分県" },
    45: { en: "Miyazaki",  zh: "宫崎县",   ja: "宮崎県" },
    46: { en: "Kagoshima", zh: "鹿儿岛县", ja: "鹿児島県" },
    47: { en: "Okinawa",   zh: "冲绳县",   ja: "沖縄県" }
  },

  // Visited prefectures (14 / 47) — add photo paths inside each `photos` array anytime
  visited: {
    7: {
      date: "Koriyama · Aizuwakamatsu",
      note: {
        en: "Visited: Koriyama, Aizuwakamatsu.",
        zh: "足迹：郡山、会津若松。",
        ja: "訪問先：郡山・会津若松。"
      },
      photos: []
    },
    13: {
      date: "Tokyo",
      note: {
        en: "Visited: Tokyo.",
        zh: "足迹：东京。",
        ja: "訪問先：東京。"
      },
      photos: []
    },
    14: {
      date: "Yokosuka · Kamakura · Yokohama",
      note: {
        en: "Visited: Yokosuka, Kamakura, Yokohama.",
        zh: "足迹：横须贺、镰仓、横滨。",
        ja: "訪問先：横須賀・鎌倉・横浜。"
      },
      photos: []
    },
    15: {
      date: "Itoigawa",
      note: {
        en: "Visited: Itoigawa.",
        zh: "足迹：丝鱼川。",
        ja: "訪問先：糸魚川。"
      },
      photos: []
    },
    16: {
      date: "Toyama",
      note: {
        en: "Visited: Toyama.",
        zh: "足迹：富山。",
        ja: "訪問先：富山。"
      },
      photos: []
    },
    17: {
      date: "Kanazawa",
      note: {
        en: "Visited: Kanazawa.",
        zh: "足迹：金泽。",
        ja: "訪問先：金沢。"
      },
      photos: []
    },
    18: {
      date: "Fukui · Tsuruga",
      note: {
        en: "Visited: Fukui, Tsuruga.",
        zh: "足迹：福井、敦贺。",
        ja: "訪問先：福井・敦賀。"
      },
      photos: []
    },
    20: {
      date: "Nagano · Suwa",
      note: {
        en: "Visited: Nagano, Suwa.",
        zh: "足迹：长野、诹访。",
        ja: "訪問先：長野・諏訪。"
      },
      photos: []
    },
    25: {
      date: "Omihachiman",
      note: {
        en: "Visited: Omihachiman.",
        zh: "足迹：近江八幡。",
        ja: "訪問先：近江八幡。"
      },
      photos: []
    },
    26: {
      date: "Kyoto · Uji",
      note: {
        en: "Visited: Kyoto, Uji.",
        zh: "足迹：京都、宇治。",
        ja: "訪問先：京都・宇治。"
      },
      photos: []
    },
    27: {
      date: "Osaka",
      note: {
        en: "Visited: Osaka.",
        zh: "足迹：大阪。",
        ja: "訪問先：大阪。"
      },
      photos: []
    },
    28: {
      date: "Kobe",
      note: {
        en: "Visited: Kobe.",
        zh: "足迹：神户。",
        ja: "訪問先：神戸。"
      },
      photos: []
    },
    29: {
      date: "Nara",
      note: {
        en: "Visited: Nara.",
        zh: "足迹：奈良。",
        ja: "訪問先：奈良。"
      },
      photos: []
    },
    37: {
      date: "Takamatsu · Naoshima · Ogijima",
      note: {
        en: "Visited: Takamatsu, Naoshima, Ogijima (Summer Pockets pilgrimage!).",
        zh: "足迹：高松、直岛、男木岛（Summer Pockets 圣地巡礼！）。",
        ja: "訪問先：高松・直島・男木島（Summer Pockets 聖地巡礼！）。"
      },
      photos: []
    }
  },

  i18n: {
    en: {
      siteTitle: "Angya Map · Hakugyokurou",
      navHome: "Home",
      navTravel: "Angya",
      eyebrow: "NATIONWIDE ANGYA · JAPAN 47",
      title: "Travel & Pilgrimage Map",
      subtitle: "Gold regions mark prefectures visited. Click any region to inspect notes and photo albums.",
      progressLabel: "PREFECTURES CLEARED",
      visitedBadge: "CLEARED",
      unvisitedBadge: "NOT YET",
      selectPrompt: "Click a prefecture on the map to view its memory card and photo collection.",
      noPhotosVisited: "Visited! Drop photos into assets/travel/ and list them in travel-data.js to build this album.",
      noPhotosUnvisited: "Not visited yet — waiting for a future trip!",
      visitedListTitle: "Cleared Regions",
      regionsTitle: "Regional Progress",
      legendVisited: "Visited",
      legendSelected: "Selected",
      legendUnvisited: "Unvisited"
    },
    zh: {
      siteTitle: "全国行脚 · 幽幽子的白玉楼",
      navHome: "主页",
      navTravel: "全国行脚",
      eyebrow: "NATIONWIDE ANGYA · 日本 47 都道府县",
      title: "全国行脚地图",
      subtitle: "亮金色区域代表已去过的都道府县，点击地图上的任意地区即可查看打卡记录与照片合集。",
      progressLabel: "行脚进度",
      visitedBadge: "已行脚",
      unvisitedBadge: "未踏足",
      selectPrompt: "点击地图上的任意都道府县，查看当地的打卡小记与照片合集。",
      noPhotosVisited: "已点亮该地区！以后把旅行照片放进 assets/travel/ 并在 travel-data.js 里填入路径即可展示合集。",
      noPhotosUnvisited: "尚未踏足此地——留待下一次出发！",
      visitedListTitle: "已点亮地区",
      regionsTitle: "各区域行脚进度",
      legendVisited: "已去过",
      legendSelected: "当前选中",
      legendUnvisited: "未去过"
    },
    ja: {
      siteTitle: "全国行脚 · 幽々子の白玉楼",
      navHome: "ホーム",
      navTravel: "全国行脚",
      eyebrow: "NATIONWIDE ANGYA · 47 都道府県",
      title: "全国行脚マップ",
      subtitle: "ゴールドに光るエリアが訪問済みの都道府県です。クリックすると記録や写真アルバムが表示されます。",
      progressLabel: "行脚達成度",
      visitedBadge: "行脚済",
      unvisitedBadge: "未訪問",
      selectPrompt: "地図上の都道府県をクリックすると、記録と写真アルバムが表示されます。",
      noPhotosVisited: "訪問済み！assets/travel/ に写真を入れて travel-data.js に追記するとアルバムが表示されます。",
      noPhotosUnvisited: "まだ未訪問のエリア——次の旅のお楽しみ！",
      visitedListTitle: "訪問済みエリア",
      regionsTitle: "エリア別達成度",
      legendVisited: "訪問済",
      legendSelected: "選択中",
      legendUnvisited: "未訪問"
    }
  }
};
