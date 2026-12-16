// Run node scripts/build-search-index.cjs after changing public content.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");

function readData(name) {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, name + "-data.js"), "utf8"), { window });
  return window[name.toUpperCase() + "_DATA"];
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
const recipeAliases = { "verona-mocha": ["coffee", "コーヒー"], yakitori: ["味淋"] };
const translations = value => [value?.zh, value?.ja, value?.en].filter(Boolean);

function buildIndex() {
  const { projects } = readData("projects");
  const { recipes } = readData("kitchen");
  const { prefectures, visited, wishlist } = readData("travel");
  return [
    ...projects.map(p => ({
      type: p.type === "article" ? "article" : "work",
      title: p.name, badge: p.articleLang || p.language,
      keywords: [...new Set([p.id, p.language, ...p.stack, ...p.categories])],
      summary: translations(p.summary), url: "projects.html#" + p.id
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
    ...Object.entries(prefectures).map(([id, title]) => ({
      type: "travel", title, keywords: [kana[id - 1], ...(aliases[id] || [])],
      status: visited[id] ? "visited" : wishlist[id] ? "wishlist" : "unvisited",
      url: "travel.html#pref-" + id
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
