const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Window } = require("happy-dom");
const read = file => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");

function page(t, query = "", count = 0) {
  const win = new Window({
    url: "https://saigyouji.me/darkroom.html?lang=zh" + query,
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true }
  });
  t.after(() => win.happyDOM.abort());
  win.document.write(read("darkroom.html"));
  win.document.close();
  win.eval(read("theme-init.js"));
  win.eval(read("darkroom-data.js"));
  win.SiteCore = { initSakura() {}, setStorage() {} };
  if (count) {
    const sampleMonths = ["2026.12", "2026.11", "2026.10"];
    win.DARKROOM_DATA = Array.from({length:count}, (_, i) => {
      const base = win.DARKROOM_DATA[i % 9];
      const monthPrefix = sampleMonths[i % sampleMonths.length];
      return {
        ...base,
        id: String(i),
        time: monthPrefix + base.time.slice(7)
      };
    });
  }
  win.eval(read("darkroom.js"));
  const get = selector => win.document.querySelector(selector);
  const select = (selector, value) => {
    get(selector).value = value;
    get(selector).dispatchEvent(new win.Event("change"));
  };
  return {win, get, select, length: () => get("#gallery").children.length};
}

test("darkroom renders the approved cover, switches view and language, combines filters", t => {
  const {get, win, length, select} = page(t);
  const total = win.DARKROOM_DATA.length;
  const firstPage = Math.min(total, 18);
  const filmNight = win.DARKROOM_DATA.filter(p => p.preset === "Film" && p.mood === "night").length;
  const filmDay = win.DARKROOM_DATA.filter(p => p.preset === "Film" && p.mood === "day").length;
  assert.equal(length(), firstPage);
  assert.equal(get("h1").textContent, "暗房");
  assert.match(get(".kicker").textContent, /SA1GYOUJIUUZ/);
  assert.match(get("#gallery figcaption small").textContent, /Photo by Sa1gyoujiUUZ/);
  assert.match(get("#gallery img").src, /^https:\/\/img.saigyouji.me\/vrc\/20261217-235023193-/);
  assert.equal(get("#rolls").hidden, total <= 18);
  if (total <= 18) assert.equal(get("#rolls button"), null);
  assert.equal(get("#result-count").textContent, `${total} / ${total} 张`);
  for (const img of win.document.querySelectorAll("#gallery img")) {
    assert.equal(img.loading, "lazy");
    assert.equal(img.decoding, "async");
  }
  get("#sheet").click();
  assert.equal(get(".film").textContent, "01A");
  assert.match(get("#gallery img").src, /-sm-/);
  select("#preset", "Dream");
  select("#mood", "day");
  assert.equal(length(), 0);
  assert.equal(get("#empty").hidden, false);
  assert.equal(get("#result-count").textContent, `0 / ${total} 张`);
  select("#preset", "Film");
  select("#mood", "night");
  assert.equal(length(), filmNight);
  assert.equal(get("#empty").hidden, true);
  assert.equal(get("#result-count").textContent, `${filmNight} / ${total} 张`);
  select("#mood", "day");
  get('[data-lang="ja"]').click();
  assert.equal(get("h1").textContent, "暗室");
  assert.equal(get("#preset").value, "Film");
  assert.equal(get("#result-count").textContent, `${filmDay} / ${total} 枚`);
  assert.equal(length(), filmDay);
  get('[data-lang="en"]').click();
  assert.equal(get("#result-count").textContent, `${filmDay} / ${total} photos`);
});

test("winter photos keep the Respite pair together and compare only the selected frames", t => {
  const {get, win, select} = page(t);
  const gallery = get("#gallery");
  const winter = win.DARKROOM_DATA.slice(9, 12);
  assert.deepEqual(Array.from(winter, p => p.world), ["12月3日", "Respite", "Respite"]);
  assert.equal(gallery.children[9].querySelector("img").src, winter[0].full);
  assert.ok(gallery.children[9].classList.contains("wide"));
  for (const i of [10, 11]) assert.equal(gallery.children[i].className, "frame");
  gallery.children[9].querySelector(".mat").click();
  assert.equal(get("#print .raw").src, winter[0].raw);
  get("#next").click();
  assert.equal(get("#print .raw"), null);
  get("#next").click();
  assert.equal(get("#print .raw").src, winter[2].raw);
  get("#close").click();
  select("#preset", "Film");
  select("#mood", "night");
  assert.equal(get("#gallery .wide, #gallery .offset"), null);
  const filmNight = win.DARKROOM_DATA.filter(p => p.preset === "Film" && p.mood === "night").length;
  assert.equal(gallery.children.length, filmNight);
  get("#sheet").click();
  assert.equal(get("#gallery img").src, winter[1].thumb);
});

test("pagination at 18 per page, auto-hide, month filter, and cross-page lightbox navigation", t => {
  const {get, win, length, select} = page(t, "", 40);
  assert.equal(length(), 18);
  assert.equal(get("#rolls").hidden, false);
  assert.equal(get("#result-count").textContent, "40 / 40 张");
  assert.equal(get(".page-status").textContent, "1 / 3");
  assert.equal(get('[data-page="prev"]').disabled, true);
  assert.equal(get('[data-page="next"]').disabled, false);

  const monthOptions = [...win.document.querySelectorAll("#month-list [role=option]")].map(o => o.textContent);
  assert.deepEqual(monthOptions, ["全部月份", "2026-12", "2026-11", "2026-10"]);

  get('[data-page="next"]').click();
  assert.equal(length(), 18);
  assert.match(win.location.search, /roll=2/);
  assert.equal(get(".page-status").textContent, "2 / 3");

  get('[data-page-num="3"]').click();
  assert.equal(length(), 4);
  assert.match(win.location.search, /roll=3/);
  assert.equal(get('[data-page="next"]').disabled, true);

  // Switching view resets to page 1.
  get("#sheet").click();
  assert.equal(length(), 18);
  assert.doesNotMatch(win.location.search, /roll=/);
  assert.equal(get(".film").textContent, "01A");
  get('[data-page="next"]').click();
  assert.equal(get(".film").textContent, "19A");

  // Month filter resets to page 1 and auto-hides pagination when <= 18.
  select("#month", "2026-11");
  assert.equal(length(), 13);
  assert.equal(get("#result-count").textContent, "13 / 40 张");
  assert.equal(get("#rolls").hidden, true);
  assert.doesNotMatch(win.location.search, /roll=/);

  // Reset month filter and verify cross-page Lightbox stepping (17 -> 18 moves page 1 -> page 2).
  select("#month", "");
  assert.equal(length(), 18);
  assert.equal(get("#rolls").hidden, false);
  win.document.querySelectorAll("#gallery .mat")[17].click();
  const viewer = get("#viewer");
  assert.equal(viewer.open, true);
  assert.equal(get("#position").textContent, "18 / 40");
  viewer.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowRight" }));
  assert.equal(get("#position").textContent, "19 / 40");
  assert.match(win.location.search, /roll=2/);
  assert.equal(win.location.hash, "#shot-18");
  get("#close").click();
});

test("deep links open a roll, compare and switch frames, then reset roll on filter", t => {
  const {get, win, length, select} = page(t, "&roll=1#shot-27", 40);
  assert.equal(length(), 18);
  assert.match(win.location.search, /roll=2/);
  const viewer = get("#viewer");
  assert.ok(viewer.open);
  assert.equal(get("#position").textContent, "28 / 40");
  assert.equal(get("#compare").hidden, false);
  assert.equal(get("#visit").href, "https://vrchat.com/home/world/" + win.DARKROOM_DATA[27].worldId);
  viewer.dispatchEvent(new win.KeyboardEvent("keydown", { key:"ArrowRight" }));
  assert.equal(win.location.hash, "#shot-28");
  assert.equal(get("#compare").hidden, true);
  win.location.hash = "";
  win.dispatchEvent(new win.Event("hashchange"));
  assert.equal(viewer.open, false);
  galleryShotClick: {
    get("#gallery .mat").click();
    assert.equal(viewer.open, true);
    get("#close").click();
    assert.equal(viewer.open, false);
  }
  get('[data-page-num="3"]').click();
  assert.equal(length(), 4);
  assert.match(win.location.search, /roll=3/);
  select("#preset", "Film");
  assert.doesNotMatch(win.location.search, /roll=/);
  assert.equal(get("#rolls").hidden, true);
  assert.equal(get("#rolls button"), null);
});

test("combobox keyboard preview, cancel and commit preserve focus and localize labels", t => {
  const {win, get, length} = page(t);
  const preset = get("#preset");
  const press = key => preset.dispatchEvent(new win.KeyboardEvent("keydown", {key, bubbles:true, cancelable:true}));
  preset.focus();
  press("Enter");
  press("f");
  const active = () => win.document.getElementById(preset.getAttribute("aria-activedescendant"));
  assert.equal(active().textContent, "Film");
  press("Escape");
  assert.equal(get("#preset-list").hidden, true);
  assert.equal(preset.value, "");
  assert.equal(win.document.activeElement, preset);
  press(" ");
  press("End");
  press("Home");
  press("ArrowDown");
  press("Enter");
  assert.equal(preset.textContent, "Film");
  assert.equal(get('#preset-list [aria-selected=true]').textContent, "Film");
  assert.equal(length(), win.DARKROOM_DATA.filter(p => p.preset === "Film").length);
  get("#mood").click();
  get("#mood-option-1").click();
  get('[data-lang="en"]').click();
  assert.equal(get("#mood").textContent, "Everyday");
  assert.equal(get("#copy-id").getAttribute("aria-label"), "Copy World ID");
  preset.click();
  press("Tab");
  assert.equal(preset.getAttribute("aria-expanded"), "false");
});

test("published darkroom assets are WebP files on the VRC image host", t => {
  const {win} = page(t);
  for (const p of win.DARKROOM_DATA) {
    for (const url of [p.full, p.thumb, ...(p.raw ? [p.raw] : [])]) {
      assert.match(url, /^https:\/\/img\.saigyouji\.me\/vrc\/[a-z0-9-]+\.webp$/);
    }
  }
});

for (const width of [1440, 390, 320]) {
  test("darkroom hero, dropdown and lightbox theme styles at " + width + "px", t => {
    const {win, get} = page(t);
    win.happyDOM.setWindowSize({width, height: 844});
    for (const file of ["styles.css", "darkroom.css"]) {
      const style = win.document.createElement("style");
      style.textContent = read(file);
      win.document.head.append(style);
    }
    const css = selector => win.getComputedStyle(get(selector));
    const root = win.document.documentElement;
    const accents = new Set();
    for (const selector of ["#viewer", "#viewer .metadata", "#preset-list", "#mood-list", "#month-list"]) {
      assert.ok(get(selector).classList.contains("themed-scroll"));
    }
    assert.equal(css("#rolls").display, win.DARKROOM_DATA.length > 18 ? "flex" : "none");
    assert.equal(get("#stats").children.length, 3);
    for (const selector of [".intro", "#stats"]) {
      assert.ok(["", "transparent", "rgba(0, 0, 0, 0)"].includes(css(selector).backgroundColor));
      assert.ok(["", "none"].includes(css(selector).borderTopStyle));
      assert.ok(["", "none"].includes(css(selector).getPropertyValue("backdrop-filter")));
    }
    assert.ok(["", "none"].includes(css("#stats div:first-child").borderLeftStyle));
    get("#preset").click();
    assert.equal(get("#preset-list").hidden, false);
    for (const theme of ["dark", "light"]) {
      for (const season of ["spring", "summer", "autumn", "winter"]) {
        Object.assign(root.dataset, {theme, season});
        const token = name => css("html").getPropertyValue("--" + name).trim();
        const layer = selector => Number(css(selector).zIndex);
        assert.equal(css(".room").position, "relative");
        assert.ok(layer("#sakura-canvas") < layer(".room"));
        assert.ok(layer(".room") < layer(".topbar"));
        assert.ok(layer(".topbar") < layer("#viewer"));
        assert.ok(css("#gallery .frame").background.includes(token("bg-base")));
        for (const child of [2, 3]) {
          const divider = css("#stats div:nth-child(" + child + ")");
          assert.equal(divider.borderLeftWidth, "1px");
          assert.equal(divider.borderLeftColor, token("border"));
        }
        assert.ok(css("#preset-list").background.includes(token("bg-base")));
        assert.equal(css("#preset-list").color, token("text-primary"));
        assert.equal(css("#preset-list .active").backgroundColor, token("sakura-soft"));
        assert.equal(css("#preset-list .active").color, token("text-primary"));
        assert.equal(css(".technical small").color, token("text-secondary"));
        assert.equal(css("#world-id").color, token("text-secondary"));
        assert.equal(css("#visit").backgroundColor, token("sakura"));
        assert.equal(css("#visit").color, token("bg-base"));
        accents.add(token("sakura"));
      }
    }
    assert.equal(accents.size, 8);
    root.dataset.theme = "light";
    const longName = "雨后的海边教室 / 星屑の記憶 — A classroom by the sea";
    win.DARKROOM_DATA[0].world = longName;
    for (const lang of ["zh", "ja", "en"]) {
      get('[data-lang="' + lang + '"]').click();
      get("#gallery .mat").click();
      assert.equal(get("#viewer").open, true);
      assert.match(get("#facts").textContent, /Sa1gyoujiUUZ/);
      assert.equal(get("#world").textContent, longName);
      assert.equal(css("#world").getPropertyValue("text-wrap"), "balance");
      assert.equal(css("#world").overflowWrap, "anywhere");
      if (lang !== "en") get("#close").click();
    }
    for (const selector of ["#world", "#visit"]) {
      assert.match(css(selector).fontFamily, /Inter/);
      assert.equal(css(selector).fontWeight, "600");
    }
    assert.match(css("#world-id").fontFamily, /^ui-monospace, SFMono-Regular, Menlo, Consolas, monospace$/);
    if (width <= 390) {
      assert.equal(css("#world-id").overflowWrap, "anywhere");
      assert.equal(css("#preset").overflowWrap, "anywhere");
      assert.equal(css("#sheet").overflowWrap, "anywhere");
      assert.equal(css(".world-name").overflowWrap, "anywhere");
      assert.equal(css(".intro").flexDirection, "column");
      assert.equal(css(".intro").alignItems, "stretch");
      assert.equal(css(".intro").gap, "1.2rem");
      assert.equal(css("#stats div").flexGrow, "1");
      assert.equal(css(".viewer-grid").display, "flex");
      assert.equal(css("#viewer aside").display, "contents");
      assert.equal(css(".controls").position, "sticky");
      assert.equal(css(".filter").flexDirection, "column");
    } else {
      assert.equal(css(".intro").justifyContent, "space-between");
      assert.equal(get(".intro").lastElementChild, get("#stats"));
      assert.equal(css(".viewer-grid").display, "grid");
      assert.equal(css("#viewer aside").display, "flex");
      assert.equal(css("#viewer aside").flexDirection, "column");
      assert.equal(css(".world-actions").marginTop, "auto");
    }
  });
}

test("darkroom footer localizes and opens site search and the journal without a shard", async t => {
  const {win, get} = page(t);
  win.eval(read("achievements-data.js"));
  win.eval(read("achievements.js"));
  win.eval(read("palette-loader.js"));
  const footer = get("footer.footer--stacked");
  assert.equal(footer.querySelectorAll(".footer-row").length, 2);
  assert.equal(footer.querySelector(".e115-shard"), null);
  assert.deepEqual([...footer.querySelectorAll("a")].map(a => a.getAttribute("href")),
    ["https://github.com/Sai-yuyuko/VRC-Darkroom", "./colophon.html"]);
  win.SaigyoujiAchievements.track("bgm_play");
  for (const [lang, name, journal, search] of [
    ["en", "Darkroom", "Traveler's Journal", "Site search"],
    ["ja", "暗室", "旅人手帳", "サイト内検索"],
    ["zh", "暗房", "旅人手帐", "全站搜索"]
  ]) {
    get('[data-lang="' + lang + '"]').click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(footer.firstElementChild.textContent.trim().replace(/\s+/g, " "),
      "© " + new Date().getFullYear() + " saigyouji.me · Hakugyokurou · " + name);
    assert.equal(get("#journal-open").textContent, journal);
    assert.ok(get("#journal-open .journal-unread-dot"));
    assert.equal(get("#cmd-trigger span").textContent, search);
  }
  // Intercept the lazy script request and load the real local palette.
  const head = win.document.head;
  const append = head.appendChild;
  let script;
  head.appendChild = node => {
    if (node.tagName !== "SCRIPT") return append.call(head, node);
    script = node;
    return node;
  };
  get("#cmd-trigger").click();
  head.appendChild = append;
  assert.match(script.src, /\/palette\.js\?v=/);
  win.eval(read("palette.js"));
  script.dispatchEvent(new win.Event("load"));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(get(".cmd-backdrop").hidden, false);
  get("#cmd-input").dispatchEvent(new win.KeyboardEvent("keydown", { key:"Escape", bubbles:true }));
  assert.equal(get(".cmd-backdrop").hidden, true);
  get("#journal-open").click();
  assert.equal(get("#achievements-modal").hidden, false);
});
