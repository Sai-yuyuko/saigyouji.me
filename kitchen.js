// ============================================================================
// Hakugyokurou Kitchen Page Logic (saigyouji.me/kitchen.html)
// ============================================================================

(function () {
  const data = window.KITCHEN_DATA || {};
  const filters = Array.isArray(data.filters) ? data.filters : [];
  const recipes = Array.isArray(data.recipes) ? data.recipes : [];
  const i18nMap = data.i18n || {};

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  function pick(val, lang) {
    if (!val) return "";
    if (typeof val === "string") return val;
    return val[lang] || val.en || "";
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
  let activeFilter = "all";
  let activeRecipeId = null;
  let lastTrigger = null;
  const checkedByRecipe = new Map();

  const getLoc = () => i18nMap[currentLang] || i18nMap.en || {};

  const modal = document.getElementById("recipe-modal");
  const modalBody = document.getElementById("recipe-modal-body");
  const modalClose = document.getElementById("recipe-modal-close");
  const prevBtn = document.getElementById("recipe-prev");
  const nextBtn = document.getElementById("recipe-next");
  const copyBtn = document.getElementById("recipe-copy-link");

  function getFilteredRecipes() {
    if (activeFilter === "all") return recipes;
    return recipes.filter((r) => r.category === activeFilter);
  }

  function formatCount(count, loc) {
    const unit = count === 1 ? (loc.countUnit || "Recipe") : (loc.countUnitPlural || loc.countUnit || "Recipes");
    return `${count} ${unit}`;
  }

  function createStatusBadge(statusKey, loc) {
    const span = document.createElement("span");
    const safeKey = ["verified", "final", "partial", "draft"].includes(statusKey) ? statusKey : "verified";
    span.className = `recipe-status recipe-status--${safeKey}`;
    const label = (loc.status && loc.status[safeKey]) || safeKey;
    span.textContent = label;
    return span;
  }

  function buildCard(recipe) {
    const loc = getLoc();
    const card = document.createElement("article");
    card.className = "card recipe-card";
    card.dataset.recipeId = recipe.id;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "recipe-card-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");

    const cover = document.createElement("div");
    cover.className = "recipe-cover";

    const img = document.createElement("img");
    img.width = 640;
    img.height = 480;
    img.addEventListener("error", () => { img.src = recipe.cover; }, { once: true });
    img.src = recipe.cover.replace("/kitchen/", "/kitchen/thumbs/");
    img.alt = ""; // The adjacent title already names the dish.
    img.loading = "lazy";
    img.decoding = "async";
    cover.appendChild(img);

    const badges = document.createElement("div");
    badges.className = "recipe-cover-badges";

    const codePill = document.createElement("span");
    codePill.className = "recipe-code-pill";
    codePill.textContent = recipe.code ? `${recipe.code} · ${recipe.version}` : recipe.version;
    badges.appendChild(codePill);
    badges.appendChild(createStatusBadge(recipe.status, loc));
    cover.appendChild(badges);

    const body = document.createElement("div");
    body.className = "recipe-card-body";

    const title = document.createElement("h2");
    title.className = "recipe-card-title";
    title.textContent = pick(recipe.title, currentLang);
    body.appendChild(title);

    const sub = document.createElement("p");
    sub.className = "recipe-card-sub";
    sub.textContent = pick(recipe.subtitle, currentLang);
    body.appendChild(sub);

    const metaRow = document.createElement("div");
    metaRow.className = "recipe-meta-row";
    const metaItems = [
      pick(recipe.servings, currentLang),
      recipe.time ? pick(recipe.time, currentLang) : loc.noTime
    ].filter(Boolean);
    metaItems.forEach((m) => {
      const chip = document.createElement("span");
      chip.className = "recipe-meta-chip";
      chip.textContent = m;
      metaRow.appendChild(chip);
    });
    body.appendChild(metaRow);

    const excerpt = document.createElement("p");
    excerpt.className = "recipe-card-excerpt";
    excerpt.textContent = pick(recipe.notes, currentLang);
    body.appendChild(excerpt);

    const cta = document.createElement("div");
    cta.className = "recipe-card-cta";
    const ctaText = document.createElement("span");
    ctaText.textContent = loc.openRecipe || "Read recipe →";
    const ctaDate = document.createElement("span");
    ctaDate.className = "recipe-card-cta-meta";
    ctaDate.textContent = recipe.date === "Pending"
      ? (currentLang === "zh" ? "原记录待恢复" : currentLang === "ja" ? "記録復元待ち" : "Pending")
      : recipe.date;
    cta.append(ctaText, ctaDate);
    body.appendChild(cta);

    trigger.append(cover, body);
    trigger.addEventListener("click", () => {
      lastTrigger = trigger;
      openRecipe(recipe.id);
    });

    card.appendChild(trigger);
    return card;
  }

  function renderIngredientList(items, recipeId, groupKey) {
    const ul = document.createElement("ul");
    ul.className = "recipe-ingredients";
    const storageKey = "saigyouji-ingredients-v1:" + recipeId;
    if (!checkedByRecipe.has(recipeId)) {
      let saved;
      try { saved = JSON.parse(window.sessionStorage.getItem(storageKey)); } catch {}
      checkedByRecipe.set(recipeId, new Set(Array.isArray(saved) ?
        saved.filter(key => typeof key === "string" && /^(main|sub\d+):\d+$/.test(key)) : []));
    }
    const checkedSet = checkedByRecipe.get(recipeId);

    items.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = "recipe-ingredient-row";
      li.tabIndex = 0;
      li.setAttribute("role", "checkbox");
      const key = `${groupKey}:${idx}`;
      const isChecked = checkedSet.has(key);
      li.setAttribute("aria-checked", String(isChecked));
      if (isChecked) li.classList.add("is-checked");

      const nameEl = document.createElement("span");
      nameEl.className = "recipe-ingredient-name";
      nameEl.textContent = pick(item.name, currentLang);

      const amtEl = document.createElement("span");
      amtEl.className = "recipe-ingredient-amount";
      amtEl.textContent = pick(item.amount, currentLang);

      const toggle = () => {
        const next = !checkedSet.has(key);
        if (next) checkedSet.add(key);
        else checkedSet.delete(key);
        try {
          if (checkedSet.size) window.sessionStorage.setItem(storageKey, JSON.stringify([...checkedSet]));
          else window.sessionStorage.removeItem(storageKey);
        } catch { /* Keep the in-memory checklist when storage is unavailable. */ }
        li.classList.toggle("is-checked", next);
        li.setAttribute("aria-checked", String(next));
      };

      li.addEventListener("click", toggle);
      li.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          toggle();
        }
      });

      li.append(nameEl, amtEl);
      ul.appendChild(li);
    });

    return ul;
  }

  function renderModalContent(recipe) {
    if (!modalBody || !recipe) return;
    const loc = getLoc();
    modalBody.textContent = "";

    const hero = document.createElement("div");
    hero.className = "recipe-modal-hero";
    const img = document.createElement("img");
    img.src = recipe.cover;
    img.alt = pick(recipe.alt, currentLang) || pick(recipe.title, currentLang);
    hero.appendChild(img);
    modalBody.appendChild(hero);

    const content = document.createElement("div");
    content.className = "recipe-modal-content";

    // Header
    const head = document.createElement("div");
    head.className = "recipe-modal-head";

    const badges = document.createElement("div");
    badges.className = "recipe-modal-badges";
    const ver = document.createElement("span");
    ver.className = "recipe-modal-version";
    ver.textContent = recipe.code ? `${recipe.code} · ${recipe.version}` : recipe.version;
    badges.appendChild(ver);
    badges.appendChild(createStatusBadge(recipe.status, loc));
    head.appendChild(badges);

    const title = document.createElement("h2");
    title.id = "recipe-modal-title";
    title.className = "recipe-modal-title";
    title.textContent = pick(recipe.title, currentLang);
    head.appendChild(title);

    const sub = document.createElement("p");
    sub.className = "recipe-modal-sub";
    sub.textContent = pick(recipe.subtitle, currentLang);
    head.appendChild(sub);

    const metaRow = document.createElement("div");
    metaRow.className = "recipe-meta-row";
    const metaList = [
      pick(recipe.servings, currentLang),
      recipe.time ? pick(recipe.time, currentLang) : loc.noTime,
      recipe.date === "Pending"
        ? (currentLang === "zh" ? "原记录待恢复" : currentLang === "ja" ? "記録復元待ち" : "Pending")
        : recipe.date
    ].filter(Boolean);
    metaList.forEach((m) => {
      const chip = document.createElement("span");
      chip.className = "recipe-meta-chip";
      chip.textContent = m;
      metaRow.appendChild(chip);
    });
    head.appendChild(metaRow);
    content.appendChild(head);

    // Optional Notice
    if (recipe.notice) {
      const notice = document.createElement("div");
      notice.className = "recipe-notice";
      const strong = document.createElement("strong");
      strong.textContent = pick(recipe.notice.label, currentLang);
      notice.append(strong, document.createTextNode(pick(recipe.notice.text, currentLang)));
      content.appendChild(notice);
    }

    // Ingredients
    const ingSec = document.createElement("section");
    const ingHeading = document.createElement("h3");
    ingHeading.className = "recipe-section-title";
    ingHeading.textContent = loc.ingredientsHeading || "Ingredients";
    ingSec.appendChild(ingHeading);

    const ingHint = document.createElement("p");
    ingHint.className = "recipe-section-hint";
    ingHint.textContent = loc.ingredientsHint || "";
    ingSec.appendChild(ingHint);

    const baseRecipe = recipes.find(r => r.id === recipe.baseRecipeId);
    if (baseRecipe) {
      const baseLink = document.createElement("a");
      baseLink.className = "recipe-base-link";
      baseLink.href = `#${baseRecipe.id}`;
      baseLink.textContent = `${baseRecipe.code} · ${pick(baseRecipe.title, currentLang)} →`;
      baseLink.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!getFilteredRecipes().includes(baseRecipe)) selectFilter("all");
        openRecipe(baseRecipe.id);
      });
      ingSec.appendChild(baseLink);
    }

    ingSec.appendChild(renderIngredientList(recipe.ingredients || [], recipe.id, "main"));

    if (Array.isArray(recipe.subtables)) {
      recipe.subtables.forEach((subtable, idx) => {
        const wrap = document.createElement("div");
        wrap.className = "recipe-subtable-wrap";
        const stTitle = document.createElement("h4");
        stTitle.className = "recipe-subtable-title";
        stTitle.textContent = pick(subtable.title, currentLang);
        wrap.appendChild(stTitle);
        wrap.appendChild(renderIngredientList(subtable.rows || [], recipe.id, `sub${idx}`));
        ingSec.appendChild(wrap);
      });
    }
    content.appendChild(ingSec);

    // Steps
    const stepSec = document.createElement("section");
    const stepHeading = document.createElement("h3");
    stepHeading.className = "recipe-section-title";
    stepHeading.textContent = loc.stepsHeading || "Steps";
    stepSec.appendChild(stepHeading);

    if (recipe.equipment) {
      const equip = document.createElement("p");
      equip.className = "recipe-section-hint";
      equip.textContent = pick(recipe.equipment, currentLang);
      stepSec.appendChild(equip);
    }

    const ol = document.createElement("ol");
    ol.className = "recipe-steps";
    const stepsList = (recipe.steps && (recipe.steps[currentLang] || recipe.steps.en)) || [];
    stepsList.forEach((stepText) => {
      const li = document.createElement("li");
      li.className = "recipe-step-item";
      const span = document.createElement("span");
      span.textContent = stepText;
      li.appendChild(span);
      ol.appendChild(li);
    });
    stepSec.appendChild(ol);
    content.appendChild(stepSec);

    // Notes
    const noteSec = document.createElement("section");
    const noteHeading = document.createElement("h3");
    noteHeading.className = "recipe-section-title";
    noteHeading.textContent = loc.notesHeading || "UUZ's Notes";
    noteSec.appendChild(noteHeading);

    const noteCard = document.createElement("div");
    noteCard.className = "recipe-notes-card";
    const noteP = document.createElement("p");
    noteP.textContent = pick(recipe.notes, currentLang);
    noteCard.appendChild(noteP);

    if (recipe.extraNote) {
      const extra = document.createElement("div");
      extra.className = "recipe-extra-note";
      const strong = document.createElement("strong");
      strong.textContent = pick(recipe.extraNote.label, currentLang);
      extra.append(strong, document.createTextNode(pick(recipe.extraNote.text, currentLang)));
      noteCard.appendChild(extra);
    }
    noteSec.appendChild(noteCard);
    content.appendChild(noteSec);

    modalBody.appendChild(content);
    modalBody.scrollTop = 0;

    // Update modal footer buttons
    if (prevBtn) prevBtn.textContent = loc.prevRecipe || "← Prev";
    if (nextBtn) nextBtn.textContent = loc.nextRecipe || "Next →";
    resetCopy();
    if (modalClose) modalClose.setAttribute("aria-label", loc.closeLabel || "Close recipe");
  }

  const manualCopy = document.getElementById("recipe-manual-copy");
  const background = document.querySelectorAll("body > header, body > main");
  let copyAttempt = 0;
  let previousOverflow;
  function resetCopy() {
    copyAttempt++;
    manualCopy.hidden = true;
    copyBtn.textContent = getLoc().copyLink;
  }

  function openRecipe(recipeId, { updateHash = true } = {}) {
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe || !modal) return;
    const opening = modal.hidden;
    if (opening) {
      previousOverflow = document.body.style.overflow;
      background.forEach(el => el.setAttribute("inert", ""));
    }
    activeRecipeId = recipe.id;
    const visit = { id: recipe.id, season: document.documentElement.dataset.season };
    const record = () => {
      const journal = window.SaigyoujiAchievements;
      if (!journal?.isPreview?.()) journal?.track("recipe_view", visit);
    };
    if (!window.SaigyoujiAchievements && document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", record, { once: true });
    } else record();
    renderModalContent(recipe);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (updateHash) {
      try {
        const url = new URL(window.location.href);
        url.hash = recipe.id;
        // One history entry per open dialog, regardless of how many recipes are viewed.
        if (opening) window.history.pushState({ kitchenDetail: true }, "", url.href);
        else window.history.replaceState(window.history.state, "", url.href);
      } catch { /* file:// and restricted history still support the dialog. */ }
    }
    if (modalClose && typeof modalClose.focus === "function") {
      modalClose.focus();
    }
  }

  function closeRecipe({ clearHash = true } = {}) {
    if (!modal || modal.hidden) return;
    const id = activeRecipeId;
    modal.hidden = true;
    activeRecipeId = null;
    resetCopy();
    document.body.style.overflow = previousOverflow;
    background.forEach(el => el.removeAttribute("inert"));
    if (clearHash) {
      try {
        if (window.history.state?.kitchenDetail) window.history.back();
        else {
          const url = new URL(window.location.href);
          url.hash = "";
          window.history.replaceState(window.history.state, "", url.href);
        }
      } catch { /* No history available. */ }
    }
    const trigger = lastTrigger?.isConnected ? lastTrigger :
      document.querySelector('[data-recipe-id="' + id + '"] .recipe-card-trigger');
    trigger?.focus({ preventScroll: true });
    lastTrigger = null;
  }

  function syncRecipeLocation() {
    const id = window.location.hash.slice(1);
    if (id === activeRecipeId) return;
    if (!recipes.some(r => r.id === id)) return closeRecipe({ clearHash: false });
    if (!getFilteredRecipes().some(r => r.id === id)) selectFilter("all");
    openRecipe(id, { updateHash: false });
  }
  window.addEventListener("popstate", syncRecipeLocation);
  window.addEventListener("hashchange", syncRecipeLocation);

  function stepRecipe(delta) {
    if (!activeRecipeId) return;
    const list = getFilteredRecipes();
    const pool = list.length ? list : recipes;
    const idx = pool.findIndex((r) => r.id === activeRecipeId);
    const nextIdx = idx === -1 ? 0 : (idx + delta + pool.length) % pool.length;
    openRecipe(pool[nextIdx].id);
  }

  if (modalClose) modalClose.addEventListener("click", () => closeRecipe());
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeRecipe();
    });
  }
  if (prevBtn) prevBtn.addEventListener("click", () => stepRecipe(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepRecipe(1));
  copyBtn.addEventListener("click", async () => {
    if (!activeRecipeId) return;
    resetCopy();
    const attempt = copyAttempt;
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = activeRecipeId;
    url.searchParams.set("lang", currentLang);
    try {
      await navigator.clipboard.writeText(url.href);
      if (copyAttempt !== attempt) return;
      copyBtn.textContent = getLoc().copiedLink;
      setTimeout(() => { if (copyAttempt === attempt) resetCopy(); }, 1600);
    } catch {
      if (copyAttempt !== attempt) return;
      manualCopy.querySelector("span").textContent = getLoc().manualCopy;
      const input = manualCopy.querySelector("input");
      input.value = url.href;
      manualCopy.hidden = false;
      input.focus();
      input.select();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!modal || modal.hidden || e.isComposing || e.defaultPrevented) return;
    if (e.key === "Tab") {
      const controls = [...modal.querySelectorAll('button:not(:disabled), input, [tabindex="0"]')]
        .filter(el => !el.closest("[hidden]"));
      const first = controls[0], last = controls.at(-1);
      if (!modal.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
    if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    if (e.key === "Escape") {
      closeRecipe();
    } else if (e.altKey || e.metaKey || e.ctrlKey || e.target?.tagName === "INPUT") return;
    else if (e.key === "ArrowLeft") {
      stepRecipe(-1);
    } else if (e.key === "ArrowRight") {
      stepRecipe(1);
    }
  });

  const randomButton = document.getElementById("recipe-random");
  const pickLink = document.getElementById("recipe-pick");
  let suggestion;
  function showSuggestion() {
    if (!suggestion) return;
    pickLink.href = "#" + suggestion.id;
    pickLink.textContent = pick(suggestion.title, currentLang);
    pickLink.hidden = false;
  }
  randomButton?.addEventListener("click", () => {
    const pool = getFilteredRecipes();
    if (!pool.length) return;
    suggestion = pool[Math.floor(Math.random() * pool.length)];
    showSuggestion();
    const journal = window.SaigyoujiAchievements;
    if (!journal?.isPreview?.()) journal?.track("recipe_suggest");
  });
  pickLink?.addEventListener("click", event => {
    event.preventDefault();
    lastTrigger = pickLink;
    openRecipe(suggestion.id);
  });
  window.addEventListener("saigyouji:open-recipe", event => {
    if (!recipes.some(r => r.id === event.detail)) return;
    selectFilter("all");
    openRecipe(event.detail);
  });

  function selectFilter(id) {
    if (activeFilter === id) return;
    activeFilter = id;
    suggestion = null;
    pickLink.hidden = true;
    pickLink.removeAttribute("href");
    pickLink.textContent = "";
    render();
  }

  function render() {
    setText("recipe-random", { zh: "今天吃什么？", ja: "今日は何食べる？", en: "Surprise me" }[currentLang]);
    showSuggestion();
    const loc = getLoc();
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.title = loc.siteTitle || "Kitchen";
    setText("footer-year", String(new Date().getFullYear()));
    setText("footer-section", loc.footerSection);
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects);
    setText("nav-arcade", loc.navArcade);
    setText("nav-travel", loc.navTravel);
    setText("nav-kitchen", loc.navKitchen);
    setText("kitchen-eyebrow", loc.eyebrow);
    setText("kitchen-title", loc.title);
    setText("kitchen-subtitle", loc.subtitle);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });

    // Render category filters
    const filterRow = document.getElementById("filter-row");
    if (filterRow) {
      filterRow.textContent = "";
      filters.forEach((f) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `filter-pill${f.id === activeFilter ? " is-active" : ""}`;
        btn.setAttribute("aria-pressed", String(f.id === activeFilter));
        btn.textContent = pick(f.label, currentLang);
        btn.addEventListener("click", () => {
          selectFilter(f.id);
          filterRow.querySelector(".is-active")?.focus({ preventScroll: true });
        });
        filterRow.appendChild(btn);
      });
    }

    const visible = getFilteredRecipes();
    setText("kitchen-count", formatCount(visible.length, loc));

    const grid = document.getElementById("recipes-grid");
    if (grid) {
      grid.textContent = "";
      if (visible.length) {
        visible.forEach((r) => grid.appendChild(buildCard(r)));
      } else {
        const empty = document.createElement("p");
        empty.className = "kitchen-empty";
        empty.setAttribute("role", "status");
        empty.textContent = loc.emptyCategory || "No recipes in this category yet.";
        grid.appendChild(empty);
      }
    }

    if (activeRecipeId && modal && !modal.hidden) {
      const active = recipes.find((r) => r.id === activeRecipeId);
      if (active) renderModalContent(active);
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
      ignoreSelector: "button, a, input, .recipe-modal"
    });
  }

  render();

  syncRecipeLocation();
})();
