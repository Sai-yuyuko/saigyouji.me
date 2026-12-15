const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const {
  CARD_FONT_FAMILY,
  getCardFontStack,
  CARD_PRESETS,
  CARD_THEMES,
  CARD_COPY,
  parseMatrix,
  polygonPointsToPathD,
  parseJapanMapSvg,
  computeRegionStats,
  computeCardLayout,
  buildShareFilename
} = require("../share-card.js");

function loadBrowserGlobal(filename, globalName) {
  const code = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window[globalName];
}

test("parseJapanMapSvg extracts all 47 prefectures and inset boundary lines from japan-map-svg.js", () => {
  const svg = loadBrowserGlobal("japan-map-svg.js", "JAPAN_MAP_SVG");
  const parsed = parseJapanMapSvg(svg);

  assert.deepEqual(parsed.viewBox, [0, 0, 1000, 1000]);
  assert.equal(parsed.mapMatrix.length, 6);
  assert.equal(parsed.prefMatrix.length, 6);
  assert.equal(parsed.prefectures.length, 47);

  const codes = parsed.prefectures.map((p) => p.code).sort((a, b) => a - b);
  assert.deepEqual(codes, Array.from({ length: 47 }, (_, i) => i + 1));

  for (const pref of parsed.prefectures) {
    assert.equal(pref.matrix.length, 6, `invalid matrix for prefecture ${pref.code}`);
    assert.ok(pref.paths.length > 0, `no paths for prefecture ${pref.code}`);
    for (const d of pref.paths) {
      assert.ok(d.startsWith("M"), `expected path starting with M for prefecture ${pref.code}`);
    }
  }

  assert.equal(parsed.boundaryLines.length, 4);
});

test("polygonPointsToPathD and parseMatrix handle valid and fallback inputs", () => {
  assert.equal(polygonPointsToPathD("10 20 30 40 50 60"), "M10,20 L30,40 L50,60 Z");
  assert.equal(polygonPointsToPathD(""), "");
  assert.equal(polygonPointsToPathD("10 20"), "");

  assert.deepEqual(parseMatrix("matrix(1, 0, 0, 1, 6, 18)"), [1, 0, 0, 1, 6, 18]);
  assert.deepEqual(parseMatrix("invalid"), [1, 0, 0, 1, 0, 0]);
  assert.deepEqual(parseMatrix(""), [1, 0, 0, 1, 0, 0]);
});

test("computeCardLayout provides crisp 2x presets for landscape (1200x630) and square (1080x1080)", () => {
  const land = computeCardLayout("landscape");
  assert.equal(land.width, 1200);
  assert.equal(land.height, 630);
  assert.equal(land.scale, 2);
  assert.equal(land.header.x, land.pad);
  assert.equal(land.progress.x, land.pad);
  assert.equal(land.regions.x, land.pad);
  assert.ok(land.mapBox.y >= 48);
  assert.ok(land.width - (land.mapBox.x + land.mapBox.size) >= 56);
  assert.ok(land.mapBox.y + land.mapBox.size <= land.height);

  const sq = computeCardLayout("square");
  assert.equal(sq.width, 1080);
  assert.equal(sq.height, 1080);
  assert.equal(sq.scale, 2);
  assert.ok(sq.mapBox.x + sq.mapBox.size <= sq.width);
  assert.ok(sq.footerY < sq.height);
});

test("computeRegionStats matches travel-data.js visited prefecture total", () => {
  const travelData = loadBrowserGlobal("travel-data.js", "TRAVEL_DATA");
  const visitedCodes = Object.keys(travelData.visited).map(Number);
  const stats = computeRegionStats(null, visitedCodes);

  assert.equal(stats.length, 6);
  const sumTotal = stats.reduce((acc, r) => acc + r.total, 0);
  const sumDone = stats.reduce((acc, r) => acc + r.done, 0);
  assert.equal(sumTotal, 47);
  assert.equal(sumDone, visitedCodes.length);
});

test("card fonts, themes, filenames, and trilingual credits follow privacy and licensing rules", () => {
  assert.equal(CARD_FONT_FAMILY.toLowerCase().includes("geosans"), false);
  assert.equal(CARD_FONT_FAMILY.includes("Noto Sans SC"), false);
  assert.ok(CARD_FONT_FAMILY.includes("Inter"));
  assert.ok(CARD_FONT_FAMILY.includes("PingFang SC"));

  for (const lang of ["en", "zh", "ja"]) {
    const titleFont = getCardFontStack(lang, true);
    const bodyFont = getCardFontStack(lang, false);
    assert.equal(titleFont.toLowerCase().includes("geosans"), false);
    assert.equal(bodyFont.toLowerCase().includes("geosans"), false);
    assert.ok(titleFont.includes("serif"));
  }
  assert.equal(getCardFontStack("ja", false).includes("Noto Sans SC"), false);
  assert.equal(getCardFontStack("ja", true).includes("Noto Serif SC"), false);

  assert.ok(CARD_THEMES.dark && CARD_THEMES.light);
  assert.ok(CARD_PRESETS.landscape && CARD_PRESETS.square);

  for (const lang of ["en", "zh", "ja"]) {
    const c = CARD_COPY[lang];
    assert.ok(c && c.eyebrow && c.title && c.clearedSuffix && c.regionsTitle);
    assert.ok(c.creditMap.includes("Geolonia"), `missing Geolonia credit for ${lang}`);
  }

  assert.equal(buildShareFilename(14, 47, "landscape"), "angya-14-47.png");
  assert.equal(buildShareFilename(14, 47, "square"), "angya-14-47-square.png");
});
