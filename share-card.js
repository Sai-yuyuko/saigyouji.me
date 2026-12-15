// ============================================================================
// Standalone Nationwide Angya Share Card Generator (Path2D Canvas)
// - Zero external SVG-to-image serialization (crisp, CORS-safe, Safari-safe)
// - Configurable for reuse in open-source japan-angya-map template
// - Strictly privacy-safe: shows only cleared prefecture counts & map outline
// ============================================================================

(function () {
  const DEFAULT_REGIONS = [
    { name: { en: "Hokkaido & Tohoku", zh: "北海道・东北", ja: "北海道・東北" }, codes: [1, 2, 3, 4, 5, 6, 7] },
    { name: { en: "Kanto",             zh: "关东",         ja: "関東" },         codes: [8, 9, 10, 11, 12, 13, 14] },
    { name: { en: "Chubu & Hokuriku",  zh: "中部・北陆",   ja: "中部・北陸" },   codes: [15, 16, 17, 18, 19, 20, 21, 22, 23] },
    { name: { en: "Kansai",            zh: "关西",         ja: "関西" },         codes: [24, 25, 26, 27, 28, 29, 30] },
    { name: { en: "Chugoku & Shikoku", zh: "中国・四国",   ja: "中国・四国" },   codes: [31, 32, 33, 34, 35, 36, 37, 38, 39] },
    { name: { en: "Kyushu & Okinawa",  zh: "九州・冲绳",   ja: "九州・沖縄" },   codes: [40, 41, 42, 43, 44, 45, 46, 47] }
  ];

  // Open-source / system font stacks per language (never GeosansLight in redistributed PNGs)
  const CARD_FONT_FAMILY = '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Hiragino Sans", "Yu Gothic", "Meiryo", system-ui, -apple-system, sans-serif';

  function getCardFontStack(lang, isTitle = false) {
    if (isTitle) {
      if (lang === "ja") return '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", Georgia, serif';
      if (lang === "zh") return '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';
      return 'Georgia, "Noto Serif SC", serif';
    }
    if (lang === "ja") {
      return '"Inter", "Hiragino Sans", "Yu Gothic", "Meiryo", "Noto Sans JP", system-ui, sans-serif';
    }
    if (lang === "zh") {
      return '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';
    }
    return '"Inter", system-ui, -apple-system, sans-serif';
  }

  const CARD_PRESETS = {
    landscape: { key: "landscape", width: 1200, height: 630, scale: 2 },
    square:    { key: "square",    width: 1080, height: 1080, scale: 2 }
  };

  const CARD_THEMES = {
    dark: {
      bgTop: "#130e22",
      bgBottom: "#1d1431",
      orbSakura: "rgba(245, 169, 199, 0.16)",
      orbCerulean: "rgba(158, 197, 248, 0.14)",
      panelBg: "rgba(255, 255, 255, 0.035)",
      panelBorder: "rgba(245, 169, 199, 0.22)",
      textPrimary: "#f8f4fb",
      textSecondary: "#c8bed8",
      textMuted: "#988cb0",
      accentSakura: "#f5a9c7",
      accentGold: "#f6c758",
      accentGoldGlow: "rgba(246, 199, 88, 0.35)",
      mapUnvisited: "rgba(170, 158, 212, 0.27)",
      mapStroke: "rgba(244, 206, 230, 0.48)",
      mapVisitedStroke: "#fff0be",
      boundaryStroke: "rgba(244, 195, 220, 0.18)",
      barTrack: "rgba(166, 154, 206, 0.22)"
    },
    light: {
      bgTop: "#fcf9ff",
      bgBottom: "#f4ecf8",
      orbSakura: "rgba(224, 108, 159, 0.14)",
      orbCerulean: "rgba(86, 146, 224, 0.12)",
      panelBg: "rgba(255, 255, 255, 0.72)",
      panelBorder: "rgba(184, 60, 114, 0.20)",
      textPrimary: "#241935",
      textSecondary: "#524468",
      textMuted: "#7a6c90",
      accentSakura: "#b83c72",
      accentGold: "#d99214",
      accentGoldGlow: "rgba(217, 146, 20, 0.26)",
      mapUnvisited: "rgba(128, 110, 158, 0.22)",
      mapStroke: "rgba(98, 76, 128, 0.44)",
      mapVisitedStroke: "#fff8e0",
      boundaryStroke: "rgba(98, 76, 128, 0.18)",
      barTrack: "rgba(128, 110, 158, 0.18)"
    }
  };

  const CARD_COPY = {
    en: {
      eyebrow: "NATIONWIDE ANGYA · JAPAN 47",
      title: "Japan Angya Map",
      clearedSuffix: "prefectures cleared",
      regionsTitle: "REGIONAL PROGRESS",
      creditMap: "Map: Geolonia (MIT)"
    },
    zh: {
      eyebrow: "NATIONWIDE ANGYA · 日本 47 都道府县",
      title: "全国行脚地图",
      clearedSuffix: "都道府县已点亮",
      regionsTitle: "各区域进度",
      creditMap: "地图数据：Geolonia (MIT)"
    },
    ja: {
      eyebrow: "NATIONWIDE ANGYA · 47 都道府県",
      title: "全国行脚マップ",
      clearedSuffix: "都道府県クリア",
      regionsTitle: "エリア別達成度",
      creditMap: "地図データ: Geolonia (MIT)"
    }
  };

  function parseMatrix(transformStr) {
    if (!transformStr) return [1, 0, 0, 1, 0, 0];
    const m = /matrix\(\s*([^)]+)\)/.exec(transformStr);
    if (!m) return [1, 0, 0, 1, 0, 0];
    const nums = m[1].split(/[\s,]+/).map(Number);
    if (nums.length !== 6 || nums.some((n) => !Number.isFinite(n))) {
      return [1, 0, 0, 1, 0, 0];
    }
    return nums;
  }

  function polygonPointsToPathD(pointsStr) {
    const nums = String(pointsStr || "").trim().split(/[\s,]+/).filter(Boolean);
    if (nums.length < 4) return "";
    const parts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      parts.push(`${i === 0 ? "M" : "L"}${nums[i]},${nums[i + 1]}`);
    }
    parts.push("Z");
    return parts.join(" ");
  }

  function parseJapanMapSvg(svgString) {
    const src = String(svgString || "");
    const vbMatch = /viewBox="([^"]+)"/.exec(src);
    const vbNums = vbMatch ? vbMatch[1].trim().split(/[\s,]+/).map(Number) : [0, 0, 1000, 1000];
    const viewBox = vbNums.length === 4 && vbNums.every(Number.isFinite) ? vbNums : [0, 0, 1000, 1000];

    const mapMatch = /<g[^>]*class="[^"]*svg-map[^"]*"[^>]*transform="([^"]+)"/.exec(src);
    const prefWrapMatch = /<g[^>]*class="[^"]*prefectures[^"]*"[^>]*transform="([^"]+)"/.exec(src);

    const mapMatrix = parseMatrix(mapMatch ? mapMatch[1] : "");
    const prefMatrix = parseMatrix(prefWrapMatch ? prefWrapMatch[1] : "");

    const prefectures = [];
    const prefGroupRe = /<g\b([^>]*class="[^"]*\bprefecture\b[^"]*"[^>]*)>([\s\S]*?)<\/g>/g;
    let gMatch;
    while ((gMatch = prefGroupRe.exec(src)) !== null) {
      const attrs = gMatch[1];
      const inner = gMatch[2];
      const codeMatch = /data-code="(\d+)"/.exec(attrs);
      if (!codeMatch) continue;
      const code = Number(codeMatch[1]);
      const trMatch = /transform="([^"]+)"/.exec(attrs);
      const matrix = parseMatrix(trMatch ? trMatch[1] : "");

      const paths = [];
      const pathRe = /<path\b[^>]*\bd="([^"]+)"[^>]*\/?>/g;
      let pMatch;
      while ((pMatch = pathRe.exec(inner)) !== null) {
        if (pMatch[1]) paths.push(pMatch[1]);
      }
      const polyRe = /<polygon\b[^>]*\bpoints="([^"]+)"[^>]*\/?>/g;
      let polyMatch;
      while ((polyMatch = polyRe.exec(inner)) !== null) {
        const d = polygonPointsToPathD(polyMatch[1]);
        if (d) paths.push(d);
      }

      if (paths.length > 0) {
        prefectures.push({ code, matrix, paths });
      }
    }

    let boundaryMatrix = [1, 0, 0, 1, 0, 0];
    const boundaryLines = [];
    const bGroupMatch = /<g\b([^>]*class="[^"]*boundary-line[^"]*"[^>]*)>([\s\S]*?)<\/g>/.exec(src);
    if (bGroupMatch) {
      const trMatch = /transform="([^"]+)"/.exec(bGroupMatch[1]);
      boundaryMatrix = parseMatrix(trMatch ? trMatch[1] : "");
      const lineRe = /<line\b([^>]+)\/?>/g;
      let lMatch;
      while ((lMatch = lineRe.exec(bGroupMatch[2])) !== null) {
        const a = lMatch[1];
        const x1 = Number((/x1="([^"]+)"/.exec(a) || [])[1]);
        const y1 = Number((/y1="([^"]+)"/.exec(a) || [])[1]);
        const x2 = Number((/x2="([^"]+)"/.exec(a) || [])[1]);
        const y2 = Number((/y2="([^"]+)"/.exec(a) || [])[1]);
        if ([x1, y1, x2, y2].every(Number.isFinite)) {
          boundaryLines.push({ x1, y1, x2, y2 });
        }
      }
    }

    return { viewBox, mapMatrix, prefMatrix, prefectures, boundaryMatrix, boundaryLines };
  }

  function computeRegionStats(regions, visitedSet) {
    const list = Array.isArray(regions) && regions.length ? regions : DEFAULT_REGIONS;
    const set = visitedSet instanceof Set ? visitedSet : new Set(Array.from(visitedSet || [], Number));
    return list.map((reg) => {
      const total = reg.codes.length;
      const done = reg.codes.filter((c) => set.has(Number(c))).length;
      return {
        name: reg.name,
        done,
        total,
        ratio: total > 0 ? done / total : 0
      };
    });
  }

  function computeCardLayout(presetKey) {
    const preset = CARD_PRESETS[presetKey] || CARD_PRESETS.landscape;
    const { width, height, scale } = preset;

    if (preset.key === "square") {
      return {
        key: "square",
        width,
        height,
        scale,
        pad: 56,
        mapBox: { x: 266, y: 164, size: 548 },
        mapStrokeWidth: 1.25,
        header: { x: 56, y: 74 },
        progress: { x: 56, y: 754, width: 420 },
        regions: { x: 520, y: 754, width: 504, rowGap: 44, cols: 2 },
        footerY: height - 40
      };
    }

    return {
      key: "landscape",
      width,
      height,
      scale,
      pad: 56,
      mapBox: { x: 632, y: 56, size: 496 },
      mapStrokeWidth: 1.35,
      header: { x: 56, y: 78 },
      progress: { x: 56, y: 204, width: 492 },
      regions: { x: 56, y: 368, width: 492, rowGap: 52, cols: 2 },
      footerY: height - 42
    };
  }

  function buildShareFilename(clearedCount, total = 47, sizeKey = "landscape") {
    const suffix = sizeKey === "square" ? "-square" : "";
    return `angya-${clearedCount}-${total}${suffix}.png`;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawBackground(ctx, layout, palette) {
    const { width, height } = layout;
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, palette.bgTop);
    bgGrad.addColorStop(1, palette.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle Hakugyokurou sakura + cerulean ambient orbs
    const orb1 = ctx.createRadialGradient(width * 0.16, height * 0.14, 10, width * 0.16, height * 0.14, width * 0.42);
    orb1.addColorStop(0, palette.orbSakura);
    orb1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, width, height);

    const orb2 = ctx.createRadialGradient(width * 0.86, height * 0.82, 10, width * 0.86, height * 0.82, width * 0.46);
    orb2.addColorStop(0, palette.orbCerulean);
    orb2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, width, height);

    // Inner subtle frame
    drawRoundedRect(ctx, 22, 22, width - 44, height - 44, 24);
    ctx.strokeStyle = palette.panelBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawMap(ctx, parsedMap, visitedSet, layout, palette) {
    if (!parsedMap || !parsedMap.prefectures.length || typeof Path2D === "undefined") return;
    const { x, y, size } = layout.mapBox;
    const [, , vbW, vbH] = parsedMap.viewBox;
    const scale = Math.min(size / vbW, size / vbH);
    const offsetX = x + (size - vbW * scale) / 2;
    const offsetY = y + (size - vbH * scale) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Apply outer svg-map matrix
    ctx.transform(...parsedMap.mapMatrix);

    // Draw inset divider lines (Hokkaido / Okinawa) as subtle dashed hairlines
    if (parsedMap.boundaryLines.length > 0) {
      ctx.save();
      ctx.transform(...parsedMap.boundaryMatrix);
      ctx.strokeStyle = palette.boundaryStroke;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      if (typeof ctx.setLineDash === "function") {
        ctx.setLineDash([7, 7]);
      }
      parsedMap.boundaryLines.forEach((ln) => {
        ctx.beginPath();
        ctx.moveTo(ln.x1, ln.y1);
        ctx.lineTo(ln.x2, ln.y2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Apply prefectures wrapper matrix
    ctx.transform(...parsedMap.prefMatrix);

    // Draw unvisited first, then visited on top so gold glow stays crisp
    const ordered = [
      ...parsedMap.prefectures.filter((p) => !visitedSet.has(p.code)),
      ...parsedMap.prefectures.filter((p) => visitedSet.has(p.code))
    ];

    ordered.forEach((pref) => {
      const isLit = visitedSet.has(pref.code);
      ctx.save();
      ctx.transform(...pref.matrix);
      ctx.fillStyle = isLit ? palette.accentGold : palette.mapUnvisited;
      ctx.strokeStyle = isLit ? palette.mapVisitedStroke : palette.mapStroke;
      ctx.lineWidth = layout.mapStrokeWidth;
      ctx.lineJoin = "round";
      if (isLit) {
        ctx.shadowColor = palette.accentGoldGlow;
        ctx.shadowBlur = 10;
      }
      pref.paths.forEach((d) => {
        const path = new Path2D(d);
        ctx.fill(path);
        ctx.shadowBlur = 0;
        ctx.stroke(path);
      });
      ctx.restore();
    });

    ctx.restore();
  }

  function drawCard(ctx, options = {}) {
    const sizeKey = options.size === "square" ? "square" : "landscape";
    const themeKey = options.theme === "light" ? "light" : "dark";
    const lang = CARD_COPY[options.lang] ? options.lang : "en";

    const layout = computeCardLayout(sizeKey);
    const palette = CARD_THEMES[themeKey];
    const copy = CARD_COPY[lang];
    const total = Number(options.total) || 47;
    const visitedSet = new Set(Array.from(options.visitedCodes || [], Number));
    const cleared = visitedSet.size;
    const pct = ((cleared / total) * 100).toFixed(1);
    const regionStats = computeRegionStats(options.regions, visitedSet);

    ctx.save();
    ctx.scale(layout.scale, layout.scale);

    // 1. Background & frame
    drawBackground(ctx, layout, palette);

    // 2. Map (Path2D)
    const parsedMap = options.parsedMap || parseJapanMapSvg(options.svgString || "");
    drawMap(ctx, parsedMap, visitedSet, layout, palette);

    const bodyFont = getCardFontStack(lang, false);
    const titleFont = getCardFontStack(lang, true);

    // 3. Header
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = palette.accentSakura;
    ctx.font = `600 14px ${bodyFont}`;
    ctx.fillText(options.eyebrow || copy.eyebrow, layout.header.x, layout.header.y, layout.progress.width);

    ctx.fillStyle = palette.textPrimary;
    ctx.font = `700 ${sizeKey === "square" ? 42 : 40}px ${titleFont}`;
    ctx.fillText(options.title || copy.title, layout.header.x, layout.header.y + 54, layout.progress.width);

    // 4. Progress block (14 / 47 + bar)
    const prog = layout.progress;
    ctx.fillStyle = palette.accentGold;
    ctx.font = `700 ${sizeKey === "square" ? 68 : 66}px ${bodyFont}`;
    const countText = String(cleared);
    ctx.fillText(countText, prog.x, prog.y + 54);
    const countWidth = ctx.measureText(countText).width;

    ctx.fillStyle = palette.textMuted;
    ctx.font = `500 28px ${bodyFont}`;
    ctx.fillText(` / ${total}`, prog.x + countWidth + 4, prog.y + 52);

    ctx.fillStyle = palette.textSecondary;
    ctx.font = `500 16px ${bodyFont}`;
    ctx.fillText(`${pct}% · ${copy.clearedSuffix}`, prog.x, prog.y + 84, prog.width);

    // Progress bar
    const barY = prog.y + 102;
    const barH = 10;
    drawRoundedRect(ctx, prog.x, barY, prog.width, barH, 999);
    ctx.fillStyle = palette.barTrack;
    ctx.fill();

    const fillW = Math.max(barH, Math.round(prog.width * Math.min(1, cleared / total)));
    if (cleared > 0) {
      drawRoundedRect(ctx, prog.x, barY, fillW, barH, 999);
      const barGrad = ctx.createLinearGradient(prog.x, barY, prog.x + prog.width, barY);
      barGrad.addColorStop(0, palette.accentSakura);
      barGrad.addColorStop(1, palette.accentGold);
      ctx.fillStyle = barGrad;
      ctx.fill();
    }

    // 5. Regional progress (2-column compact grid)
    const regBox = layout.regions;
    ctx.fillStyle = palette.textMuted;
    ctx.font = `600 12px ${bodyFont}`;
    ctx.fillText(copy.regionsTitle, regBox.x, regBox.y + 12);

    const colGap = 26;
    const colW = (regBox.width - colGap) / 2;
    regionStats.forEach((reg, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const rx = regBox.x + col * (colW + colGap);
      const ry = regBox.y + 42 + row * regBox.rowGap;
      const label = (reg.name && (reg.name[lang] || reg.name.en)) || "";
      const statStr = `${reg.done}/${reg.total}`;

      ctx.fillStyle = reg.done > 0 ? palette.accentGold : palette.textMuted;
      ctx.font = `600 13px ${bodyFont}`;
      const statW = ctx.measureText(statStr).width;
      ctx.fillText(statStr, rx + colW - statW, ry);

      ctx.fillStyle = palette.textSecondary;
      ctx.font = `500 13px ${bodyFont}`;
      ctx.fillText(label, rx, ry, Math.max(40, colW - statW - 10));

      const miniBarY = ry + 10;
      drawRoundedRect(ctx, rx, miniBarY, colW, 5, 999);
      ctx.fillStyle = palette.barTrack;
      ctx.fill();

      if (reg.done > 0) {
        drawRoundedRect(ctx, rx, miniBarY, Math.max(5, Math.round(colW * reg.ratio)), 5, 999);
        ctx.fillStyle = palette.accentGold;
        ctx.fill();
      }
    });

    // 6. Footer credits (aligned with left column, improved legibility)
    const host = options.siteHost || "saigyouji.me";
    let moonStamp = options.moonLabel || "";
    if (!moonStamp && typeof window !== "undefined" && window.Almanac && window.ALMANAC_DATA) {
      const almState = window.Almanac.getState();
      const mMeta = almState && almState.moon && window.ALMANAC_DATA.MOON_PHASES[almState.moon.phaseKey];
      if (mMeta && mMeta.name) {
        moonStamp = mMeta.name[lang] || mMeta.name.en || "";
      }
    }
    const baseCreditLeft = options.signature ? `${options.signature} · ${host}` : host;
    const creditLeft = moonStamp ? `${baseCreditLeft} · ☾ ${moonStamp}` : baseCreditLeft;
    const creditRight = options.attribution || copy.creditMap;

    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = palette.textSecondary;
    ctx.font = `500 14px ${bodyFont}`;
    ctx.fillText(creditLeft, layout.pad, layout.footerY);

    const rightW = ctx.measureText(creditRight).width;
    ctx.fillText(creditRight, layout.width - layout.pad - rightW, layout.footerY);
    ctx.restore();

    ctx.restore();
    return layout;
  }

  async function ensureCardFontsLoaded() {
    if (typeof document === "undefined" || !document.fonts || !document.fonts.load) return;
    const timeout = new Promise((resolve) => setTimeout(resolve, 1500));
    const loads = Promise.allSettled([
      document.fonts.load('700 48px "Inter"'),
      document.fonts.load('600 16px "Inter"'),
      document.fonts.load('700 42px "Noto Serif SC"')
    ]);
    await Promise.race([loads, timeout]);
  }

  async function renderShareCardToCanvas(canvas, options = {}) {
    await ensureCardFontsLoaded();
    const layout = computeCardLayout(options.size);
    canvas.width = layout.width * layout.scale;
    canvas.height = layout.height * layout.scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    drawCard(ctx, options);
    return layout;
  }

  function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to export PNG blob"));
      }, "image/png");
    });
  }

  function downloadPngBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function shareOrDownloadPng(blob, filename, shareMeta = {}) {
    if (typeof File !== "undefined" && typeof navigator !== "undefined" && typeof navigator.canShare === "function") {
      try {
        const file = new File([blob], filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: shareMeta.title || "Nationwide Angya Map",
            text: shareMeta.text || ""
          });
          return "shared";
        }
      } catch (err) {
        if (err && err.name === "AbortError") return "cancelled";
      }
    }
    downloadPngBlob(blob, filename);
    return "downloaded";
  }

  const api = {
    DEFAULT_REGIONS,
    CARD_FONT_FAMILY,
    getCardFontStack,
    CARD_PRESETS,
    CARD_THEMES,
    CARD_COPY,
    parseMatrix,
    polygonPointsToPathD,
    parseJapanMapSvg,
    computeRegionStats,
    computeCardLayout,
    buildShareFilename,
    drawCard,
    ensureCardFontsLoaded,
    renderShareCardToCanvas,
    canvasToPngBlob,
    downloadPngBlob,
    shareOrDownloadPng
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof window !== "undefined") {
    window.AngyaShareCard = api;
  }
})();
