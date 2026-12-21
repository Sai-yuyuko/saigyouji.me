// ============================================================================
// Works / Projects Page Logic for saigyouji.me/projects.html (Local Preview)
// ============================================================================

(function () {
  const data = window.PROJECTS_DATA || {};
  const filters = Array.isArray(data.filters) ? data.filters : [];
  const worlds = Array.isArray(data.worlds) ? data.worlds : [];
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const i18nMap = data.i18n || {};

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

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
  let activeFilter = "all";
  let liveReleases = {};
  const getLoc = () => i18nMap[currentLang] || i18nMap.en || {};

  async function syncLatestReleases() {
    if (!data.releasesApi) return;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(data.releasesApi, controller ? { signal: controller.signal } : {});
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.releases && typeof json.releases === "object") {
        liveReleases = json.releases;
        render();
      }
    } catch {
      // Silently keep static fallback releaseTag
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const toastEl = document.getElementById("toast");
  let lastLightboxTrigger = null;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  async function copyWorldId(worldId) {
    const loc = getLoc();
    try {
      await navigator.clipboard.writeText(worldId);
      showToast(`${loc.copiedWorldId || "Copied"} · ${worldId}`);
    } catch {
      showToast(`${loc.copyManual || "Copy manually"} · ${worldId}`);
    }
  }

  function isSafeGitHubUrl(raw) {
    if (!raw || typeof raw !== "string") return false;
    try {
      const parsed = new URL(raw);
      return parsed.protocol === "https:" && parsed.hostname === "github.com";
    } catch {
      return false;
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === "function") {
      lastLightboxTrigger.focus();
    }
    lastLightboxTrigger = null;
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  const A11Y_COPY = {
    en: {
      previewBtn: (name) => `Preview ${name}`,
      previewAlt: (name) => `${name} preview`,
      compareSlider: (name) => `Compare original and graded ${name}`,
      compareBeforeAlt: (name) => `${name} original photo`,
      compareAfterAlt: (name) => `${name} graded photo`,
      lightboxLabel: "Project preview",
      closePreview: "Close preview",
      writtenIn: (lang) => `Written in ${lang}`
    },
    zh: {
      previewBtn: (name) => `预览 ${name}`,
      previewAlt: (name) => `${name} 预览图`,
      compareSlider: (name) => `拖动对比 ${name} 原片与调色效果`,
      compareBeforeAlt: (name) => `${name} 原片`,
      compareAfterAlt: (name) => `${name} 调色成片`,
      lightboxLabel: "项目预览",
      closePreview: "关闭预览",
      writtenIn: (lang) => `${lang} 撰写`
    },
    ja: {
      previewBtn: (name) => `${name} をプレビュー`,
      previewAlt: (name) => `${name} のプレビュー`,
      compareSlider: (name) => `${name} の原版と現像後を比較`,
      compareBeforeAlt: (name) => `${name} 原版`,
      compareAfterAlt: (name) => `${name} 現像後`,
      lightboxLabel: "プロジェクトのプレビュー",
      closePreview: "プレビューを閉じる",
      writtenIn: (lang) => `${lang} で執筆`
    }
  };

  function getA11y() {
    return A11Y_COPY[currentLang] || A11Y_COPY.en;
  }

  function buildCard(proj, isFeatured) {
    const loc = getLoc();
    const a11y = getA11y();
    const card = document.createElement("article");
    card.id = proj.id;
    card.className = `card project-card${isFeatured ? " project-card--featured" : ""}`;

    const summary = proj.summary ? (proj.summary[currentLang] || proj.summary.en || "") : "";
    const highlights = isFeatured && proj.highlights
      ? (proj.highlights[currentLang] || proj.highlights.en || [])
      : [];

    let previewHtml = "";
    if (proj.preview && proj.previewBefore) {
      const beforeTag = (proj.previewLabels?.before && (proj.previewLabels.before[currentLang] || proj.previewLabels.before.en)) || "Original";
      const afterTag = (proj.previewLabels?.after && (proj.previewLabels.after[currentLang] || proj.previewLabels.after.en)) || "Graded";
      previewHtml = `
        <div class="project-compare" style="--split: 50%">
          <img class="compare-img compare-img--after" src="${proj.preview}" alt="${a11y.compareAfterAlt(proj.name)}" loading="lazy" />
          <div class="compare-before-layer">
            <img class="compare-img compare-img--before" src="${proj.previewBefore}" alt="${a11y.compareBeforeAlt(proj.name)}" loading="lazy" />
          </div>
          <div class="compare-divider" aria-hidden="true">
            <span class="compare-handle">↔</span>
          </div>
          <span class="compare-tag compare-tag--before">${beforeTag}</span>
          <span class="compare-tag compare-tag--after">${afterTag}</span>
          <input type="range" class="compare-range" min="0" max="100" value="50" aria-label="${a11y.compareSlider(proj.name)}" />
          <button type="button" class="compare-zoom-btn" aria-label="${a11y.previewBtn(proj.name)}" title="${a11y.previewBtn(proj.name)}">⤢</button>
        </div>
      `;
    } else if (proj.preview) {
      previewHtml = `<button type="button" class="project-preview" aria-label="${a11y.previewBtn(proj.name)}"><img alt="${a11y.previewAlt(proj.name)}" loading="lazy" /></button>`;
    }

    const highlightsHtml = highlights.length
      ? `<div class="highlights-row">${highlights.map((h) => `<span class="highlight-chip">✦ ${h}</span>`).join("")}</div>`
      : "";

    const stackHtml = Array.isArray(proj.stack)
      ? `<div class="stack-row">${proj.stack.map((s) => `<span class="stack-pill">${s}</span>`).join("")}</div>`
      : "";

    const liveRel = liveReleases[proj.id];
    const activeTag = (liveRel && typeof liveRel.tag === "string" && liveRel.tag) || proj.releaseTag || "";
    const activeRelUrl = (liveRel && isSafeGitHubUrl(liveRel.url))
      ? liveRel.url
      : (isSafeGitHubUrl(proj.releaseUrl) ? proj.releaseUrl : "");

    const extras = Array.isArray(proj.extraLinks)
      ? proj.extraLinks
      : (proj.extraLink ? [proj.extraLink] : []);
    const extraBtns = extras.map((link) => {
      const isExt = /^https?:\/\//.test(link.url || "");
      const label = (link.label && (link.label[currentLang] || link.label.en)) || "";
      return `<a class="project-link project-link--secondary" href="${link.url}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
    }).join("");

    const primaryLabel = proj.repoLabel
      ? (proj.repoLabel[currentLang] || proj.repoLabel.en || loc.viewRepo)
      : loc.viewRepo;

    const articleLangBadge = proj.articleLang
      ? `<span class="article-lang-badge" title="${a11y.writtenIn(proj.articleLang)}">${proj.articleLang}</span>`
      : "";

    card.innerHTML = `
      <div class="project-head">
        <div class="project-title-group">
          <h2 class="project-name">${proj.name}</h2>
          ${isFeatured ? `<span class="featured-badge">${loc.featuredBadge}</span>` : ""}
          ${articleLangBadge}
        </div>
        <span class="lang-badge">
          <span class="lang-dot" style="background:${proj.langColor || "#f5a9c7"}"></span>
          ${proj.language}
        </span>
      </div>
      ${previewHtml}
      <p class="project-summary">${summary}</p>
      ${highlightsHtml}
      ${stackHtml}
      <div class="project-actions">
        <a class="project-link" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">${primaryLabel}</a>
        ${extraBtns}
      </div>
    `;

    if (activeRelUrl) {
      const actionsEl = card.querySelector(".project-actions");
      if (actionsEl) {
        const relLink = document.createElement("a");
        relLink.className = "project-link project-link--secondary";
        relLink.href = activeRelUrl;
        relLink.target = "_blank";
        relLink.rel = "noopener noreferrer";
        relLink.textContent = `${loc.downloadLatest}${activeTag ? ` (${activeTag})` : ""} ↓`;
        actionsEl.insertBefore(relLink, actionsEl.children[1] || null);
      }
    }

    if (Array.isArray(proj.secondaryLinks) && proj.secondaryLinks.length > 0) {
      const secWrap = document.createElement("div");
      secWrap.className = "project-secondary-links";
      proj.secondaryLinks.forEach((link, idx) => {
        if (idx > 0) {
          const sep = document.createElement("span");
          sep.className = "project-secondary-sep";
          sep.setAttribute("aria-hidden", "true");
          sep.textContent = "·";
          secWrap.appendChild(sep);
        }
        const a = document.createElement("a");
        a.className = "project-secondary-link";
        a.href = link.url || "#";
        if (/^https?:\/\//.test(link.url || "")) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.textContent = (link.label && (link.label[currentLang] || link.label.en)) || "";
        secWrap.appendChild(a);
      });
      card.appendChild(secWrap);
    }

    const compareBox = card.querySelector(".project-compare");
    if (compareBox) {
      const range = compareBox.querySelector(".compare-range");
      const zoomBtn = compareBox.querySelector(".compare-zoom-btn");
      if (range) {
        const syncSplit = () => compareBox.style.setProperty("--split", `${range.value}%`);
        range.addEventListener("input", syncSplit);
        range.addEventListener("change", syncSplit);
      }
      if (zoomBtn && lightbox && lightboxImg) {
        zoomBtn.addEventListener("click", () => {
          lastLightboxTrigger = document.activeElement;
          window.SiteCore.showLightboxImage(lightbox, { src: proj.preview, alt: a11y.previewAlt(proj.name) });
          if (lightboxCaption) lightboxCaption.textContent = proj.name;
          lightbox.hidden = false;
          if (lightboxClose && typeof lightboxClose.focus === "function") {
            lightboxClose.focus();
          }
        });
      }
    }

    const previewBox = card.querySelector(".project-preview");
    if (previewBox && lightbox && lightboxImg) {
      const defer = /^https?:.*\.gif(?:[?#]|$)/i.test(proj.preview) && window.SiteCore?.saveDataMode();
      window.SiteCore?.loadPreview(previewBox, previewBox.querySelector("img"), proj.preview, defer);
      previewBox.addEventListener("click", () => {
        lastLightboxTrigger = document.activeElement;
        window.SiteCore.showLightboxImage(lightbox, { src: proj.preview, alt: getA11y().previewAlt(proj.name) });
        if (lightboxCaption) lightboxCaption.textContent = proj.name;
        lightbox.hidden = false;
        if (lightboxClose && typeof lightboxClose.focus === "function") {
          lightboxClose.focus();
        }
      });
    }

    return card;
  }

  function buildArticleCard(proj) {
    const loc = getLoc();
    const a11y = getA11y();
    const card = document.createElement("article");
    card.id = proj.id;
    card.className = "card project-card article-card";

    const summary = proj.summary ? (proj.summary[currentLang] || proj.summary.en || "") : "";
    const stackHtml = Array.isArray(proj.stack)
      ? `<div class="stack-row">${proj.stack.map((s) => `<span class="stack-pill">${s}</span>`).join("")}</div>`
      : "";

    const extras = Array.isArray(proj.extraLinks)
      ? proj.extraLinks
      : (proj.extraLink ? [proj.extraLink] : []);
    const extraBtns = extras.map((link) => {
      const isExt = /^https?:\/\//.test(link.url || "");
      const label = (link.label && (link.label[currentLang] || link.label.en)) || "";
      return `<a class="project-link project-link--secondary" href="${link.url}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
    }).join("");

    const primaryLabel = proj.repoLabel
      ? (proj.repoLabel[currentLang] || proj.repoLabel.en || loc.viewRepo)
      : loc.viewRepo;
    const articleLangBadge = proj.articleLang
      ? `<span class="article-lang-badge" title="${a11y.writtenIn(proj.articleLang)}">${proj.articleLang}</span>`
      : "";

    const isExtPrimary = /^https?:\/\//.test(proj.repoUrl || "");

    card.innerHTML = `
      <div class="project-head">
        <div class="project-title-group">
          ${articleLangBadge}
          <h2 class="project-name article-name">${proj.name}</h2>
        </div>
      </div>
      <p class="project-summary">${summary}</p>
      <div class="article-footer">
        ${stackHtml}
        <div class="project-actions">
          <a class="project-link" href="${proj.repoUrl}"${isExtPrimary ? ' target="_blank" rel="noopener noreferrer"' : ""}>${primaryLabel}</a>
          ${extraBtns}
        </div>
      </div>
    `;
    return card;
  }

  function buildWorldCard(world, isSingle) {
    const loc = getLoc();
    const a11y = getA11y();
    const card = document.createElement("article");
    card.id = world.id;
    card.className = `card project-card world-card${isSingle ? " world-card--hero" : ""}`;

    const summary = world.summary ? (world.summary[currentLang] || world.summary.en || "") : "";
    const metaHtml = Array.isArray(world.meta) && world.meta.length
      ? `<div class="world-meta-row">${world.meta.map((m) => `<span class="world-meta-pill">${m}</span>`).join("")}</div>`
      : "";
    const stackHtml = Array.isArray(world.stack) && world.stack.length
      ? `<div class="stack-row">${world.stack.map((s) => `<span class="stack-pill">${s}</span>`).join("")}</div>`
      : "";
    const darkroomHtml = world.darkroomUrl
      ? `<a class="project-link project-link--secondary" href="${world.darkroomUrl}">${loc.viewDarkroom || "Darkroom →"}</a>`
      : "";

    card.innerHTML = `
      <button type="button" class="world-cover" aria-label="${a11y.previewBtn(world.name)}">
        <img src="${world.cover}" alt="${a11y.previewAlt(world.name)}" loading="lazy" decoding="async" />
      </button>
      <div class="world-info">
        ${metaHtml}
        <h3 class="project-name world-name">${world.name}</h3>
        <p class="project-summary">${summary}</p>
        ${stackHtml}
        <div class="project-actions">
          <a class="project-link" href="${world.worldUrl}" target="_blank" rel="noopener noreferrer">${loc.launchWorld || "Launch in VRChat ↗"}</a>
          <button type="button" class="project-link project-link--secondary world-copy-btn">${loc.copyWorldId || "Copy World ID"}</button>
          ${darkroomHtml}
        </div>
      </div>
    `;

    const coverBtn = card.querySelector(".world-cover");
    if (coverBtn && lightbox && lightboxImg) {
      coverBtn.addEventListener("click", () => {
        lastLightboxTrigger = document.activeElement;
        window.SiteCore.showLightboxImage(lightbox, { src: world.cover, alt: getA11y().previewAlt(world.name) });
        if (lightboxCaption) lightboxCaption.textContent = world.name;
        lightbox.hidden = false;
        if (lightboxClose && typeof lightboxClose.focus === "function") {
          lightboxClose.focus();
        }
      });
    }

    const copyBtn = card.querySelector(".world-copy-btn");
    if (copyBtn && world.worldId) {
      copyBtn.addEventListener("click", () => copyWorldId(world.worldId));
    }

    return card;
  }

  function formatCount(worldCount, projectCount, articleCount, loc) {
    const parts = [];
    if (worldCount > 0) {
      const unit = currentLang === "en"
        ? (worldCount === 1 ? (loc.worldUnit || "World") : (loc.worldUnitPlural || "Worlds"))
        : (loc.worldUnit || "Worlds");
      parts.push(`${worldCount} ${unit}`);
    }
    if (projectCount > 0) {
      const unit = currentLang === "en"
        ? (projectCount === 1 ? (loc.projectUnit || "Project") : (loc.projectUnitPlural || "Projects"))
        : (loc.projectUnit || loc.countSuffix || "projects");
      parts.push(`${projectCount} ${unit}`);
    }
    if (articleCount > 0) {
      const unit = currentLang === "en"
        ? (articleCount === 1 ? (loc.articleUnit || "Article") : (loc.articleUnitPlural || "Articles"))
        : (loc.articleUnit || "articles");
      parts.push(`${articleCount} ${unit}`);
    }
    if (parts.length === 0) {
      return `0 ${loc.countSuffix || "projects"}`;
    }
    return parts.join(" · ");
  }

  function render() {
    const loc = getLoc();
    const a11y = getA11y();
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.title = loc.siteTitle || "Works";
    if (lightbox) lightbox.setAttribute("aria-label", a11y.lightboxLabel);
    if (lightboxClose) lightboxClose.setAttribute("aria-label", a11y.closePreview);
    setText("footer-year", String(new Date().getFullYear()));
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects);
    setText("nav-arcade", loc.navArcade || "Play");
    setText("nav-travel", loc.navTravel);
    setText("nav-kitchen", loc.navKitchen || "Kitchen");
    setText("works-eyebrow", loc.eyebrow);
    setText("works-title", loc.title);
    setText("works-subtitle", loc.subtitle);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });

    // Render filter pills
    const filterRow = document.getElementById("filter-row");
    if (filterRow) {
      filterRow.innerHTML = "";
      filters.forEach((f) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `filter-pill${f.id === activeFilter ? " is-active" : ""}`;
        btn.setAttribute("aria-pressed", String(f.id === activeFilter));
        btn.textContent = f.label[currentLang] || f.label.en;
        btn.addEventListener("click", () => {
          activeFilter = f.id;
          render();
        });
        filterRow.appendChild(btn);
      });
    }

    const worldItems = activeFilter === "all"
      ? worlds
      : worlds.filter((w) => Array.isArray(w.categories) && w.categories.includes(activeFilter));

    const filtered = activeFilter === "all"
      ? projects
      : projects.filter((p) => (Array.isArray(p.categories) && p.categories.includes(activeFilter)) || p.type === activeFilter);

    const projectItems = filtered.filter((p) => p.type !== "article");
    const articleItems = filtered.filter((p) => p.type === "article");

    setText("works-count", formatCount(worldItems.length, projectItems.length, articleItems.length, loc));

    const worldsSection = document.getElementById("worlds-section");
    const worldsHead = document.getElementById("worlds-head");
    const worldsGrid = document.getElementById("worlds-grid");
    const featuredSlot = document.getElementById("featured-slot");
    const grid = document.getElementById("projects-grid");
    const articlesSection = document.getElementById("articles-section");
    const articlesHead = document.getElementById("articles-head");
    const articlesList = document.getElementById("articles-list");

    if (worldsGrid) worldsGrid.innerHTML = "";
    if (featuredSlot) featuredSlot.innerHTML = "";
    if (grid) grid.innerHTML = "";
    if (articlesList) articlesList.innerHTML = "";

    if (worldsSection && worldsGrid) {
      worldsSection.hidden = worldItems.length === 0;
      const isSoloWorlds = projectItems.length === 0 && articleItems.length === 0;
      if (worldsHead) worldsHead.hidden = isSoloWorlds;
      worldsSection.classList.toggle("worlds-section--solo", isSoloWorlds);
      worldsGrid.classList.toggle("worlds-grid--single", worldItems.length === 1);
      setText("worlds-title", loc.worldsHeading || "Worlds");
      setText("worlds-count", String(worldItems.length).padStart(2, "0"));
      worldItems.forEach((w) => worldsGrid.appendChild(buildWorldCard(w, worldItems.length === 1)));
    }

    const featuredProj = projectItems.find((p) => p.featured);
    const others = projectItems.filter((p) => !p.featured);

    if (featuredSlot) {
      if (featuredProj) {
        featuredSlot.hidden = false;
        featuredSlot.appendChild(buildCard(featuredProj, true));
      } else {
        featuredSlot.hidden = true;
      }
    }

    if (grid) {
      grid.hidden = others.length === 0;
      others.forEach((p) => grid.appendChild(buildCard(p, false)));
    }

    if (articlesSection && articlesList) {
      articlesSection.hidden = articleItems.length === 0;
      if (articlesHead) {
        articlesHead.hidden = projectItems.length === 0;
      }
      articlesSection.classList.toggle("articles-section--solo", projectItems.length === 0);
      setText("articles-title", loc.articlesHeading || "Writing");
      setText("articles-count", String(articleItems.length).padStart(2, "0"));
      articleItems.forEach((a) => articlesList.appendChild(buildArticleCard(a)));
    }
  }

  // Language switcher
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!next || !i18nMap[next] || next === currentLang) return;
      currentLang = next;
      window.SiteCore?.setStorage?.("saigyouji-lang", currentLang);
      render();
      window.SaigyoujiAchievements?.track("lang_change", { lang: currentLang });
    });
  });

  // Theme Toggle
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
      window.SaigyoujiAchievements?.track("theme_change", { theme: next });
    });
  }

  // Seasonal Particles Canvas
  if (window.SiteCore && window.SiteCore.initSakura) {
    window.SiteCore.initSakura({
      petalCount: 14,
      ignoreSelector: "button, a, input, .project-preview"
    });
  }

  function locateProject() {
    const id = window.location.hash.slice(1);
    if (!projects.some((p) => p.id === id) && !worlds.some((w) => w.id === id)) return;
    if (!document.getElementById(id)) {
      activeFilter = "all";
      render();
    }
    document.getElementById(id)?.scrollIntoView({ block: "center" });
  }

  window.addEventListener("hashchange", locateProject);
  render();
  locateProject();
  syncLatestReleases();
})();
