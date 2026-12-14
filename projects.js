// ============================================================================
// Works / Projects Page Logic for saigyouji.me/projects.html (Local Preview)
// ============================================================================

(function () {
  const data = window.PROJECTS_DATA || {};
  const filters = Array.isArray(data.filters) ? data.filters : [];
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const i18nMap = data.i18n || {};

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  function detectLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && i18nMap[param]) return param;
    const saved = localStorage.getItem("saigyouji-lang");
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

  function closeLightbox() { if (lightbox) lightbox.hidden = true; }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  function buildCard(proj, isFeatured) {
    const loc = getLoc();
    const card = document.createElement("article");
    card.className = `card project-card${isFeatured ? " project-card--featured" : ""}`;

    const summary = proj.summary ? (proj.summary[currentLang] || proj.summary.en || "") : "";
    const highlights = isFeatured && proj.highlights
      ? (proj.highlights[currentLang] || proj.highlights.en || [])
      : [];

    const previewHtml = proj.preview
      ? `<div class="project-preview"><img src="${proj.preview}" alt="${proj.name} preview" loading="lazy" /></div>`
      : "";

    const highlightsHtml = highlights.length
      ? `<div class="highlights-row">${highlights.map((h) => `<span class="highlight-chip">✦ ${h}</span>`).join("")}</div>`
      : "";

    const stackHtml = Array.isArray(proj.stack)
      ? `<div class="stack-row">${proj.stack.map((s) => `<span class="stack-pill">${s}</span>`).join("")}</div>`
      : "";

    const liveRel = liveReleases[proj.id];
    const activeTag = (liveRel && liveRel.tag) || proj.releaseTag;
    const activeRelUrl = (liveRel && liveRel.url) || proj.releaseUrl;
    const releaseBtn = activeRelUrl
      ? `<a class="project-link project-link--secondary" href="${activeRelUrl}" target="_blank" rel="noopener noreferrer">${loc.downloadLatest}${activeTag ? ` (${activeTag})` : ""} ↓</a>`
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
      ? `<span class="article-lang-badge" title="Written in ${proj.articleLang}">${proj.articleLang}</span>`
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
        ${releaseBtn}
        ${extraBtns}
      </div>
    `;

    const previewBox = card.querySelector(".project-preview");
    if (previewBox && lightbox && lightboxImg) {
      previewBox.addEventListener("click", () => {
        lightboxImg.src = proj.preview;
        lightboxImg.alt = `${proj.name} preview`;
        if (lightboxCaption) lightboxCaption.textContent = proj.name;
        lightbox.hidden = false;
      });
    }

    return card;
  }

  function render() {
    const loc = getLoc();
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.title = loc.siteTitle || "Works";
    setText("footer-year", String(new Date().getFullYear()));
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects);
    setText("nav-arcade", loc.navArcade || "Play");
    setText("nav-travel", loc.navTravel);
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
        btn.textContent = f.label[currentLang] || f.label.en;
        btn.addEventListener("click", () => {
          activeFilter = f.id;
          render();
        });
        filterRow.appendChild(btn);
      });
    }

    const filtered = activeFilter === "all"
      ? projects
      : projects.filter((p) => (Array.isArray(p.categories) && p.categories.includes(activeFilter)) || p.type === activeFilter);

    setText("works-count", `${filtered.length} ${loc.countSuffix}`);

    const featuredSlot = document.getElementById("featured-slot");
    const grid = document.getElementById("projects-grid");
    if (featuredSlot) featuredSlot.innerHTML = "";
    if (grid) grid.innerHTML = "";

    const featuredProj = filtered.find((p) => p.featured);
    const others = filtered.filter((p) => !p.featured);

    if (featuredSlot) {
      if (featuredProj) {
        featuredSlot.hidden = false;
        featuredSlot.appendChild(buildCard(featuredProj, true));
      } else {
        featuredSlot.hidden = true;
      }
    }

    if (grid) {
      others.forEach((p) => grid.appendChild(buildCard(p, false)));
    }
  }

  // Language switcher
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!next || !i18nMap[next] || next === currentLang) return;
      currentLang = next;
      localStorage.setItem("saigyouji-lang", currentLang);
      render();
    });
  });

  // Theme Toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("saigyouji-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("saigyouji-theme", next);
    });
  }

  // Sakura Petals Canvas
  const canvas = document.getElementById("sakura-canvas");
  const petalsBtn = document.getElementById("petals-toggle");
  let petalsEnabled = localStorage.getItem("saigyouji-petals") !== "off";

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const petals = [];
    const bursts = [];

    function spawnBurst(x, y) {
      if (!petalsEnabled || canvas.hidden) return;
      for (let i = 0; i < 8; i++) {
        const dir = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.5;
        const speed = 1.1 + Math.random() * 1.9;
        bursts.push({
          x,
          y,
          vx: Math.cos(dir) * speed,
          vy: Math.sin(dir) * speed - 0.4,
          size: i % 3 === 0 ? 2.4 + Math.random() * 1.8 : 4.2 + Math.random() * 3.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
          isSpirit: i % 3 === 0
        });
      }
    }

    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, input, .project-preview")) return;
      spawnBurst(e.clientX, e.clientY);
    });

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function createPetal(initial = false) {
      const isSpirit = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20,
        size: isSpirit ? 2.2 + Math.random() * 2 : 4.8 + Math.random() * 5,
        speedY: isSpirit ? 0.25 + Math.random() * 0.4 : 0.45 + Math.random() * 0.7,
        speedX: -0.35 + Math.random() * 0.7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        sway: Math.random() * Math.PI * 2,
        opacity: isSpirit ? 0.4 + Math.random() * 0.3 : 0.28 + Math.random() * 0.32,
        isSpirit
      };
    }

    for (let i = 0; i < 18; i++) petals.push(createPetal(true));

    function syncPetals() {
      canvas.classList.toggle("is-hidden", !petalsEnabled);
      if (petalsBtn) petalsBtn.classList.toggle("is-off", !petalsEnabled);
    }
    syncPetals();

    if (petalsBtn) {
      petalsBtn.addEventListener("click", () => {
        petalsEnabled = !petalsEnabled;
        localStorage.setItem("saigyouji-petals", petalsEnabled ? "on" : "off");
        syncPetals();
      });
    }

    function animate() {
      if (petalsEnabled && !canvas.hidden) {
        ctx.clearRect(0, 0, width, height);
        const isDark = root.getAttribute("data-theme") !== "light";
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.sway += 0.015;
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(p.sway) * 0.35;
          p.angle += p.spin;
          if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
            petals[i] = createPetal(false);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.opacity;
          if (p.isSpirit) {
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? "#9ec5f8" : "#5e92db";
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.5, p.size * 0.7, p.size * 0.8, 0, p.size);
            ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.85, -p.size * 0.5, 0, -p.size);
            ctx.fillStyle = isDark ? "#f6b2ce" : "#e57aa6";
            ctx.fill();
          }
          ctx.restore();
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.035;
          b.vx *= 0.985;
          b.angle += b.spin;
          b.life -= b.decay;
          if (b.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          ctx.globalAlpha = Math.max(0, b.life * 0.85);
          if (b.isSpirit) {
            ctx.beginPath();
            ctx.arc(0, 0, b.size, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? "#a9ceff" : "#5a8fd9";
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -b.size);
            ctx.bezierCurveTo(b.size * 0.85, -b.size * 0.5, b.size * 0.7, b.size * 0.8, 0, b.size);
            ctx.bezierCurveTo(-b.size * 0.7, b.size * 0.8, -b.size * 0.85, -b.size * 0.5, 0, -b.size);
            ctx.fillStyle = isDark ? "#f9bdd6" : "#e372a1";
            ctx.fill();
          }
          ctx.restore();
        }
      }
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  render();
  syncLatestReleases();
})();
