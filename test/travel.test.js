const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { Window } = require("happy-dom");
const { pickRandom, validateWishlist } = require("../travel.js");

const rootDir = path.join(__dirname, "..");
const travelDataSource = fs.readFileSync(path.join(rootDir, "travel-data.js"), "utf8");
const travelJsSource = fs.readFileSync(path.join(rootDir, "travel.js"), "utf8");
const travelHtml = fs.readFileSync(path.join(rootDir, "travel.html"), "utf8");
const japanMapSvgSource = fs.readFileSync(path.join(rootDir, "japan-map-svg.js"), "utf8");

function loadTravelData() {
  const sandbox = { window: {} };
  vm.runInNewContext(travelDataSource, sandbox);
  return sandbox.window.TRAVEL_DATA;
}

test("travel-data.js wishlist keys are valid prefecture codes and never overlap with visited", () => {
  const data = loadTravelData();
  const errors = validateWishlist(data.prefectures, data.visited, data.wishlist);
  assert.deepEqual(errors, []);

  // Verify validator catches invalid codes and visited/wishlist overlap
  const badErrors = validateWishlist(data.prefectures, { 13: {} }, { 13: {}, 99: {} });
  assert.equal(badErrors.length, 2);
});

test("pickRandom handles all-cleared, single-remaining, excludeCode, and deterministic rng", () => {
  const all = [1, 2, 3, 4];

  // All visited -> null
  assert.equal(pickRandom(all, { 1: {}, 2: {}, 3: {}, 4: {} }, 1, () => 0), null);

  // Only one unvisited -> returns that code even if it matches excludeCode
  assert.equal(pickRandom(all, { 1: {}, 2: {}, 3: {} }, 4, () => 0.5), 4);

  // Multiple unvisited -> excludes current selection and never picks visited
  const pickedLow = pickRandom(all, { 1: {} }, 2, () => 0);
  const pickedHigh = pickRandom(all, { 1: {} }, 2, () => 0.99);
  assert.equal(pickedLow, 3);
  assert.equal(pickedHigh, 4);
  assert.notEqual(pickedLow, 1);
  assert.notEqual(pickedLow, 2);
});

function mountTravel(t, { wishlistOverride, lang = "zh" } = {}) {
  const window = new Window({
    url: `https://saigyouji.me/travel.html?lang=${lang}`,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => window.happyDOM.abort());
  window.document.write(travelHtml);
  window.document.close();
  window.localStorage.setItem("saigyouji-lang", lang);

  // Load SVG string & travel data
  vm.runInNewContext(japanMapSvgSource, { window });
  vm.runInNewContext(travelDataSource, { window });
  if (wishlistOverride !== undefined) {
    window.TRAVEL_DATA.wishlist = wishlistOverride;
  }

  let scrolledOpts = null;
  const mapStage = window.document.getElementById("map-stage");
  mapStage.scrollIntoView = (opts) => { scrolledOpts = opts; };

  vm.runInNewContext(travelJsSource, {
    window,
    document: window.document,
    localStorage: window.localStorage,
    navigator: window.navigator,
    URLSearchParams: window.URLSearchParams,
    Image: window.Image,
    requestAnimationFrame: () => 0,
    setTimeout,
    clearTimeout
  });

  return { window, getScrolledOpts: () => scrolledOpts };
}

test("wishlist legend is hidden when empty, and renders dashed state + stacked selection when populated", (t) => {
  const emptyMount = mountTravel(t, { wishlistOverride: {}, lang: "zh" });
  const hiddenLegend = emptyMount.window.document.getElementById("legend-wishlist-item");
  assert.equal(hiddenLegend.hidden, true);

  const wishMount = mountTravel(t, {
    wishlistOverride: {
      1: { note: { en: "Winter snow & seafood", zh: "想去看看冬天的雪景与海鲜", ja: "冬の雪景色と海鮮" } }
    },
    lang: "zh"
  });
  const doc = wishMount.window.document;
  assert.equal(doc.getElementById("legend-wishlist-item").hidden, false);

  const hokkaido = doc.querySelector('.map-stage .prefecture[data-code="01"]');
  assert.ok(hokkaido.classList.contains("is-wishlist"));
  assert.ok(!hokkaido.classList.contains("is-visited"));

  // Click Hokkaido -> both wishlist and selected classes stay active together
  hokkaido.dispatchEvent(new wishMount.window.MouseEvent("click", { bubbles: true }));
  assert.ok(hokkaido.classList.contains("is-wishlist"));
  assert.ok(hokkaido.classList.contains("is-selected"));
  assert.equal(doc.getElementById("detail-badge").textContent, "想去");
  assert.ok(doc.getElementById("detail-badge").classList.contains("detail-badge--wishlist"));
  assert.equal(doc.getElementById("detail-date").textContent, "");
  assert.equal(doc.getElementById("detail-note").textContent, "想去看看冬天的雪景与海鲜");

  const footer = doc.querySelector("#detail-album .detail-unvisited-footer");
  assert.ok(footer, "expected region progress & pick-another footer for wishlist/unvisited");
  assert.ok(footer.textContent.includes("北海道・东北"));
  const pickBtn = footer.querySelector(".detail-random-btn");
  assert.ok(pickBtn);
  assert.equal(pickBtn.textContent, "再抽一个");
  pickBtn.click();
  const nextSelected = doc.querySelector(".map-stage .prefecture.is-selected");
  assert.ok(nextSelected);
  assert.notEqual(Number(nextSelected.dataset.code), 1);
});

test("random prefecture button selects an unvisited prefecture and scrolls map cleanly", (t) => {
  const { window, getScrolledOpts } = mountTravel(t, { wishlistOverride: {}, lang: "zh" });
  const doc = window.document;
  const visited = window.TRAVEL_DATA.visited;

  doc.getElementById("random-pref-btn").click();
  const selectedEl = doc.querySelector(".map-stage .prefecture.is-selected");
  assert.ok(selectedEl, "expected a selected prefecture");
  const code = Number(selectedEl.dataset.code);
  assert.ok(!visited[code], `expected unvisited prefecture, got ${code}`);
  assert.deepEqual(JSON.parse(JSON.stringify(getScrolledOpts())), { block: "nearest", behavior: "smooth" });
});
