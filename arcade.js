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
    const saved = localStorage.getItem("saigyouji-lang");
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
      if (e.target.closest("button, a, input")) return;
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
})();
