(() => {
  "use strict";
  const photos = window.DARKROOM_DATA;
  const PAGE_SIZE = 18;
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const viewer = $("viewer");
  const slider = viewer.querySelector("input");
  const presets = [...new Set(photos.map(p => p.preset))];
  const photoMonth = p => {
    const m = String(p.time || "").match(/^(\d{4})[.-](\d{2})/);
    return m ? m[1] + "-" + m[2] : "";
  };
  const months = [...new Set(photos.map(photoMonth).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  const pad = n => String(n).padStart(2, "0");
  const words = {
    title: ["Darkroom", "暗房", "暗室"],
    search: ["Site search", "全站搜索", "サイト内検索"],
    intro: ["Rainy alleys and seaside classrooms. A VRChat photo journal developed with VRC-Darkroom.",
      "从雨后的小巷到海边的教室，用 VRC-Darkroom 冲洗我在 VRChat 拍下的风景。",
      "雨上がりの路地から海辺の教室まで。VRChat で撮った風景を VRC-Darkroom で現像しました。"],
    home: ["Home","主页","ホーム"], projects: ["Works","作品","制作物"], arcade: ["Play","音游","音ゲー"],
    travel: ["Angya","全国行脚","全国行脚"], kitchen: ["Kitchen","厨房","キッチン"],
    shots: ["Photos","样片","写真"], worlds: ["Worlds","世界","ワールド"], presets: ["Presets","预设","プリセット"],
    preset: ["Preset","预设","プリセット"], mood: ["Mood","氛围","雰囲気"], all: ["All","全部","すべて"],
    month: ["Month","月份","月"], allMonths: ["All months","全部月份","すべての月"],
    countUnit: ["photos","张","枚"], pagination: ["Pagination","分页","ページ送り"],
    prevPage: ["Previous","上一页","前へ"], nextPage: ["Next","下一页","次へ"],
    day: ["Everyday","白昼 / 日常","昼・日常"], night: ["Late night","深夜","深夜"], dream: ["Dreamscape","梦境","夢"],
    editorial: ["Editorial","画册流","写真集"], sheet: ["Contact Sheet","接触印相","コンタクトシート"],
    empty: ["No photos match these filters.","没有符合当前筛选条件的照片。","条件に合う写真はありません。"],
    time: ["Captured","拍摄时间","撮影日時"], size: ["Resolution","分辨率","解像度"],
    device: ["Camera","设备","機材"], by: ["Photographer","摄影师","撮影者"],
    copy: ["Copy World ID","复制 World ID","World ID をコピー"],
    visit: ["Visit world on VRChat ↗","前往 VRChat 世界页 ↗","VRChat でワールドを見る ↗"],
    copied: ["Copied","已复制","コピーしました"], manual: ["Select and copy the text","请选中文字手动复制","選択してコピーしてください"],
    name: ["Copy world name","复制世界名","ワールド名をコピー"],
    previous: ["Previous photo","上一张","前の写真"], next: ["Next photo","下一张","次の写真"],
    close: ["Close","关闭","閉じる"], compare: ["Reveal original","显示原片比例","原画像の割合"]
  };
  let lang = root.lang.split("-")[0] || "en";
  const t = key => words[key][{ en: 0, zh: 1, ja: 2 }[lang]];
  let currentPage = 1, sheet = false, current = 0, filteredPhotos = [], visible = [], toastTimer;

  function make(tag, text, className) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function details(container, entries) {
    container.replaceChildren();
    for (const [key, value] of Object.entries(entries)) {
      const pair = make("div");
      pair.append(make("dt", t(key)), make("dd", value));
      container.append(pair);
    }
  }

  function swatches(photo) {
    const strip = make("div", null, "swatches");
    for (const color of photo.palette) {
      const block = make("span");
      block.style.backgroundColor = color;
      block.title = color;
      strip.append(block);
    }
    return strip;
  }

  function glow(photo) {
    if (photo) root.style.setProperty("--photo", photo.palette[0]);
    else root.style.removeProperty("--photo");
  }

  async function copy(text) {
    const toast = $("toast");
    (viewer.open ? viewer : document.body).append(toast);
    try {
      await navigator.clipboard.writeText(text);
      toast.textContent = t("copied") + " · " + text;
    } catch {
      toast.textContent = t("manual") + " · " + text;
    }
    clearTimeout(toastTimer);
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
  }

  const size = p => p.width + " × " + p.height;
  function frame(p, globalIndex, large = false, wide = false) {
    const fig = make("figure", null, "frame");
    if (wide) fig.classList.add("wide");
    const mat = make(large ? "div" : "button", null, "mat");
    const img = make("img");
    img.alt = p.world + " · " + p.note[lang];
    img.width = p.width;
    img.height = p.height;
    if (!large) {
      img.loading = "lazy";
      img.decoding = "async";
    }
    img.src = large || wide ? p.full : p.thumb;
    mat.append(img);
    if (large && p.raw) {
      const raw = make("img", null, "raw");
      raw.alt = "";
      raw.src = p.raw;
      mat.append(raw);
    }
    if (!large) {
      mat.addEventListener("click", () => openPhoto(globalIndex));
      for (const event of ["mouseenter", "focusin"]) fig.addEventListener(event, () => glow(p));
      for (const event of ["mouseleave", "focusout"]) fig.addEventListener(event, () => {
        if (!viewer.open) glow();
      });
      if (sheet) {
        const film = make("div", pad(globalIndex + 1) + "A", "film");
        film.append(swatches(p));
        fig.append(film);
      }
    }
    const caption = make("figcaption");
    const left = make("div");
    const name = make("button", p.world, "world-name");
    name.title = t("name");
    name.addEventListener("click", () => copy(p.world));
    left.append(name, make("small", "VRC-Darkroom · " + p.preset + " · Photo by Sa1gyoujiUUZ"));
    const right = make("div", "VRChat Camera | " + size(p), "technical");
    right.append(make("small", p.time));
    caption.append(left, right);
    fig.append(mat, caption);
    return fig;
  }

  function galleryFrames() {
    const offset = (currentPage - 1) * PAGE_SIZE;
    if (sheet) return visible.map((photo, i) => frame(photo, offset + i));
    const frames = [];
    const pairAt = i => visible[i] && visible[i].worldId === visible[i + 1]?.worldId;
    for (let i = 0; i < visible.length;) {
      // Keep consecutive views of one world together, even after filtering.
      const pair = pairAt(i);
      const wide = !pair && (i === 0 || pairAt(i + 1));
      frames.push(frame(visible[i], offset + i, false, wide));
      i++;
      if (!wide && i < visible.length) {
        const right = frame(visible[i], offset + i);
        if (!pair) right.classList.add("offset");
        frames.push(right);
        i++;
      }
    }
    return frames;
  }

  function syncUrl(hash = "") {
    const url = new URL(location.href);
    url.hash = hash;
    if (currentPage > 1) url.searchParams.set("roll", currentPage);
    else url.searchParams.delete("roll");
    if (url.href !== location.href) history.replaceState(null, "", url);
  }

  function paginationItems(totalPages) {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const items = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) items.push("...");
    for (let n = start; n <= end; n++) items.push(n);
    if (end < totalPages - 1) items.push("...");
    items.push(totalPages);
    return items;
  }

  function goToPage(page) {
    currentPage = page;
    renderPage();
    syncUrl();
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    document.querySelector(".tools")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function renderPagination(totalPages) {
    const nav = $("rolls");
    nav.replaceChildren();
    if (totalPages <= 1) {
      nav.hidden = true;
      return;
    }
    nav.hidden = false;
    const prev = make("button", "← " + t("prevPage"), "page-nav");
    prev.dataset.page = "prev";
    prev.disabled = currentPage <= 1;
    prev.addEventListener("click", () => { if (currentPage > 1) goToPage(currentPage - 1); });
    nav.append(prev);

    for (const item of paginationItems(totalPages)) {
      if (item === "...") {
        const ellipsis = make("span", "…", "page-ellipsis");
        ellipsis.setAttribute("aria-hidden", "true");
        nav.append(ellipsis);
        continue;
      }
      const button = make("button", String(item));
      button.dataset.pageNum = String(item);
      if (currentPage === item) button.setAttribute("aria-current", "page");
      button.addEventListener("click", () => { if (currentPage !== item) goToPage(item); });
      nav.append(button);
    }

    nav.append(make("span", currentPage + " / " + totalPages, "page-status"));

    const next = make("button", t("nextPage") + " →", "page-nav");
    next.dataset.page = "next";
    next.disabled = currentPage >= totalPages;
    next.addEventListener("click", () => { if (currentPage < totalPages) goToPage(currentPage + 1); });
    nav.append(next);
  }

  function renderPage() {
    const totalPages = Math.ceil(filteredPhotos.length / PAGE_SIZE);
    currentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
    visible = filteredPhotos.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    $("gallery").classList.toggle("sheet", sheet);
    $("gallery").replaceChildren(...galleryFrames());
    $("empty").hidden = !!visible.length;
    $("sheet").setAttribute("aria-pressed", String(sheet));
    $("editorial").setAttribute("aria-pressed", String(!sheet));
    $("result-count").textContent = filteredPhotos.length + " / " + photos.length + " " + t("countUnit");
    renderPagination(totalPages);
  }

  function render(target = "") {
    const presetVal = $("preset").value;
    const moodVal = $("mood").value;
    const monthVal = $("month").value;
    filteredPhotos = photos.filter(p => (!presetVal || p.preset === presetVal)
      && (!moodVal || p.mood === moodVal)
      && (!monthVal || photoMonth(p) === monthVal));
    const found = target ? filteredPhotos.findIndex(p => "shot-" + p.id === target) : -1;
    if (found >= 0) currentPage = Math.floor(found / PAGE_SIZE) + 1;
    renderPage();
    if (found >= 0) openPhoto(found);
    else {
      if (viewer.open) viewer.close();
      syncUrl();
    }
  }

  function openPhoto(index) {
    if (!filteredPhotos.length) return;
    current = (index + filteredPhotos.length) % filteredPhotos.length;
    const targetPage = Math.floor(current / PAGE_SIZE) + 1;
    if (targetPage !== currentPage) {
      currentPage = targetPage;
      renderPage();
    }
    const p = filteredPhotos[current];
    $("print").replaceChildren(frame(p, current, true));
    $("compare").hidden = !p.raw;
    slider.value = 0;
    $("print").style.setProperty("--split", "0%");
    $("result").textContent = p.preset;
    $("position").textContent = pad(current + 1) + " / " + pad(filteredPhotos.length);
    $("world").textContent = p.world;
    $("tag").textContent = p.preset + " · " + t(p.mood);
    $("note").textContent = p.note[lang];
    details($("facts"), {time:p.time, size:size(p), device:"VRChat Camera", by:"Sa1gyoujiUUZ"});
    $("colors").replaceChildren(swatches(p));
    $("world-id").textContent = p.worldId;
    $("visit").href = "https://vrchat.com/home/world/" + p.worldId;
    if (!viewer.open) viewer.showModal();
    glow(p);
    syncUrl("shot-" + p.id);
  }

  // Focus stays on the combobox. Browsing options never changes the roll.
  function filterMenu(key, choices) {
    const button = $(key);
    const list = $(key + "-list");
    const values = ["", ...choices];
    let active = 0;
    let prefix = "", lastKey = 0;
    const label = value => !value ? t(key === "month" ? "allMonths" : "all") : key === "mood" ? t(value) : value;

    function close() {
      list.hidden = true;
      button.setAttribute("aria-expanded", "false");
      button.removeAttribute("aria-activedescendant");
      prefix = "";
    }
    function highlight(index) {
      active = Math.max(0, Math.min(index, values.length - 1));
      const option = list.children[active];
      list.querySelector(".active")?.classList.remove("active");
      option.classList.add("active");
      button.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({block: "nearest"});
    }
    function open() {
      list.hidden = false;
      button.setAttribute("aria-expanded", "true");
      highlight(values.indexOf(button.value));
    }
    function refresh() {
      close();
      button.textContent = label(button.value);
      list.replaceChildren(...values.map((value, i) => {
        const option = make("div", label(value));
        option.id = key + "-option-" + i;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", String(value === button.value));
        option.addEventListener("click", () => commit(i));
        return option;
      }));
    }
    function commit(index) {
      close();
      if (values[index] === button.value) return;
      button.value = values[index];
      button.dispatchEvent(new Event("change"));
    }
    button.addEventListener("change", () => {
      refresh();
      currentPage = 1;
      render();
    });
    button.addEventListener("click", () => {
      button.focus({preventScroll:true});
      if (list.hidden) open();
      else close();
    });
    list.addEventListener("mousedown", e => e.preventDefault());
    button.addEventListener("blur", close);
    document.addEventListener("pointerdown", e => {
      if (!button.parentElement.contains(e.target)) close();
    });
    button.addEventListener("keydown", e => {
      const key = e.key;
      if (key === "Tab") return close();
      if (e.ctrlKey || e.metaKey || e.isComposing) return;
      if (key === "Escape") {
        if (list.hidden) return;
        e.preventDefault();
        e.stopPropagation();
        return close();
      }
      if (key === "Enter" || key === " ") {
        e.preventDefault();
        return list.hidden ? open() : commit(active);
      }
      const moves = {ArrowUp:-1, ArrowDown:1, Home:-Infinity, End:Infinity};
      if (!Object.hasOwn(moves, key) && key.length !== 1) return;
      e.preventDefault();
      if (list.hidden) open();
      if (Object.hasOwn(moves, key)) return highlight(active + moves[key]);
      prefix = (Date.now() - lastKey < 600 ? prefix : "") + key.toLowerCase();
      lastKey = Date.now();
      const match = values.findIndex(value => label(value).toLowerCase().startsWith(prefix));
      if (match >= 0) highlight(match);
    });
    return refresh;
  }

  const menus = [filterMenu("preset", presets), filterMenu("mood", ["day","night","dream"]), filterMenu("month", months)];
  $("footer-year").textContent = String(new Date().getFullYear());
  function translate() {
    root.lang = lang === "zh" ? "zh-CN" : lang;
    document.title = t("title") + " · Saigyouji UUZ";
    document.querySelectorAll("[data-copy]").forEach(el => { el.textContent = t(el.dataset.copy); });
    document.querySelectorAll(".lang-btn").forEach(el => el.classList.toggle("is-active", el.dataset.lang === lang));
    for (const key of ["home","projects","arcade","travel","kitchen"]) $("nav-" + key).textContent = t(key);
    for (const key of ["previous","next","close"]) $(key).setAttribute("aria-label", t(key));
    $("rolls").setAttribute("aria-label", t("pagination"));
    slider.setAttribute("aria-label", t("compare"));
    $("copy-id").title = t("copy");
    $("copy-id").setAttribute("aria-label", t("copy"));
    details($("stats"), {shots:pad(photos.length), worlds:pad(new Set(photos.map(p => p.worldId)).size), presets:pad(presets.length)});
    menus.forEach(refresh => refresh());
  }

  function fromUrl() {
    const params = new URL(location.href).searchParams;
    const n = Number(params.get("roll") || params.get("page"));
    currentPage = Number.isInteger(n) && n > 0 ? n : 1;
    $("preset").value = $("mood").value = $("month").value = "";
    menus.forEach(refresh => refresh());
    render(location.hash.slice(1));
  }

  for (const key of ["editorial","sheet"]) $(key).addEventListener("click", () => {
    sheet = key === "sheet";
    currentPage = 1;
    render();
  });
  $("previous").addEventListener("click", () => openPhoto(current - 1));
  $("next").addEventListener("click", () => openPhoto(current + 1));
  $("close").addEventListener("click", () => viewer.close());
  $("copy-id").addEventListener("click", () => copy(filteredPhotos[current].worldId));
  slider.addEventListener("input", () => $("print").style.setProperty("--split", slider.value + "%"));
  viewer.addEventListener("close", () => { glow(); syncUrl(); $("toast").hidden = true; });
  viewer.addEventListener("keydown", e => {
    if (e.target === slider) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      openPhoto(current + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  window.addEventListener("hashchange", fromUrl);
  document.querySelectorAll(".lang-btn").forEach(btn => btn.addEventListener("click", () => {
    lang = btn.dataset.lang;
    SiteCore.setStorage("saigyouji-lang", lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    translate();
    render();
    window.SaigyoujiAchievements?.track("lang_change", {lang});
  }));
  $("theme-toggle").addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    SiteCore.setStorage("saigyouji-theme", theme);
    window.SaigyoujiAchievements?.track("theme_change", {theme});
  });
  SiteCore.initSakura({petalCount:14, ignoreSelector:"button, a, input, select, dialog"});
  translate();
  fromUrl();
})();
