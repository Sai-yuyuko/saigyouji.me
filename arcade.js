// ============================================================================
// Standalone Play / Rhythm Journey Logic (Local Preview for arcade.html)
// ============================================================================

(function () {
  const data = window.ARCADE_DATA || {};
  const filters = Array.isArray(data.filters) ? data.filters : [];
  const games = Array.isArray(data.games) ? data.games : [];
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
  const getLoc = () => i18nMap[currentLang] || i18nMap.en || {};

  function render() {
    const loc = getLoc();
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.title = loc.siteTitle || "Play";
    setText("footer-year", String(new Date().getFullYear()));
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects);
    setText("nav-arcade", loc.navArcade);
    setText("nav-travel", loc.navTravel);
    setText("nav-kitchen", loc.navKitchen || "Kitchen");
    setText("arcade-eyebrow", loc.eyebrow);
    setText("arcade-title", loc.title);
    setText("arcade-subtitle", loc.subtitle);
    setText("angya-banner-eyebrow", loc.angyaBannerEyebrow);
    setText("angya-banner-title", loc.angyaBannerTitle);
    setText("angya-banner-btn", loc.angyaBannerBtn);
    setText("footer-disclaimer", loc.disclaimer);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });

    // Platform filter pills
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

    const filtered = activeFilter === "all"
      ? games
      : games.filter((g) => Array.isArray(g.categories) && g.categories.includes(activeFilter));

    const stack = document.getElementById("games-stack");
    if (!stack) return;
    stack.innerHTML = "";

    filtered.forEach((g) => {
      const wrap = document.createElement("div");
      wrap.className = `timeline-entry${g.rank ? " timeline-entry--highlight" : ""}`;

      const platformText = g.platformLabel ? (g.platformLabel[currentLang] || g.platformLabel.en) : "";
      const noteText = g.note ? (g.note[currentLang] || g.note.en) : "";

      const diffs = Array.isArray(g.difficulties) ? g.difficulties : [];
      const dotsHtml = diffs.length
        ? `<span class="diff-dots" aria-hidden="true">${diffs.map((d) => `<span class="diff-dot" style="background:${d.color}"></span>`).join("")}</span>`
        : "";

      const rankTitle = g.rankLabel ? (g.rankLabel[currentLang] || g.rankLabel.en) : "";
      const rightBadgeHtml = g.rank && g.rankFrame
        ? `<div class="arcaea-rank-badge" title="${rankTitle}">
             <img class="arcaea-rank-frame" src="${g.rankFrame}" alt="Arcaea Rank Frame" />
             <span class="arcaea-rank-num">${g.rank}</span>
           </div>`
        : (Array.isArray(g.badges) && g.badges.length
            ? `<div class="badges-row">${g.badges.map((b) => `<span class="ach-badge ach-badge--${b.tone || "sakura"}">${b.text[currentLang] || b.text.en}</span>`).join("")}</div>`
            : "");

      const serversHtml = Array.isArray(g.servers) && g.servers.length
        ? `<div class="server-list">${g.servers.map((s) => `
            <div class="server-row">
              <span class="server-label">${s.label[currentLang] || s.label.en}</span>
              <span class="server-val">${s.value[currentLang] || s.value.en}</span>
            </div>`).join("")}</div>`
        : "";

      const platesHtml = Array.isArray(g.plates) && g.plates.length
        ? `<div class="plates-row">${g.plates.map((p) => `<div class="plate-wrap"><img src="${p.src}" alt="${p.alt || g.name}" loading="lazy" /></div>`).join("")}</div>`
        : "";

      const toolLinkHtml = g.toolLink
        ? `<a class="game-tool-link" href="${g.toolLink.url}" target="_blank" rel="noopener noreferrer">✦ ${g.toolLink.label[currentLang] || g.toolLink.label.en}</a>`
        : "";

      wrap.innerHTML = `
        <span class="timeline-node" aria-hidden="true"></span>
        <article class="card game-card${g.rank ? " game-card--highlight" : ""}">
          <div class="game-top">
            <div class="game-identity">
              <div class="game-name-row">
                <span class="game-year">${g.year || ""}</span>
                <h2 class="game-name">${g.name}</h2>
              </div>
              <div class="game-subrow">
                <span>${platformText}</span>
                ${dotsHtml}
              </div>
            </div>
            ${rightBadgeHtml}
          </div>
          ${platesHtml}
          ${serversHtml}
          ${noteText ? `<p class="game-note">${noteText}</p>` : ""}
          ${toolLinkHtml}
        </article>
      `;

      stack.appendChild(wrap);
    });
  }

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
      ignoreSelector: "button, a, input"
    });
  }

  render();
})();
