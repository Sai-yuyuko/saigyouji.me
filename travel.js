// ============================================================================
// Interactive Nationwide Angya Map Logic for saigyouji.me/travel.html
// Shares language, theme, and sakura-petal preferences with index.html.
// ============================================================================

(function () {
  function hasCode(collection, code) {
    if (!collection) return false;
    if (collection instanceof Set) return collection.has(code) || collection.has(String(code));
    if (Array.isArray(collection)) return collection.some((c) => Number(c) === code);
    return Object.prototype.hasOwnProperty.call(collection, code)
      || Object.prototype.hasOwnProperty.call(collection, String(code));
  }

  function pickRandom(allCodes, visitedMap, excludeCode, rng = Math.random) {
    const candidates = Array.from(allCodes || [], Number)
      .filter((code) => Number.isFinite(code) && !hasCode(visitedMap, code));
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];

    const excludeNum = Number(excludeCode);
    const pool = Number.isFinite(excludeNum)
      ? candidates.filter((code) => code !== excludeNum)
      : candidates;
    const finalPool = pool.length > 0 ? pool : candidates;
    const raw = typeof rng === "function" ? rng() : Math.random();
    const clamped = Math.min(0.999999, Math.max(0, Number.isFinite(raw) ? raw : 0));
    return finalPool[Math.floor(clamped * finalPool.length)];
  }

  function validateWishlist(prefecturesMap, visitedMap, wishlistMap) {
    const errors = [];
    if (!wishlistMap || typeof wishlistMap !== "object") return errors;
    Object.keys(wishlistMap).forEach((key) => {
      const code = Number(key);
      if (!Number.isInteger(code) || !hasCode(prefecturesMap, code)) {
        errors.push(`Invalid wishlist prefecture code: ${key}`);
      }
      if (hasCode(visitedMap, code)) {
        errors.push(`Prefecture ${key} appears in both visited and wishlist`);
      }
    });
    return errors;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { pickRandom, validateWishlist };
  }
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const data = window.TRAVEL_DATA || {};
  const prefectures = data.prefectures || {};
  const visited = data.visited || {};
  const wishlist = data.wishlist || {};
  const arcadeAngya = Object.entries(data.arcadeAngya || {});
  const i18nMap = data.i18n || {};

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast || !msg) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2000);
  }

  function detectLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && i18nMap[param]) return param;
    const saved = window.SiteCore?.getStorage?.("saigyouji-lang");
    if (saved && i18nMap[saved]) return saved;
    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("zh")) return "zh";
    if (nav.startsWith("ja")) return "ja";
    return "en";
  }

  let currentLang = detectLang();
  const allPrefCodes = Object.keys(prefectures).map(Number).sort((a, b) => a - b);
  const visitedCodes = Object.keys(visited).map(Number).sort((a, b) => a - b);
  const wishlistCodes = Object.keys(wishlist)
    .map(Number)
    .filter((code) => !visited[code])
    .sort((a, b) => a - b);
  let selectedCode = visitedCodes.includes(13) ? 13 : (visitedCodes[0] || 13);

  const getLoc = () => i18nMap[currentLang] || i18nMap.en || {};
  const getPrefName = (code) => {
    const p = prefectures[code];
    return p ? (p[currentLang] || p.en) : `#${code}`;
  };

  // Inject SVG map
  const mapStage = document.getElementById("map-stage");
  if (mapStage && window.JAPAN_MAP_SVG) {
    mapStage.innerHTML = window.JAPAN_MAP_SVG;
  }

  const tooltip = document.getElementById("map-tooltip");
  const lightbox = document.getElementById("lightbox");
  const lightboxBody = document.getElementById("lightbox-body");
  const lightboxStage = document.getElementById("lightbox-stage");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxStrip = document.getElementById("lightbox-strip");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let lbPhotos = [];
  let lbIndex = 0;
  let lbCode = null;
  let lbStripKey = "";
  let lbTriggerEl = null;
  let lbPrevOverflow = "";
  const preloadedUrls = new Set();

  function getPhotoCaption(photo) {
    if (!photo || !photo.caption) return "";
    if (typeof photo.caption === "string") return photo.caption;
    return photo.caption[currentLang] || photo.caption.en || photo.caption.zh || photo.caption.ja || "";
  }

  function getPhotoTag(photo) {
    if (!photo || !photo.tag) return "";
    if (typeof photo.tag === "string") return photo.tag;
    return photo.tag[currentLang] || photo.tag.en || photo.tag.zh || photo.tag.ja || "";
  }

  function preloadPhoto(url) {
    if (!url || preloadedUrls.has(url)) return;
    preloadedUrls.add(url);
    const img = new Image();
    img.onerror = () => preloadedUrls.delete(url);
    img.src = url;
  }

  function centerStripThumb(btn, instant) {
    if (!lightboxStrip || !btn) return;
    const targetLeft = btn.offsetLeft - (lightboxStrip.clientWidth - btn.offsetWidth) / 2;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lightboxStrip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: (instant || reduced) ? "auto" : "smooth"
    });
  }

  function renderLightboxStrip(photos, code, activeIdx, instant) {
    if (!lightboxStrip) return;
    if (photos.length <= 1) {
      lightboxStrip.hidden = true;
      lightboxStrip.innerHTML = "";
      lbStripKey = "";
      return;
    }
    const key = `${code}:${currentLang}:${photos.length}`;
    if (lbStripKey !== key) {
      lbStripKey = key;
      lightboxStrip.innerHTML = "";
      const loc = getLoc();
      const tpl = loc.photoThumbLabel || "Photo {i} of {n}";
      const frag = document.createDocumentFragment();
      photos.forEach((p, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lightbox-strip-btn";
        const cap = getPhotoCaption(p);
        const posLabel = tpl.replace("{i}", String(i + 1)).replace("{n}", String(photos.length));
        btn.setAttribute("aria-label", cap ? `${posLabel}: ${cap}` : posLabel);
        const thumbImg = document.createElement("img");

        thumbImg.alt = "";
        thumbImg.loading = i < 6 && !window.SiteCore.saveDataMode() ? "eager" : "lazy";
        thumbImg.decoding = "async";
        btn.appendChild(thumbImg);
        window.SiteCore.loadPreview(btn, thumbImg, p.thumb || p.src);
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openLightbox(photos, i, code);
        });
        frag.appendChild(btn);
      });
      lightboxStrip.appendChild(frag);
    }
    lightboxStrip.hidden = false;
    const btns = lightboxStrip.querySelectorAll(".lightbox-strip-btn");
    btns.forEach((btn, i) => {
      const isCurrent = i === activeIdx;
      btn.classList.toggle("is-active", isCurrent);
      if (isCurrent) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
    const activeBtn = btns[activeIdx];
    if (activeBtn) {
      requestAnimationFrame(() => centerStripThumb(activeBtn, instant));
    }
  }

  // Keep at most one pending view. Switching or closing invalidates it.
  let pendingPhotoView = null;
  function recordVisiblePhoto() {
    if (document.hidden || !pendingPhotoView || lightbox.hidden) return;
    const id = pendingPhotoView;
    pendingPhotoView = null;
    window.SaigyoujiAchievements?.track("photo_view", { id });
  }
  document.addEventListener("visibilitychange", recordVisiblePhoto);

  function openLightbox(photos, idx, code, triggerEl) {
    if (!lightbox || !lightboxImg || !photos.length) return;
    pendingPhotoView = null;
    const wasHidden = lightbox.hidden;
    let openedAt = wasHidden ? window.performance?.now() : undefined;
    if (wasHidden) {
      lbTriggerEl = triggerEl || document.activeElement;
      lbPrevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    lbPhotos = photos;
    lbCode = code;
    lbIndex = (idx + photos.length) % photos.length;
    const photo = lbPhotos[lbIndex];
    const cap = getPhotoCaption(photo);
    if (lightboxCaption) {
      lightboxCaption.textContent = "";
      const titleSpan = document.createElement("span");
      titleSpan.textContent = `${getPrefName(lbCode)}${cap ? " · " + cap : ""}`;
      lightboxCaption.appendChild(titleSpan);
      const metaParts = [];
      if (photo.date) metaParts.push(photo.date);
      if (lbPhotos.length > 1) metaParts.push(`${lbIndex + 1} / ${lbPhotos.length}`);
      if (metaParts.length) {
        const metaSpan = document.createElement("span");
        metaSpan.className = "lightbox-meta";
        metaSpan.textContent = metaParts.join(" · ");
        lightboxCaption.appendChild(metaSpan);
      }
    }
    const showNav = lbPhotos.length > 1;
    if (lightboxPrev) lightboxPrev.hidden = !showNav;
    if (lightboxNext) lightboxNext.hidden = !showNav;
    lightbox.hidden = false;
    renderLightboxStrip(lbPhotos, lbCode, lbIndex, wasHidden);

    window.SiteCore.showLightboxImage(lightbox, {
      src: photo.src, thumb: photo.thumb, alt: cap || getPrefName(lbCode),
      onFullLoad() {
        if (openedAt !== undefined) {
          window.performance?.measure("travel-album:first-original", { start: openedAt });
          openedAt = undefined;
        }
        pendingPhotoView = `${lbCode}:${photo.src || lbIndex}`;
        recordVisiblePhoto();
        if (document.hidden || lbPhotos.length < 2 || window.SiteCore.saveDataMode()) return;
        preloadPhoto(lbPhotos[(lbIndex + 1) % lbPhotos.length].src);
        if (lbPhotos.length > 2) preloadPhoto(lbPhotos[(lbIndex - 1 + lbPhotos.length) % lbPhotos.length].src);
      }
    });
    if (wasHidden && lightboxClose) requestAnimationFrame(() => lightboxClose.focus());
  }

  function getRegionSummaryForCode(code) {
    const reg = REGIONS.find((r) => r.codes.includes(Number(code)));
    if (!reg) return null;
    const done = reg.codes.filter((c) => Boolean(visited[c])).length;
    return {
      name: reg.name[currentLang] || reg.name.en,
      done,
      total: reg.codes.length
    };
  }

  let randomStreak = 0;

  function pickAndFocusRandom() {
    const nextCode = pickRandom(allPrefCodes, visited, selectedCode);
    if (nextCode === null) {
      const loc = getLoc();
      showToast(loc.randomAllCleared || "All 47 prefectures cleared!");
      return;
    }
    randomStreak += 1;
    window.SaigyoujiAchievements?.track("random_prefecture", { streak: randomStreak });
    renderDetail(nextCode, { track: true, fromRandom: true });
    if (mapStage && typeof mapStage.scrollIntoView === "function") {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      mapStage.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    }
  }
  function renderArcadeAngya(code) {
    const container = document.getElementById("detail-arcade-angya");
    if (!container) return;
    const records = arcadeAngya.filter(([, game]) => game.stamps[code]);
    container.replaceChildren();
    container.hidden = !records.length;
    if (container.hidden) return;

    const heading = document.createElement("h3");
    heading.textContent = getLoc().arcadeAngyaTitle;
    const list = document.createElement("ul");
    for (const [id, game] of records) {
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = `./arcade.html?lang=${currentLang}#game-${id}`;
      link.textContent = game.name;
      const stamp = game.stamps[code];
      const time = document.createElement("time");
      time.dateTime = `${stamp}+09:00`;
      time.textContent = stamp.replace("T", " ");
      row.append(link, time);
      list.append(row);
    }
    container.append(heading, list);
  }

  function renderDetail(code, { track = false, fromRandom = false } = {}) {
    if (!fromRandom) randomStreak = 0;
    selectedCode = code;
    const loc = getLoc();
    const record = visited[code];
    const isVisited = Boolean(record);
    if (track) {
      window.SaigyoujiAchievements?.track("prefecture_view", {
        code,
        visited: isVisited,
        totalVisited: visitedCodes.length
      });
    }
    const wishRecord = !isVisited ? wishlist[code] : null;
    const isWishlist = Boolean(wishRecord);

    setText("detail-name", getPrefName(code));
    const badge = document.getElementById("detail-badge");
    if (badge) {
      if (isVisited) {
        badge.textContent = loc.visitedBadge;
        badge.className = "detail-badge detail-badge--visited";
      } else if (isWishlist) {
        badge.textContent = loc.wishlistBadge || "WISHLIST";
        badge.className = "detail-badge detail-badge--wishlist";
      } else {
        badge.textContent = loc.unvisitedBadge;
        badge.className = "detail-badge detail-badge--unvisited";
      }
    }

    setText("detail-date", isVisited && record.date ? `✦ ${record.date}` : "");
    let noteText;
    if (isVisited && record.note) {
      noteText = record.note[currentLang] || record.note.en || "";
    } else if (isWishlist) {
      noteText = (wishRecord.note && (wishRecord.note[currentLang] || wishRecord.note.en))
        || loc.noNoteWishlist
        || loc.noPhotosUnvisited;
    } else {
      noteText = loc.noPhotosUnvisited;
    }
    setText("detail-note", noteText);
    renderArcadeAngya(code);

    const albumEl = document.getElementById("detail-album");
    if (albumEl) {
      albumEl.innerHTML = "";
      if (isVisited && Array.isArray(record.photos) && record.photos.length > 0) {
        const total = record.photos.length;
        const visible = record.photos.slice(0, 6);
        const grid = document.createElement("div");
        grid.className = "album-grid" + (visible.length === 1 ? " album-grid--1" : visible.length === 3 ? " album-grid--3" : "");
        visible.forEach((photo, idx) => {
          const isMoreTile = idx === 5 && total > 6;
          const item = document.createElement("button");
          item.type = "button";
          item.className = isMoreTile ? "album-thumb album-thumb--more" : "album-thumb";
          const cap = getPhotoCaption(photo);
          const tag = getPhotoTag(photo);
          const viewAllText = (loc.viewAllPhotos || "View all {n}").replace("{n}", String(total));
          item.setAttribute(
            "aria-label",
            isMoreTile
              ? `${viewAllText} (${getPrefName(code)})`
              : (cap || `${getPrefName(code)} ${idx + 1}`)
          );
          const img = document.createElement("img");
          img.alt = cap || getPrefName(code);
          img.loading = "lazy";
          item.appendChild(img);
          window.SiteCore.loadPreview(item, img, photo.thumb || photo.src);
          if (isMoreTile) {
            const overlay = document.createElement("span");
            overlay.className = "album-more-overlay";
            overlay.setAttribute("aria-hidden", "true");
            const countEl = document.createElement("span");
            countEl.className = "album-more-count";
            countEl.textContent = `+${total - 6}`;
            const labelEl = document.createElement("span");
            labelEl.className = "album-more-label";
            labelEl.textContent = viewAllText;
            overlay.appendChild(countEl);
            overlay.appendChild(labelEl);
            item.appendChild(overlay);
          } else if (tag) {
            const tagEl = document.createElement("span");
            tagEl.className = "album-photo-tag";
            tagEl.setAttribute("aria-hidden", "true");
            tagEl.textContent = tag;
            item.appendChild(tagEl);
          }
          item.addEventListener("click", () => openLightbox(record.photos, idx, code, item));
          grid.appendChild(item);
        });
        albumEl.appendChild(grid);
      } else if (!isVisited) {
        const footer = document.createElement("div");
        footer.className = "detail-unvisited-footer";

        const regionInfo = getRegionSummaryForCode(code);
        if (regionInfo) {
          const meta = document.createElement("span");
          meta.className = "detail-region-meta";
          const tpl = loc.regionProgressShort || "{region} · {done}/{total} cleared";
          meta.textContent = tpl
            .replace("{region}", regionInfo.name)
            .replace("{done}", String(regionInfo.done))
            .replace("{total}", String(regionInfo.total));
          footer.appendChild(meta);
        }

        if (visitedCodes.length < allPrefCodes.length) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "map-action-btn detail-random-btn";
          btn.textContent = loc.pickAnotherBtn || "Pick another";
          btn.addEventListener("click", pickAndFocusRandom);
          footer.appendChild(btn);
        }

        if (footer.childNodes.length > 0) {
          albumEl.appendChild(footer);
        }
      }
    }

    // Highlight selected prefecture on map & chips (bring selected group to front)
    document.querySelectorAll(".map-stage .prefecture").forEach((g) => {
      const isSel = Number(g.dataset.code) === selectedCode;
      g.classList.toggle("is-selected", isSel);
      if (isSel && g.parentNode) g.parentNode.appendChild(g);
    });
    document.querySelectorAll(".pref-chip").forEach((chip) => {
      chip.classList.toggle("is-selected", Number(chip.dataset.code) === selectedCode);
    });
  }

  const REGIONS = [
    { name: { en: "Hokkaido & Tohoku", zh: "北海道・东北", ja: "北海道・東北" }, codes: [1, 2, 3, 4, 5, 6, 7] },
    { name: { en: "Kanto",             zh: "关东",         ja: "関東" },         codes: [8, 9, 10, 11, 12, 13, 14] },
    { name: { en: "Chubu & Hokuriku",  zh: "中部・北陆",   ja: "中部・北陸" },   codes: [15, 16, 17, 18, 19, 20, 21, 22, 23] },
    { name: { en: "Kansai",            zh: "关西",         ja: "関西" },         codes: [24, 25, 26, 27, 28, 29, 30] },
    { name: { en: "Chugoku & Shikoku", zh: "中国・四国",   ja: "中国・四国" },   codes: [31, 32, 33, 34, 35, 36, 37, 38, 39] },
    { name: { en: "Kyushu & Okinawa",  zh: "九州・冲绳",   ja: "九州・沖縄" },   codes: [40, 41, 42, 43, 44, 45, 46, 47] }
  ];

  function renderRegions() {
    const list = document.getElementById("regions-list");
    if (!list) return;
    list.innerHTML = "";
    REGIONS.forEach((reg) => {
      const done = reg.codes.filter((c) => Boolean(visited[c])).length;
      const total = reg.codes.length;
      const pct = (done / total) * 100;
      const row = document.createElement("div");
      row.className = "region-row";
      row.innerHTML = `
        <div class="region-row-top">
          <span>${reg.name[currentLang] || reg.name.en}</span>
          <span class="region-count ${done > 0 ? "is-lit" : ""}">${done} / ${total}</span>
        </div>
        <div class="region-bar"><div class="region-bar-fill" style="width:${pct}%"></div></div>
      `;
      list.appendChild(row);
    });
  }

  function renderChips() {
    const row = document.getElementById("chips-row");
    if (!row) return;
    row.innerHTML = "";
    visitedCodes.forEach((code) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pref-chip";
      btn.dataset.code = String(code);
      btn.textContent = getPrefName(code);
      if (code === selectedCode) btn.classList.add("is-selected");
      btn.addEventListener("click", () => renderDetail(code, { track: true }));
      row.appendChild(btn);
    });
  }

  const A11Y_COPY = {
    en: {
      lightboxLabel: "Photo preview",
      closePreview: "Close preview",
      prevPhoto: "Previous photo",
      nextPhoto: "Next photo",
      thumbStrip: "Photo thumbnails",
      closeShare: "Close share preview",
      shareCanvas: "Angya share card preview",
      cardSize: "Card size",
      cardTheme: "Card theme"
    },
    zh: {
      lightboxLabel: "照片预览",
      closePreview: "关闭预览",
      prevPhoto: "上一张照片",
      nextPhoto: "下一张照片",
      thumbStrip: "照片缩略图",
      closeShare: "关闭分享卡片预览",
      shareCanvas: "行脚分享卡片预览",
      cardSize: "卡片尺寸",
      cardTheme: "卡片主题"
    },
    ja: {
      lightboxLabel: "写真プレビュー",
      closePreview: "プレビューを閉じる",
      prevPhoto: "前の写真",
      nextPhoto: "次の写真",
      thumbStrip: "写真のサムネイル",
      closeShare: "シェアカードプレビューを閉じる",
      shareCanvas: "行脚シェアカードプレビュー",
      cardSize: "カードサイズ",
      cardTheme: "カードテーマ"
    }
  };

  function renderPage() {
    const loc = getLoc();
    const a11y = A11Y_COPY[currentLang] || A11Y_COPY.en;
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.title = loc.siteTitle || "Nationwide Angya";
    if (lightbox) lightbox.setAttribute("aria-label", a11y.lightboxLabel);
    if (lightboxClose) lightboxClose.setAttribute("aria-label", a11y.closePreview);
    if (lightboxPrev) lightboxPrev.setAttribute("aria-label", a11y.prevPhoto);
    if (lightboxNext) lightboxNext.setAttribute("aria-label", a11y.nextPhoto);
    if (lightboxStrip) lightboxStrip.setAttribute("aria-label", a11y.thumbStrip);
    const shareCloseEl = document.getElementById("share-modal-close");
    if (shareCloseEl) shareCloseEl.setAttribute("aria-label", a11y.closeShare);
    const shareCanvasEl = document.getElementById("share-card-canvas");
    if (shareCanvasEl) shareCanvasEl.setAttribute("aria-label", a11y.shareCanvas);
    const sizeGroupEl = document.getElementById("share-size-landscape")?.parentElement;
    if (sizeGroupEl) sizeGroupEl.setAttribute("aria-label", a11y.cardSize);
    const themeGroupEl = document.getElementById("share-theme-dark")?.parentElement;
    if (themeGroupEl) themeGroupEl.setAttribute("aria-label", a11y.cardTheme);
    setText("footer-year", String(new Date().getFullYear()));
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects || "Works");
    setText("nav-arcade", loc.navArcade || "Play");
    setText("nav-travel", loc.navTravel);
    setText("nav-kitchen", loc.navKitchen || "Kitchen");
    setText("angya-eyebrow", loc.eyebrow);
    setText("angya-title", loc.title);
    setText("angya-subtitle", loc.subtitle);
    setText("legend-visited", loc.legendVisited);
    setText("legend-wishlist", loc.legendWishlist || "Wishlist");
    setText("legend-selected", loc.legendSelected || "Selected");
    setText("legend-unvisited", loc.legendUnvisited);
    const wishlistLegendItem = document.getElementById("legend-wishlist-item");
    if (wishlistLegendItem) wishlistLegendItem.hidden = wishlistCodes.length === 0;
    setText("random-pref-label", loc.randomBtn || "Random");
    setText("regions-title", loc.regionsTitle || "REGIONAL PROGRESS");
    setText("chips-title", loc.visitedListTitle);
    setText("share-card-open", loc.shareBtn || "Share Card");
    setText("share-modal-title", loc.shareModalTitle || "Share Card");
    setText("share-theme-dark", loc.shareDark || "Dark");
    setText("share-theme-light", loc.shareLight || "Light");
    setText("share-download-btn", loc.shareDownload || "Download PNG");
    setText("share-native-btn", loc.shareNative || "Share");

    const count = visitedCodes.length;
    const pct = ((count / 47) * 100).toFixed(1);
    setText("visited-count", String(count));
    setText("angya-percent", `${pct}% · ${loc.progressLabel}`);
    const bar = document.getElementById("angya-bar-fill");
    if (bar) bar.style.width = `${pct}%`;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });

    renderRegions();
    renderChips();
    renderDetail(selectedCode);
  }

  // Bind SVG prefecture interactions
  document.querySelectorAll(".map-stage .prefecture").forEach((g) => {
    const code = Number(g.dataset.code);
    if (visited[code]) g.classList.add("is-visited");
    else if (wishlist[code]) g.classList.add("is-wishlist");

    g.addEventListener("click", () => renderDetail(code, { track: true }));

    g.addEventListener("pointerenter", () => {
      if (!tooltip) return;
      const loc = getLoc();
      let badge = "";
      if (visited[code]) {
        badge = `<span class="map-tooltip-badge">★ ${loc.visitedBadge}</span>`;
      } else if (wishlist[code]) {
        badge = `<span class="map-tooltip-badge map-tooltip-badge--wishlist">◇ ${loc.wishlistBadge || "WISHLIST"}</span>`;
      }
      tooltip.innerHTML = `${getPrefName(code)}${badge}`;
      tooltip.classList.add("is-visible");
    });

    g.addEventListener("pointermove", (e) => {
      if (!tooltip) return;
      tooltip.style.left = `${e.clientX}px`;
      tooltip.style.top = `${e.clientY}px`;
    });

    g.addEventListener("pointerleave", () => {
      if (tooltip) tooltip.classList.remove("is-visible");
    });
  });

  // Random unvisited prefecture button
  const randomBtn = document.getElementById("random-pref-btn");
  if (randomBtn) {
    randomBtn.addEventListener("click", pickAndFocusRandom);
  }

  // Language switcher
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!next || !i18nMap[next] || next === currentLang) return;
      currentLang = next;
      window.SiteCore?.setStorage?.("saigyouji-lang", currentLang);
      renderPage();
      window.SaigyoujiAchievements?.track("lang_change", { lang: currentLang });
    });
  });

  // Lightbox (focus trap, restore focus, scroll lock, mobile swipe)
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    pendingPhotoView = null;
    lightbox.hidden = true;
    document.body.style.overflow = lbPrevOverflow;
    if (lbTriggerEl && document.contains(lbTriggerEl) && typeof lbTriggerEl.focus === "function") {
      lbTriggerEl.focus();
    }
    lbTriggerEl = null;
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", (e) => { e.stopPropagation(); openLightbox(lbPhotos, lbIndex - 1, lbCode); });
  if (lightboxNext) lightboxNext.addEventListener("click", (e) => { e.stopPropagation(); openLightbox(lbPhotos, lbIndex + 1, lbCode); });
  if (lightboxStrip) {
    lightboxStrip.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        lightboxStrip.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lightboxBody || e.target === lightboxStage) closeLightbox();
    });
    let touchStartX = 0;
    let touchStartY = 0;
    let touchIgnored = false;
    lightbox.addEventListener("touchstart", (e) => {
      touchIgnored = Boolean(e.target.closest("#lightbox-strip"));
      if (touchIgnored || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchIgnored || lbPhotos.length <= 1 || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        openLightbox(lbPhotos, dx < 0 ? lbIndex + 1 : lbIndex - 1, lbCode);
      }
    }, { passive: true });
  }

  // Share Card Modal (Path2D Canvas PNG export & Web Share)
  const shareApi = window.AngyaShareCard;
  const shareOpenBtn = document.getElementById("share-card-open");
  const shareModal = document.getElementById("share-modal");
  const shareCloseBtn = document.getElementById("share-modal-close");
  const shareCanvas = document.getElementById("share-card-canvas");
  const shareDownloadBtn = document.getElementById("share-download-btn");
  const shareNativeBtn = document.getElementById("share-native-btn");
  let shareSize = "landscape";
  let shareTheme = "dark";
  let shareParsedMap = null;
  let shareLastFocused = null;

  function canUseFileShare() {
    if (typeof File === "undefined" || !navigator || typeof navigator.canShare !== "function") return false;
    try {
      const dummy = new File([new Uint8Array([0])], "angya.png", { type: "image/png" });
      return navigator.canShare({ files: [dummy] });
    } catch {
      return false;
    }
  }

  async function renderSharePreview() {
    if (!shareApi || !shareCanvas) return;
    if (!shareParsedMap && window.JAPAN_MAP_SVG) {
      shareParsedMap = shareApi.parseJapanMapSvg(window.JAPAN_MAP_SVG);
    }
    shareCanvas.classList.toggle("is-square", shareSize === "square");
    await shareApi.renderShareCardToCanvas(shareCanvas, {
      parsedMap: shareParsedMap,
      svgString: window.JAPAN_MAP_SVG,
      visitedCodes,
      regions: REGIONS,
      theme: shareTheme,
      lang: currentLang,
      size: shareSize,
      signature: "Saigyouji UUZ",
      siteHost: "saigyouji.me"
    });
  }

  function syncShareToggleButtons() {
    document.querySelectorAll("[data-size]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.size === shareSize);
    });
    document.querySelectorAll("[data-card-theme]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.cardTheme === shareTheme);
    });
  }

  function openShareModal() {
    if (!shareModal || !shareApi) return;
    shareLastFocused = document.activeElement;
    shareTheme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    syncShareToggleButtons();
    if (shareNativeBtn) shareNativeBtn.hidden = !canUseFileShare();
    shareModal.hidden = false;
    renderSharePreview();
    requestAnimationFrame(() => shareCloseBtn && shareCloseBtn.focus());
  }

  function closeShareModal() {
    if (!shareModal || shareModal.hidden) return;
    shareModal.hidden = true;
    if (shareLastFocused && document.contains(shareLastFocused) && typeof shareLastFocused.focus === "function") {
      shareLastFocused.focus();
    }
  }

  if (shareOpenBtn) shareOpenBtn.addEventListener("click", openShareModal);
  if (shareCloseBtn) shareCloseBtn.addEventListener("click", closeShareModal);
  if (shareModal) {
    shareModal.addEventListener("click", (e) => {
      if (e.target === shareModal) closeShareModal();
    });
  }

  document.querySelectorAll("[data-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      shareSize = btn.dataset.size === "square" ? "square" : "landscape";
      syncShareToggleButtons();
      renderSharePreview();
    });
  });

  document.querySelectorAll("[data-card-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      shareTheme = btn.dataset.cardTheme === "light" ? "light" : "dark";
      syncShareToggleButtons();
      renderSharePreview();
    });
  });

  if (shareDownloadBtn && shareApi && shareCanvas) {
    shareDownloadBtn.addEventListener("click", async () => {
      try {
        await renderSharePreview();
        const blob = await shareApi.canvasToPngBlob(shareCanvas);
        const filename = shareApi.buildShareFilename(visitedCodes.length, 47, shareSize);
        shareApi.downloadPngBlob(blob, filename);
        showToast(getLoc().shareDownloaded || "Saved PNG");
      } catch {
        showToast("Export failed");
      }
    });
  }

  if (shareNativeBtn && shareApi && shareCanvas) {
    shareNativeBtn.addEventListener("click", async () => {
      try {
        await renderSharePreview();
        const blob = await shareApi.canvasToPngBlob(shareCanvas);
        const filename = shareApi.buildShareFilename(visitedCodes.length, 47, shareSize);
        const status = await shareApi.shareOrDownloadPng(blob, filename, {
          title: getLoc().title || "Nationwide Angya Map",
          text: `${visitedCodes.length} / 47 · saigyouji.me`
        });
        if (status === "shared") showToast(getLoc().shareShared || "Shared");
        else if (status === "downloaded") showToast(getLoc().shareDownloaded || "Saved PNG");
      } catch {
        showToast("Share failed");
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeShareModal();
    } else if (lightbox && !lightbox.hidden) {
      if (lbPhotos.length > 1 && e.key === "ArrowLeft") {
        e.preventDefault();
        openLightbox(lbPhotos, lbIndex - 1, lbCode);
      } else if (lbPhotos.length > 1 && e.key === "ArrowRight") {
        e.preventDefault();
        openLightbox(lbPhotos, lbIndex + 1, lbCode);
      } else if (e.key === "Tab") {
        const focusables = Array.from(lightbox.querySelectorAll("button")).filter(
          (el) => !el.hidden && el.offsetParent !== null
        );
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }
  });

  // Theme Toggle (synced with index.html)
  const root = document.documentElement;
  const savedTheme = window.SiteCore?.getStorage?.("saigyouji-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      window.SiteCore?.setStorage?.("saigyouji-theme", next);
      showToast(next === "dark" ? "Dark" : "Light");
      window.SaigyoujiAchievements?.track("theme_change", { theme: next });
    });
  }

  // Lightweight Seasonal Particles Canvas
  if (window.SiteCore && window.SiteCore.initSakura) {
    window.SiteCore.initSakura({
      petalCount: 12,
      ignoreSelector: "button, a, input, .prefecture, .album-thumb"
    });
  }

  function locatePrefecture() {
    const match = /^#pref-(\d{1,2})$/.exec(window.location.hash);
    if (!match || !allPrefCodes.includes(Number(match[1]))) return;
    renderDetail(Number(match[1]));
    document.getElementById("detail-card")?.scrollIntoView({ block: "nearest" });
  }

  window.addEventListener("hashchange", locatePrefecture);
  renderPage();
  locatePrefecture();
})();
