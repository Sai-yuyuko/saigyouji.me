const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Window } = require("happy-dom");
const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const ROOT = path.resolve(__dirname, "..");

const ALL_PAGES = [
  "index.html",
  "classic.html",
  "projects.html",
  "arcade.html",
  "travel.html",
  "darkroom.html",
  "kitchen.html",
  "colophon.html",
  "article-web-rhythm-sync.html",
  "article-r2-photo-pipeline.html",
  "article-torii-sunset.html",
  "article-darkroom-photography.html",
  "404.html"
];

const NAV_ACTIVE_PAGES = [
  { file: "index.html", navId: "nav-home" },
  { file: "classic.html", navId: "nav-home" },
  { file: "projects.html", navId: "nav-projects" },
  { file: "arcade.html", navId: "nav-arcade" },
  { file: "travel.html", navId: "nav-travel" },
  { file: "darkroom.html", navId: "nav-darkroom" },
  { file: "kitchen.html", navId: "nav-kitchen" }
];

function parseColor(str) {
  const s = String(str || "").trim();
  if (s.startsWith("#")) {
    let h = s.slice(1);
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
  }
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(",").map(Number);
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  return null;
}

function blend(fg, bg) {
  const a = fg[3];
  return [
    fg[0] * a + bg[0] * (1 - a),
    fg[1] * a + bg[1] * (1 - a),
    fg[2] * a + bg[2] * (1 - a),
    1
  ];
}

function relativeLuminance([r, g, b]) {
  const ch = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test("all HTML pages provide a skip-to-content link targeting <main>", () => {
  for (const file of ALL_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), "utf8");
    const skipMatch = html.match(/<a\b[^>]*class="[^"]*\bskip-link\b[^"]*"[^>]*href="#([^"]+)"/i);
    assert.ok(skipMatch, `${file} is missing a .skip-link anchor`);
    const targetId = skipMatch[1];
    assert.match(
      html,
      new RegExp(`<main\\b[^>]*id="${targetId}"`, "i"),
      `${file} .skip-link targets #${targetId}, which is not on <main>`
    );
  }
});

test("primary navigation marks the active page with aria-current=\"page\"", () => {
  for (const { file, navId } of NAV_ACTIVE_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), "utf8");
    const linkMatch = html.match(new RegExp(`<a\\b[^>]*id="${navId}"[^>]*>`, "i"));
    assert.ok(linkMatch, `${file} missing #${navId}`);
    assert.match(
      linkMatch[0],
      /aria-current="page"/,
      `${file} #${navId} should declare aria-current="page"`
    );
  }
});

test("all 8 seasonal x dark/light themes meet WCAG 2.1 AA contrast ratios", () => {
  const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
  const themes = [
    ["spring-dark", /:root,\s*\[data-theme="dark"\]\s*\{([\s\S]*?)\r?\n\}/],
    ["spring-light", /\[data-theme="light"\]\s*\{([\s\S]*?)\r?\n\}/],
    ["summer-dark", /\[data-season="summer"\]\[data-theme="dark"\][^{]*\{([\s\S]*?)\r?\n\}/],
    ["summer-light", /\[data-season="summer"\]\[data-theme="light"\]\s*\{([\s\S]*?)\r?\n\}/],
    ["autumn-dark", /\[data-season="autumn"\]\[data-theme="dark"\][^{]*\{([\s\S]*?)\r?\n\}/],
    ["autumn-light", /\[data-season="autumn"\]\[data-theme="light"\]\s*\{([\s\S]*?)\r?\n\}/],
    ["winter-dark", /\[data-season="winter"\]\[data-theme="dark"\][^{]*\{([\s\S]*?)\r?\n\}/],
    ["winter-light", /\[data-season="winter"\]\[data-theme="light"\]\s*\{([\s\S]*?)\r?\n\}/]
  ];

  const failures = [];
  for (const [name, re] of themes) {
    const m = css.match(re);
    assert.ok(m, `Missing CSS block for ${name}`);
    const vars = {};
    for (const v of m[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      vars[v[1]] = v[2].trim();
    }
    const bg = parseColor(vars["--bg-base"]);
    const surface = blend(parseColor(vars["--surface"]), bg);
    const frame = blend(parseColor(vars["--surface-strong"]), bg);
    const selected = blend(parseColor(vars["--sakura-soft"]), frame);
    const primary = parseColor(vars["--text-primary"]);
    const secondary = parseColor(vars["--text-secondary"]);
    const muted = parseColor(vars["--text-muted"]);
    const sakura = parseColor(vars["--sakura"]);
    const cerulean = parseColor(vars["--cerulean"]);

    const checks = [
      ["Darkroom frame details", contrastRatio(secondary, frame), 4.5],
      ["Darkroom highlighted option", contrastRatio(primary, selected), 4.5],
      ["Darkroom world portal", contrastRatio(bg, sakura), 4.5],
      ["--text-primary on --bg-base", contrastRatio(primary, bg), 7.0],
      ["--text-primary on --surface", contrastRatio(primary, surface), 7.0],
      ["--text-secondary on --bg-base", contrastRatio(secondary, bg), 4.5],
      ["--text-secondary on --surface", contrastRatio(secondary, surface), 4.5],
      ["--text-muted on --surface", contrastRatio(muted, surface), 4.5],
      ["--sakura on --surface", contrastRatio(sakura, surface), 4.5],
      ["--cerulean on --surface", contrastRatio(cerulean, surface), 4.5]
    ];
    for (const [label, actual, min] of checks) {
      if (actual < min) {
        failures.push(`${name}: ${label} = ${actual.toFixed(2)}:1 (min ${min}:1)`);
      }
    }
  }
  assert.deepEqual(failures, [], `WCAG AA contrast failures:\n${failures.join("\n")}`);
});

test("axe-core static accessibility audit passes on all HTML pages", async (t) => {
  for (const file of ALL_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), "utf8");
    const win = new Window({
      url: `https://saigyouji.me/${file}`,
      settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
    });
    t.after(() => win.happyDOM.abort());
    win.document.write(html);
    win.document.close();
    win.eval(axeSource);
    const results = await win.axe.run(win.document, {
      rules: {
        // Color contrast is verified explicitly across all 8 CSS themes above (Happy-DOM does not compute external stylesheets).
        "color-contrast": { enabled: false },
        // Decorative landmark rules can be overly strict on minimal 404 pages without header/nav.
        region: { enabled: file !== "404.html" }
      }
    });
    const summary = Array.from(results.violations, (v) =>
      `${v.id} (${v.impact}): ${v.help} -> ${Array.from(v.nodes, (n) => n.target.join(" ")).join(", ")}`
    );
    assert.deepEqual(summary, [], `${file} axe-core violations:\n${summary.join("\n")}`);
  }
});

test("core stylesheets respect prefers-reduced-motion", () => {
  for (const cssFile of ["styles.css", "home.css", "arcade.css", "article.css", "achievements.css", "almanac.css"]) {
    const css = fs.readFileSync(path.join(ROOT, cssFile), "utf8");
    assert.match(css, /prefers-reduced-motion/, `${cssFile} should respect prefers-reduced-motion`);
  }
});
