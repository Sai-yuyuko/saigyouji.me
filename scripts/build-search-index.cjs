// The release command calls outputs() to regenerate both search assets.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");

function readGlobal(file, key) {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, file), "utf8"), { window });
  return window[key];
}

function readData(name) {
  return readGlobal(name + "-data.js", name.toUpperCase() + "_DATA");
}

// JIS X 0401 order, without administrative suffixes.
const kana = `ほっかいどう あおもり いわて みやぎ あきた やまがた ふくしま
いばらき とちぎ ぐんま さいたま ちば とうきょう かながわ
にいがた とやま いしかわ ふくい やまなし ながの ぎふ しずおか あいち みえ
しが きょうと おおさか ひょうご なら わかやま とっとり しまね おかやま ひろしま やまぐち
とくしま かがわ えひめ こうち ふくおか さが ながさき くまもと おおいた みやざき かごしま おきなわ`.split(/\s+/);
const aliases = {
  1: ["Hokkaidō", "Hokkaidou"], 13: ["Tōkyō", "Toukyou"], 26: ["Kyōto", "Kyouto"],
  27: ["Ōsaka", "Oosaka"], 28: ["Hyōgo", "Hyougo"], 39: ["Kōchi", "Kouchi"],
  44: ["Ōita", "Ooita"]
};
const recipeAliases = { "honig-kaiserschmarrn": ["Honig-Kaiserschmarrn", "奥地利皇帝煎饼", "カイザーシュマルン"], "verona-mocha": ["coffee", "コーヒー"], yakitori: ["味淋"], "honey-butter-scones": ["scone", "司康饼", "英式司康", "スコーン", "はちみつ"], "mini-crepes": ["crepe", "crepes", "mini crepes", "法式薄饼", "可丽饼", "可麗餅", "クレープ", "ミニクレープ"], "chocolate-pancake-bites": ["pancake bites", "碎煎饼", "意外发现", "Happy Accidents", "偶然の発見", "ひと口パンケーキ"] };
const arcadeAliases = {
  bangdream: ["邦邦", "ガルパ", "Roselia"],
  arcaea: ["193", "#193", "韵律源点"],
  maimai: ["舞極", "舞极", "舞萌", "maimai"],
  chunithm: ["16.76", "虹RA", "虹Rating", "中二节奏", "チュウニズム"],
  sdvx: ["SDVX", "FAUCETWO", "魔骑士", "魔騎士", "ボルテ"],
  beatsaber: ["Pico 4", "BeatLeader", "VR", "光剑"],
  infalsus: ["lowiro", "In Falsus"]
};
const articleKeywords = {
  "darkroom-photography": ["Yuki Mart", "Respite", "12月3日", "depth of field", "构图", "景深", "摄影", "写真", "構図", "为了测试自己写的调色软件，我开始认真学摄影了", "自作の写真編集ソフトを試すうちに、写真を本気で学び始めた"],
  "web-rhythm-sync": ["AudioContext", "currentTime", "MAD", "Bluetooth", "offsetLatency", "outputLatency", "Moonlit Steps", "延迟校准"],
  "angya-photo-pipeline-article": ["EXIF", "GPS", "RIFF", "dHash", "immutable", "wrangler", "隐私", "照片"]
};
const translations = value => [value?.zh, value?.ja, value?.en].filter(Boolean);

function buildIndex() {
  const { projects, worlds = [] } = readData("projects");
  const { recipes } = readData("kitchen");
  const photos = readData("darkroom");
  const worldCounts = new Map();
  for (const p of photos) worldCounts.set(p.worldId, (worldCounts.get(p.worldId) || 0) + 1);
  const { prefectures, visited, wishlist } = readData("travel");
  const { games } = readData("arcade");
  const { changelog } = readGlobal("config.js", "SITE_CONFIG");
  return [
    ...worlds.map(w => ({
      type: "work",
      title: w.name,
      badge: "VRChat World",
      keywords: [...new Set([w.id, w.worldId, "Arcahv", "Aftertide", "VRChat", "World", "世界", "ワールド", ...(w.stack || []), ...(w.categories || []), ...(w.meta || [])].filter(Boolean))],
      summary: translations(w.summary),
      url: "projects.html#" + w.id
    })),
    ...projects.map(p => ({
      type: p.type === "article" ? "article" : "work",
      title: p.name, badge: p.articleLang || p.language,
      keywords: [...new Set([p.id, p.language, ...p.stack, ...p.categories, ...(articleKeywords[p.id] || [])])],
      summary: translations(p.summary),
      url: p.type === "article" && String(p.repoUrl || "").startsWith("./article-")
        ? p.repoUrl.replace(/^\.\//, "") + "#main-content"
        : "projects.html#" + p.id
    })),
    ...games.map(g => ({
      type: "arcade",
      title: g.name,
      badge: g.year,
      aliases: arcadeAliases[g.id],
      keywords: [...new Set([
        g.id,
        g.year,
        ...(g.categories || []),
        ...translations(g.platformLabel),
        ...(g.rank ? [g.rank, g.rank.replace(/^#/, "")] : []),
        ...(g.badges || []).flatMap(b => translations(b.text)),
        ...(g.servers || []).flatMap(s => [...translations(s.label), ...translations(s.value)])
      ].filter(Boolean))],
      summary: translations(g.note),
      url: "arcade.html#game-" + g.id
    })),
    ...recipes.map(r => ({
      type: "recipe", title: r.title, code: r.code, aliases: recipeAliases[r.id],
      keywords: [...new Set([
        ...r.ingredients.flatMap(item => translations(item.name)),
        ...(r.subtables || []).flatMap(table => table.rows.flatMap(row =>
          [...translations(row.name), ...translations(row.amount)])),
        ...translations(r.subtitle)
      ])],
      url: "kitchen.html#" + r.id
    })),
    ...photos.map(photo => ({
      type: "darkroom", title: photo.world,
      badge: worldCounts.get(photo.worldId) > 1 ? photo.preset + " · " + photo.time.slice(-5) : photo.preset,
      keywords: [photo.preset, photo.worldId, "VRChat", "暗房", "暗室"],
      summary: translations(photo.note), url: "darkroom.html#shot-" + photo.id
    })),
    ...Object.entries(prefectures).map(([id, title]) => ({
      type: "travel", title, keywords: [kana[id - 1], ...(aliases[id] || [])],
      status: visited[id] ? "visited" : wishlist[id] ? "wishlist" : "unvisited",
      url: "travel.html#pref-" + id
    })),
    ...(changelog || []).map(c => ({
      type: "changelog",
      title: c.version,
      badge: c.date,
      keywords: [...new Set([c.version, c.version.replace(/^v/i, ""), c.date, c.type].filter(Boolean))],
      summary: [...(c.items?.zh || []), ...(c.items?.ja || []), ...(c.items?.en || [])],
      url: "index.html#changelog-" + c.version
    }))
  ];
}

function outputs() {
  const json = "[\n" + buildIndex().map(row => JSON.stringify(row)).join(",\n") + "\n]";
  return {
    "search-index.json": json + "\n",
    // file:// browsers often block JSON fetches. Load this copy only in local previews.
    "search-index.local.js": "window.SITE_SEARCH_INDEX = " + json + ";\n"
  };
}

if (require.main === module) {
  for (const [name, content] of Object.entries(outputs())) {
    fs.writeFileSync(path.join(root, "assets", name), content);
  }
}
module.exports = { buildIndex, outputs };
