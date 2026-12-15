// ============================================================================
// Hakugyokurou Almanac — Declarative Data & Event Registry (EN / ZH / JA)
// To add a new standard holiday in the future, append one entry to EVENTS
// with its matcher, trilingual copy, optional palette, and particlePreset.
// ============================================================================

(function (rootScope) {
  const SITE_LAUNCH_DATE = "2026-12-11";

  const MOON_PHASES = {
    new: {
      id: "new",
      name: { en: "New Moon", zh: "新月", ja: "新月" },
      terminalQuote: {
        en: "The moon rests in shadow, and the stars over Hakugyokurou shine clearer.",
        zh: "月影隐入深空，白玉楼的星光显得格外清晰。",
        ja: "月が影に沈み、白玉楼の星々がひときわ澄んで見えます。"
      },
      welcomeSuffix: {
        en: "Tonight is a quiet new moon.",
        zh: "今夜是静谧的新月。",
        ja: "今夜は静かな新月です。"
      }
    },
    "waxing-crescent": {
      id: "waxing-crescent",
      name: { en: "Waxing Crescent", zh: "娥眉月", ja: "三日月" },
      terminalQuote: {
        en: "A slender crescent hangs gently above the garden.",
        zh: "一弯纤细的娥眉月正挂在庭院上空。",
        ja: "細い三日月が庭の空にそっと浮かんでいます。"
      },
      welcomeSuffix: null
    },
    "first-quarter": {
      id: "first-quarter",
      name: { en: "First Quarter", zh: "上弦月", ja: "上弦の月" },
      terminalQuote: {
        en: "Half a moon casts a calm silver glow over the courtyard.",
        zh: "半轮上弦月正洒下柔和的微光。",
        ja: "半分の月が庭へ柔らかな銀の光を落としています。"
      },
      welcomeSuffix: null
    },
    "waxing-gibbous": {
      id: "waxing-gibbous",
      name: { en: "Waxing Gibbous", zh: "盈凸月", ja: "十三夜月" },
      terminalQuote: {
        en: "The moonlight gathers strength, drawing close to full.",
        zh: "月光渐盛，离满月已不远了。",
        ja: "月光が満ちてきて、もうすぐ満月を迎えます。"
      },
      welcomeSuffix: null
    },
    full: {
      id: "full",
      name: { en: "Full Moon", zh: "满月", ja: "満月" },
      terminalQuote: {
        en: "The moon is full and luminous over Hakugyokurou tonight.",
        zh: "今夜恰逢满月，白玉楼的月色格外清朗。",
        ja: "今夜は満月。白玉楼の月明かりがひときわ美しい夜です。"
      },
      welcomeSuffix: {
        en: "Tonight is a full moon.",
        zh: "今夜恰逢满月。",
        ja: "今夜はちょうど満月です。"
      }
    },
    "waning-gibbous": {
      id: "waning-gibbous",
      name: { en: "Waning Gibbous", zh: "亏凸月", ja: "居待月" },
      terminalQuote: {
        en: "A soft waning moon lingers peacefully in the night sky.",
        zh: "月影微亏，清辉仍温柔地停留在夜空。",
        ja: "少し欠け始めた月が、穏やかに夜空へ残っています。"
      },
      welcomeSuffix: null
    },
    "last-quarter": {
      id: "last-quarter",
      name: { en: "Last Quarter", zh: "下弦月", ja: "下弦の月" },
      terminalQuote: {
        en: "A cool last-quarter moon watches over the quiet garden.",
        zh: "清冷的下弦月正静静照着庭院。",
        ja: "涼やかな下弦の月が静かな庭を見守っています。"
      },
      welcomeSuffix: null
    },
    "waning-crescent": {
      id: "waning-crescent",
      name: { en: "Waning Crescent", zh: "残月", ja: "有明の月" },
      terminalQuote: {
        en: "A faint silver sliver drifts toward the coming new moon.",
        zh: "一缕残月轻悬夜空，即将迎来新的月相。",
        ja: "淡い有明の月が、次の新月へ向かって静かに傾いています。"
      },
      welcomeSuffix: null
    }
  };

  const TIME_PERIODS = [
    {
      id: "dawn",
      startHour: 5,
      endHour: 8,
      name: { en: "Dawn", zh: "黎明", ja: "明け方" },
      greeting: {
        en: "Good morning. The morning dew still lingers in the courtyard.",
        zh: "早安。庭院里的露水还没有散去。",
        ja: "おはようございます。庭の朝露がまだ残っています。"
      }
    },
    {
      id: "day",
      startHour: 8,
      endHour: 16,
      name: { en: "Daytime", zh: "白昼", ja: "昼間" },
      greeting: {
        en: "A calm day to step outside and wander for a while.",
        zh: "今天也是适合出门走走的一天。",
        ja: "今日も少し外を歩いてみたくなる穏やかな日です。"
      }
    },
    {
      id: "dusk",
      startHour: 16,
      endHour: 18,
      name: { en: "Dusk", zh: "黄昏", ja: "夕暮れ" },
      greeting: {
        en: "The evening glow settles over the garden. How was your day?",
        zh: "夕阳落在庭院里，今天过得如何？",
        ja: "夕陽が庭に落ちる頃ですね。今日はどんな一日でしたか？"
      }
    },
    {
      id: "night",
      startHour: 18,
      endHour: 23,
      name: { en: "Night", zh: "夜晚", ja: "夜" },
      greeting: {
        en: "Good evening. Care to admire the moon together?",
        zh: "晚上好，要一起赏月吗？",
        ja: "こんばんは。一緒に月を眺めませんか？"
      }
    },
    {
      id: "midnight",
      startHour: 23,
      endHour: 5,
      name: { en: "Midnight", zh: "深夜", ja: "深夜" },
      greeting: {
        en: "Still awake at this late hour?",
        zh: "这么晚了，你也还没有睡吗？",
        ja: "こんな遅くまで、まだ起きているのですか？"
      }
    }
  ];

  // New Year Omikuji (Jan 1 - Jan 3, once per year, stored locally)
  // NOTE: Chinese rank & verse render in Noto Serif SC and are indexed by build-fonts.py.
  const OMIKUJI_FORTUNES = [
    {
      id: "daikichi",
      weight: 18,
      rank: { en: "Great Blessing", zh: "大吉", ja: "大吉" },
      verse: {
        en: "The quiet effort you have tended will one day come into full bloom.",
        zh: "长久以来的努力，终将在某一天开花。",
        ja: "長く続けてきた努力は、やがて確かな花を咲かせるでしょう。"
      }
    },
    {
      id: "chukichi",
      weight: 26,
      rank: { en: "Middle Blessing", zh: "中吉", ja: "中吉" },
      verse: {
        en: "Along the road ahead, you will meet an unexpected friend.",
        zh: "旅途中会遇见意想不到的朋友。",
        ja: "これからの旅路で、思いがけない良き友と出会うでしょう。"
      }
    },
    {
      id: "shokichi",
      weight: 24,
      rank: { en: "Small Blessing", zh: "小吉", ja: "小吉" },
      verse: {
        en: "Today is a good day to try something you have never tried before.",
        zh: "今天适合尝试一件从未做过的事。",
        ja: "今日はまだ試したことのない一歩を踏み出すのに良い日です。"
      }
    },
    {
      id: "kichi",
      weight: 20,
      rank: { en: "Blessing", zh: "吉", ja: "吉" },
      verse: {
        en: "Even an ordinary day holds a moment worth remembering.",
        zh: "平凡的一天，也有值得纪念的瞬间。",
        ja: "何気ない一日にも、心に残る瞬間がきっと訪れます。"
      }
    },
    {
      id: "suekichi",
      weight: 12,
      rank: { en: "Future Blessing", zh: "末吉", ja: "末吉" },
      verse: {
        en: "There is no need to rush; the blossoms will open in their own time.",
        zh: "不必着急，花总会开放。",
        ja: "焦ることはありません。花は必ずその時が来れば開きます。"
      }
    }
  ];

  // Serif-rendered ceremony strings (also scanned by scripts/build-fonts.py & test/fonts.test.js)
  const CEREMONY_COPY = {
    omikuji: {
      title: { en: "Hakugyokurou Omikuji", zh: "白玉楼御神签", ja: "白玉楼おみくじ" },
      subtitle: { en: "New Year Fortune", zh: "新年初诣抽签", ja: "新年の運勢" },
      seal: { en: "UUZ", zh: "白玉楼印", ja: "白玉楼印" },
      drawBtn: { en: "Draw Your Fortune", zh: "抽取新年御神签", ja: "おみくじを引く" },
      viewBtn: { en: "View This Year's Fortune", zh: "查看今年签运", ja: "今年の運勢を見る" },
      alreadyDrawn: {
        en: "Drawn once per New Year. Saved locally for {year}.",
        zh: "每年新年限定一签，已为你保存在本地（{year}）。",
        ja: "新年に一度だけ引けます。{year}年の結果をローカルに保存しました。"
      },
      previewNote: {
        en: "Preview mode — this draw will not overwrite your real fortune.",
        zh: "预览模式：本次抽签不会覆盖你的真实新年记录。",
        ja: "プレビュー中：この結果は実際の記録に保存されません。"
      },
      saveFailed: {
        en: "Unable to save your fortune locally right now. Please check your browser storage settings.",
        zh: "签文暂时无法保存到本地，请检查浏览器存储设置。",
        ja: "おみくじの結果をローカルに保存できませんでした。ブラウザのストレージ設定をご確認ください。"
      },
      closeBtn: { en: "Fold & Keep", zh: "收好签文", ja: "結んでしまう" }
    },
    nye: {
      eyebrow: { en: "UNTIL THE NEW YEAR", zh: "UNTIL THE NEW YEAR", ja: "UNTIL THE NEW YEAR" },
      untilLine: {
        en: "{min}m {sec}s until {nextYear}.",
        zh: "距离新的一年，还有 {min} 分 {sec} 秒。",
        ja: "新しい年まで、あと {min} 分 {sec} 秒。"
      },
      finalSeconds: {
        en: "Almost there…",
        zh: "即将迎来 {nextYear}…",
        ja: "まもなく {nextYear} 年…"
      },
      celebrationTitle: {
        en: "Happy New Year {year}",
        zh: "新年快乐 · {year}",
        ja: "あけましておめでとうございます · {year}"
      },
      celebrationBody: {
        en: "Another year of petals blooming and falling. Wishing you a gentle year ahead.",
        zh: "又是一年花开花落。新的一年，也请多多关照。",
        ja: "また一年、花は咲き散り巡ります。新しい年もよろしくお願いします。"
      }
    },
    christmas: {
      btn: { en: "Open Holiday Gift", zh: "拆开冬日赠礼", ja: "冬の贈り物を開く" },
      eyebrow: { en: "HAKUGYOKUROU WINTER GIFT", zh: "HAKUGYOKUROU WINTER GIFT", ja: "HAKUGYOKUROU WINTER GIFT" },
      title: {
        en: "Merry Christmas {year}",
        zh: "冬日赠礼 · {year}",
        ja: "冬の贈り物 · {year}"
      },
      body: {
        en: "Warm tea, quiet snow, and a little starlight kept just for tonight. Thank you for visiting Hakugyokurou.",
        zh: "热茶、细雪，还有留给今晚的一点星光。谢谢你在这个冬夜来到白玉楼。",
        ja: "温かいお茶と細雪、そして今夜だけの星明かりを。冬の夜に白玉楼へ訪れてくれてありがとう。"
      },
      moonNote: {
        en: "Tonight's Moon: {moonName} ({illum}%)",
        zh: "今夜月相：{moonName}（照明 {illum}%）",
        ja: "今夜の月相：{moonName}（輝面比 {illum}%）"
      },
      closeBtn: { en: "Keep Card", zh: "收下纪念卡", ja: "カードをしまう" }
    },
    anniversary: {
      btn: { en: "View Anniversary Card", zh: "查看建站周年纪念", ja: "周年記念カードを見る" },
      eyebrow: { en: "HAKUGYOKUROU ANNIVERSARY", zh: "HAKUGYOKUROU ANNIVERSARY", ja: "HAKUGYOKUROU ANNIVERSARY" },
      title: {
        en: "Year {years} at Hakugyokurou",
        zh: "白玉楼 {years} 周年",
        ja: "白玉楼 {years} 周年"
      },
      span: {
        en: "2026.12.11 → {year}.12.11",
        zh: "2026.12.11 → {year}.12.11",
        ja: "2026.12.11 → {year}.12.11"
      },
      letter: {
        en: "Thank you for walking through this courtyard across the seasons. Every visit leaves a quiet light behind.",
        zh: "谢谢你陪这座小小的庭院走过四季。每一次停留，都为这里留下一缕微光。",
        ja: "四季を通じてこの小さな庭を歩いてくれてありがとう。訪れるたびに、静かな灯りが増えていきます。"
      },
      stats: {
        days: { en: "Days Online", zh: "建站天数", ja: "公開日数" },
        releases: { en: "Releases", zh: "发布版本", ja: "リリース数" },
        works: { en: "Works", zh: "收录作品", ja: "作品数" },
        prefectures: { en: "Prefectures", zh: "点亮都道府县", ja: "訪問都道府県" }
      },
      closeBtn: { en: "Close", zh: "关闭", ja: "閉じる" }
    },
    hanami: {
      btn: { en: "Hanami Keepsake", zh: "查看花见纪念卡", ja: "花見記念カードを見る" },
      eyebrow: { en: "HAKUGYOKUROU HANAMI", zh: "HAKUGYOKUROU HANAMI", ja: "HAKUGYOKUROU HANAMI" },
      title: { en: "Saigyou Ayakashi Hanami", zh: "西行妖花见祭", ja: "西行妖花見祭" },
      span: { en: "03.25 — 04.10", zh: "03.25 — 04.10", ja: "03.25 — 04.10" },
      body: {
        en: "Beneath the full bloom of the Saigyou Ayakashi, petals drift in pale pink moonlight. Take a quiet moment to watch the blossoms fall.",
        zh: "西行妖满开之时，淡粉月光下花瓣纷飞。不妨在庭院里停下脚步，静静看一场春樱。",
        ja: "西行妖が満開を迎える頃、淡い桜色の月明かりに花びらが舞い落ちます。静かな花見のひとときを。"
      },
      closeBtn: { en: "Keep Card", zh: "收下花见卡", ja: "カードをしまう" }
    },
    tanabata: {
      btn: { en: "✧ Write a Tanzaku", zh: "✧ 写下一张短册", ja: "✧ 短冊を書く" },
      viewBtn: { en: "✧ View Your Tanzaku", zh: "✧ 查看今年的短册", ja: "✧ 今年の短冊を見る" },
      eyebrow: { en: "TANABATA · 07.07", zh: "TANABATA · 07.07", ja: "TANABATA · 07.07" },
      title: { en: "Seven Nights' Wish", zh: "七夕短册", ja: "七夕の短冊" },
      prompt: { en: "What is your wish for this year?", zh: "今年有什么愿望吗？", ja: "今年はどんな願い事がありますか？" },
      placeholder: { en: "Write a quiet wish… (stored only on this device)", zh: "写下你的愿望…（仅保存在本地设备）", ja: "願い事を書く…（この端末にのみ保存されます）" },
      submitBtn: { en: "Tie to Bamboo", zh: "系在竹枝上", ja: "笹に結ぶ" },
      savedNote: {
        en: "Tied softly to the bamboo in Hakugyokurou ({year}). Saved locally only.",
        zh: "已替你轻轻系在白玉楼的竹枝上（{year}）。愿望仅保存在本机。",
        ja: "白玉楼の笹にそっと結びました（{year}）。願い事はこの端末にのみ保存されます。"
      },
      previewNote: {
        en: "Preview mode — this wish will not overwrite your real Tanzaku.",
        zh: "预览模式：本次短册不会覆盖你的真实七夕记录。",
        ja: "プレビュー中：この短冊は実際の記録には保存されません。"
      },
      saveFailed: {
        en: "Unable to save your wish right now. Please check your browser storage settings.",
        zh: "愿望暂时无法保存，请检查浏览器存储设置。",
        ja: "願い事を保存できませんでした。ブラウザのストレージ設定をご確認ください。"
      },
      lastYearTitle: {
        en: "Remember the wish you wrote in {year}?",
        zh: "还记得 {year} 年写下的愿望吗？",
        ja: "{year}年に書いた願い事を覚えていますか？"
      },
      closeBtn: { en: "Close", zh: "收好", ja: "閉じる" }
    },
    tsukimi: {
      moonFirst: {
        en: "The Lunar Capital feels unusually close tonight.",
        zh: "月之都似乎离这里很近。",
        ja: "月の都が、すぐ近くにある気がする。"
      },
      moonRepeat: {
        en: "…Better not disturb the Lunarians.",
        zh: "……还是不要惊动月上的居民比较好。",
        ja: "……月の民は驚かせないほうがよさそうだ。"
      }
    }
  };

  // UI labels for Moon Info Card & Almanac runtime (sans-serif + ExoLight numbers)
  const UI_COPY = {
    en: {
      moonCardEyebrow: "MOON PHASE",
      moonButtonLabel: "Inspect current moon phase and Hakugyokurou almanac",
      illumination: "Illumination",
      nextFullMoon: "Next Full Moon",
      tonightFull: "Tonight",
      daysUnit: "{n} days",
      dayUnit: "1 day",
      currentSeason: "Current Season",
      almanacTime: "Hakugyokurou Time",
      activeEvent: "Active Event",
      previewBadge: "PREVIEW",
      recollectionNight: "Welcome back, traveler. The moon is lovely tonight."
    },
    zh: {
      moonCardEyebrow: "MOON PHASE",
      moonButtonLabel: "查看当前月相与白玉楼岁时记",
      illumination: "月面照明比例",
      nextFullMoon: "距离下次满月",
      tonightFull: "就是今夜",
      daysUnit: "{n} 天",
      dayUnit: "1 天",
      currentSeason: "当前季节",
      almanacTime: "白玉楼时间",
      activeEvent: "当前节庆",
      previewBadge: "预览中",
      recollectionNight: "欢迎回来，旅人。今晚的月色很好。"
    },
    ja: {
      moonCardEyebrow: "MOON PHASE",
      moonButtonLabel: "現在の月相と白玉楼歳時記を見る",
      illumination: "月面輝面比",
      nextFullMoon: "次の満月まで",
      tonightFull: "今夜",
      daysUnit: "{n} 日",
      dayUnit: "1 日",
      currentSeason: "現在の季節",
      almanacTime: "白玉楼時間",
      activeEvent: "開催中の催し",
      previewBadge: "プレビュー",
      recollectionNight: "おかえりなさい、旅人。今夜は月が綺麗ですね。"
    }
  };

  // Declarative Event Registry
  // Adding a new standard holiday only requires appending an object here.
  const EVENTS = [
    {
      id: "nye",
      category: "seasonal",
      priority: 100,
      enabled: true,
      matcher: { type: "fixed", month: 12, day: 31 },
      timeWindow: { startHour: 23, startMinute: 50, endHour: 24, endMinute: 0 },
      palette: {
        dark: { accent: "#f6d78e", glow: "rgba(246, 215, 142, 0.2)" },
        light: { accent: "#b67e19", glow: "rgba(182, 126, 25, 0.14)" }
      },
      name: { en: "New Year's Eve", zh: "白玉楼跨年夜", ja: "大晦日" },
      greeting: {
        en: "The final moments of the year are passing quietly in Hakugyokurou.",
        zh: "今年的最后几分钟，正在白玉楼静静流逝。",
        ja: "一年の最後のひとときが、白玉楼で静かに過ぎていきます。"
      },
      statusIdle: {
        en: "Counting down to the New Year",
        zh: "正在白玉楼等待新年零点",
        ja: "白玉楼で年越しを待機中"
      },
      particlePreset: "christmas_stars",
      decor: ["nye_banner"],
      effectModule: "nye_countdown",
      journal: {
        recordable: true,
        icon: "nye",
        title: { en: "Crossing Into the New Year", zh: "白玉楼跨年", ja: "白玉楼の年越し" }
      }
    },
    {
      id: "newyear",
      category: "seasonal",
      priority: 95,
      enabled: true,
      matcher: { type: "range", start: "01-01", end: "01-03" },
      palette: {
        dark: { accent: "#f4b97c", glow: "rgba(232, 118, 124, 0.18)" },
        light: { accent: "#b83a4b", glow: "rgba(204, 140, 56, 0.15)" }
      },
      name: { en: "Hakugyokurou New Year", zh: "白玉楼新年", ja: "白玉楼の新年" },
      greeting: {
        en: "Happy New Year. May this year's journey bring many sights worth keeping.",
        zh: "新年快乐。愿今年的旅途，也能遇见许多值得珍藏的风景。",
        ja: "あけましておめでとうございます。今年の旅でも、大切な景色にたくさん出会えますように。"
      },
      statusIdle: {
        en: "Welcoming the New Year at Hakugyokurou",
        zh: "在白玉楼迎新中",
        ja: "白玉楼で新年を迎えています"
      },
      particlePreset: "newyear_plum",
      decor: ["newyear_badge"],
      effectModule: "newyear_omikuji",
      journal: {
        recordable: true,
        icon: "newyear",
        title: { en: "New Year at Hakugyokurou", zh: "新年初诣", ja: "白玉楼の新年" }
      }
    },
    {
      id: "christmas",
      category: "seasonal",
      priority: 90,
      enabled: true,
      matcher: { type: "range", start: "12-24", end: "12-25" },
      palette: {
        dark: { accent: "#f4d28b", glow: "rgba(244, 210, 139, 0.18)" },
        light: { accent: "#b27d1c", glow: "rgba(178, 125, 28, 0.13)" }
      },
      name: { en: "Christmas", zh: "圣诞节", ja: "クリスマス" },
      greeting: {
        en: "Snowflakes and golden starlight drift across Hakugyokurou. Merry Christmas.",
        zh: "雪花与金色星光正落在庭院里。圣诞快乐。",
        ja: "雪と金色の星明かりが庭に降り注ぐ夜。メリークリスマス。"
      },
      statusIdle: {
        en: "Spending a quiet Christmas at Hakugyokurou",
        zh: "在白玉楼过圣诞中",
        ja: "白玉楼で静かなクリスマスを過ごし中"
      },
      particlePreset: "christmas_stars",
      decor: ["santa_hat"],
      effectModule: "christmas_gift",
      journal: {
        recordable: true,
        icon: "christmas",
        title: { en: "Winter Gift", zh: "冬日赠礼", ja: "冬の贈り物" }
      }
    },
    {
      id: "anniversary",
      category: "anniversary",
      priority: 85,
      enabled: true,
      matcher: { type: "site_anniversary", since: SITE_LAUNCH_DATE },
      palette: {
        dark: { accent: "#f5b8d4", glow: "rgba(245, 184, 212, 0.2)" },
        light: { accent: "#b83c72", glow: "rgba(184, 60, 114, 0.14)" }
      },
      name: { en: "Hakugyokurou Anniversary", zh: "白玉楼建站周年", ja: "白玉楼 周年記念" },
      greeting: {
        en: "Today marks {years} year(s) since Hakugyokurou opened its doors. Thank you for being here.",
        zh: "今天是白玉楼建站 {years} 周年。谢谢你来到这里。",
        ja: "今日は白玉楼が開いてから {years} 周年。ここへ訪れてくれてありがとう。"
      },
      statusIdle: {
        en: "Celebrating Hakugyokurou's anniversary",
        zh: "正在庆祝白玉楼建站周年",
        ja: "白玉楼の周年をお祝い中"
      },
      particlePreset: "christmas_stars",
      decor: ["anniversary_badge"],
      effectModule: "site_anniversary",
      journal: {
        recordable: true,
        icon: "anniversary",
        title: { en: "Hakugyokurou Anniversary", zh: "白玉楼周年", ja: "白玉楼記念日" }
      }
    },
    {
      id: "visitor_anniversary",
      category: "anniversary",
      priority: 70,
      enabled: true,
      matcher: { type: "visitor_anniversary" },
      palette: {
        dark: { accent: "#a8d4ff", glow: "rgba(168, 212, 255, 0.18)" },
        light: { accent: "#2c62b0", glow: "rgba(44, 98, 176, 0.12)" }
      },
      name: { en: "First Encounter Anniversary", zh: "初遇周年纪念", ja: "初めての訪問記念日" },
      greeting: {
        en: "It has been {years} year(s) since you first stepped into Hakugyokurou. Welcome back.",
        zh: "距离你第一次来到白玉楼，已经过去 {years} 年了。欢迎回来。",
        ja: "あなたが初めて白玉楼を訪れてから、ちょうど {years} 年が経ちました。おかえりなさい。"
      },
      statusIdle: null,
      particlePreset: "none",
      decor: [],
      effectModule: null,
      journal: {
        recordable: true,
        icon: "visitor_anniversary",
        title: { en: "First Encounter Anniversary", zh: "初遇周年", ja: "初訪問記念日" }
      }
    },
    {
      id: "tsukimi",
      category: "seasonal",
      priority: 94,
      enabled: true,
      matcher: {
        type: "lunar_table",
        dates: {
          2026: "09-25",
          2027: "09-15",
          2028: "10-03",
          2029: "09-22",
          2030: "09-12",
          2031: "10-01",
          2032: "09-19",
          2033: "09-08",
          2034: "09-27",
          2035: "09-16"
        }
      },
      palette: {
        dark: { accent: "#f6d48a", glow: "rgba(246, 212, 138, 0.2)" },
        light: { accent: "#a87418", glow: "rgba(168, 116, 24, 0.14)" }
      },
      name: { en: "Harvest Moon · Tsukimi", zh: "十五夜 · 月见祭", ja: "十五夜 · 月見祭" },
      greeting: {
        en: "The moon is lovely tonight. Some views are meant to be shared.",
        zh: "今晚的月亮很美。有些风景，值得和别人一起分享。",
        ja: "今夜は月が綺麗ですね。誰かと分かち合いたくなる景色があります。"
      },
      statusIdle: {
        en: "Moon-viewing under the harvest sky",
        zh: "在白玉楼赏十五夜明月",
        ja: "白玉楼でお月見中"
      },
      particlePreset: "none",
      decor: ["tsukimi_decor"],
      effectModule: null,
      journal: {
        recordable: true,
        icon: "tsukimi",
        title: { en: "Moonlit Meeting", zh: "月下相逢", ja: "月下の出会い" }
      }
    },
    {
      id: "tanabata",
      category: "seasonal",
      priority: 92,
      enabled: true,
      matcher: { type: "fixed", month: 7, day: 7 },
      palette: {
        dark: { accent: "#9ed8ff", glow: "rgba(158, 216, 255, 0.18)" },
        light: { accent: "#2868a8", glow: "rgba(40, 104, 168, 0.13)" }
      },
      name: { en: "Tanabata", zh: "七夕", ja: "七夕" },
      greeting: {
        en: "A faint Milky Way drifts across the courtyard tonight. Care to tie a wish to the bamboo?",
        zh: "今晚庭院上空泛起淡淡银河。要不要写下一张短册？",
        ja: "今夜は庭の空に淡い天の川が流れています。短冊に願いを託しませんか？"
      },
      statusIdle: {
        en: "Stargazing under the Tanabata sky",
        zh: "在白玉楼遥望银河",
        ja: "白玉楼で天の川を眺め中"
      },
      particlePreset: "none",
      decor: ["tanabata_milkyway"],
      effectModule: "tanabata_tanzaku",
      journal: {
        recordable: true,
        icon: "tanabata",
        title: { en: "Tanabata Wish", zh: "七夕之愿", ja: "七夕の願い" }
      }
    },
    {
      id: "hanami",
      category: "seasonal",
      priority: 88,
      enabled: true,
      matcher: { type: "range", start: "03-25", end: "04-10" },
      palette: {
        dark: { accent: "#f8b4d0", glow: "rgba(248, 180, 208, 0.22)" },
        light: { accent: "#c2467c", glow: "rgba(194, 70, 124, 0.15)" }
      },
      name: { en: "Saigyou Ayakashi Hanami", zh: "西行妖花见祭", ja: "西行妖花見祭" },
      greeting: {
        en: "The Saigyou Ayakashi is in full bloom under pale pink moonlight.",
        zh: "西行妖花见祭正值盛期，淡粉月光下满庭樱吹雪。",
        ja: "西行妖花見祭の季節です。淡い桜色の月明かりに花びらが舞っています。"
      },
      statusIdle: {
        en: "Viewing the Saigyou Ayakashi in full bloom",
        zh: "正在西行妖花见祭赏樱",
        ja: "西行妖花見祭でお花見中"
      },
      particlePreset: "hanami_dense",
      decor: ["hanami_silhouette"],
      effectModule: "hanami_card",
      journal: {
        recordable: true,
        icon: "hanami",
        title: { en: "Saigyou Ayakashi Hanami", zh: "西行妖花见祭", ja: "西行妖花見祭" }
      }
    },
    {
      id: "day_727",
      category: "easter_egg",
      priority: 65,
      enabled: true,
      matcher: { type: "fixed", month: 7, day: 27 },
      palette: {
        dark: { accent: "#8fd4ff", glow: "rgba(143, 212, 255, 0.16)" },
        light: { accent: "#286cb8", glow: "rgba(40, 108, 184, 0.12)" }
      },
      name: { en: "727 Day", zh: "727 纪念日", ja: "727の日" },
      greeting: {
        en: "Something in the courtyard looks strangely familiar today… (727)",
        zh: "今天的庭院里，总觉得某个数字格外眼熟……",
        ja: "今日の庭には、なんだか見覚えのある数字が紛れているような……"
      },
      statusIdle: null,
      particlePreset: "none",
      decor: [],
      effectModule: null,
      journal: {
        recordable: true,
        icon: "day_727",
        title: { en: "When You See It (727)", zh: "727 印记", ja: "727の記憶" }
      }
    },
    {
      id: "day_115",
      category: "easter_egg",
      priority: 60,
      enabled: true,
      matcher: { type: "fixed", month: 1, day: 15 },
      palette: {
        dark: { accent: "#6bc6ff", glow: "rgba(107, 198, 255, 0.2)" },
        light: { accent: "#1c6cb0", glow: "rgba(28, 108, 176, 0.14)" }
      },
      name: { en: "115 Day", zh: "115 Day", ja: "115 Day" },
      greeting: {
        en: "A faint Element 115 resonance hums quietly beneath the courtyard.",
        zh: "庭院深处似乎传来微弱的 Element 115 蓝色共鸣。",
        ja: "庭の奥から、Element 115 の淡い青い共鳴が静かに響いています。"
      },
      statusIdle: null,
      particlePreset: "none",
      decor: [],
      effectModule: null,
      journal: {
        recordable: true,
        icon: "day_115",
        title: { en: "115 Day · Group 935", zh: "115 Day 共鸣", ja: "115 Day 共鳴" }
      }
    },
    {
      id: "pi_day",
      category: "easter_egg",
      priority: 55,
      enabled: true,
      matcher: { type: "fixed", month: 3, day: 14 },
      palette: {
        dark: { accent: "#d8b4fe", glow: "rgba(216, 180, 254, 0.16)" },
        light: { accent: "#7c3aed", glow: "rgba(124, 58, 237, 0.12)" }
      },
      name: { en: "Pi Day", zh: "圆周率日 · Pi Day", ja: "円周率の日 · Pi Day" },
      greeting: {
        en: "3.14159265… Happy Pi Day. Keep an eye on the pie before Yuyuko finds it.",
        zh: "3.14159265……圆周率日快乐，小心派被幽幽子先吃掉。",
        ja: "3.14159265……円周率の日です。パイは幽々子に見つかる前にどうぞ。"
      },
      statusIdle: null,
      particlePreset: "none",
      decor: [],
      effectModule: null,
      journal: {
        recordable: true,
        icon: "pi_day",
        title: { en: "Pi Day (3.14)", zh: "圆周率日", ja: "円周率の日" }
      }
    }
  ];

  // Extension hook for optional personal anniversaries (birthday, Arcaea, VRChat, Japan, etc.).
  // Add entries following the same schema as EVENTS without touching almanac.js core logic.
  const PERSONAL_EVENTS = [];

  const exportsObj = {
    SITE_LAUNCH_DATE,
    MOON_PHASES,
    TIME_PERIODS,
    OMIKUJI_FORTUNES,
    CEREMONY_COPY,
    UI_COPY,
    EVENTS,
    PERSONAL_EVENTS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportsObj;
  }
  if (rootScope && typeof rootScope === "object") {
    rootScope.ALMANAC_DATA = exportsObj;
  }
})(typeof window !== "undefined" ? window : globalThis);
