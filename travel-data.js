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

  // In-game Angya stamps, keyed by game ID and prefecture code (local time in Japan).
  arcadeAngya: {
    chunithm: {
      name: "CHUNITHM",
      stamps: {
        7: "2026-10-04T11:32",
        13: "2025-07-21T22:09",
        14: "2025-07-23T18:18",
        25: "2025-01-11T11:38",
        26: "2024-07-19T17:01",
        27: "2024-07-22T18:24",
        28: "2025-01-04T17:35",
        29: "2025-01-12T11:23"
      }
    },
    maimai: {
      name: "maimai DX",
      stamps: {
        7: "2026-10-14T14:09",
        13: "2025-07-21T21:57",
        25: "2025-01-11T11:26",
        26: "2024-07-16T18:51",
        27: "2024-07-22T19:30",
        28: "2025-01-04T18:02",
        29: "2025-01-12T11:11"
      }
    }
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
      photos: [
        { src: "https://img.saigyouji.me/travel/fukushima/fukushima-01.webp", thumb: "https://img.saigyouji.me/travel/fukushima/fukushima-01-thumb.webp", caption: { en: "Aizu-Wakamatsu Station", zh: "会津若松站", ja: "会津若松駅" } },
        { src: "https://img.saigyouji.me/travel/fukushima/fukushima-02.webp", thumb: "https://img.saigyouji.me/travel/fukushima/fukushima-02-thumb.webp", caption: { en: "Evening Glow", zh: "暮色晚霞", ja: "夕焼けの空" } }
      ]
    },
    13: {
      date: "Tokyo",
      note: {
        en: "From Kabukicho's neon glow and Asakusa's Kaminarimon to the skyline above Skytree and the quiet cedar trails of Mt. Takao—endless layers to explore.",
        zh: "从歌舞伎町的霓虹夜色、浅草雷门到晴空塔俯瞰的城市天际线，再一路走到高尾山的苍翠山道，怎么逛都逛不完的层次感。",
        ja: "歌舞伎町のネオンや浅草・雷門、スカイツリーからの大パノラマ、そして緑深い高尾山まで。何度歩いても新しい表情に出会える街。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-01.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-01-thumb.webp", caption: { en: "Shinjuku · Kabukicho", zh: "新宿 · 歌舞伎町", ja: "新宿・歌舞伎町" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-09.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-09-thumb.webp", caption: { en: "Asakusa · Kaminarimon", zh: "浅草 · 雷门", ja: "浅草・雷門" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-03.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-03-thumb.webp", caption: { en: "Sumida River & Skytree", zh: "隅田川与晴空塔", ja: "隅田川とスカイツリー" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-04.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-04-thumb.webp", caption: { en: "Tokyo Skytree View", zh: "晴空塔高空俯瞰", ja: "スカイツリーからの眺め" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-07.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-07-thumb.webp", caption: { en: "Mt. Takao · Ridge View", zh: "高尾山 · 群山远眺", ja: "高尾山・山並み" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-08.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-08-thumb.webp", caption: { en: "Mt. Takao · Yakuoin", zh: "高尾山 · 药王院", ja: "高尾山・薬王院" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-02.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-02-thumb.webp", caption: { en: "Sunlit Park Path", zh: "林间步道", ja: "木漏れ日の小道" } },
        { src: "https://img.saigyouji.me/travel/tokyo/tokyo-06.webp", thumb: "https://img.saigyouji.me/travel/tokyo/tokyo-06-thumb.webp", caption: { en: "Skytree from the Alley", zh: "街角晴空塔", ja: "路地越しのスカイツリー" } }
      ]
    },
    14: {
      date: "Yokosuka · Kamakura · Enoshima · Yokohama",
      note: {
        en: "Naval ships anchored in Yokosuka Bay, sunlit hillside shrines in Kamakura, and sea breezes sweeping across Enoshima's coastal cliffs.",
        zh: "横须贺军港的舰影与三笠舰、镰仓山坡上的静谧古寺，还有吹过江之岛海岸悬崖与岩屋的海风。",
        ja: "軍港の艦影が並ぶ横須賀、高台から海を望む鎌倉、そして潮風と波音が響く江の島の岩屋へ。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-01.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-01-thumb.webp", caption: { en: "Yokosuka · Naval Port", zh: "横须贺 · 军港巡游", ja: "横須賀・軍港めぐり" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-07.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-07-thumb.webp", caption: { en: "Yokosuka · Memorial Ship Mikasa", zh: "横须贺 · 纪念舰三笠", ja: "横須賀・記念艦三笠" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-11.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-11-thumb.webp", caption: { en: "Kamakura · Hillside View", zh: "镰仓 · 山坡远眺", ja: "鎌倉・高台からの眺め" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-13.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-13-thumb.webp", caption: { en: "Kamakura · Summer Blossoms", zh: "镰仓 · 盛夏石地藏", ja: "鎌倉・夏の石仏" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-08.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-08-thumb.webp", caption: { en: "Enoshima · Harbor Overlook", zh: "江之岛 · 海港俯瞰", ja: "江の島・ヨットハーバー" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-14.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-14-thumb.webp", caption: { en: "Enoshima · Iwaya Sea Cave", zh: "江之岛 · 岩屋海蚀洞", ja: "江の島・岩屋洞窟" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-02.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-02-thumb.webp", caption: { en: "Yokosuka Bay · Submarine", zh: "横须贺湾 · 潜艇", ja: "横須賀湾・潜水艦" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-03.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-03-thumb.webp", caption: { en: "Yokosuka · Mogami-class Frigate", zh: "横须贺 · 最上级护卫舰", ja: "横須賀・もがみ型護衛艦" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-04.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-04-thumb.webp", caption: { en: "Yokosuka · Naval Fleet", zh: "横须贺 · 军港舰影", ja: "横須賀・艦艇の並ぶ港" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-05.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-05-thumb.webp", caption: { en: "Yokosuka · Destroyer Underway", zh: "横须贺 · 海上驱逐舰", ja: "横須賀・海上の護衛艦" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-06.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-06-thumb.webp", caption: { en: "Yokosuka Bay · Wake", zh: "横须贺湾 · 航迹", ja: "横須賀湾の航跡" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-12.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-12-thumb.webp", caption: { en: "Kamakura · Sagami Bay", zh: "镰仓 · 相模湾海岸", ja: "鎌倉・相模湾の海岸線" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-09.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-09-thumb.webp", caption: { en: "Enoshima · Chigogafuchi", zh: "江之岛 · 稚儿之渊", ja: "江の島・稚児ヶ淵" } },
        { src: "https://img.saigyouji.me/travel/kanagawa/kanagawa-10.webp", thumb: "https://img.saigyouji.me/travel/kanagawa/kanagawa-10-thumb.webp", caption: { en: "Enoshima · Coastal Path", zh: "江之岛 · 临海悬崖步道", ja: "江の島・海沿いの遊歩道" } }
      ]
    },
    15: {
      date: "Itoigawa",
      note: {
        en: "Where the Sea of Japan meets the northern Alps—stopped by Itoigawa along the Hokuriku journey for the coastal horizon.",
        zh: "日本海与北阿尔卑斯山脉交汇的地方，沿着北陆一路经过丝鱼川，吹了吹海边的风。",
        ja: "日本海と北アルプスが交わる糸魚川。北陸の旅の途中で眺めた広い水平線が印象的。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/niigata/niigata-01.webp", thumb: "https://img.saigyouji.me/travel/niigata/niigata-01-thumb.webp", caption: { en: "Itoigawa · Pine & Stone Monument", zh: "丝鱼川 · 海望公园松树与石碑", ja: "糸魚川・駅前海望公園の松と石碑" } },
        { src: "https://img.saigyouji.me/travel/niigata/niigata-02.webp", thumb: "https://img.saigyouji.me/travel/niigata/niigata-02-thumb.webp", caption: { en: "Itoigawa · Ekimae Kaibo Park", zh: "丝鱼川 · 站前海望公园", ja: "糸魚川・駅前海望公園" } },
        { src: "https://img.saigyouji.me/travel/niigata/niigata-03.webp", thumb: "https://img.saigyouji.me/travel/niigata/niigata-03-thumb.webp", caption: { en: "Itoigawa · Park Fountain & Gazebo", zh: "丝鱼川 · 海望公园水景与凉亭", ja: "糸魚川・海望公園の噴水と東屋" } },
        { src: "https://img.saigyouji.me/travel/niigata/niigata-04.webp", thumb: "https://img.saigyouji.me/travel/niigata/niigata-04-thumb.webp", caption: { en: "Itoigawa · Magatama Jade Emblem", zh: "丝鱼川 · 翡翠勾玉标识", ja: "糸魚川・勾玉のモニュメント" } },
        { src: "https://img.saigyouji.me/travel/niigata/niigata-05.webp", thumb: "https://img.saigyouji.me/travel/niigata/niigata-05-thumb.webp", caption: { en: "Itoigawa · Sea of Japan Coast", zh: "丝鱼川 · 日本海海岸公路", ja: "糸魚川・日本海沿いの海辺" } },
        { src: "https://img.saigyouji.me/travel/niigata/niigata-06.webp", thumb: "https://img.saigyouji.me/travel/niigata/niigata-06-thumb.webp", caption: { en: "Itoigawa · Citizens' Charter Statue", zh: "丝鱼川 · 市民宪章纪念雕像", ja: "糸魚川・市民憲章の碑" } }
      ]
    },
    16: {
      date: "Toyama · Takaoka",
      note: {
        en: "Crisp Hokuriku air, the serene bronze gaze of the Takaoka Great Buddha and Zuiryu-ji Temple, and classic railway nostalgia in Toyama.",
        zh: "清冽的北陆空气里，拜访高冈大佛与国宝瑞龙寺的沉静殿宇，也邂逅了富山街头静静停驻的蒸汽机车。",
        ja: "澄んだ北陸の空気の中、高岡大仏と国宝・瑞龍寺の静謐な佇まいを巡り、富山の懐かしき蒸気機関車に出会った旅。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/toyama/toyama-07.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-07-thumb.webp", caption: { en: "Takaoka · Great Buddha", zh: "高冈 · 高冈大佛", ja: "高岡・高岡大仏" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-08.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-08-thumb.webp", caption: { en: "Takaoka · Zuiryu-ji Temple", zh: "高冈 · 国宝瑞龙寺", ja: "高岡・国宝瑞龍寺" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-01.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-01-thumb.webp", caption: { en: "Toyama · Steam Locomotive", zh: "富山 · 蒸汽机车", ja: "富山・蒸気機関車" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-02.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-02-thumb.webp", caption: { en: "Toyama · 9628 Steam Locomotive", zh: "富山 · 9628 号蒸汽机车", ja: "富山・9628号 蒸気機関車" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-03.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-03-thumb.webp", caption: { en: "Toyama · Seared White-Fish Sushi", zh: "富山 · 炙烤白身鱼寿司", ja: "富山・炙り白身魚の握り" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-04.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-04-thumb.webp", caption: { en: "Toyama · Shrine Sacred Horse Statue", zh: "富山 · 神社神马铜像", ja: "富山・神社の神馬像" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-05.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-05-thumb.webp", caption: { en: "Toyama · Fugan Canal Kansui Park", zh: "富山 · 富岩运河环水公园", ja: "富山・富岩運河環水公園" } },
        { src: "https://img.saigyouji.me/travel/toyama/toyama-06.webp", thumb: "https://img.saigyouji.me/travel/toyama/toyama-06-thumb.webp", caption: { en: "Toyama · Conveyor-Belt Inari Sushi", zh: "富山 · 回转寿司稻荷寿司", ja: "富山・回転寿司のいなり寿司" } }
      ]
    },
    17: {
      date: "Kanazawa",
      note: {
        en: "Lantern-lit teahouse alleys in Kazuemachi, tranquil ponds of Kenroku-en, and earthen walls of the Nagamachi samurai district—made for slow photography.",
        zh: "主计町茶屋街的夜灯、兼六园的静谧池水与长町武家屋敷的土墙石道，每走几步都想放慢脚步按下快门。",
        ja: "主計町茶屋街の夜明かり、兼六園の静かな池、長町武家屋敷の土塀。ゆっくり歩きたくなる上品な古都。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-05.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-05-thumb.webp", caption: { en: "Kanazawa · Kazuemachi Chaya", zh: "金泽 · 主计町茶屋街夜景", ja: "金沢・主計町茶屋街" } },
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-06.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-06-thumb.webp", caption: { en: "Kanazawa · Kenroku-en Garden", zh: "金泽 · 兼六园霞之池", ja: "金沢・兼六園 霞ヶ池" } },
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-07.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-07-thumb.webp", caption: { en: "Kanazawa · Nagamachi Samurai District", zh: "金泽 · 长町武家屋敷迹", ja: "金沢・長町武家屋敷跡" } },
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-01.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-01-thumb.webp", caption: { en: "Kanazawa · Mossy Canal & Cascade", zh: "金泽 · 青苔水渠与小瀑", ja: "金沢・苔むす水路と小さな滝" } },
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-02.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-02-thumb.webp", caption: { en: "Kanazawa · Ishiura Shrine Torii", zh: "金泽 · 石浦神社鸟居", ja: "金沢・石浦神社の鳥居" } },
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-04.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-04-thumb.webp", caption: { en: "Kanazawa · Ishiura Shrine & Kima-chan", zh: "金泽 · 石浦神社吉祥物", ja: "金沢・石浦神社ときまちゃん" } },
        { src: "https://img.saigyouji.me/travel/ishikawa/ishikawa-03.webp", thumb: "https://img.saigyouji.me/travel/ishikawa/ishikawa-03-thumb.webp", caption: { en: "Kanazawa · Ishiura Shrine Approach", zh: "金泽 · 石浦神社参道入口", ja: "金沢・石浦神社の参道入口" } }
      ]
    },
    18: {
      date: "Fukui · Tsuruga",
      note: {
        en: "Greeted by towering dinosaurs right outside Fukui Station, then slowing down under the vermilion torii of Kehi Jingu in the calm port town of Tsuruga.",
        zh: "一出福井站就被巨型恐龙骨架与广场雕像迎接，再到敦贺港畔的气比神宫大鸟居下慢步，满是北陆小城的松弛感。",
        ja: "福井駅前で迫力満点の恐竜たちに迎えられ、港町・敦賀では氣比神宮の大鳥居をくぐり抜ける、穏やかな北陸の旅。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/fukui/fukui-07.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-07-thumb.webp", caption: { en: "Fukui Station · Dinosaur Skeleton", zh: "福井站 · 恐龙骨架", ja: "福井駅・恐竜骨格" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-08.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-08-thumb.webp", caption: { en: "Fukui Station · Dinosaur Plaza", zh: "福井站 · 恐龙广场", ja: "福井駅・恐竜広場" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-01.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-01-thumb.webp", caption: { en: "Tsuruga · Kehi Jingu Shrine", zh: "敦贺 · 气比神宫大鸟居", ja: "敦賀・氣比神宮" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-02.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-02-thumb.webp", caption: { en: "Fukui · Savory Chawanmushi", zh: "福井 · 茶碗蒸", ja: "福井・茶碗蒸し" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-03.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-03-thumb.webp", caption: { en: "Tsuruga · Hirobumi Ito Stone Monument", zh: "敦贺 · 伊藤博文题字石碑", ja: "敦賀・伊藤博文揮毫「萬世永頼」碑" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-04.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-04-thumb.webp", caption: { en: "Fukui · Shibata Shrine (Kitanosho Castle)", zh: "福井 · 柴田神社（北庄城址）", ja: "福井・柴田神社（北庄城址）" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-05.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-05-thumb.webp", caption: { en: "Tsuruga · Former Owada Bank Museum", zh: "敦贺 · 敦贺市立博物馆（旧大和田银行）", ja: "敦賀・市立博物館（旧大和田銀行）" } },
        { src: "https://img.saigyouji.me/travel/fukui/fukui-06.webp", thumb: "https://img.saigyouji.me/travel/fukui/fukui-06-thumb.webp", caption: { en: "Fukui · Stone Clock Tower", zh: "福井 · 石造钟楼", ja: "福井・石造りの時計塔" } }
      ]
    },
    20: {
      date: "Nagano · Suwa",
      note: {
        en: "From twilight blue hour over Lake Suwa to the ancient cedar precincts of Suwa Taisha—a highland pilgrimage every Touhou fan dreams of making.",
        zh: "从黄昏一路守到蓝调与夜色的诹访湖畔，再拜访古木参天的诹访大社——东方爱好者无论如何都要亲自走一趟的高原圣地。",
        ja: "黄昏からブルーアワーへと移ろう諏訪湖の眺めと、古木に包まれた諏訪大社。東方ファンなら一度は訪れたい聖地。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/nagano/nagano-07.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-07-thumb.webp", tag: { en: "Dusk", zh: "黄昏", ja: "黄昏" }, caption: { en: "Lake Suwa · Dusk", zh: "诹访湖 · 暮色", ja: "諏訪湖の夕暮れ" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-10.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-10-thumb.webp", tag: { en: "Blue Hour", zh: "蓝调", ja: "藍時" }, caption: { en: "Lake Suwa · Blue Hour", zh: "诹访湖 · 蓝调时刻", ja: "諏訪湖・ブルーアワー" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-12.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-12-thumb.webp", tag: { en: "Night", zh: "夜色", ja: "夜" }, caption: { en: "Lake Suwa · Night Lights", zh: "诹访湖 · 夜色湖岸", ja: "諏訪湖の夜景" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-05.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-05-thumb.webp", caption: { en: "Suwa Taisha · Shimosha Akimiya", zh: "诹访大社 · 下社秋宫", ja: "諏訪大社・下社秋宮" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-06.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-06-thumb.webp", caption: { en: "Suwa Taisha · Kamisha Honmiya", zh: "诹访大社 · 上社本宫", ja: "諏訪大社・上社本宮" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-01.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-01-thumb.webp", caption: { en: "Suwa Taisha · Shrine Grounds", zh: "诹访大社 · 境内", ja: "諏訪大社・境内" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-08.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-08-thumb.webp", caption: { en: "Lake Suwa · Twilight", zh: "诹访湖 · 黄昏", ja: "諏訪湖の黄昏" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-11.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-11-thumb.webp", caption: { en: "Lake Suwa · Evening Shore", zh: "诹访湖 · 湖畔夜色", ja: "諏訪湖・湖畔の夜" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-02.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-02-thumb.webp", caption: { en: "Suwa Taisha · Worship Hall", zh: "诹访大社 · 拜殿", ja: "諏訪大社・拝殿" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-03.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-03-thumb.webp", caption: { en: "Suwa Taisha · Goshintou Sacred Spring", zh: "诹访大社 · 御神汤手水舍", ja: "諏訪大社・御神湯" } },
        { src: "https://img.saigyouji.me/travel/nagano/nagano-04.webp", thumb: "https://img.saigyouji.me/travel/nagano/nagano-04-thumb.webp", caption: { en: "Suwa Taisha · Forested Sanctuary", zh: "诹访大社 · 林间石阶与社殿", ja: "諏訪大社・木立の石段と社殿" } }
      ]
    },
    25: {
      date: "Lake Biwa · Mt. Hiei · Omihachiman",
      note: {
        en: "Looking out across the vast expanse of Lake Biwa framed by distant snow-dusted peaks and the sweeping mountain ridges of Mt. Hiei.",
        zh: "站在高处远眺开阔的琵琶湖与远山雪峰，沿着比叡山的连绵山脊望向湖面，视野开阔得让人瞬间安静下来。",
        ja: "雪を頂く遠山に抱かれた雄大な琵琶湖と、比叡山のなだらかな稜線。大きく開けた湖の眺めに心がほどける。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/shiga/shiga-01.webp", thumb: "https://img.saigyouji.me/travel/shiga/shiga-01-thumb.webp", caption: { en: "Lake Biwa & Snow Peaks", zh: "琵琶湖与远山雪峰", ja: "琵琶湖と雪山" } },
        { src: "https://img.saigyouji.me/travel/shiga/shiga-02.webp", thumb: "https://img.saigyouji.me/travel/shiga/shiga-02-thumb.webp", caption: { en: "Lake Biwa Basin Overlook", zh: "琵琶湖全景远眺", ja: "琵琶湖の眺望" } },
        { src: "https://img.saigyouji.me/travel/shiga/shiga-03.webp", thumb: "https://img.saigyouji.me/travel/shiga/shiga-03-thumb.webp", caption: { en: "Mt. Hiei Mountain Ridge", zh: "比叡山山脊", ja: "比叡山の稜線" } }
      ]
    },
    26: {
      date: "Kyoto · Uji",
      note: {
        en: "From the Saigyo-zakura blossoms of Oharano and golden reflections of Kinkaku-ji to lantern-lit Kiyomizu-dera and Uji's Byodo-in along the river.",
        zh: "从大原野花之寺的西行樱、金阁与银阁的庭园光影，到夜色里的清水寺与八坂之塔，再到宇治平等院的宁静午后。",
        ja: "大原野・花の寺の西行桜から金閣・銀閣、夜の清水寺と八坂の塔、そして宇治・平等院へ。何度訪れても心惹かれる古都。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-07.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-07-thumb.webp", caption: { en: "Oharano · Saigyo-zakura", zh: "大原野 · 花之寺与西行樱", ja: "大原野・花の寺と西行桜" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-01.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-01-thumb.webp", caption: { en: "Kyoto · Kinkaku-ji", zh: "京都 · 金阁寺", ja: "京都・金閣寺" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-02.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-02-thumb.webp", caption: { en: "Kyoto · Kiyomizu-dera at Night", zh: "京都 · 清水寺夜景", ja: "京都・夜の清水寺" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-03.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-03-thumb.webp", caption: { en: "Kyoto · Yasaka Pagoda", zh: "京都 · 八坂之塔", ja: "京都・八坂の塔" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-05.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-05-thumb.webp", caption: { en: "Uji · Byodo-in Phoenix Hall", zh: "宇治 · 平等院凤凰堂", ja: "宇治・平等院鳳凰堂" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-06.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-06-thumb.webp", caption: { en: "Kyoto · Ginkaku-ji", zh: "京都 · 银阁寺", ja: "京都・銀閣寺" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-04.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-04-thumb.webp", caption: { en: "Arashiyama · Otagi Nenbutsu-ji", zh: "岚山 · 爱宕念佛寺", ja: "嵐山・愛宕念仏寺" } },
        { src: "https://img.saigyouji.me/travel/kyoto/kyoto-08.webp", thumb: "https://img.saigyouji.me/travel/kyoto/kyoto-08-thumb.webp", caption: { en: "Shoji-ji · Saigyo-zakura Sign", zh: "胜持寺 · 西行樱", ja: "勝持寺・西行桜" } }
      ]
    },
    27: {
      date: "Osaka",
      note: {
        en: "From the grand silhouette of Osaka Castle and retro Shinsekai to glowing night skies over Tempozan's Ferris wheel and Shitenno-ji's five-story pagoda.",
        zh: "白天走过大阪城天守阁与复古的新世界通天阁，入夜后再看天保山摩天轮与四天王寺五重塔的璀璨灯火，满是鲜活的关西能量。",
        ja: "大阪城天守閣やレトロな新世界・通天閣を巡り、夜は天保山大観覧車や四天王寺の五重塔が輝く、エネルギーに満ちた街。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/osaka/osaka-01.webp", thumb: "https://img.saigyouji.me/travel/osaka/osaka-01-thumb.webp", caption: { en: "Osaka Castle", zh: "大阪城天守阁", ja: "大阪城天守閣" } },
        { src: "https://img.saigyouji.me/travel/osaka/osaka-02.webp", thumb: "https://img.saigyouji.me/travel/osaka/osaka-02-thumb.webp", caption: { en: "Osaka Castle Moat & Skyline", zh: "大阪城护城河与天际线", ja: "大阪城の堀と街並み" } },
        { src: "https://img.saigyouji.me/travel/osaka/osaka-03.webp", thumb: "https://img.saigyouji.me/travel/osaka/osaka-03-thumb.webp", caption: { en: "Shinsekai · Tsutenkaku", zh: "新世界 · 通天阁", ja: "新世界・通天閣" } },
        { src: "https://img.saigyouji.me/travel/osaka/osaka-04.webp", thumb: "https://img.saigyouji.me/travel/osaka/osaka-04-thumb.webp", caption: { en: "View Toward Abeno Harukas", zh: "远眺阿倍野 Harukas", ja: "あべのハルカスを望む" } },
        { src: "https://img.saigyouji.me/travel/osaka/osaka-05.webp", thumb: "https://img.saigyouji.me/travel/osaka/osaka-05-thumb.webp", caption: { en: "Tempozan Ferris Wheel", zh: "天保山大摩天轮夜景", ja: "天保山大観覧車" } },
        { src: "https://img.saigyouji.me/travel/osaka/osaka-06.webp", thumb: "https://img.saigyouji.me/travel/osaka/osaka-06-thumb.webp", caption: { en: "Shitenno-ji Pagoda at Night", zh: "四天王寺夜灯五重塔", ja: "四天王寺・夜の五重塔" } }
      ]
    },
    28: {
      date: "Kobe · Akashi · Himeji",
      note: {
        en: "Harbor lights of Kobe Port Tower, the vast span of the Akashi Kaikyo Bridge over the Seto Inland Sea, and timeless heritage from Himeji Castle to Mt. Shosha.",
        zh: "从神户港塔与美利坚公园的璀璨夜色，一路跨越明石海峡大桥望向濑户内海，再登上书写山圆教寺与纯白的姬路城大天守。",
        ja: "神戸ポートタワーの夜景から瀬戸内海を跨ぐ明石海峡大橋、そして書寫山圓教寺と白亜の姫路城までを巡る旅。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/hyogo/hyogo-01.webp", thumb: "https://img.saigyouji.me/travel/hyogo/hyogo-01-thumb.webp", caption: { en: "Kobe Port Tower", zh: "神户港塔夜景", ja: "神戸ポートタワー" } },
        { src: "https://img.saigyouji.me/travel/hyogo/hyogo-02.webp", thumb: "https://img.saigyouji.me/travel/hyogo/hyogo-02-thumb.webp", caption: { en: "Kobe · Meriken Park", zh: "神户 · 美利坚公园", ja: "神戸・メリケンパーク" } },
        { src: "https://img.saigyouji.me/travel/hyogo/hyogo-03.webp", thumb: "https://img.saigyouji.me/travel/hyogo/hyogo-03-thumb.webp", caption: { en: "Akashi Kaikyo Bridge", zh: "明石海峡大桥", ja: "明石海峡大橋" } },
        { src: "https://img.saigyouji.me/travel/hyogo/hyogo-04.webp", thumb: "https://img.saigyouji.me/travel/hyogo/hyogo-04-thumb.webp", caption: { en: "Seto Inland Sea Horizon", zh: "明石海峡海平线", ja: "明石海峡の水平線" } },
        { src: "https://img.saigyouji.me/travel/hyogo/hyogo-05.webp", thumb: "https://img.saigyouji.me/travel/hyogo/hyogo-05-thumb.webp", caption: { en: "Himeji · Mt. Shosha Engyo-ji", zh: "姬路 · 书写山圆教寺", ja: "姫路・書寫山圓教寺" } },
        { src: "https://img.saigyouji.me/travel/hyogo/hyogo-06.webp", thumb: "https://img.saigyouji.me/travel/hyogo/hyogo-06-thumb.webp", caption: { en: "Himeji Castle", zh: "姬路城大天守", ja: "姫路城大天守" } }
      ]
    },
    29: {
      date: "Nara",
      note: {
        en: "The towering wooden halls and lanterns of Todai-ji, unhurried deer wandering Nara Park, and wide green slopes overlooking the basin from Mt. Wakakusa.",
        zh: "东大寺庄严的大佛殿与八角灯笼、奈良公园里悠闲漫步的小鹿，还有登上若草山青草坡俯瞰整片奈良盆地的开阔午后。",
        ja: "東大寺の壮大な大仏殿と八角燈籠、のんびり過ごす奈良公園の鹿たち、そして若草山から奈良盆地を一望する爽やかな午後。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/nara/nara-01.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-01-thumb.webp", caption: { en: "Todai-ji · Great Buddha Hall", zh: "东大寺 · 大佛殿", ja: "東大寺・大仏殿" } },
        { src: "https://img.saigyouji.me/travel/nara/nara-05.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-05-thumb.webp", caption: { en: "Nara Park · Deer", zh: "奈良公园 · 小鹿", ja: "奈良公園の鹿" } },
        { src: "https://img.saigyouji.me/travel/nara/nara-06.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-06-thumb.webp", caption: { en: "Mt. Wakakusa · Green Slope", zh: "若草山 · 青草山坡", ja: "若草山の緑の斜面" } },
        { src: "https://img.saigyouji.me/travel/nara/nara-07.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-07-thumb.webp", caption: { en: "Mt. Wakakusa · Nara Basin View", zh: "若草山 · 俯瞰奈良盆地", ja: "若草山からの奈良盆地" } },
        { src: "https://img.saigyouji.me/travel/nara/nara-02.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-02-thumb.webp", caption: { en: "Todai-ji · Winter Trees", zh: "东大寺 · 冬林正殿", ja: "東大寺・冬木立" } },
        { src: "https://img.saigyouji.me/travel/nara/nara-04.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-04-thumb.webp", caption: { en: "Todai-ji · Octagonal Lantern", zh: "东大寺 · 八角灯笼", ja: "東大寺・八角燈籠" } },
        { src: "https://img.saigyouji.me/travel/nara/nara-03.webp", thumb: "https://img.saigyouji.me/travel/nara/nara-03-thumb.webp", caption: { en: "Todai-ji · Courtyard", zh: "东大寺 · 石板中庭", ja: "東大寺・中庭" } }
      ]
    },
    37: {
      date: "Takamatsu · Naoshima · Ogijima",
      note: {
        en: "Ferries across the Seto Inland Sea from Takamatsu to Naoshima and Ogijima—chasing that unforgettable Summer Pockets radiance.",
        zh: "从高松乘渡轮跨过濑户内海登上直岛与男木岛——追寻那份《Summer Pockets》里未曾忘却的夏日眩目。",
        ja: "高松からフェリーで瀬戸内海を渡り、直島と男木島へ。忘れられない『Summer Pockets』の眩しさを追いかけて。"
      },
      photos: [
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-01.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-01-thumb.webp", caption: { en: "Ogijima · Port & Village", zh: "男木岛 · 港口与山村", ja: "男木島・港と集落" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-02.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-02-thumb.webp", caption: { en: "Ogijima · Lighthouse", zh: "男木岛 · 灯塔", ja: "男木島灯台" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-04.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-04-thumb.webp", caption: { en: "Ogijima · Summer Lane", zh: "男木岛 · 夏日小路", ja: "男木島・夏の路地" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-07.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-07-thumb.webp", caption: { en: "Naoshima · Rainy Street", zh: "直岛 · 雨后本村街角", ja: "直島・雨上がりの通り" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-08.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-08-thumb.webp", caption: { en: "Naoshima · Wooden Machiya Lane", zh: "直岛 · 黑木町家小巷", ja: "直島・焼杉の路地" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-05.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-05-thumb.webp", caption: { en: "Naoshima · Arched Hall", zh: "直岛 · 拱窗建筑", ja: "直島・アーチ窓の建物" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-03.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-03-thumb.webp", caption: { en: "Ogijima · Hillside Tower", zh: "男木岛 · 村落望楼", ja: "男木島・集落の火の見櫓" } },
        { src: "https://img.saigyouji.me/travel/kagawa/kagawa-06.webp", thumb: "https://img.saigyouji.me/travel/kagawa/kagawa-06-thumb.webp", caption: { en: "Seto Inland · Sunlit Alley", zh: "濑户内 · 晴日小巷", ja: "瀬戸内・晴れの路地" } }
      ]
    }
  },

  // Wishlist prefectures (optional, kept separate from `visited` so 14/47 stats & share cards stay untouched).
  // Only record why you want to go — never include planned dates or itineraries.
  // Example: 1: { note: { en: "...", zh: "...", ja: "..." } }
  wishlist: {
    4: {
      note: {
        en: "Hoping to visit Sendai one day — follow the footsteps of Lu Xun at Tohoku University's Katahira campus, and take a quiet stroll along the tree-lined streets by the Hirose River.",
        zh: "想去仙台走走——沿着《藤野先生》里的记忆去看看东北大学片平校区的鲁迅阶梯教室，再在广濑川畔的林荫道慢慢散步。",
        ja: "いつか仙台を訪れてみたい——『藤野先生』の記憶をたどって東北大学片平キャンパスの魯迅階段教室を訪ね、広瀬川沿いの並木道をゆっくり歩いてみたい。"
      }
    }
  },

  i18n: {
    en: {
      siteTitle: "Angya Map · Hakugyokurou",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      eyebrow: "NATIONWIDE ANGYA · JAPAN 47",
      title: "Travel & Pilgrimage Map",
      subtitle: "Gold regions mark prefectures visited. Click any region to inspect notes and photo albums.",
      progressLabel: "PREFECTURES CLEARED",
      visitedBadge: "CLEARED",
      arcadeAngyaTitle: "Arcade Angya · JST",
      wishlistBadge: "WISHLIST",
      unvisitedBadge: "NOT YET",
      selectPrompt: "Click a prefecture on the map to view its memory card and photo collection.",
      noPhotosVisited: "Visited! Drop photos into assets/travel/ and list them in travel-data.js to build this album.",
      noNoteWishlist: "On the wishlist — hoping to visit someday.",
      noPhotosUnvisited: "Not visited yet — waiting for a future trip!",
      visitedListTitle: "Cleared Regions",
      regionsTitle: "Regional Progress",
      legendVisited: "Visited",
      legendWishlist: "Wishlist",
      legendSelected: "Selected",
      legendUnvisited: "Unvisited",
      randomBtn: "Random",
      randomAllCleared: "All 47 prefectures cleared!",
      regionProgressShort: "{region} · {done}/{total} cleared",
      pickAnotherBtn: "Pick another",
      shareBtn: "Share Card",
      shareModalTitle: "Generate Share Card",
      shareDark: "Midnight",
      shareLight: "Spring",
      shareDownload: "Download PNG",
      shareNative: "Share Image",
      shareDownloaded: "Saved PNG card",
      shareShared: "Shared image",
      viewAllPhotos: "View all {n}",
      photoThumbLabel: "Photo {i} of {n}"
    },
    zh: {
      siteTitle: "全国行脚 · 幽幽子的白玉楼",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      eyebrow: "NATIONWIDE ANGYA · 日本 47 都道府县",
      title: "全国行脚地图",
      subtitle: "亮金色区域代表已去过的都道府县，点击地图上的任意地区即可查看打卡记录与照片合集。",
      progressLabel: "行脚进度",
      visitedBadge: "已行脚",
      arcadeAngyaTitle: "街机行脚 · 日本时间",
      wishlistBadge: "想去",
      unvisitedBadge: "未踏足",
      selectPrompt: "点击地图上的任意都道府县，查看当地的打卡小记与照片合集。",
      noPhotosVisited: "已点亮该地区！以后把旅行照片放进 assets/travel/ 并在 travel-data.js 里填入路径即可展示合集。",
      noNoteWishlist: "已加入想去清单——总有一天去看看！",
      noPhotosUnvisited: "尚未踏足此地——留待下一次出发！",
      visitedListTitle: "已点亮地区",
      regionsTitle: "各区域行脚进度",
      legendVisited: "已去过",
      legendWishlist: "想去",
      legendSelected: "当前选中",
      legendUnvisited: "未去过",
      randomBtn: "随机一县",
      randomAllCleared: "47 个都道府县已全部点亮！",
      regionProgressShort: "{region} · 已去过 {done}/{total}",
      pickAnotherBtn: "再抽一个",
      shareBtn: "生成分享图",
      shareModalTitle: "生成全国行脚分享图",
      shareDark: "夜樱深色",
      shareLight: "春樱浅色",
      shareDownload: "下载 PNG",
      shareNative: "分享图片",
      shareDownloaded: "已保存 PNG 分享图",
      shareShared: "已调起系统分享",
      viewAllPhotos: "查看全部 {n} 张",
      photoThumbLabel: "第 {i} 张，共 {n} 张"
    },
    ja: {
      siteTitle: "全国行脚 · 幽々子の白玉楼",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      eyebrow: "NATIONWIDE ANGYA · 47 都道府県",
      title: "全国行脚マップ",
      subtitle: "ゴールドに光るエリアが訪問済みの都道府県です。クリックすると記録や写真アルバムが表示されます。",
      progressLabel: "行脚達成度",
      visitedBadge: "行脚済",
      arcadeAngyaTitle: "アーケード行脚・日本時間",
      wishlistBadge: "行きたい",
      unvisitedBadge: "未訪問",
      selectPrompt: "地図上の都道府県をクリックすると、記録と写真アルバムが表示されます。",
      noPhotosVisited: "訪問済み！assets/travel/ に写真を入れて travel-data.js に追記するとアルバムが表示されます。",
      noNoteWishlist: "行きたいリスト入り——いつか訪れてみたい場所！",
      noPhotosUnvisited: "まだ未訪問のエリア——次の旅のお楽しみ！",
      visitedListTitle: "訪問済みエリア",
      regionsTitle: "エリア別達成度",
      legendVisited: "訪問済",
      legendWishlist: "行きたい",
      legendSelected: "選択中",
      legendUnvisited: "未訪問",
      randomBtn: "ランダム",
      randomAllCleared: "47都道府県すべて制覇済み！",
      regionProgressShort: "{region} · {done}/{total} 訪問済",
      pickAnotherBtn: "もう一度引く",
      shareBtn: "シェア画像",
      shareModalTitle: "全国行脚シェア画像",
      shareDark: "夜桜ダーク",
      shareLight: "春桜ライト",
      shareDownload: "PNG を保存",
      shareNative: "画像を共有",
      shareDownloaded: "PNG 画像を保存しました",
      shareShared: "画像を共有しました",
      viewAllPhotos: "全{n}枚を見る",
      photoThumbLabel: "{i}枚目 / 全{n}枚"
    }
  }
};
