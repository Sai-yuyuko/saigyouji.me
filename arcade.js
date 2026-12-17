// ============================================================================
// Rhythm Journey Hall Logic (arcade.html)
// ============================================================================

(function () {
  "use strict";

  const data = window.ARCADE_DATA || {};
  const filters = Array.isArray(data.filters) ? data.filters : [];
  const games = Array.isArray(data.games) ? data.games : [];
  const i18nMap = data.i18n || {};
  const travelData = window.TRAVEL_DATA || {};

  const PREVIEW_I18N = {
    en: {
      profileEyebrow: "01 / PROFILE · RHYTHM JOURNEY",
      highlightsTitle: "Signature Records",
      journeyTitle: "Six-Year Timeline",
      beyondTitle: "From Arcades to Across Japan",
      beyondQuote: "Starting from one arcade cabinet, slowly lighting up all of Japan.",
      beyondMeta: "14 / 47 Prefectures Visited",
      originalLink: "Original Play page",
      stats: [
        { num: "6", label: "YEARS" },
        { num: "7", label: "GAMES" },
        { num: "4", label: "PLATFORMS" }
      ],
      highlights: [
        { id: "arcaea", game: "Arcaea", value: "#193", sub: "Peak World Rank", variant: "arcaea", useRankFrame: true },
        { id: "chunithm", game: "CHUNITHM", prefix: "RATING", value: "16.76", sub: "Peak · LINKED VERSE Cleared", variant: "chunithm" },
        { id: "maimai", game: "maimai DX", value: "舞極", sub: "CN · 2021", variant: "maimai" }
      ]
    },
    zh: {
      profileEyebrow: "01 / PROFILE · RHYTHM JOURNEY",
      highlightsTitle: "高光记录",
      journeyTitle: "六年音游轨迹",
      beyondTitle: "从音游到全国行脚",
      beyondQuote: "从一台街机开始，慢慢点亮整个日本。",
      beyondMeta: "已点亮 14 / 47 个都道府县",
      originalLink: "查看原版音游页",
      stats: [
        { num: "6", label: "YEARS" },
        { num: "7", label: "GAMES" },
        { num: "4", label: "PLATFORMS" }
      ],
      highlights: [
        { id: "arcaea", game: "Arcaea", value: "#193", sub: "Peak World Rank · 历史最高", variant: "arcaea", useRankFrame: true },
        { id: "chunithm", game: "CHUNITHM", prefix: "RATING", value: "16.76", sub: "历史最高 · LINKED VERSE 完走", variant: "chunithm" },
        { id: "maimai", game: "maimai DX", value: "舞極", sub: "CN · 2021", variant: "maimai" }
      ]
    },
    ja: {
      profileEyebrow: "01 / PROFILE · RHYTHM JOURNEY",
      highlightsTitle: "ハイライト記録",
      journeyTitle: "6年間の軌跡",
      beyondTitle: "音ゲーから全国行脚へ",
      beyondQuote: "一台の筐体から始まり、少しずつ日本全国を灯していく。",
      beyondMeta: "47 都道府県のうち 14 か所を訪問",
      originalLink: "元の音ゲーページへ",
      stats: [
        { num: "6", label: "YEARS" },
        { num: "7", label: "GAMES" },
        { num: "4", label: "PLATFORMS" }
      ],
      highlights: [
        { id: "arcaea", game: "Arcaea", value: "#193", sub: "自己ベスト世界順位", variant: "arcaea", useRankFrame: true },
        { id: "chunithm", game: "CHUNITHM", prefix: "RATING", value: "16.76", sub: "自己ベスト · LINKED VERSE 完走", variant: "chunithm" },
        { id: "maimai", game: "maimai DX", value: "舞極", sub: "CN · 2021", variant: "maimai" }
      ]
    }
  };

  // Signature accent colors per game (compatible with all seasonal themes)
  const GAME_ACCENTS = {
    bangdream: "#f472b6",
    arcaea: "#c084fc",
    maimai: "#f6c758",
    chunithm: "#60a5fa",
    sdvx: "#38bdf8",
    beatsaber: "#f43f5e",
    infalsus: "#9ec5f8"
  };

  // Vectorized Hikari silhouette from official Arcaea emblem (viewBox 0 0 105 129)
  const HIKARI_PATH = "M27.0 1.5Q24.0 1.5 21.2 3.2Q18.5 5.0 18.0 6.0Q17.5 7.0 18.0 7.5Q18.5 8.0 17.5 9.0Q16.5 10.0 16.0 13.0Q15.5 16.0 14.5 16.5Q13.5 17.0 14.2 18.2Q15.0 19.5 15.5 19.0Q16.0 18.5 16.8 18.8Q17.5 19.0 15.0 21.5Q12.5 24.0 11.5 25.5Q10.5 27.0 11.0 27.5Q11.5 28.0 9.5 29.0Q7.5 30.0 8.5 31.0Q9.5 32.0 9.5 33.0Q9.5 34.0 10.2 34.8Q11.0 35.5 11.8 35.2Q12.5 35.0 12.2 35.8Q12.0 36.5 10.2 37.2Q8.5 38.0 9.5 41.0Q10.5 44.0 7.8 46.2Q5.0 48.5 3.5 48.5Q2.0 48.5 1.8 49.8Q1.5 51.0 2.5 52.0Q3.5 53.0 3.0 54.5Q2.5 56.0 3.5 56.5Q4.5 57.0 4.0 58.5Q3.5 60.0 7.5 75.0Q11.5 90.0 11.5 92.0Q11.5 94.0 14.5 94.0Q17.5 94.0 17.8 88.2Q18.0 82.5 19.8 86.2Q21.5 90.0 26.0 95.5Q30.5 101.0 32.5 105.0Q34.5 109.0 35.0 115.5Q35.5 122.0 36.5 124.5Q37.5 127.0 38.2 127.2Q39.0 127.5 39.8 126.8Q40.5 126.0 40.0 114.5Q39.5 103.0 39.0 102.5Q38.5 102.0 38.0 98.0Q37.5 94.0 35.5 91.5Q33.5 89.0 33.0 86.5Q32.5 84.0 37.8 81.8Q43.0 79.5 45.0 77.5Q47.0 75.5 49.0 75.0Q51.0 74.5 53.0 72.5Q55.0 70.5 57.0 69.5Q59.0 68.5 59.2 70.2Q59.5 72.0 58.5 74.0Q57.5 76.0 52.5 82.0Q47.5 88.0 47.0 90.5Q46.5 93.0 48.8 94.8Q51.0 96.5 52.0 96.5Q53.0 96.5 61.5 100.5Q70.0 104.5 72.8 106.8Q75.5 109.0 77.2 112.2Q79.0 115.5 79.8 114.8Q80.5 114.0 80.5 112.0Q80.5 110.0 77.2 106.2Q74.0 102.5 70.0 100.5Q66.0 98.5 59.0 97.0Q52.0 95.5 51.2 93.2Q50.5 91.0 54.5 84.5Q58.5 78.0 59.0 76.0Q59.5 74.0 61.5 71.0Q63.5 68.0 63.0 66.5Q62.5 65.0 63.8 63.8Q65.0 62.5 67.0 63.0Q69.0 63.5 73.5 63.0Q78.0 62.5 82.0 61.0Q86.0 59.5 87.5 57.5Q89.0 55.5 93.0 56.0Q97.0 56.5 98.0 55.5Q99.0 54.5 101.2 53.8Q103.5 53.0 102.8 52.2Q102.0 51.5 99.5 51.5Q97.0 51.5 96.0 50.5Q95.0 49.5 92.5 51.0Q90.0 52.5 88.0 51.5Q86.0 50.5 83.0 50.5Q80.0 50.5 79.5 50.0Q79.0 49.5 76.0 50.0Q73.0 50.5 71.0 49.5Q69.0 48.5 63.5 48.0Q58.0 47.5 57.5 47.0Q57.0 46.5 50.0 46.5Q43.0 46.5 40.8 44.8Q38.5 43.0 38.5 41.5Q38.5 40.0 39.2 38.8Q40.0 37.5 41.0 39.0Q42.0 40.5 43.5 39.0Q45.0 37.5 52.0 38.5Q59.0 39.5 60.5 38.5Q62.0 37.5 63.5 38.0Q65.0 38.5 65.2 37.8Q65.5 37.0 63.2 35.2Q61.0 33.5 59.5 34.5Q58.0 35.5 54.0 35.0Q50.0 34.5 49.2 33.8Q48.5 33.0 49.0 32.5Q49.5 32.0 49.0 26.0Q48.5 20.0 47.8 19.2Q47.0 18.5 45.5 18.5Q44.0 18.5 43.5 17.5Q43.0 16.5 41.0 17.5Q39.0 18.5 37.8 17.2Q36.5 16.0 38.2 15.2Q40.0 14.5 40.5 15.0Q41.0 15.5 41.2 14.8Q41.5 14.0 40.0 13.0Q38.5 12.0 37.5 9.0Q36.5 6.0 33.2 3.8Q30.0 1.5 27.0 1.5ZM44.5 26.5Q45.5 26.0 46.0 26.0Q46.5 26.0 46.2 26.8Q46.0 27.5 44.8 27.2Q43.5 27.0 44.5 26.5ZM31.5 32.5Q33.5 30.0 34.5 30.5Q35.5 31.0 37.0 33.5Q38.5 36.0 37.2 36.2Q36.0 36.5 35.0 36.0Q34.0 35.5 31.5 37.0Q29.0 38.5 29.2 36.8Q29.5 35.0 31.5 32.5ZM31.5 40.0Q33.5 39.0 35.0 39.0Q36.5 39.0 36.2 40.8Q36.0 42.5 32.8 41.8Q29.5 41.0 31.5 40.0ZM37.8 46.8Q37.5 46.0 39.5 46.5Q41.5 47.0 39.8 47.2Q38.0 47.5 37.8 46.8ZM5.5 51.0Q7.5 50.0 8.5 50.0Q9.5 50.0 7.8 51.2Q6.0 52.5 4.8 52.2Q3.5 52.0 5.5 51.0Z";

  // Original lightweight SVG line-art for highlight cards (viewBox 0 0 140 112)
  const HIGHLIGHT_ART = {
    arcaea: `<!-- Arcaea Hikari silhouette -->
      <g transform="translate(38 3) scale(.82)">
        <path fill="currentColor" fill-rule="evenodd" stroke="none" opacity=".88" d="${HIKARI_PATH}"/>
      </g>
      <path opacity=".6" d="M22 30h8m-4-4v8M124 22h8m-4-4v8"/>`,
    chunithm: `<!-- Real CHUNITHM arcade cabinet: marquee, 16:9 screen, side IR Air Towers, Ground Slider & base -->
      <path d="M38 14 44 6h52l6 8z" fill="currentColor" opacity=".16"/>
      <rect x="39" y="21" width="62" height="30" fill="currentColor" opacity=".08" stroke="none"/>
      <path d="M38 14 44 6h52l6 8M34 16h72v40H34zM39 21h62v30H39z"/>
      <path opacity=".55" d="M47 49 59 25h22l12 24M61 49l5-24m13 24-5-24M54 39h32"/>
      <!-- Left & right Air Sensor Towers -->
      <path d="M34 22h-7l-4 5v29h11M106 22h7l4 5v29h-11"/>
      <path stroke-width="2.1" d="M28 29v3m0 5v3m0 5v3m0 5v3M112 29v3m0 5v3m0 5v3m0 5v3"/>
      <!-- Protruding Ground Slider deck -->
      <path d="M26 56h88l8 12H18z" fill="currentColor" opacity=".14"/>
      <path d="M26 56h88l8 12H18zM18 68v5h104v-5"/>
      <path opacity=".75" d="M34 56l-3 12m15-12-2 12m14-12-1 12m12-12v12m12-12 1 12m14-12 2 12m15-12 3 12"/>
      <!-- Lower cabinet base & Aime reader -->
      <path d="M30 73l4 31h72l4-31"/>
      <path opacity=".45" d="M42 76l2 22h52l2-22M58 84h24"/>
      <rect x="63" y="75" width="14" height="5" rx="1.5" opacity=".7"/>
      <path opacity=".3" d="M22 106h96"/>`,
    maimai: `<!-- Real maimai DX arcade cabinet: curved canopy, top DX sub-monitor, circular screen with 8 angled A1-A8 buttons, base -->
      <path d="M38 18C44 6 96 6 102 18" stroke-width="1.8"/>
      <path d="M38 18h64v18H38z" fill="currentColor" opacity=".12"/>
      <rect x="44" y="21" width="52" height="12" rx="2.5" fill="currentColor" opacity=".08" stroke="none"/>
      <rect x="44" y="21" width="52" height="12" rx="2.5" opacity=".8"/>
      <!-- Main body + circular washing-machine ring -->
      <path d="M34 36h72v48H34z" opacity=".4"/>
      <circle cx="70" cy="60" r="18" fill="currentColor" opacity=".08" stroke="none"/>
      <circle cx="70" cy="60" r="24" stroke-width="1.9"/>
      <circle cx="70" cy="60" r="18" opacity=".6"/>
      <!-- 8 real maimai button positions (±22.5° & ±67.5°) -->
      <path stroke-width="2.2" d="M79 38l1.5-3.5M92 51l3.5-1.5M92 69l3.5 1.5M79 82l1.5 3.5M61 82l-1.5 3.5M48 69l-3.5 1.5M48 51l-3.5-1.5M61 38l-1.5-3.5"/>
      <!-- Star note & slide arc inside screen -->
      <path d="M58 51q12-7 24 0" stroke-dasharray="2.5 3" opacity=".7"/>
      <path d="M70 52 72.5 58 78.5 60 72.5 62 70 68 67.5 62 61.5 60 67.5 58z" fill="currentColor" opacity=".32"/>
      <!-- Lower cabinet base + Aime panel -->
      <path d="M36 84l3 22h62l3-22"/>
      <rect x="61" y="88" width="18" height="6" rx="2" opacity=".65"/>
      <path opacity=".3" d="M26 106h88"/>`
  };

  // Original lightweight SVG line-art for each of the 7 timeline games
  const GAME_ART = {
    bangdream: `<!-- Star & electric guitar -->
      <path d="M46 34 52 48l15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2z"/>
      <path d="M118 26 164 72M158 22l12 12-8 8-12-12z"/>
      <path d="M108 66c-14 10-20 26-10 38 11 12 31 10 44-4 10-10 12-22 6-30-5-7-16-2-20-8-4-5 4-13-4-16-8-3-16 6-16 20z"/>
      <circle cx="122" cy="86" r="6" opacity=".6"/>
      <path opacity=".65" d="M174 44h10m-5-5v10M76 98h8m-4-4v8"/>`,
    arcaea: `<!-- Arcaea Hikari silhouette & subtle sky arc -->
      <path d="M24 102C64 56 128 46 184 66" stroke-width="1.8" opacity=".4"/>
      <g transform="translate(74 6) scale(1.04)">
        <path fill="currentColor" fill-rule="evenodd" stroke="none" opacity=".88" d="${HIKARI_PATH}"/>
      </g>
      <path opacity=".6" d="M46 42h10m-5-5v10M182 32h8m-4-4v8"/>`,
    maimai: `<!-- Real maimai DX arcade cabinet -->
      <path d="M62 22C70 6 140 6 148 22" stroke-width="1.8"/>
      <path d="M62 22h86v22H62z" fill="currentColor" opacity=".1"/>
      <rect x="70" y="26" width="70" height="14" rx="3" fill="currentColor" opacity=".07" stroke="none"/>
      <rect x="70" y="26" width="70" height="14" rx="3" opacity=".78"/>
      <path d="M56 44h98v64H56z" opacity=".38"/>
      <circle cx="105" cy="76" r="22" fill="currentColor" opacity=".08" stroke="none"/>
      <circle cx="105" cy="76" r="30" stroke-width="1.9"/>
      <circle cx="105" cy="76" r="22" opacity=".58"/>
      <path stroke-width="2.3" d="M116.5 48l2-4.5M133 64.5l4.5-2M133 87.5l4.5 2M116.5 104l2 4.5M93.5 104l-2 4.5M77 87.5l-4.5 2M77 64.5l-4.5-2M93.5 48l-2-4.5"/>
      <path d="M90 64q15-9 30 0" stroke-dasharray="3 3.5" opacity=".7"/>
      <path d="M105 66l3 7.5 7.5 2.5-7.5 2.5-3 7.5-3-7.5-7.5-2.5 7.5-2.5z" fill="currentColor" opacity=".3"/>
      <path d="M60 108l4 26h82l4-26"/>
      <rect x="93" y="114" width="24" height="7" rx="2" opacity=".6"/>
      <path opacity=".3" d="M46 135h118"/>`,
    chunithm: `<!-- Real CHUNITHM arcade cabinet -->
      <path d="M62 18 70 8h70l8 10z" fill="currentColor" opacity=".14"/>
      <rect x="63" y="26" width="84" height="38" fill="currentColor" opacity=".08" stroke="none"/>
      <path d="M62 18 70 8h70l8 10M56 20h98v50H56zM63 26h84v38H63z"/>
      <path opacity=".52" d="M74 62 90 30h30l16 32M93 62l6-32m18 32-6-32M82 48h46"/>
      <path d="M56 28h-10l-5 6v36h15M154 28h10l5 6v36h-15"/>
      <path stroke-width="2.2" d="M47 36v4m0 6v4m0 6v4m0 6v4M163 36v4m0 6v4m0 6v4m0 6v4"/>
      <path d="M44 70h122l10 15H34z" fill="currentColor" opacity=".13"/>
      <path d="M44 70h122l10 15H34zM34 85v6h142v-6"/>
      <path opacity=".75" d="M54 70l-4 15m19-15-3 15m19-15-2 15m20-15v15m20-15 2 15m19-15 3 15m19-15 4 15"/>
      <path d="M48 91l5 41h104l5-41"/>
      <path opacity=".42" d="M64 95l3 28h76l3-28M86 108h38"/>
      <rect x="96" y="94" width="18" height="6" rx="1.5" opacity=".65"/>
      <path opacity=".3" d="M36 134h138"/>`,
    sdvx: `<!-- Dual-knob FAUCETWO controller -->
      <rect x="24" y="24" width="162" height="96" rx="14"/>
      <circle cx="54" cy="48" r="12" stroke-width="2.2"/>
      <circle cx="54" cy="48" r="4" fill="currentColor" opacity=".4"/>
      <circle cx="156" cy="48" r="12" stroke-width="2.2"/>
      <circle cx="156" cy="48" r="4" fill="currentColor" opacity=".4"/>
      <rect x="97" y="42" width="16" height="10" rx="3" opacity=".6"/>
      <rect x="44" y="70" width="24" height="22" rx="4"/>
      <rect x="76" y="70" width="24" height="22" rx="4"/>
      <rect x="110" y="70" width="24" height="22" rx="4"/>
      <rect x="142" y="70" width="24" height="22" rx="4"/>
      <rect x="64" y="100" width="32" height="10" rx="3" fill="currentColor" opacity=".25"/>
      <rect x="114" y="100" width="32" height="10" rx="3" fill="currentColor" opacity=".25"/>`,
    beatsaber: `<!-- VR headset & crossed saber trails -->
      <rect x="52" y="34" width="106" height="50" rx="18"/>
      <path opacity=".55" d="M68 48h74v22H68z"/>
      <path d="M52 56H34c-6 0-10 4-10 10v6M158 56h18c6 0 10 4 10 10v6" opacity=".5"/>
      <path d="M36 122 106 72M174 122 104 72" stroke-width="2.6"/>
      <rect x="92" y="92" width="26" height="26" rx="5" fill="currentColor" opacity=".2"/>
      <path d="M105 99v12m-5-5 5 6 5-6"/>`,
    infalsus: `<!-- Abstract geometric prism & rings -->
      <circle cx="105" cy="72" r="46" opacity=".32"/>
      <circle cx="105" cy="72" r="30" stroke-dasharray="4 5" opacity=".55"/>
      <polygon points="105,22 148,72 105,122 62,72"/>
      <polygon points="105,40 132,72 105,104 78,72" fill="currentColor" opacity=".18"/>
      <path d="M34 72h142M105 16v112" opacity=".3"/>`
  };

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
  let flashTimer;
  const getLoc = () => i18nMap[currentLang] || i18nMap.en || {};
  const getPreviewLoc = () => PREVIEW_I18N[currentLang] || PREVIEW_I18N.en;

  function jumpToGame(gameId) {
    if (activeFilter !== "all") {
      const visible = games.some(
        (g) => g.id === gameId && Array.isArray(g.categories) && g.categories.includes(activeFilter)
      );
      if (!visible) {
        activeFilter = "all";
        render();
      }
    }
    const entry = document.getElementById(`game-${gameId}`);
    if (!entry) return;
    entry.scrollIntoView?.({ behavior: "smooth", block: "center" });
    const card = entry.querySelector(".rj-game-card");
    if (!card) return;
    document.querySelectorAll(".rj-game-card.is-flash").forEach((el) => el.classList.remove("is-flash"));
    card.classList.add("is-flash");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => card.classList.remove("is-flash"), 1400);
  }

  function renderHighlights(pLoc) {
    const grid = document.getElementById("highlights-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const arcaeaGame = games.find((g) => g.id === "arcaea");
    pLoc.highlights.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `card rj-hi-card rj-hi-card--${item.variant}`;

      const artSvg = HIGHLIGHT_ART[item.id]
        ? `<svg class="rj-hi-art" aria-hidden="true" viewBox="0 0 140 112" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${HIGHLIGHT_ART[item.id]}</svg>`
        : "";

      let mainHtml = "";
      if (item.useRankFrame && arcaeaGame?.rankFrame) {
        mainHtml = `
          <div class="arcaea-rank-badge">
            <img class="arcaea-rank-frame" src="${arcaeaGame.rankFrame}" alt="Arcaea Rank Frame" />
            <span class="arcaea-rank-num">${item.value}</span>
          </div>`;
      } else if (item.prefix) {
        mainHtml = `
          <div class="rj-hi-rating">
            <span class="rj-hi-rating-label">${item.prefix}</span>
            <span class="rj-hi-value rj-hi-value--rainbow">${item.value}</span>
          </div>`;
      } else {
        const valCls = item.variant === "chunithm"
          ? "rj-hi-value rj-hi-value--rainbow"
          : item.variant === "maimai"
            ? "rj-hi-value rj-hi-value--gold"
            : "rj-hi-value";
        mainHtml = `<div class="${valCls}">${item.value}</div>`;
      }

      btn.innerHTML = `
        ${artSvg}
        <div class="rj-hi-top">
          <span class="rj-hi-game">${item.game}</span>
          <span class="rj-hi-jump" aria-hidden="true">↓</span>
        </div>
        <div class="rj-hi-main">${mainHtml}</div>
        <div class="rj-hi-sub">${item.sub}</div>
      `;
      btn.addEventListener("click", () => jumpToGame(item.id));
      grid.appendChild(btn);
    });
  }

  function renderArcadeAngya(gameId) {
    const stamps = travelData.arcadeAngya?.[gameId]?.stamps;
    if (!stamps) return "";
    const entries = Object.entries(stamps).sort((a, b) => b[1].localeCompare(a[1]));
    const title = travelData.i18n[currentLang].arcadeAngyaTitle;
    const prefectures = travelData.prefectures;
    const total = Object.keys(prefectures).length;
    return `<details class="game-angya">
      <summary>${title} <span>${entries.length}/${total}</span></summary>
      <ul>${entries.map(([code, stamp]) => {
        const name = prefectures[code][currentLang] || prefectures[code].en;
        return `<li>
          <a href="./travel.html?lang=${currentLang}#pref-${code}">${name}</a>
          <time datetime="${stamp}+09:00">${stamp.replace("T", " ")}</time>
        </li>`;
      }).join("")}</ul>
    </details>`;
  }

  function render() {
    const loc = getLoc();
    const pLoc = getPreviewLoc();

    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.title = `${loc.siteTitle || "Play"}`;
    setText("footer-year", String(new Date().getFullYear()));
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects);
    setText("nav-arcade", loc.navArcade);
    setText("nav-travel", loc.navTravel);
    setText("nav-kitchen", loc.navKitchen || "Kitchen");

    setText("profile-eyebrow", pLoc.profileEyebrow);
    setText("arcade-title", loc.title);
    setText("arcade-subtitle", loc.subtitle);
    setText("highlights-title", pLoc.highlightsTitle);
    setText("journey-title", pLoc.journeyTitle);
    setText("beyond-title", pLoc.beyondTitle);
    setText("beyond-quote", pLoc.beyondQuote);
    setText("angya-banner-title", pLoc.beyondMeta);
    setText("angya-banner-btn", loc.angyaBannerBtn);
    setText("original-arcade-link", pLoc.originalLink);
    setText("footer-disclaimer", loc.disclaimer);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });

    // Stats strip
    const statsEl = document.getElementById("rj-stats");
    if (statsEl) {
      statsEl.innerHTML = pLoc.stats
        .map((s) => `<span class="rj-stat-chip"><span class="rj-stat-num">${s.num}</span><span class="rj-stat-label">${s.label}</span></span>`)
        .join("");
    }

    // 02 Highlights
    renderHighlights(pLoc);

    // 03 Platform filter pills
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

    // 03 Timeline
    const filtered = activeFilter === "all"
      ? games
      : games.filter((g) => Array.isArray(g.categories) && g.categories.includes(activeFilter));

    const stack = document.getElementById("games-stack");
    if (!stack) return;
    stack.innerHTML = "";

    filtered.forEach((g) => {
      const accent = GAME_ACCENTS[g.id] || "var(--sakura)";
      const wrap = document.createElement("div");
      wrap.id = `game-${g.id}`;
      wrap.dataset.game = g.id;
      wrap.className = `rj-entry${g.rank ? " rj-entry--highlight" : ""}`;
      wrap.style.setProperty("--game-accent", accent);

      const platformText = g.platformLabel ? (g.platformLabel[currentLang] || g.platformLabel.en) : "";
      const noteText = g.note ? (g.note[currentLang] || g.note.en) : "";
      const diffs = Array.isArray(g.difficulties) ? g.difficulties : [];
      const dotsHtml = diffs.length
        ? `<span class="diff-dots" aria-hidden="true">${diffs.map((d) => `<span class="diff-dot" style="background:${d.color}" title="${d.name}"></span>`).join("")}</span>`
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

      const artSvg = GAME_ART[g.id]
        ? `<svg class="rj-game-art" aria-hidden="true" viewBox="0 0 210 144" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${GAME_ART[g.id]}</svg>`
        : "";

      const hasPlates = Array.isArray(g.plates) && g.plates.length > 0;
      wrap.innerHTML = `
        <div class="rj-year-col">${g.year || ""}</div>
        <span class="rj-node" aria-hidden="true"></span>
        <article class="card game-card rj-game-card${g.rank ? " game-card--highlight" : ""}${hasPlates ? " rj-game-card--has-plates" : ""}">
          ${artSvg}
          <div class="rj-game-content">
            <div class="game-top">
              <div class="game-identity">
                <div class="game-name-row">
                  <span class="game-year game-year-inline">${g.year || ""}</span>
                  <h3 class="game-name">${g.name}</h3>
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
            ${renderArcadeAngya(g.id)}
            ${toolLinkHtml}
          </div>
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

  function handleGameHash() {
    const m = String(window.location.hash || "").match(/^#game-([a-z0-9_-]+)$/i);
    if (m) jumpToGame(m[1]);
  }

  render();
  handleGameHash();
  window.addEventListener("hashchange", handleGameHash);
})();
