// ============================================================================
// Hakugyokurou Kitchen Recipe Data (EN / 中文 / 日本語)
// Source of truth: docs/kitchen.md
// ============================================================================

window.KITCHEN_DATA = {
  i18n: {
    en: {
      siteTitle: "Kitchen · Saigyouji UUZ",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      eyebrow: "HAKUGYOKUROU KITCHEN",
      title: "Hakugyokurou Kitchen",
      subtitle: "Homemade Japanese-inspired recipes cooked on an IH stove — real proportions, tasting notes, and version logs.",
      footerSection: "Hakugyokurou · Kitchen",
      countUnit: "Recipe",
      countUnitPlural: "Recipes",
      openRecipe: "Read recipe →",
      ingredientsHeading: "Ingredients",
      ingredientsHint: "Tap any ingredient to check it off while cooking.",
      stepsHeading: "Steps",
      notesHeading: "UUZ's Notes",
      prevRecipe: "← Prev",
      nextRecipe: "Next →",
      manualCopy: "Couldn’t copy automatically. Copy this link:",
      copyLink: "Copy link",
      copiedLink: "Copied ✓",
      closeLabel: "Close recipe",
      noTime: "Not timed",
      emptyCategory: "No recipes in this category yet.",
      status: {
        verified: "Verified",
        final: "Finalized",
        partial: "Partial Est.",
        draft: "Draft"
      }
    },
    zh: {
      siteTitle: "白玉楼厨房 · Saigyouji UUZ",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      eyebrow: "HAKUGYOKUROU KITCHEN",
      title: "白玉楼厨房",
      subtitle: "在 IH 电磁炉上反复试做的家常食谱手帐——记录真实用量、火候挡位、实做笔记与版本演进。",
      footerSection: "白玉楼 · 厨房",
      countUnit: "道食谱",
      countUnitPlural: "道食谱",
      openRecipe: "查看做法 →",
      ingredientsHeading: "食材清单",
      ingredientsHint: "做饭时点击任意一行食材即可勾选划掉。",
      stepsHeading: "做法步骤",
      notesHeading: "UUZ 的笔记",
      prevRecipe: "← 上一道",
      nextRecipe: "下一道 →",
      manualCopy: "自动复制失败，请手动复制下方链接。",
      copyLink: "复制链接",
      copiedLink: "已复制 ✓",
      closeLabel: "关闭食谱",
      noTime: "未记录耗时",
      emptyCategory: "这个分类暂时还没有收录食谱。",
      status: {
        verified: "已验证",
        final: "正式定稿",
        partial: "参数参考",
        draft: "待验证"
      }
    },
    ja: {
      siteTitle: "白玉楼キッチン · Saigyouji UUZ",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      eyebrow: "HAKUGYOKUROU KITCHEN",
      title: "白玉楼キッチン",
      subtitle: "IH コンロで作る普段の家庭料理レシピ帖。実際の分量、火加減、試作メモとバージョン記録。",
      footerSection: "白玉楼 · キッチン",
      countUnit: "品",
      countUnitPlural: "品",
      openRecipe: "レシピを見る →",
      ingredientsHeading: "材料",
      ingredientsHint: "調理中に材料をタップするとチェックできます。",
      stepsHeading: "作り方",
      notesHeading: "UUZ のメモ",
      prevRecipe: "← 前へ",
      nextRecipe: "次へ →",
      manualCopy: "自動コピーできませんでした。下のリンクをコピーしてください。",
      copyLink: "リンクをコピー",
      copiedLink: "コピー済み ✓",
      closeLabel: "レシピを閉じる",
      noTime: "所要時間未記録",
      emptyCategory: "このカテゴリのレシピはまだありません。",
      status: {
        verified: "検証済",
        final: "定稿",
        partial: "参考値あり",
        draft: "仮レシピ"
      }
    }
  },

  filters: [
    { id: "all", label: { en: "All", zh: "全部", ja: "すべて" } },
    { id: "noodles", label: { en: "Pasta & Yakisoba", zh: "意面与炒面", ja: "パスタ・焼きそば" } },
    { id: "mains", label: { en: "Soup & Mains", zh: "汤物与主菜", ja: "汁物・おかず" } },
    { id: "sweets", label: { en: "Sweets & Drinks", zh: "甜品与热饮", ja: "甘味・ドリンク" } },
    { id: "discoveries", label: { en: "Happy Accidents", zh: "意外发现", ja: "偶然の発見" } }
  ],

  recipes: [
    {
      id: "tuna-pasta",
      code: "M01",
      version: "V1.0",
      status: "verified",
      category: "noodles",
      date: "2026-11-10",
      cover: "./assets/kitchen/tuna-garlic-soy.webp",
      title: {
        en: "Japanese Garlic Soy Tuna Pasta",
        zh: "日式蒜香酱油金枪鱼意面",
        ja: "和風にんにく醤油ツナパスタ"
      },
      subtitle: {
        en: "Japanese-style Pasta · Rating 5/5",
        zh: "日式意面 · 满意度 5/5",
        ja: "和風パスタ · 満足度 5/5"
      },
      alt: {
        en: "Garlic soy spaghetti tossed with flaked tuna, onion, and sausage",
        zh: "蒜香酱油意面拌金枪鱼、洋葱和香肠",
        ja: "ツナ・玉ねぎ・ソーセージのにんにく醤油パスタ"
      },
      servings: { en: "1 serving", zh: "1 人份", ja: "1人前" },
      time: null,
      ingredients: [
        { name: { en: "Dry spaghetti", zh: "干意面", ja: "乾燥パスタ" }, amount: { en: "100 g", zh: "100 g", ja: "100 g" } },
        { name: { en: "Oil-packed canned tuna", zh: "油浸金枪鱼", ja: "オイル漬けツナ缶" }, amount: { en: "~70 g (1 can)", zh: "约 70 g（1 罐）", ja: "約70 g（1缶）" } },
        { name: { en: "Onion", zh: "洋葱", ja: "玉ねぎ" }, amount: { en: "1/4", zh: "1/4 个", ja: "1/4個" } },
        { name: { en: "Sausages", zh: "香肠", ja: "ソーセージ" }, amount: { en: "2", zh: "2 根", ja: "2本" } },
        { name: { en: "Garlic paste", zh: "蒜泥", ja: "おろしにんにく" }, amount: { en: "5 ml", zh: "5 ml", ja: "5 ml" } },
        { name: { en: "Reserved tuna can oil", zh: "金枪鱼罐头油", ja: "ツナ缶のオイル" }, amount: { en: "10 ml", zh: "10 ml", ja: "10 ml" } },
        { name: { en: "Soy sauce", zh: "酱油", ja: "醤油" }, amount: { en: "10 ml", zh: "10 ml", ja: "10 ml" } },
        { name: { en: "Pasta cooking water", zh: "煮面水", ja: "ゆで汁" }, amount: { en: "30–45 ml", zh: "30–45 ml", ja: "30〜45 ml" } },
        { name: { en: "Black pepper", zh: "黑胡椒", ja: "黒こしょう" }, amount: { en: "Pinch", zh: "少许", ja: "少々" } }
      ],
      steps: {
        en: [
          "Boil spaghetti according to package instructions. Reserve pasta water before draining, and save 10 ml of oil when opening the tuna can.",
          "Add tuna oil to a frying pan and sauté sliced onion and sausage over medium heat for 2–3 minutes.",
          "Add garlic paste and sauté for about 20 seconds.",
          "Add flaked tuna and stir-fry for 30–60 seconds.",
          "Add cooked spaghetti and pasta water, then drizzle soy sauce around the rim of the pan.",
          "Toss together for 30–60 seconds and finish with a pinch of black pepper."
        ],
        zh: [
          "按包装标注的时间煮意面。捞出前留好煮面水，开金枪鱼罐头时另留 10 ml 油。",
          "平底锅中加入罐头油，中火炒洋葱和香肠 2–3 分钟。",
          "加入蒜泥，炒约 20 秒。",
          "加入金枪鱼，炒 30–60 秒。",
          "放入意面，加入煮面水，沿锅边淋入酱油。",
          "翻拌 30–60 秒，撒少许黑胡椒即可。"
        ],
        ja: [
          "袋の表示通りにパスタを茹でる。湯切り前にゆで汁を取り置き、ツナ缶のオイルも 10 ml 残す。",
          "フライパンにツナ缶のオイルを入れ、中火で玉ねぎとソーセージを 2〜3 分炒める。",
          "おろしにんにくを加えて約 20 秒炒める。",
          "ツナを加えて 30〜60 秒炒める。",
          "茹でたパスタとゆで汁を入れ、鍋肌から醤油を回し入れる。",
          "30〜60 秒ほど手早く絡め、黒こしょうを振って完成。"
        ]
      },
      notes: {
        en: "Saltiness, tuna umami, and oil balance are spot-on. The only slight regret is that the garlic aroma could be a bit more pronounced.",
        zh: "咸度、金枪鱼的鲜味和油量都刚好，唯一有点遗憾的是蒜香不够明显。",
        ja: "塩気・ツナの旨味・油分のバランスはちょうど良い。唯一、にんにくの香りがもう少し強くてもよかった。"
      },
      extraNote: {
        label: { en: "Next time", zh: "下次想试", ja: "次回試したいこと" },
        text: {
          en: "Increase garlic paste from 5 ml to 7.5 ml while keeping everything else unchanged. Untested yet, so V1.0 stays at 5 ml.",
          zh: "蒜泥从 5 ml 增至 7.5 ml，其他用量不变。这个调整还没验证，V1.0 仍用 5 ml。",
          ja: "おろしにんにくを 5 ml → 7.5 ml に増量してみる（他の分量は同じ）。未検証のため V1.0 は 5 ml のまま。"
        }
      }
    },
    {
      id: "pancakes",
      code: "D01",
      version: "V1.0",
      status: "verified",
      category: "sweets",
      date: "2026-12-13",
      cover: "./assets/kitchen/japanese-pancakes.webp",
      title: {
        en: "Japanese Skillet Pancakes",
        zh: "日式松饼",
        ja: "ホットケーキ"
      },
      subtitle: {
        en: "Skillet Dessert · Verified",
        zh: "平底锅甜点 · 制作成功",
        ja: "フライパンおやつ · 成功"
      },
      alt: {
        en: "Plain golden-brown Japanese mini pancakes stacked on a dessert plate",
        zh: "叠在甜品碟上的原味日式小松饼",
        ja: "デザート皿に重ねたプレーンなミニホットケーキ"
      },
      servings: { en: "~5 mini pancakes", zh: "约 5 块小松饼", ja: "ミニ約5枚" },
      time: null,
      ingredients: [
        { name: { en: "Pancake mix", zh: "松饼粉", ja: "ホットケーキミックス" }, amount: { en: "200 g", zh: "200 g", ja: "200 g" } },
        { name: { en: "Milk", zh: "牛奶", ja: "牛乳" }, amount: { en: "150 ml", zh: "150 ml", ja: "150 ml" } },
        { name: { en: "Egg", zh: "鸡蛋", ja: "卵" }, amount: { en: "1", zh: "1 个", ja: "1個" } }
      ],
      steps: {
        en: [
          "Whisk pancake mix, milk, and egg into a smooth batter.",
          "Preheat a frying pan on IH level 3 for 1 minute.",
          "Pour batter in batches and cook the first side on IH level 2–3 for about 3 minutes.",
          "Flip and cook the second side on level 2–3 for about 2 minutes (per batch).",
          "Repeat until all batter is cooked and stack on a dessert plate."
        ],
        zh: [
          "将松饼粉、牛奶和鸡蛋搅拌成均匀的面糊。",
          "平底锅用 IH 三挡预热 1 分钟。",
          "分次倒入面糊，用二至三挡煎第一面约 3 分钟。",
          "翻面，用二至三挡再煎约 2 分钟。以上为每批时间。",
          "依次煎完，叠放在甜品碟上。"
        ],
        ja: [
          "ホットケーキミックス・牛乳・卵をダマがなくなるまで混ぜる。",
          "フライパンを IH 火力 3 で 1 分予熱する。",
          "生地を少しずつ流し、火力 2〜3 で片面約 3 分焼く。",
          "裏返して火力 2〜3 でさらに約 2 分焼く（1回あたりの目安）。",
          "順に焼き上げてデザート皿に重ねる。"
        ]
      },
      notes: {
        en: "Lightly crisp exterior with a texture surprisingly close to café pancakes. 200 g of mix yields about 5 mini pancakes — great value. Cooking on level 3 all the way also works well; pairs wonderfully with Earl Grey tea.",
        zh: "表面微脆，口感已经很接近外面卖的甜品。200 g 松饼粉能做约 5 块小松饼，自己做很划算。全程三挡也成功过，配伯爵红茶很合适。",
        ja: "表面がほんのりサクッとしてお店のおやつに近い食感。200 g でミニ 5 枚ほど焼けてコスパも良い。ずっと火力 3 でも成功。アールグレイ紅茶によく合う。"
      },
      extraNote: {
        label: { en: "Next time", zh: "下次想试", ja: "次回試したいこと" },
        text: {
          en: "Try making a sweet red bean (anko) stuffed version.",
          zh: "做成红豆夹馅版。",
          ja: "あんこを挟んだアレンジ版を作ってみる。"
        }
      }
    },
    {
      id: "oshiruko",
      code: "",
      version: "V1.0",
      status: "partial",
      category: "sweets",
      date: "2026-12-12",
      cover: "./assets/kitchen/oshiruko.webp",
      title: {
        en: "Oshiruko (Red Bean Mochi Soup)",
        zh: "日式红豆年糕汤",
        ja: "おしるこ"
      },
      subtitle: {
        en: "Warm Japanese Sweet · ★☆☆☆☆",
        zh: "日式热甜品 · おしるこ · 难度 ★☆☆☆☆",
        ja: "温かい和スイーツ · 難易度 ★☆☆☆☆"
      },
      alt: {
        en: "A small bowl of sweet red bean soup with a softened rectangular mochi",
        zh: "一碗红豆汤，汤中有一块煮软的切年糕",
        ja: "柔らかく煮た切り餅入りの温かいおしるこ"
      },
      servings: { en: "1 serving", zh: "1 人份", ja: "1人前" },
      time: { en: "5–10 min", zh: "5–10 分钟", ja: "5〜10分" },
      notice: {
        label: { en: "Estimated Ratio", zh: "用量说明", ja: "分量の目安" },
        text: {
          en: "Tested and succeeded, though exact weights weren't logged at the time. Targeting ~150 ml soup using a 1 g : 1 ml anko-to-water estimate; final volume not yet measured.",
          zh: "这道甜品做成功过，但当时的称量记录不完整。目标是约 150 ml 红豆汤，以下红豆馅和水的用量按 1 g 配 1 ml 暂估，成品体积未实测。",
          ja: "実作成功済みですが計量記録が不完全なため、仕上がり約 150 ml を目安にあんこ 1 g：水 1 ml の暫定値で記載しています。"
        }
      },
      ingredients: [
        { name: { en: "Gyomu Super sweet red bean paste (anko)", zh: "业务超市红豆馅（あんこ）", ja: "業務スーパーのあんこ" }, amount: { en: "~75 g (est.)", zh: "约 75 g（暂估）", ja: "約75 g（暫定）" } },
        { name: { en: "Water", zh: "水", ja: "水" }, amount: { en: "~75 ml (est.)", zh: "约 75 ml（暂估）", ja: "約75 ml（暫定）" } },
        { name: { en: "Japanese cut mochi (kirimochi)", zh: "日式切年糕（切り餅）", ja: "切り餅" }, amount: { en: "1 piece (~50 g)", zh: "1 块，约 50 g", ja: "1個（約50 g）" } },
        { name: { en: "Extra sugar", zh: "额外砂糖", ja: "追加の砂糖" }, amount: { en: "Not needed", zh: "无需添加", ja: "不要" } }
      ],
      steps: {
        en: [
          "Add sweet red bean paste and water to a small pot.",
          "Heat on IH level 4 (1200 W), stirring continuously until the paste dissolves smoothly.",
          "Add one piece of kirimochi.",
          "Once boiling, lower heat and simmer 3–5 minutes, stirring occasionally to prevent sticking; add a splash of water if too thick.",
          "Serve as soon as the mochi is soft inside — before it melts completely."
        ],
        zh: [
          "煮锅中放入红豆馅和水。",
          "用 IH 四挡（1200 W）加热，边加热边搅拌，让红豆馅充分化开。",
          "加入一块切年糕。",
          "沸腾后调低火力，继续煮 3–5 分钟。其间适当搅拌防止粘底，太稠时可少量补水。",
          "年糕内部软化后就盛出，不必等到完全融化。"
        ],
        ja: [
          "小鍋にあんこと水を入れる。",
          "IH 火力 4（1200 W）で混ぜながら加熱し、あんこをしっかり溶かす。",
          "切り餅を 1 個加える。",
          "沸騰したら火力を落とし、焦げ付かないよう時折混ぜながら 3〜5 分煮る。濃すぎる場合は少量の水を足す。",
          "餅の中まで柔らかくなったら、溶けきる前に器へ盛る。"
        ]
      },
      notes: {
        en: "The red bean paste is already sweet enough on its own. Perfect for a winter evening around 8–9 PM paired with unsweetened sencha or hojicha. Served in a Daiso small rice bowl (11.4 cm × 6.3 cm).",
        zh: "红豆馅本身的甜度就够了。冬天晚饭后，晚上八九点来一小碗，配无糖煎茶或焙茶。上次用的是大创的小饭碗，直径 11.4 cm，高 6.3 cm。",
        ja: "あんこ自体の甘さで十分。冬の夜 20〜21 時ごろ、無糖の煎茶やほうじ茶と一緒に小碗でいただくのがちょうどいい。ダイソーの小茶碗（直径 11.4 cm・高さ 6.3 cm）を使用。"
      }
    },
    {
      id: "clam-miso",
      code: "M09",
      version: "V1.0",
      status: "verified",
      category: "mains",
      date: "2026-12-08",
      cover: "./assets/kitchen/clam-shimeji-mochi-miso.webp",
      title: {
        en: "Clam, Shimeji & Mochi Miso Soup",
        zh: "蛤蜊蟹味菇年糕味噌汤",
        ja: "あさりとぶなしめじのお餅入り味噌汁"
      },
      subtitle: {
        en: "Breakfast Soup · ★☆☆☆☆",
        zh: "日式汤物 · 早餐 · 难度 ★☆☆☆☆",
        ja: "朝の汁物 · 難易度 ★☆☆☆☆"
      },
      alt: {
        en: "Miso soup with shelled clam meat, shimeji mushrooms, and two pieces of mochi",
        zh: "蛤蜊肉、蟹味菇和两块年糕煮成的味噌汤",
        ja: "むきあさり・ぶなしめじ・切り餅2個入りの味噌汁"
      },
      servings: { en: "1 serving", zh: "1 人份", ja: "1人前" },
      time: { en: "10–15 min", zh: "10–15 分钟", ja: "10〜15分" },
      equipment: {
        en: "Pot + 1500 W IH stove",
        zh: "使用煮锅和 1500 W IH 电磁炉",
        ja: "小鍋・1500 W IH コンロ使用"
      },
      ingredients: [
        { name: { en: "Water", zh: "水", ja: "水" }, amount: { en: "400 ml", zh: "400 ml", ja: "400 ml" } },
        { name: { en: "Liquid clam-dashi miso", zh: "液体味噌（液みそ 貝だし）", ja: "液みそ（貝だし）" }, amount: { en: "15–17 g", zh: "15–17 g", ja: "15〜17 g" } },
        { name: { en: "Frozen shelled clam meat", zh: "冷冻蛤蜊肉", ja: "冷凍むきあさり" }, amount: { en: "50 g", zh: "50 g", ja: "50 g" } },
        { name: { en: "Bunashimeji mushrooms", zh: "蟹味菇（ぶなしめじ）", ja: "ぶなしめじ" }, amount: { en: "50 g", zh: "50 g", ja: "50 g" } },
        { name: { en: "Japanese cut mochi (kirimochi)", zh: "日式切年糕（切り餅）", ja: "切り餅" }, amount: { en: "2 pieces (100 g)", zh: "2 块，共 100 g", ja: "2個（計100 g）" } }
      ],
      steps: {
        en: [
          "Trim the root end of the shimeji mushrooms and separate into small clusters by hand.",
          "Pour 400 ml cold water into a pot and add 50 g frozen clam meat directly without thawing.",
          "Bring to a boil on IH level 4 (1200 W), then add shimeji and mochi.",
          "Lower to level 3 to keep a gentle simmer for 4–5 minutes until clams are cooked through and mochi is soft inside.",
          "Turn off the heat, stir in 15–17 g liquid miso, and serve."
        ],
        zh: [
          "切去蟹味菇根部，用手分成小簇。",
          "锅中倒入 400 ml 冷水，放入 50 g 冷冻蛤蜊肉。这次直接冷水下锅，没有提前解冻。",
          "用 IH 四挡（1200 W）煮至沸腾，加入蟹味菇和年糕。",
          "转三挡保持微沸，再煮约 4–5 分钟，确认蛤蜊熟透、年糕内部软化。",
          "关火后加入 15–17 g 液体味噌，搅匀盛碗。"
        ],
        ja: [
          "ぶなしめじの石づきを切り落とし、手で小房に分ける。",
          "鍋に冷水 400 ml と冷凍むきあさり 50 g を解凍せずそのまま入れる。",
          "IH 火力 4（1200 W）で沸騰させ、しめじと切り餅を加える。",
          "火力 3 にして弱く沸騰させながら 4〜5 分煮て、あさりに火が通り餅の中が柔らかくなるのを確認する。",
          "火を止めてから液みそ 15〜17 g を溶き入れ、器に盛る。"
        ]
      },
      notes: {
        en: "Shimeji typically needs 3–5 minutes. Serve promptly once the mochi softens so it doesn't dissolve and stick. Adding miso off-heat preserves its aroma. No extra salt, soy sauce, or oil needed.",
        zh: "蟹味菇通常煮 3–5 分钟。年糕软了就及时出锅，煮得太久容易化开、粘底。味噌最后放，关火后化开能保留香气。无需另加盐、酱油或食用油。",
        ja: "しめじは 3〜5 分ほどで火が通る。餅は煮すぎると溶けて鍋底にくっつくので柔らかくなったらすぐ仕上げる。味噌は火を止めてから溶くと香りが立つ。塩・醤油・油は不要。"
      },
      extraNote: {
        label: { en: "Original Nutrition Est.", zh: "原笔记中的营养估算", ja: "元メモの栄養目安" },
        text: {
          en: "~280–320 kcal per serving, 8–12 g protein, ~55 g carbs (fat not recorded; figures not recalculated).",
          zh: "每份约 280–320 kcal，蛋白质 8–12 g，碳水化合物约 55 g。脂肪一栏缺失，以上数值未重新核算。",
          ja: "1食あたり約 280〜320 kcal、たんぱく質 8〜12 g、炭水化物約 55 g（脂質未記載・再計算なし）。"
        }
      }
    },
    {
      id: "yakisoba",
      code: "",
      version: "V1.0",
      status: "verified",
      category: "noodles",
      date: "2026-10-19",
      cover: "./assets/kitchen/garlic-pork-yakisoba.webp",
      title: {
        en: "Festival-Style Garlic Pork Yakisoba",
        zh: "祭典风蒜香猪肉炒面",
        ja: "お祭り風にんにく豚肉焼きそば"
      },
      subtitle: {
        en: "Yatai Street-Style Main · ★★☆☆☆",
        zh: "日式主食 · 祭典屋台料理 · 难度 ★★☆☆☆",
        ja: "屋台風メイン · 難易度 ★★☆☆☆"
      },
      alt: {
        en: "Pan-seared garlic pork yakisoba topped with white sesame and aonori",
        zh: "带有煎烤焦色的蒜香猪肉炒面，撒有白芝麻和青海苔",
        ja: "焼き色をつけたにんにく豚肉焼きそば（白ごま・青のり）"
      },
      servings: { en: "1 generous serving", zh: "1 人份（偏大）", ja: "1人前（やや大盛）" },
      time: { en: "10–15 min", zh: "10–15 分钟", ja: "10〜15分" },
      equipment: {
        en: "Lidded frying pan + 1500 W IH stove",
        zh: "使用带盖平底锅和 1500 W IH 电磁炉",
        ja: "蓋付きフライパン・1500 W IH コンロ使用"
      },
      ingredients: [
        { name: { en: "Steamed yakisoba noodles", zh: "日式蒸制炒面（焼きそば麺）", ja: "蒸し焼きそば麺" }, amount: { en: "200 g", zh: "200 g", ja: "200 g" } },
        { name: { en: "Pork slices", zh: "猪肉", ja: "豚肉" }, amount: { en: "80–100 g", zh: "80–100 g", ja: "80〜100 g" } },
        { name: { en: "Onion", zh: "洋葱", ja: "玉ねぎ" }, amount: { en: "1/4", zh: "1/4 个", ja: "1/4個" } },
        { name: { en: "Green bell pepper", zh: "青椒", ja: "ピーマン" }, amount: { en: "1", zh: "1 个", ja: "1個" } },
        { name: { en: "Garlic in oil", zh: "油浸蒜泥", ja: "オイル漬けにんにく" }, amount: { en: "5 ml (1 tsp)", zh: "5 ml（1 小勺）", ja: "5 ml（小さじ1）" } },
        { name: { en: "Yakisoba sauce", zh: "日式炒面酱", ja: "焼きそばソース" }, amount: { en: "30–40 g", zh: "30–40 g", ja: "30〜40 g" } },
        { name: { en: "Water for loosening noodles", zh: "拨散面条用水", ja: "麺ほぐし用の水" }, amount: { en: "0–30 ml as needed", zh: "按粘连程度加 0–30 ml", ja: "状態により 0〜30 ml" } },
        { name: { en: "Water for steaming frozen pork", zh: "焖冷冻猪肉用水", ja: "冷凍豚肉の蒸し水" }, amount: { en: "30–50 ml (if frozen)", zh: "仅用冷冻肉时另加 30–50 ml", ja: "冷凍時のみ 30〜50 ml" } },
        { name: { en: "White sesame & aonori", zh: "白芝麻、青海苔", ja: "白ごま・青のり" }, amount: { en: "Pinch each", zh: "各少许", ja: "各少々" } },
        { name: { en: "Shichimi chili", zh: "七味粉", ja: "七味唐辛子" }, amount: { en: "Optional", zh: "按喜好添加", ja: "お好みで" } }
      ],
      subtables: [
        {
          title: { en: "Water Guide for Loosening Noodles", zh: "拨散面条的加水量", ja: "麺をほぐす水量の目安" },
          rows: [
            { name: { en: "Loose, separates easily", zh: "松散，容易拨开", ja: "ほぐれやすい" }, amount: { en: "0 ml", zh: "0 ml", ja: "0 ml" } },
            { name: { en: "Slightly clumped", zh: "轻微粘连", ja: "少し固まり" }, amount: { en: "5–10 ml", zh: "5–10 ml", ja: "5〜10 ml" } },
            { name: { en: "Noticeably clumped", zh: "明显结团", ja: "しっかり固まり" }, amount: { en: "15–20 ml", zh: "15–20 ml", ja: "15〜20 ml" } },
            { name: { en: "Heavily clumped", zh: "严重结团", ja: "強く固まり" }, amount: { en: "20–30 ml", zh: "20–30 ml", ja: "20〜30 ml" } }
          ]
        },
        {
          title: { en: "Backup Homemade Yakisoba Sauce", zh: "备用炒面酱（双酱替代）", ja: "代用焼きそばソース（Wソース配合）" },
          rows: [
            { name: { en: "Japanese Worcestershire sauce", zh: "日式伍斯特酱（ウスターソース）", ja: "ウスターソース" }, amount: { en: "15 ml", zh: "15 ml", ja: "15 ml" } },
            { name: { en: "Chuno (medium-thick) sauce", zh: "日式中浓酱（中濃ソース）", ja: "中濃ソース" }, amount: { en: "10 ml", zh: "10 ml", ja: "10 ml" } },
            { name: { en: "Soy sauce", zh: "酱油", ja: "醤油" }, amount: { en: "5 ml", zh: "5 ml", ja: "5 ml" } },
            { name: { en: "Sugar", zh: "白砂糖", ja: "砂糖" }, amount: { en: "3 g", zh: "3 g", ja: "3 g" } }
          ]
        }
      ],
      steps: {
        en: [
          "Cook pork: If frozen, add 30–50 ml water, cover and steam on IH level 4 for 2–4 minutes, then uncover and evaporate moisture. Once cooked through, add garlic in oil and stir until fragrant.",
          "Cook vegetables: Add onion and green pepper and stir-fry on level 4 for 2–3 minutes until onion softens while pepper stays crisp. Remove pork and vegetables to a plate.",
          "Loosen noodles: Add steamed noodles directly (no pre-boiling). If clumped, add water per the guide above, cover 30–60 seconds, then gently loosen.",
          "Sear noodles alone: Spread noodles flat across the pan and sear on level 4–5 for ~1 minute, flip and sear 30–60 seconds more until lightly browned in spots.",
          "Combine & reduce: Return pork and vegetables, add yakisoba sauce, and stir-fry on level 4 for 1–2 minutes until evenly coated and dry. Top with aonori, white sesame, and optional shichimi."
        ],
        zh: [
          "炒猪肉：如果用冷冻猪肉，另加 30–50 ml 水，IH 四挡盖锅焖 2–4 分钟，再开盖炒干水分。确认猪肉熟透后加入油浸蒜泥，炒出香味。",
          "炒蔬菜：加入洋葱和青椒，四挡炒约 2–3 分钟。洋葱变软、青椒还有脆感时，把肉和菜一起盛出。",
          "拨散面条：蒸制炒面直接下锅，不用提前水煮。若有粘连，按上表加水，盖锅焖 30–60 秒再拨散。",
          "单独煎面：把面条均匀摊开，四至五挡煎约 1 分钟，翻面再煎 30–60 秒，让部分面条带上焦色。",
          "回锅收汁：倒回猪肉和蔬菜，加入炒面酱，四挡翻炒 1–2 分钟，直到酱汁均匀裹住面条并收干。出锅撒青海苔、白芝麻，喜欢辣味可以加七味粉。"
        ],
        ja: [
          "豚肉を炒める：冷凍の場合は水 30〜50 ml を加えて IH 火力 4 で 2〜4 分蒸し焼きにし、蓋を取って水分を飛ばす。火が通ったらにんにくを加えて香りを出す。",
          "野菜を炒める：玉ねぎとピーマンを加え、火力 4 で 2〜3 分炒める。玉ねぎがしんなりしピーマンに食感が残るうちに肉と一緒に一度取り出す。",
          "麺をほぐす：蒸し麺は下茹でせずそのまま投入。固まっている場合は目安量の水を加えて 30〜60 秒蒸し、ほぐす。",
          "麺だけ焼く：麺を広げて火力 4〜5 で約 1 分焼き、裏返してさらに 30〜60 秒焼き、所々に香ばしい焼き色をつける。",
          "仕上げ：具材を戻し、焼きそばソースを加えて火力 4 で 1〜2 分炒め絡め、水気を飛ばす。青のり・白ごま・お好みで七味を振る。"
        ]
      },
      notes: {
        en: "My favorite part is that slight toasted aroma from searing the noodles alone. Taking the meat and veggies out frees the whole pan surface for the noodles. Sweet onion, crisp pepper, rich sauce with zero pooled liquid — exactly the yatai yakisoba I wanted.",
        zh: "我最喜欢的是面条煎出来的那点焦香。肉菜先盛出来，留出整个锅底给面条，最后再合炒。洋葱带甜味，青椒还有脆感，酱汁浓但盘底不积水，这就是我想要的屋台炒面。",
        ja: "麺を単体で焼いた香ばしさが一番のお気に入り。具材を一度取り出してフライパン全面で麺を焼くのがポイント。玉ねぎの甘み、ピーマンの食感、汁気のない濃厚ソース——理想の屋台焼きそば。"
      }
    },
    {
      id: "naporitan",
      code: "M12",
      version: "V1.0",
      status: "partial",
      category: "noodles",
      date: "2026-09-29",
      cover: "./assets/kitchen/naporitan.webp",
      title: {
        en: "Japanese Naporitan Pasta",
        zh: "日式拿坡里意面",
        ja: "ナポリタン"
      },
      subtitle: {
        en: "Yoshoku Classic · Reference Params",
        zh: "日式洋食 · 部分参数补全",
        ja: "洋食パスタ · 一部パラメータ補完"
      },
      alt: {
        en: "Ketchup spaghetti with sliced sausage and steamed broccoli florets",
        zh: "番茄酱意面配切片香肠和西兰花",
        ja: "ソーセージとブロッコリーのケチャップナポリタン"
      },
      servings: { en: "1 serving", zh: "1 人份", ja: "1人前" },
      time: { en: "~15 min", zh: "约 15 分钟", ja: "約15分" },
      ingredients: [
        { name: { en: "Spaghetti", zh: "意面", ja: "パスタ" }, amount: { en: "100 g", zh: "100 g", ja: "100 g" } },
        { name: { en: "Sausages", zh: "香肠", ja: "ソーセージ" }, amount: { en: "2–3", zh: "2–3 根", ja: "2〜3本" } },
        { name: { en: "Broccoli florets", zh: "西兰花", ja: "ブロッコリー" }, amount: { en: "4–6 florets", zh: "4–6 朵", ja: "4〜6房" } },
        { name: { en: "Tomato ketchup", zh: "番茄酱", ja: "トマトケチャップ" }, amount: { en: "45 ml (3 tbsp)", zh: "45 ml（3 大勺）", ja: "45 ml（大さじ3）" } },
        { name: { en: "Water for boiling", zh: "煮面用水", ja: "茹で用の水" }, amount: { en: "1000 ml", zh: "1000 ml", ja: "1000 ml" } },
        { name: { en: "Salt", zh: "盐", ja: "塩" }, amount: { en: "Pinch", zh: "少许", ja: "少々" } },
        { name: { en: "Cooking oil", zh: "食用油", ja: "サラダ油" }, amount: { en: "5 ml", zh: "5 ml", ja: "5 ml" } }
      ],
      steps: {
        en: [
          "Add a pinch of salt to boiling water and cook spaghetti per package instructions (8-minute spaghetti used here).",
          "At minute 6, drop in the broccoli florets to cook together for the final 2 minutes, then drain everything together.",
          "Slice sausages. Heat oil in a pan and pan-fry sausages on IH level 3–4.",
          "Add ketchup and cook it in the pan for 30–60 seconds first to mellow out raw acidity.",
          "Toss in spaghetti and broccoli, lower to level 3, and stir-fry 1–2 minutes until evenly coated."
        ],
        zh: [
          "煮面水中加少许盐，按包装时间煮意面。这次用的是煮 8 分钟的意面。",
          "煮到第 6 分钟时放入西兰花，同煮最后 2 分钟，一起沥干。",
          "香肠切片。平底锅加油，用 IH 三至四挡炒香肠。",
          "加入番茄酱，先炒 30–60 秒，减轻生酸味。",
          "倒入意面和西兰花，转三挡翻炒 1–2 分钟，直到酱汁均匀裹住面条。"
        ],
        ja: [
          "塩少々を加えた湯でパスタを表示時間通りに茹でる（今回は 8 分茹でを使用）。",
          "残り 2 分（6 分経過時）でブロッコリーを加えて一緒に茹で、まとめて湯切りする。",
          "ソーセージを斜め切りにし、油を引いたフライパンで IH 火力 3〜4 で炒める。",
          "ケチャップを加え、酸味を飛ばすように 30〜60 秒先に炒める。",
          "パスタとブロッコリーを入れ、火力 3 で 1〜2 分炒め合わせて完成。"
        ]
      },
      notes: {
        en: "The key is letting the ketchup sizzle in the pan briefly before tossing with pasta. If switching pasta thickness, just remember broccoli only joins for the final 2 minutes.",
        zh: "这盘面的关键是让番茄酱先在锅里炒一会儿，再拌面。换用不同粗细的意面时，记住西兰花只跟着煮最后两分钟就好。",
        ja: "ケチャップを先にフライパンで少し炒めるのがポイント。パスタの太さを変えても、ブロッコリーは最後の 2 分だけ一緒に茹でれば OK。"
      },
      extraNote: {
        label: { en: "Record Note", zh: "记录说明", ja: "記録メモ" },
        text: {
          en: "Previously cooked; core quantities come from the 2026-09-29 note, while IH heat levels and stir-fry durations were filled in later as reference values.",
          zh: "这道面做过。主要用量来自 2026 年 9 月 29 日的笔记，炒制挡位和时长是后来补全的参考值。",
          ja: "実作済み。主な分量は 2026-09-29 のメモより。火力と炒め時間は後から補完した参考値です。"
        }
      }
    },
    {
      id: "cheese-ham-pasta",
      code: "M13",
      version: "V1.0",
      status: "verified",
      category: "noodles",
      date: "2026-10-08",
      cover: "./assets/kitchen/cheese-ham-pasta.webp",
      title: {
        en: "Creamy Cheese & Ham Pasta",
        zh: "芝士奶香火腿意面",
        ja: "チーズクリームハムパスタ"
      },
      subtitle: {
        en: "Cream Pasta · Verified",
        zh: "意面 · 实做验证",
        ja: "クリームパスタ · 検証済"
      },
      alt: {
        en: "Spaghetti coated in pale cheese cream sauce with ham, green pepper, and broccoli",
        zh: "裹着芝士奶酱的火腿意面，配青椒和西兰花",
        ja: "ハム・ピーマン・ブロッコリーのチーズクリームパスタ"
      },
      servings: { en: "1 serving", zh: "1 人份", ja: "1人前" },
      time: null,
      ingredients: [
        { name: { en: "Spaghetti", zh: "意面", ja: "パスタ" }, amount: { en: "120 g", zh: "120 g", ja: "120 g" } },
        { name: { en: "Milk", zh: "牛奶", ja: "牛乳" }, amount: { en: "150 ml", zh: "150 ml", ja: "150 ml" } },
        { name: { en: "Sliced cheese", zh: "芝士片", ja: "スライスチーズ" }, amount: { en: "1 slice", zh: "1 片", ja: "1枚" } },
        { name: { en: "Ham", zh: "火腿", ja: "ハム" }, amount: { en: "50 g", zh: "50 g", ja: "50 g" } },
        { name: { en: "Frozen onion", zh: "冷冻洋葱", ja: "冷凍玉ねぎ" }, amount: { en: "30 g", zh: "30 g", ja: "30 g" } },
        { name: { en: "Frozen green pepper", zh: "冷冻青椒", ja: "冷凍ピーマン" }, amount: { en: "20 g", zh: "20 g", ja: "20 g" } },
        { name: { en: "Frozen broccoli", zh: "冷冻西兰花", ja: "冷凍ブロッコリー" }, amount: { en: "50 g", zh: "50 g", ja: "50 g" } },
        { name: { en: "Garlic slices", zh: "蒜片", ja: "スライスにんにく" }, amount: { en: "3–5 slices", zh: "3–5 片", ja: "3〜5枚" } },
        { name: { en: "Cooking oil", zh: "食用油", ja: "サラダ油" }, amount: { en: "5 ml", zh: "5 ml", ja: "5 ml" } },
        { name: { en: "Dried basil", zh: "罗勒碎", ja: "乾燥バジル" }, amount: { en: "3–5 shakes", zh: "撒 3–5 下", ja: "3〜5振り" } },
        { name: { en: "Black pepper", zh: "黑胡椒", ja: "黒こしょう" }, amount: { en: "3–5 shakes (+2–3 to finish)", zh: "撒 3–5 下，出锅可另撒 2–3 下", ja: "3〜5振り（仕上げに+2〜3振り）" } },
        { name: { en: "Salt", zh: "盐", ja: "塩" }, amount: { en: "Pinch", zh: "少许", ja: "少々" } },
        { name: { en: "Grated parmesan", zh: "芝士粉", ja: "粉チーズ" }, amount: { en: "Optional", zh: "可选", ja: "お好みで" } }
      ],
      steps: {
        en: [
          "Cook spaghetti according to package instructions.",
          "Heat oil in a pan and sauté garlic slices and ham on IH level 4 until fragrant.",
          "Add frozen onion, green pepper, and broccoli; cook through and evaporate excess moisture.",
          "Lower to level 2–3, pour in 150 ml milk, and add 1 slice of cheese.",
          "Stir continuously for 3–5 minutes until the cheese melts into a smooth cream sauce.",
          "Add cooked spaghetti, dried basil, black pepper, and a pinch of salt; toss 1–2 minutes.",
          "Reduce on level 3 for 1–2 minutes. Finish with 2–3 extra shakes of black pepper."
        ],
        zh: [
          "按包装时间煮熟意面。",
          "平底锅中加油，用 IH 四挡炒香蒜片和火腿。",
          "放入冷冻洋葱、青椒和西兰花，炒熟并蒸发多余水分。",
          "降至二至三挡，倒入 150 ml 牛奶，放入 1 片芝士。",
          "持续搅拌 3–5 分钟，让芝士融化成奶酱。",
          "加入意面、罗勒碎、黑胡椒和少许盐，翻拌 1–2 分钟。",
          "用三挡再收汁 1–2 分钟。出锅后可再撒 2–3 下黑胡椒。"
        ],
        ja: [
          "パスタを表示時間通りに茹でる。",
          "フライパンに油を引き、IH 火力 4 でにんにくとハムを香りよく炒める。",
          "冷凍の玉ねぎ・ピーマン・ブロッコリーを加え、火を通しながら余分な水分を飛ばす。",
          "火力 2〜3 に落とし、牛乳 150 ml とスライスチーズ 1 枚を入れる。",
          "チーズが溶けてソース状になるまで 3〜5 分ほど混ぜ続ける。",
          "パスタ・バジル・黒こしょう・塩少々を加えて 1〜2 分絡める。",
          "火力 3 で 1〜2 分ほど煮詰め、仕上げにお好みで黒こしょうを 2〜3 振りする。"
        ]
      },
      notes: {
        en: "Tasted great — the sauce clings lightly to every strand without clumping. The only minor hassle is that reducing the milk takes a bit of patience.",
        zh: "这次味道挺好，奶酱能挂住面条，拌完也根根分明。唯一麻烦的是收汁有点费时间。",
        ja: "味はとても良く、ソースが麺にほどよく絡んでダマにならない。少し煮詰めるのに時間がかかる点だけ改善余地あり。"
      },
      extraNote: {
        label: { en: "V1.1 Planned Test", zh: "V1.1 待试", ja: "V1.1 試作予定" },
        text: {
          en: "Reduce milk from 150 ml to 120 ml and increase cheese from 1 slice to 1.5 slices to speed up reduction and deepen the cheese flavor.",
          zh: "牛奶从 150 ml 减到 120 ml，芝士片从 1 片增到 1.5 片，其他用量不变。想看看这样能否缩短收汁时间，让芝士味再浓一点。",
          ja: "牛乳を 150 ml → 120 ml に減らし、チーズを 1 枚 → 1.5 枚に増やして煮詰め時間短縮とコク強化を検証予定。"
        }
      }
    },
    {
      id: "verona-mocha",
      code: "B02",
      version: "V2.0",
      status: "final",
      category: "sweets",
      date: "2026-11-10",
      cover: "./assets/kitchen/verona-mocha.webp",
      title: {
        en: "Verona Mocha",
        zh: "Verona Mocha 摩卡咖啡",
        ja: "ヴェローナ・モカ"
      },
      subtitle: {
        en: "Hot Drink · Finalized V2.0",
        zh: "热饮 · 验证并定稿",
        ja: "ホットドリンク · V2.0 定稿"
      },
      alt: {
        en: "Warm drip-coffee mocha in a heat-resistant Japanese ceramic mug",
        zh: "耐热陶瓷杯中的滴滤咖啡摩卡",
        ja: "耐熱セラミックマグに注いだドリップモカコーヒー"
      },
      servings: { en: "1 mug", zh: "1 杯", ja: "1杯" },
      time: { en: "8–10 min", zh: "8–10 分钟", ja: "8〜10分" },
      ingredients: [
        { name: { en: "Starbucks Caffè Verona beans", zh: "Starbucks Caffè Verona 咖啡豆", ja: "Starbucks カフェ ベロナ豆" }, amount: { en: "14 g", zh: "14 g", ja: "14 g" } },
        { name: { en: "Hot water for pour-over", zh: "滴滤用水", ja: "ドリップ用のお湯" }, amount: { en: "180 ml", zh: "180 ml", ja: "180 ml" } },
        { name: { en: "Skim milk", zh: "脱脂牛奶", ja: "無脂肪乳" }, amount: { en: "100 ml", zh: "100 ml", ja: "100 ml" } },
        { name: { en: "Pure cocoa powder", zh: "纯可可粉", ja: "純ココアパウダー" }, amount: { en: "5 g", zh: "5 g", ja: "5 g" } },
        { name: { en: "Chocolate syrup", zh: "巧克力糖浆", ja: "チョコレートシロップ" }, amount: { en: "20 g", zh: "20 g", ja: "20 g" } }
      ],
      steps: {
        en: [
          "Weigh 14 g Caffè Verona coffee beans and grind.",
          "Pour-over brew with 180 ml hot water: bloom first, then pour in stages.",
          "Add 5 g pure cocoa powder and 20 g chocolate syrup into a heat-resistant mug.",
          "Pour in a splash of freshly brewed hot coffee first and stir thoroughly to dissolve the cocoa powder.",
          "Pour in the remaining coffee and stir well.",
          "Warm 100 ml skim milk to 60–65 °C, pour into the mug, and stir once more."
        ],
        zh: [
          "称取 14 g 咖啡豆，研磨。",
          "用 180 ml 热水滴滤萃取，先焖蒸，再分次注水。",
          "在耐热杯中加入 5 g 纯可可粉和 20 g 巧克力糖浆。",
          "先倒少量刚萃取的热咖啡，把可可粉充分搅开。",
          "倒入剩余咖啡，搅匀。",
          "将 100 ml 脱脂牛奶加热至 60–65 ℃，倒入杯中，再次搅匀。"
        ],
        ja: [
          "カフェ ベロナの豆 14 g を計量して挽く。",
          "180 ml のお湯で蒸らしを入れながらハンドドリップ抽出する。",
          "耐熱マグに純ココア 5 g とチョコレートシロップ 20 g を入れる。",
          "淹れたての熱いコーヒーを少量注ぎ、ココアパウダーをしっかり溶かす。",
          "残りのコーヒーを注いでよく混ぜる。",
          "無脂肪乳 100 ml を 60〜65 ℃ に温めて注ぎ、もう一度混ぜて完成。"
        ]
      },
      notes: {
        en: "Sweetness, coffee-to-milk ratio, and chocolate depth are all exactly where I want them. Locked in as V2.0. Always use a heat-resistant mug — regular beer glasses may not handle boiling-hot coffee.",
        zh: "甜度刚好，咖啡和牛奶的比例也刚好，巧克力味正合心意。V2.0 就按这个比例定稿。盛热咖啡要用耐热杯，普通啤酒杯未必适用。",
        ja: "甘さ、コーヒーとミルクの比率、チョコレートの風味すべて理想通り。この配合で V2.0 定稿。熱いコーヒーには必ず耐熱マグを使うこと。"
      }
    },
    {
      id: "yakitori",
      code: "M14",
      version: "V1.0",
      status: "partial",
      category: "mains",
      date: "2026-12-12",
      cover: "./assets/kitchen/yakitori.webp",
      title: {
        en: "Pan-Seared Yakitori (Shio / Tare)",
        zh: "盐味／照烧烧鸟",
        ja: "焼き鳥（塩／たれ）"
      },
      subtitle: {
        en: "Meat Dish · Seasoning Ratios Ref.",
        zh: "肉料理 · 调味比例参考",
        ja: "肉料理 · 調味比率は参考値"
      },
      alt: {
        en: "Four pan-seared chicken yakitori skewers showing shio and tare finishes",
        zh: "四串平底锅烧鸟，展示盐味和照烧两种做法",
        ja: "塩とたれの2種類を盛り合わせたフライパン焼き鳥4本"
      },
      servings: { en: "4 skewers", zh: "4 串", ja: "4本" },
      time: { en: "8–12 min", zh: "8–12 分钟", ja: "8〜12分" },
      ingredients: [
        { name: { en: "Frozen yakitori chicken skewers", zh: "冷冻烧鸟", ja: "冷凍焼き鳥" }, amount: { en: "4 skewers", zh: "4 串", ja: "4本" } },
        { name: { en: "Cooking oil", zh: "食用油", ja: "サラダ油" }, amount: { en: "Light drizzle", zh: "少许", ja: "少々" } }
      ],
      subtables: [
        {
          title: { en: "Choose Either Seasoning (for 4 skewers)", zh: "两种调味任选其一（4 串参考用量）", ja: "味付け2種（4本あたりの参考分量）" },
          rows: [
            { name: { en: "Shio (Salt)", zh: "盐味（塩）", ja: "塩味（塩）" }, amount: { en: "~0.5 g salt, pinch of black pepper", zh: "盐约 0.5 g、黑胡椒少许", ja: "塩 約0.5 g・黒こしょう少々" } },
            { name: { en: "Tare (Teriyaki glaze)", zh: "照烧酱味（たれ）", ja: "たれ味（照り焼き）" }, amount: { en: "10 ml soy sauce, 10 ml mirin, 5 ml sake, 3 g sugar (pre-mixed)", zh: "酱油 10 ml、味醂 10 ml、料理酒 5 ml、白砂糖 3 g（提前混匀）", ja: "醤油 10 ml・みりん 10 ml・料理酒 5 ml・砂糖 3 g（混ぜておく）" } }
          ]
        }
      ],
      steps: {
        en: [
          "Thaw the frozen yakitori skewers thoroughly in advance.",
          "Add a light film of oil to a frying pan and preheat on IH level 3.",
          "Place 4 skewers in the pan; sear the first side for ~3 minutes, flip, and sear ~3 minutes more.",
          "Continue turning as needed depending on thickness until the core reaches 75 °C for at least 1 minute.",
          "Finish with your chosen seasoning: Shio — sprinkle salt & black pepper and sear briefly; Tare — lower to IH level 2, pour in mixed glaze, turn to coat, and reduce 30–60 seconds."
        ],
        zh: [
          "提前将冷冻烧鸟充分解冻。",
          "平底锅加少许食用油，用 IH 三挡预热。",
          "放入 4 串烧鸟，第一面煎约 3 分钟，翻面再煎约 3 分钟。",
          "根据鸡肉厚度继续翻面加热，确保中心温度达到 75 ℃ 并保持至少 1 分钟。",
          "按口味完成最后一步：盐味撒盐和黑胡椒翻面短暂加热出锅；照烧降至 IH 二挡倒入酱汁翻面裹酱收汁 30–60 秒。"
        ],
        ja: [
          "冷凍焼き鳥をあらかじめしっかり解凍しておく。",
          "フライパンに少量の油を引き、IH 火力 3 で予熱する。",
          "焼き鳥 4 本を並べ、片面約 3 分ずつ両面を焼く。",
          "肉の厚みに応じて返しながら加熱し、中心温度 75 ℃ で 1 分以上火を通す。",
          "仕上げ：塩味は塩と黒こしょうを振ってさっと焼く。たれ味は火力 2 に落とし、混ぜたたれを加えて 30〜60 秒絡めながら煮詰める。"
        ]
      },
      notes: {
        en: "These frozen skewers were on the smaller side, and both shio and tare turned out delicious — definitely worth keeping both finishes.",
        zh: "这次买的冷冻烧鸟每串偏小，盐味和照烧都好吃，两种做法都值得留着。",
        ja: "今回買った冷凍焼き鳥はやや小ぶりだったが、塩もたれもどちらも美味しく、両方のレシピを残しておきたい。"
      },
      extraNote: {
        label: { en: "Record Note", zh: "记录说明", ja: "記録メモ" },
        text: {
          en: "4 skewers, both flavors, and ~3 min per side are from actual cooking notes. Exact seasoning amounts and tare proportions were added later as reference values.",
          zh: "4 串、两种口味和每面约 3 分钟来自实做记录。肉块大小会影响加热时间。具体调味用量和照烧酱比例是后来补全的参考值。",
          ja: "4本・2種・片面約3分は実作記録より。具体的な調味量とたれの配合は後から補完した参考値です。"
        }
      }
    },
    {
      id: "gochujang-yakisoba",
      code: "M15",
      version: "V0.9",
      status: "draft",
      category: "noodles",
      date: "Pending",
      cover: "./assets/kitchen/gochujang-yakisoba.webp",
      title: {
        en: "Gochujang Pork Yakisoba",
        zh: "韩式辣酱炒面",
        ja: "コチュジャン焼きそば"
      },
      subtitle: {
        en: "Yakisoba · V0.9 Provisional",
        zh: "炒面 · V0.9 暂定",
        ja: "焼きそば · V0.9 仮レシピ"
      },
      alt: {
        en: "Gochujang pork yakisoba with green pepper, onion, and white sesame",
        zh: "韩式辣酱猪肉炒面配青椒、洋葱和白芝麻",
        ja: "豚肉・ピーマン・玉ねぎ・白ごまのコチュジャン焼きそば"
      },
      servings: { en: "1 serving", zh: "1 人份", ja: "1人前" },
      time: { en: "10–15 min", zh: "10–15 分钟", ja: "10〜15分" },
      notice: {
        label: { en: "Original Note Pending", zh: "原配方待恢复", ja: "元メモ復元待ち" },
        text: {
          en: "Provisional version reconstructed using the Festival Garlic Pork Yakisoba method; original proportions and steps have not yet been verified.",
          zh: "以下是参照「祭典风蒜香猪肉炒面」的工艺整理的参考版，尚未核实当时的用量与步骤。",
          ja: "「お祭り風にんにく豚肉焼きそば」の工程を参考に仮整理した参考版です。当時の正確な分量・手順は未確認。"
        }
      },
      ingredients: [
        { name: { en: "Steamed yakisoba noodles", zh: "日式蒸制炒面", ja: "蒸し焼きそば麺" }, amount: { en: "200 g", zh: "200 g", ja: "200 g" } },
        { name: { en: "Pork slices", zh: "猪肉", ja: "豚肉" }, amount: { en: "80–100 g", zh: "80–100 g", ja: "80〜100 g" } },
        { name: { en: "Onion", zh: "洋葱", ja: "玉ねぎ" }, amount: { en: "40 g", zh: "40 g", ja: "40 g" } },
        { name: { en: "Green bell pepper", zh: "青椒", ja: "ピーマン" }, amount: { en: "30 g", zh: "30 g", ja: "30 g" } },
        { name: { en: "Garlic paste", zh: "蒜泥", ja: "おろしにんにく" }, amount: { en: "5 ml", zh: "5 ml", ja: "5 ml" } },
        { name: { en: "Cooking oil", zh: "食用油", ja: "サラダ油" }, amount: { en: "5 ml", zh: "5 ml", ja: "5 ml" } },
        { name: { en: "White sesame", zh: "白芝麻", ja: "白ごま" }, amount: { en: "Pinch", zh: "少许", ja: "少々" } }
      ],
      subtables: [
        {
          title: { en: "Gochujang Sauce & Finishing Oil", zh: "韩式炒面酱与收尾用油", ja: "コチュジャンだれ＆仕上げ油" },
          rows: [
            { name: { en: "Gochujang (Korean chili paste)", zh: "韩式辣酱（コチュジャン）", ja: "コチュジャン" }, amount: { en: "15 g", zh: "15 g", ja: "15 g" } },
            { name: { en: "Soy sauce", zh: "酱油", ja: "醤油" }, amount: { en: "10 ml", zh: "10 ml", ja: "10 ml" } },
            { name: { en: "Sugar", zh: "白砂糖", ja: "砂糖" }, amount: { en: "3 g", zh: "3 g", ja: "3 g" } },
            { name: { en: "Water", zh: "水", ja: "水" }, amount: { en: "20 ml", zh: "20 ml", ja: "20 ml" } },
            { name: { en: "Toasted sesame oil", zh: "芝麻油", ja: "ごま油" }, amount: { en: "5 ml (off heat)", zh: "5 ml，关火后另加", ja: "5 ml（火を止めてから）" } }
          ]
        }
      ],
      steps: {
        en: [
          "Pre-mix gochujang, soy sauce, sugar, and water; keep sesame oil aside for the finish.",
          "Heat cooking oil in a frying pan and stir-fry pork and garlic paste on IH level 4.",
          "Add onion and green pepper and cook 2–3 minutes until pork is cooked through.",
          "Remove pork and vegetables, spread the noodles flat, and sear them separately.",
          "Once lightly browned on both sides, return the pork and vegetables to the pan.",
          "Lower to level 3, pour in the gochujang sauce, and stir-fry 1–2 minutes.",
          "Turn off heat, drizzle toasted sesame oil, and finish with white sesame seeds."
        ],
        zh: [
          "提前混合韩式辣酱、酱油、白砂糖和水，芝麻油留到最后。",
          "平底锅加食用油，用 IH 四挡炒猪肉和蒜泥。",
          "加洋葱、青椒，继续炒 2–3 分钟，确认猪肉熟透。",
          "盛出肉菜，把面条摊开单独煎制。",
          "两面煎出少许焦香后，将肉菜倒回锅中。",
          "转三挡，倒入调好的炒面酱，翻炒 1–2 分钟。",
          "关火，加入芝麻油，撒上白芝麻。"
        ],
        ja: [
          "コチュジャン・醤油・砂糖・水をあらかじめ混ぜておく（ごま油は仕上げ用）。",
          "フライパンに油を引き、IH 火力 4 で豚肉とおろしにんにくを炒める。",
          "玉ねぎ・ピーマンを加えて 2〜3 分炒め、豚肉にしっかり火を通す。",
          "具材を一度取り出し、麺を広げて単体で焼く。",
          "両面に軽く焼き色がついたら具材を戻す。",
          "火力 3 にして混ぜたたれを回し入れ、1〜2 分炒め合わせる。",
          "火を止めてごま油を回しかけ、白ごまを振って完成。"
        ]
      },
      notes: {
        en: "Provisional V0.9 draft waiting for a fresh re-cook to verify spice level and sauce balance.",
        zh: "V0.9 暂定稿，等下次重新实做一次来核实辣度与酱汁收干比例。",
        ja: "V0.9 仮レシピ。次回あらためて実作して辛さとソースの絡み具合を検証予定。"
      }
    },
    {
      id: "honey-butter-scones",
      code: "D02",
      version: "V1.0",
      status: "verified",
      category: "sweets",
      date: "2026-12-20",
      cover: "./assets/kitchen/honey-butter-scones.webp",
      title: {
        en: "Honey Butter Scones",
        zh: "蜂蜜黄油司康",
        ja: "はちみつバタースコーン"
      },
      subtitle: {
        en: "Skillet Dessert · British Afternoon Tea · ★★☆☆☆",
        zh: "平底锅甜品 · 英式下午茶 · 难度 ★★☆☆☆",
        ja: "フライパンで作るお菓子 · 英国風アフタヌーンティー · 難易度 ★★☆☆☆"
      },
      alt: {
        en: "Golden honey butter scones served with strawberry jam and black tea",
        zh: "金黄色的蜂蜜黄油司康配草莓果酱和红茶",
        ja: "こんがり焼いたはちみつバタースコーンにいちごジャムと紅茶を添えて"
      },
      servings: { en: "6 scones", zh: "6 块", ja: "6個" },
      time: { en: "45–60 min", zh: "45–60 分钟", ja: "45〜60分" },
      equipment: {
        en: "Lidded frying pan + 1.5 kW IH stove",
        zh: "使用带盖平底锅和 1.5 kW IH 电磁炉",
        ja: "蓋付きフライパン・1.5 kW IH コンロ使用"
      },
      ingredients: [
        { name: { en: "Pancake mix", zh: "松饼粉（ホットケーキミックス）", ja: "ホットケーキミックス" }, amount: { en: "200 g", zh: "200 g", ja: "200 g" } },
        { name: { en: "Unsalted butter", zh: "无盐黄油", ja: "無塩バター" }, amount: { en: "50 g", zh: "50 g", ja: "50 g" } },
        { name: { en: "Milk", zh: "牛奶", ja: "牛乳" }, amount: { en: "60 ml", zh: "60 ml", ja: "60 ml" } },
        { name: { en: "Honey", zh: "蜂蜜", ja: "はちみつ" }, amount: { en: "10 g", zh: "10 g", ja: "10 g" } },
        { name: { en: "Strawberry jam", zh: "草莓果酱", ja: "いちごジャム" }, amount: { en: "To taste, for serving", zh: "适量，食用时添加", ja: "適量（食べるときに添える）" } }
      ],
      subtables: [
        {
          title: { en: "IH Heat Guide (1.5 kW)", zh: "IH 火力参考（1.5 kW）", ja: "IH 火加減の目安（1.5 kW）" },
          rows: [
            { name: { en: "Preheat pan", zh: "平底锅预热", ja: "フライパンを予熱" }, amount: { en: "Level 3 · ~1 min", zh: "3 挡 · 约 1 分钟", ja: "火力3・約1分" } },
            { name: { en: "First side", zh: "第一面煎制", ja: "片面を焼く" }, amount: { en: "Level 2–3 · ~5–8 min", zh: "2–3 挡 · 约 5–8 分钟", ja: "火力2〜3・約5〜8分" } },
            { name: { en: "Second side", zh: "翻面煎制", ja: "裏面を焼く" }, amount: { en: "Level 2–3 · ~5–8 min", zh: "2–3 挡 · 约 5–8 分钟", ja: "火力2〜3・約5〜8分" } },
            { name: { en: "Cook through, covered", zh: "内部焖熟", ja: "蓋をして中まで火を通す" }, amount: { en: "Level 2 · adjust as needed", zh: "2 挡 · 视熟度调整", ja: "火力2・火の通り具合で調整" } },
            { name: { en: "Uncover & crisp", zh: "揭盖收干", ja: "蓋を取って表面を乾かす" }, amount: { en: "Level 2 · 1 min each side", zh: "2 挡 · 两面各 1 分钟", ja: "火力2・両面各1分" } },
            { name: { en: "Rest after cooking", zh: "出锅定型", ja: "焼き上がりを休ませる" }, amount: { en: "Off heat · 5–10 min", zh: "关火 · 静置 5–10 分钟", ja: "火を止めて5〜10分" } }
          ]
        }
      ],
      steps: {
        en: [
          "Cut the chilled unsalted butter into small pieces and add it to the pancake mix.",
          "Rub the butter into the mix gently with your fingertips until it forms loose, fine crumbs.",
          "Combine the milk and honey, then add them to the dry mixture in three batches.",
          "Gently combine and press into a dough without overworking it.",
          "Chill the dough in the refrigerator for about 15 minutes.",
          "Flatten the dough, cut it in half, and stack the halves. Repeat this folding process twice in total.",
          "Press the dough to about 2 cm thick and cut it into 6 pieces.",
          "Preheat the frying pan. Add the scones in batches without oil, then cover and cook.",
          "Once the bases turn golden, flip the scones, cover the pan again, and cook until both sides are golden and the centres are cooked through.",
          "Insert a toothpick into the centre. Once no wet dough clings to it, uncover and crisp each side for about 1 minute.",
          "Remove from the pan, rest for 5–10 minutes, and serve warm."
        ],
        zh: [
          "将冷藏的无盐黄油切成小块，加入松饼粉。",
          "用手将黄油与松饼粉轻轻搓拌，直至呈松散的细碎颗粒状。",
          "将牛奶与蜂蜜混合，分三次加入粉中。",
          "轻轻混合并捏成面团，避免过度揉搓。",
          "将面团放入冰箱冷藏约 15 分钟。",
          "取出面团，压平、切成两半并叠放，共进行两次折叠操作。",
          "将面团压至约 2 cm 厚，切成 6 块。",
          "平底锅提前预热，无需放油，将司康分批放入，盖上锅盖煎制。",
          "底部呈金黄色后翻面，继续盖锅盖加热，直至两面上色且内部熟透。",
          "用牙签插入中心检查熟度，确认没有附着湿黏的生面团后，揭盖将两面各煎约 1 分钟。",
          "出锅静置 5–10 分钟，趁温热食用。"
        ],
        ja: [
          "冷蔵庫で冷やした無塩バターを小さく切り、ホットケーキミックスに加える。",
          "指先でバターと粉を優しくすり合わせ、さらさらとした細かいそぼろ状にする。",
          "牛乳とはちみつを混ぜ、粉に3回に分けて加える。",
          "練りすぎないように優しく混ぜ、押しまとめて生地にする。",
          "生地を冷蔵庫で約15分休ませる。",
          "生地を平らに伸ばして半分に切り、重ね合わせる。この折り重ねを計2回行う。",
          "生地を約2 cmの厚さに伸ばし、6個に切り分ける。",
          "フライパンを予熱し、油を引かずにスコーンを数回に分けて並べ、蓋をして焼く。",
          "底面がきつね色になったら裏返し、再び蓋をして両面に焼き色がつき、中まで火が通るまで加熱する。",
          "中心に竹串を刺し、湿った生地がついてこないことを確認したら、蓋を取って両面を各約1分焼く。",
          "フライパンから取り出し、5〜10分ほど休ませ、温かいうちに食べる。"
        ]
      },
      notes: {
        en: "A simple British-style scone made in a frying pan without an oven or added eggs, sugar, baking powder, or cooking oil. Keep the butter cold. I originally planned to use 50 ml of milk, but 60 ml worked well. Two folds create visible layers, and preheating the pan helps the scones rise and brown. Soft sides are normal; a short rest makes the crust crispier. The first batch had crisp faces and a soft centre, while the second rose better and had clearer layers, closer to a traditional British scone.",
        zh: "无需烤箱，也无需额外添加鸡蛋、白糖、泡打粉和食用油。黄油保持低温；牛奶原计划使用 50 ml，实际使用 60 ml 也成功。两次折叠能形成明显层次，充分预热有助于膨胀和上色。侧面偏软属于正常现象，无需特意煎硬，稍微冷却后外壳会更酥脆。第一锅两面酥脆、内部柔软；第二锅膨胀和侧面分层更好，外观更接近传统英式司康。成品带有淡淡蜂蜜甜味和黄油香气。",
        ja: "オーブン不要で、卵・砂糖・ベーキングパウダー・油は追加しない英国風の簡単スコーン。バターは冷たいまま使う。牛乳は当初50 mlの予定だったが、実際には60 mlでも成功。2回の折り重ねで層ができ、十分な予熱で膨らみと焼き色が良くなる。側面が柔らかいのは正常で、少し冷ますと外側がよりサクッとする。1回目は両面サクッと中はふんわり。2回目は膨らみと側面の層が改善し、英国風スコーンらしく仕上がった。はちみつのほのかな甘みとバターの香りが楽しめる。"
      },
      extraNote: {
        label: { en: "Heat reference & serving", zh: "火力与食用建议", ja: "火加減の目安と食べ方" },
        text: {
          en: "The IH timings are reference settings refined after two actual batches, rather than a minute-by-minute cooking log. Adjust according to browning and doneness. Split a warm scone along its horizontal layers, spread strawberry jam on the cut face, and serve with unsweetened Darjeeling, Earl Grey, or Prince of Wales tea.",
          zh: "以上 IH 火力与时间是两锅实测后优化的参考值，并非逐分钟的实际操作记录，请根据上色和内部熟度灵活调整。食用时沿侧面的分层横向掰开，断面涂抹草莓果酱，搭配纯饮大吉岭、伯爵或威尔士王子红茶。",
          ja: "IH の火加減と時間は実際に2回焼いて調整した目安であり、分単位の実作記録ではない。焼き色と火の通り具合に応じて調整する。温かいスコーンを層に沿って横に割り、いちごジャムを塗って、ストレートのダージリン、アールグレイ、プリンス・オブ・ウェールズを合わせるのがおすすめ。"
        }
      }
    },
    {
      id: "mini-crepes",
      code: "D03",
      version: "V1.0",
      status: "verified",
      category: "sweets",
      date: "2026-12-23",
      cover: "./assets/kitchen/mini-crepes.webp",
      title: {
        en: "Mini Crêpes",
        zh: "法式迷你可丽饼",
        ja: "フレンチ風ミニクレープ"
      },
      subtitle: {
        en: "French Dessert · Afternoon Tea · ★★★☆☆",
        zh: "法式甜品 · 下午茶 · 难度 ★★★☆☆",
        ja: "フランス風のお菓子 · アフタヌーンティー · 難易度 ★★★☆☆"
      },
      alt: {
        en: "Thin golden mini crêpes folded into fans with cream and chocolate sauce",
        zh: "折成扇形的金黄色迷你可丽饼，夹有奶油和巧克力酱",
        ja: "クリームとチョコレートソースを挟んだ扇形のミニクレープ"
      },
      servings: null,
      time: { en: "25–35 min", zh: "25–35 分钟", ja: "25〜35分" },
      equipment: {
        en: "IH stove, frying pan, hand whisk, and spatula",
        zh: "使用 IH 炉、平底锅、手动打蛋器和锅铲",
        ja: "IH コンロ、フライパン、泡立て器、フライ返しを使用"
      },
      ingredients: [
        { name: { en: "Pancake mix", zh: "松饼粉", ja: "ホットケーキミックス" }, amount: { en: "100 g", zh: "100 g", ja: "100 g" } },
        { name: { en: "Skim milk", zh: "脱脂牛奶", ja: "無脂肪牛乳" }, amount: { en: "200 ml", zh: "200 ml", ja: "200 ml" } },
        { name: { en: "Egg", zh: "鸡蛋", ja: "卵" }, amount: { en: "1", zh: "1 个", ja: "1個" } },
        { name: { en: "Unsalted butter", zh: "无盐黄油", ja: "無塩バター" }, amount: { en: "10 g", zh: "10 g", ja: "10 g" } },
        { name: { en: "Cooking oil", zh: "食用油", ja: "サラダ油" }, amount: { en: "A little", zh: "少量", ja: "少量" } },
        { name: { en: "Cream", zh: "奶油", ja: "クリーム" }, amount: { en: "To taste", zh: "适量", ja: "適量" } },
        { name: { en: "Chocolate sauce", zh: "巧克力酱", ja: "チョコレートソース" }, amount: { en: "To taste", zh: "适量", ja: "適量" } }
      ],
      steps: {
        en: [
          "Whisk the egg with 100 ml of milk until combined.",
          "Add 100 g pancake mix and gradually whisk in the remaining 100 ml of milk until the batter is smooth.",
          "Melt 10 g unsalted butter in the microwave, allow it to cool slightly, then whisk it into the batter.",
          "Rest the batter at room temperature for 10 minutes.",
          "Preheat the frying pan and brush the base with a thin layer of cooking oil.",
          "Pour in about 50–60 ml of batter and quickly swirl the pan to spread it into a thin round crêpe.",
          "Cook on IH level 3. Once the surface sets and the edges lift away from the pan, flip the crêpe.",
          "Cook the second side for about 20–30 seconds, then remove once cooked through.",
          "Allow the crêpe to cool, add cream and chocolate sauce, and fold it into a fan shape."
        ],
        zh: [
          "将鸡蛋与 100 ml 牛奶混合，搅拌均匀。",
          "加入 100 g 松饼粉，逐渐加入剩余 100 ml 牛奶，搅拌至面糊顺滑。",
          "将 10 g 无盐黄油用微波炉融化，稍微冷却后加入面糊。",
          "室温静置 10 分钟。",
          "平底锅预热，锅底涂抹一层薄薄的食用油。",
          "倒入约 50–60 ml 面糊，迅速转动锅身，将面糊摊成薄圆饼。",
          "使用 IH 三挡煎制，待表面凝固、边缘脱离锅底后翻面。",
          "另一面继续煎约 20–30 秒，确认熟透后出锅。",
          "待饼皮冷却，加入奶油与巧克力酱，对折成扇形即可。"
        ],
        ja: [
          "卵と牛乳100 mlを泡立て器で混ぜ合わせる。",
          "ホットケーキミックス100 gを加え、残りの牛乳100 mlを少しずつ混ぜ、なめらかな生地にする。",
          "無塩バター10 gを電子レンジで溶かし、少し冷ましてから生地に混ぜる。",
          "生地を室温で10分休ませる。",
          "フライパンを予熱し、底にサラダ油を薄く塗る。",
          "生地を約50〜60 ml流し入れ、すばやくフライパンを回して薄い円形に広げる。",
          "IH 火力3で焼き、表面が固まり、縁がフライパンから離れてきたら裏返す。",
          "裏面も約20〜30秒焼き、中まで火が通ったら取り出す。",
          "生地を冷ましてからクリームとチョコレートソースをのせ、扇形に折りたたむ。"
        ]
      },
      notes: {
        en: "The first batch passed the flavour test: the egg and butter aroma pairs nicely with cream and chocolate sauce for afternoon tea, so I am keeping the ingredient proportions for now. Thinner crêpes have a more characteristic texture than thick ones. The wrappers tear easily when flipped, so more practice is needed. Use only a little oil and avoid pouring too much batter at once. Mini crêpes are easier to flip.",
        zh: "首次制作风味验证通过：鸡蛋和黄油的香味搭配奶油与巧克力酱，很适合作为下午茶甜品，原料配比暂时保留。薄皮比厚皮更符合可丽饼的口感。翻面时饼皮容易破损，还需要练习；锅底油量不宜过多，一次也不要倒入过多面糊。推荐制作迷你版本，降低翻面难度。",
        ja: "初回は味の検証に合格。卵とバターの香りがクリームとチョコレートソースによく合い、午後のおやつにぴったり。材料の配合はひとまず維持する。厚い生地より薄い生地の方がクレープらしい食感。裏返す際に破れやすいため、さらに練習が必要。油を引きすぎず、生地を一度に流しすぎない。裏返しやすいミニサイズがおすすめ。"
      },
      extraNote: {
        label: { en: "V1.1 · Next time", zh: "V1.1 · 改良方向", ja: "V1.1・次回の改善案" },
        text: {
          en: "Standardise the amount of batter per crêpe, improve flipping without tearing, aim for a more golden colour, and try other fillings such as honey butter or strawberry cream.",
          zh: "统一每张面糊用量，提高饼皮翻面的完整度，改善金黄色泽，并尝试蜂蜜黄油、草莓奶油等不同馅料。",
          ja: "1枚ごとの生地量を統一し、破らずに裏返せるようにする。焼き色をよりきれいなきつね色にし、はちみつバターやいちごクリームなど別のフィリングも試す。"
        }
      }
    },
    {
      id: "chocolate-pancake-bites",
      code: "D04",
      version: "V1.0",
      status: "verified",
      category: "discoveries",
      date: "2026-12-23",
      cover: "./assets/kitchen/chocolate-pancake-bites.webp",
      baseRecipeId: "mini-crepes",
      title: {
        en: "Chocolate Pancake Bites",
        zh: "巧克力碎煎饼",
        ja: "チョコソースのひと口パンケーキ"
      },
      subtitle: {
        en: "Happy Accidents · Crêpe Batter Remix",
        zh: "意外发现 · 可丽饼面糊的另一种吃法",
        ja: "偶然の発見 · クレープ生地のアレンジ"
      },
      alt: {
        en: "Irregular golden pancake bites drizzled with chocolate sauce",
        zh: "淋有巧克力酱的不规则金黄色碎煎饼",
        ja: "ひと口大に切ったパンケーキにチョコレートソースをかけた一皿"
      },
      servings: null,
      time: null,
      equipment: { en: "Frying pan and spatula", zh: "使用平底锅和锅铲", ja: "フライパンとフライ返しを使用" },
      ingredients: [
        { name: { en: "Crêpe batter (D03 V1.0)", zh: "可丽饼面糊（D03 V1.0）", ja: "クレープ生地（D03 V1.0）" }, amount: { en: "Leftover batter or as needed", zh: "剩余面糊或按需使用", ja: "余った生地、または必要量" } },
        { name: { en: "Chocolate sauce", zh: "巧克力酱", ja: "チョコレートソース" }, amount: { en: "To taste", zh: "适量", ja: "適量" } }
      ],
      steps: {
        en: [
          "Use the V1.0 batter from D03 Mini Crêpes.",
          "Pour into a frying pan and cook into a thicker pancake.",
          "Divide the pancake into irregular bite-sized pieces with a spatula.",
          "Turn the individual pieces and cook until the centres are completely cooked through.",
          "Plate the bites and drizzle with chocolate sauce."
        ],
        zh: [
          "使用 D03 可丽饼 V1.0 的面糊。",
          "倒入平底锅，煎成一张较厚的饼。",
          "用锅铲分割成不规则小块。",
          "翻动各个小块，煎至内部完全熟透。",
          "装盘，淋上巧克力酱。"
        ],
        ja: [
          "D03 ミニクレープ V1.0 の生地を使う。",
          "フライパンに流し入れ、やや厚めのパンケーキに焼く。",
          "フライ返しで不揃いなひと口大の小片に分ける。",
          "小片をそれぞれ返しながら、中までしっかり火を通す。",
          "皿に盛り、チョコレートソースをかける。"
        ]
      },
      notes: {
        en: "Too much batter made a crêpe fold and stick while flipping, so I cut it up, cooked the pieces, and added chocolate sauce. Today's taste test passed. Irregular pieces are forgiving, easy to turn, and a great use for leftover batter.",
        zh: "面糊过多，翻面时饼皮折叠粘连，索性切块煎熟后淋上巧克力酱。今日实测风味通过。无需完整翻面，不规则造型容错率高，适合处理剩余面糊。",
        ja: "生地を入れすぎて裏返すときに折れ重なったクレープを切って焼き、チョコソースをかけたら今日の実食で合格。不揃いでも作りやすく、丸ごと返す必要がない。余った生地の活用にも。"
      }
    },
    {
      id: "honig-kaiserschmarrn",
      code: "D05",
      version: "V2.0",
      status: "final",
      category: "sweets",
      date: "2026-12-27",
      cover: "./assets/kitchen/honig-kaiserschmarrn.webp",
      title: {
        en: "Honey Caramel Kaiserschmarrn",
        zh: "蜂蜜焦糖皇帝煎饼",
        ja: "はちみつキャラメルのカイザーシュマーレン"
      },
      subtitle: {
        en: "Honig-Kaiserschmarrn · Austrian-inspired",
        zh: "Honig-Kaiserschmarrn · 奥地利风味改良版",
        ja: "Honig-Kaiserschmarrn · オーストリア風アレンジ"
      },
      alt: {
        en: "Golden pieces of honey caramel Kaiserschmarrn dusted with icing sugar and served with strawberry jam",
        zh: "撒了糖粉的金黄色蜂蜜焦糖皇帝煎饼，盘边配草莓果酱",
        ja: "粉砂糖を振り、いちごジャムを添えたはちみつキャラメルのカイザーシュマーレン"
      },
      servings: {
        en: "1 serving",
        zh: "1 人份",
        ja: "1人前"
      },
      time: null,
      ingredients: [
        { name: { en: "Pancake mix", zh: "松饼粉", ja: "ホットケーキミックス" }, amount: { en: "100 g", zh: "100 g", ja: "100 g" } },
        { name: { en: "Milk", zh: "牛奶", ja: "牛乳" }, amount: { en: "70 ml", zh: "70 ml", ja: "70 ml" } },
        { name: { en: "Egg", zh: "鸡蛋", ja: "卵" }, amount: { en: "1", zh: "1 个", ja: "1個" } },
        { name: { en: "Butter", zh: "黄油", ja: "バター" }, amount: { en: "5 g + 10 g", zh: "5 g ＋ 10 g", ja: "5 g ＋ 10 g" } },
        { name: { en: "Japanese white sugar (jōhakutō)", zh: "上白糖", ja: "上白糖" }, amount: { en: "5 g", zh: "5 g", ja: "5 g" } },
        { name: { en: "Honey", zh: "蜂蜜", ja: "はちみつ" }, amount: { en: "To taste", zh: "适量", ja: "適量" } },
        { name: { en: "Icing sugar", zh: "糖粉", ja: "粉砂糖" }, amount: { en: "To taste", zh: "适量", ja: "適量" } },
        { name: { en: "Strawberry jam", zh: "草莓果酱", ja: "いちごジャム" }, amount: { en: "To taste", zh: "适量", ja: "適量" } }
      ],
      steps: {
        en: [
          "Beat the egg, then whisk in the milk.",
          "Fold in the pancake mix until evenly combined. Let the batter rest for 3 minutes.",
          "Preheat a frying pan on a 1.5 kW induction hob at level 3 for 30 seconds. Melt 5 g of butter in the pan.",
          "Pour in the batter, cover and cook at level 2 for 4–6 minutes. If the underside is still pale, turn up to level 3.",
          "Cut into quarters, flip each piece and cook, covered, for another 2–3 minutes.",
          "Remove the lid. Break the pancake into uneven bite-sized pieces and toss until cooked through.",
          "Turn up to level 4. Add 10 g of butter and 5 g of sugar and toss until golden and crisp.",
          "Turn off the heat. Drizzle with honey and toss in the residual heat to coat the pieces.",
          "Dust with icing sugar and serve with strawberry jam."
        ],
        zh: [
          "鸡蛋打散，加入牛奶搅拌均匀。",
          "加入松饼粉，翻拌均匀后静置 3 分钟。",
          "使用 1.5 kW IH 炉，三挡预热平底锅 30 秒，放入 5 g 黄油融化。",
          "倒入面糊，盖上锅盖，二挡煎 4–6 分钟。视底面上色情况调至三挡。",
          "用锅铲将饼切成四块，分别翻面，盖上锅盖再煎 2–3 分钟。",
          "开盖，用锅铲分成不规则的小块，翻炒至内部熟透。",
          "调至四挡，加入 10 g 黄油和 5 g 上白糖，翻炒至表面金黄焦脆。",
          "关火后淋入蜂蜜，趁着锅里的余温翻拌，让每一块都裹上蜂蜜。",
          "装盘，撒上糖粉，搭配草莓果酱食用。"
        ],
        ja: [
          "卵を溶き、牛乳を加えてよく混ぜる。",
          "ホットケーキミックスを加え、全体をさっくり混ぜて 3 分休ませる。",
          "1.5 kW の IH コンロの火力 3 でフライパンを 30 秒予熱し、バター 5 g を溶かす。",
          "生地を流し入れ、ふたをして火力 2 で 4〜6 分焼く。裏面の焼き色を見て、薄ければ火力 3 に上げる。",
          "フライ返しで 4 等分し、それぞれ裏返してふたをし、さらに 2〜3 分焼く。",
          "ふたを取り、フライ返しで不揃いなひと口大に切り分け、時々返しながら中まで火を通す。",
          "火力 4 に上げ、バター 10 g と上白糖 5 g を加え、表面がきつね色にカリッとするまで炒める。",
          "火を止めてはちみつを回しかけ、余熱で全体に絡める。",
          "皿に盛って粉砂糖を振り、いちごジャムを添える。"
        ]
      },
      notes: {
        en: "I add the butter in two batches. The second 10 g goes in with the sugar, giving the edges a crisp caramel crust while the centres stay soft. A little tart strawberry jam goes well with the butter and honey.",
        zh: "黄油分两次放。最后的 10 g 和上白糖一起炒，边角焦脆，掰开里面还是软的。趁热吃有黄油的奶香和焦糖香，蘸一点酸酸甜甜的草莓果酱，正好中和蜂蜜的甜味。",
        ja: "バターは 2 回に分けて入れる。仕上げの 10 g を上白糖と一緒に炒めると、端はカリッと、中はふんわり。熱いうちはバターとキャラメルの香りがよく、いちごジャムのほどよい酸味がはちみつの甘さによく合う。"
      }
    }
  ]
};
