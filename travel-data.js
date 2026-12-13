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

  // Visited prefectures (14 / 47) — feel free to edit notes or add photo paths anytime
  visited: {
    7: {
      date: "Koriyama · Aizuwakamatsu",
      note: {
        en: "Quiet castle-town streets of Aizu and everyday evenings in Koriyama—a peaceful Tohoku home base surrounded by mountains.",
        zh: "会津若松安静的城下町街道，和郡山熟悉的日常黄昏——群山环抱的东北据点。",
        ja: "会津若松の静かな城下町と、郡山の見慣れた夕暮れ。山々に囲まれた落ち着いた東北の拠点。"
      },
      photos: []
    },
    13: {
      date: "Tokyo",
      note: {
        en: "Electric nights, arcade lights, specialty coffee corners, and endless streets worth wandering with a camera.",
        zh: "霓虹夜色、机厅灯光、转角的精品咖啡馆，以及背着相机怎么逛都逛不完的街道。",
        ja: "ネオンの夜、ゲーセンの明かり、ふと立ち寄る珈琲店。カメラ片手に何度歩いても飽きない街。"
      },
      photos: []
    },
    14: {
      date: "Yokosuka · Kamakura · Yokohama",
      note: {
        en: "Harbor breezes in Yokohama, seaside tracks in Kamakura, and the distinct coastal atmosphere of Yokosuka.",
        zh: "横滨港的晚风、镰仓沿着海岸线行驶的电车，以及横须贺独有的海港气息。",
        ja: "横浜港の潮風、鎌倉の海沿いの線路、そして横須賀ならではの港町の空気。"
      },
      photos: []
    },
    15: {
      date: "Itoigawa",
      note: {
        en: "Where the Sea of Japan meets the northern Alps—stopped by Itoigawa along the Hokuriku journey for the coastal horizon.",
        zh: "日本海与北阿尔卑斯山脉交汇的地方，沿着北陆一路经过丝鱼川，吹了吹海边的风。",
        ja: "日本海と北アルプスが交わる糸魚川。北陸の旅の途中で眺めた広い水平線が印象的。"
      },
      photos: []
    },
    16: {
      date: "Toyama",
      note: {
        en: "Crisp northern air, quiet trams gliding through town, and distant snow-dusted peaks framing the skyline.",
        zh: "清冽的北陆空气、安静滑过街头的有轨电车，抬头便能望见远方的立山连峰。",
        ja: "澄んだ空気と街を走る路面電車。ふと見上げると遠くに連なる山並みが美しい街。"
      },
      photos: []
    },
    17: {
      date: "Kanazawa",
      note: {
        en: "Traditional teahouse alleys, tranquil gardens, and soft rain-washed streets that feel made for slow photography.",
        zh: "茶屋街的木格窗、静谧的庭园与细雨洗过的石板路，每走几步都想按下快门。",
        ja: "茶屋街の格子戸、静かな庭園、雨上がりの石畳。ゆっくり写真を撮りたくなる上品な古都。"
      },
      photos: []
    },
    18: {
      date: "Fukui · Tsuruga",
      note: {
        en: "Explored Fukui and the historic port town of Tsuruga—unhurried coastal views and calm rail-junction vibes.",
        zh: "走过福井与港口小城敦贺，节奏不紧不慢，带着北陆海港独有的安静氛围。",
        ja: "福井と歴史ある港町・敦賀を巡った旅。海辺の落ち着いた雰囲気とゆったりした時間が心地よい。"
      },
      photos: []
    },
    20: {
      date: "Nagano · Suwa",
      note: {
        en: "Highland breeze around Lake Suwa and the shrines of Nagano—a must-visit pilgrimage stop for any Touhou fan.",
        zh: "长野的高原清风与诹访湖畔的神社——东方爱好者无论如何都要亲自走一趟的圣地。",
        ja: "長野の爽やかな風と諏訪湖畔の神社。東方ファンなら一度は訪れたい特別な場所。"
      },
      photos: []
    },
    25: {
      date: "Omihachiman",
      note: {
        en: "Strolled along the willow-lined canals and old merchant streets of Omihachiman beside Lake Biwa.",
        zh: "在琵琶湖畔的近江八幡沿着水乡河道与古街慢步，安静得像时间慢了半拍。",
        ja: "琵琶湖のほとり、近江八幡の水郷と古い町並みを散策。時間がゆっくり流れる穏やかな風景。"
      },
      photos: []
    },
    26: {
      date: "Kyoto · Uji",
      note: {
        en: "Evening light over Kyoto's shrines and the gentle scent of matcha drifting along the riverbanks of Uji.",
        zh: "京都古寺的暮色余晖，还有宇治川畔随风飘来的淡淡抹茶香。",
        ja: "京都の夕暮れに染まる寺社と、宇治川沿いに漂うほのかな抹茶の香り。"
      },
      photos: []
    },
    27: {
      date: "Osaka",
      note: {
        en: "Lively night streets, late-night comfort food, and unmistakable Kansai energy after sunset.",
        zh: "越夜越热闹的街头灯火、让人停不下来的关西美食，以及扑面而来的烟火气。",
        ja: "夜になるほど賑わう街明かりと美味しいグルメ、エネルギーに満ちた大阪の夜。"
      },
      photos: []
    },
    28: {
      date: "Kobe",
      note: {
        en: "Harbor lights reflecting on the water, hillside cafés, and a relaxed port-city walk in Kobe.",
        zh: "港湾水面映出的城市灯火、半山腰的咖啡香气，在神户来一场松弛的海港散步。",
        ja: "水面に映る港の夜景と坂道のカフェ。異国情緒あふれる神戸の海辺をのんびり散策。"
      },
      photos: []
    },
    29: {
      date: "Nara",
      note: {
        en: "Ancient cedar paths, quiet temple eaves, and unhurried afternoon sunlight shared with wandering deer.",
        zh: "参天古杉间的幽静步道、千年寺社的飞檐，和午后阳光里悠闲漫步的小鹿。",
        ja: "古木が並ぶ静かな参道と大きな寺社、午後の木漏れ日の中でのんびり過ごす鹿たち。"
      },
      photos: []
    },
    37: {
      date: "Takamatsu · Naoshima · Ogijima",
      note: {
        en: "Ferries across the Seto Inland Sea from Takamatsu to Naoshima and Ogijima—chasing that unforgettable Summer Pockets radiance.",
        zh: "从高松乘渡轮跨过濑户内海登上直岛与男木岛——追寻那份《Summer Pockets》里未曾忘却的夏日眩目。",
        ja: "高松からフェリーで瀬戸内海を渡り、直島と男木島へ。忘れられない『Summer Pockets』の眩しさを追いかけて。"
      },
      photos: []
    }
  },

  i18n: {
    en: {
      siteTitle: "Angya Map · Hakugyokurou",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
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
      legendUnvisited: "Unvisited",
      shareBtn: "Share Card",
      shareModalTitle: "Generate Share Card",
      shareDark: "Midnight",
      shareLight: "Spring",
      shareDownload: "Download PNG",
      shareNative: "Share Image",
      shareDownloaded: "Saved PNG card",
      shareShared: "Shared image"
    },
    zh: {
      siteTitle: "全国行脚 · 幽幽子的白玉楼",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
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
      legendUnvisited: "未去过",
      shareBtn: "生成分享图",
      shareModalTitle: "生成全国行脚分享图",
      shareDark: "夜樱深色",
      shareLight: "春樱浅色",
      shareDownload: "下载 PNG",
      shareNative: "分享图片",
      shareDownloaded: "已保存 PNG 分享图",
      shareShared: "已调起系统分享"
    },
    ja: {
      siteTitle: "全国行脚 · 幽々子の白玉楼",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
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
      legendUnvisited: "未訪問",
      shareBtn: "シェア画像",
      shareModalTitle: "全国行脚シェア画像",
      shareDark: "夜桜ダーク",
      shareLight: "春桜ライト",
      shareDownload: "PNG を保存",
      shareNative: "画像を共有",
      shareDownloaded: "PNG 画像を保存しました",
      shareShared: "画像を共有しました"
    }
  }
};
