// ============================================================================
// Shared Logic for In-Site Technical Article Pages
// ============================================================================
(function () {
  "use strict";

  const I18N = {
    en: {
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      backWorks: "← Back to Works",
      relatedTitle: "Related on saigyouji.me"
    },
    zh: {
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      backWorks: "← 返回作品页",
      relatedTitle: "站内相关内容"
    },
    ja: {
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      backWorks: "← 制作物ページへ戻る",
      relatedTitle: "サイト内の関連コンテンツ"
    }
  };

  const ARTICLES = {
    "darkroom-photography": {
      "en": {
        "badge": "ARTICLE · EN",
        "title": "How Building a Photo Editor Made Me Actually Learn Photography",
        "lead": "I went looking for a camera angle that would break my sky detector. Three VRChat photos later, I had a short list of things to change the next time I picked up the camera.",
        "links": [
          "The torii case study →",
          "Darkroom →",
          "VRC-Darkroom →"
        ],
        "notice": "",
        "related": [
          [
            "PROJECT",
            "VRC-Darkroom",
            "CPU color grading for VRChat photos."
          ],
          [
            "ARTICLE",
            "Why Did My Program Mistake a Torii Gate for a Sunset?",
            "How the upper 28% became a test for night skies."
          ],
          [
            "ARTICLE",
            "Travel photos on Cloudflare R2",
            "From EXIF orientation to a privacy-conscious WebP gallery."
          ]
        ]
      },
      "zh": {
        "badge": "技术文章 · 中文",
        "title": "为了测试自己写的调色软件，我开始认真学摄影了",
        "lead": "为了让夜空判定失灵，我跑到二楼俯拍便利店。拍完三张 VRChat 照片，记下来的却是下次该往哪儿站、画面里该留多少暗部，还有光圈该收多少。",
        "links": [
          "红色鸟居篇 →",
          "暗房展厅 →",
          "查看 VRC-Darkroom →"
        ],
        "notice": "",
        "related": [
          [
            "项目",
            "VRC-Darkroom",
            "用 CPU 自动为 VRChat 照片调色。"
          ],
          [
            "文章",
            "为什么我的程序把鸟居认成了夕阳？",
            "为什么用画面顶部 28% 辅助判断夜空。"
          ],
          [
            "文章",
            "Cloudflare R2 旅行照片处理管线",
            "从 EXIF 方向校正到保护隐私的 WebP 相册。"
          ]
        ]
      },
      "ja": {
        "badge": "技術記事 · 英語原文",
        "title": "自作の写真編集ソフトを試すうちに、写真を本気で学び始めた",
        "lead": "夜空の判定を外そうと、2階からコンビニを見下ろして撮ってみた。VRChat で3枚撮って手元に残ったのは、次に立つ位置や画面に残す暗部、絞り加減についてのメモだった。",
        "links": [
          "鳥居の検証記事 →",
          "暗室へ →",
          "VRC-Darkroom を見る →"
        ],
        "notice": "本文は英語です。作例3枚と元画像の実測値を掲載しています。",
        "related": [
          [
            "制作物",
            "VRC-Darkroom",
            "VRChat の写真を CPU で自動色調補正。"
          ],
          [
            "記事",
            "なぜ私のプログラムは鳥居を夕焼けと誤判定したのか？",
            "画面上部の28%を夜空の判定に使った理由。"
          ],
          [
            "記事",
            "Cloudflare R2 旅行写真パイプライン",
            "EXIF の向き補正からプライバシーに配慮した WebP アルバムまで。"
          ]
        ]
      }
    },
    "torii-sunset": {
      "en": {
        "badge": "ARTICLE · EN",
        "title": "Why Did My Program Mistake a Torii Gate for a Sunset?",
        "lead": "A night shot in VRChat triggered the sunset profile. I flipped the frame and tested four combinations of scene detection and highlight protection to find out why the sky and face both changed.",
        "links": [
          "GitHub article ↗",
          "Run the experiment ↗",
          "VRC-Darkroom →"
        ],
        "notice": "",
        "related": [
          [
            "PROJECT",
            "VRC-Darkroom",
            "CPU color grading for VRChat photos."
          ],
          [
            "ARTICLE",
            "Travel photos on Cloudflare R2",
            "From EXIF orientation to a privacy-conscious WebP gallery."
          ],
          [
            "ARTICLE",
            "Web Audio synchronization",
            "Timing and latency calibration in a browser rhythm game."
          ]
        ]
      },
      "zh": {
        "badge": "技术文章 · 英文原文",
        "title": "为什么我的程序把鸟居认成了夕阳？",
        "lead": "一张 VRChat 夜景照触发了夕阳预设。我把照片上下翻转，又分别开关场景检测与高光保护，看看天空和人脸为什么会一起变亮。",
        "links": [
          "GitHub 原文 ↗",
          "复测脚本 ↗",
          "查看 VRC-Darkroom →"
        ],
        "notice": "正文为英文原文，包含实测数据和对比图。",
        "related": [
          [
            "项目",
            "VRC-Darkroom",
            "用 CPU 自动为 VRChat 照片调色。"
          ],
          [
            "文章",
            "Cloudflare R2 旅行照片处理管线",
            "从 EXIF 方向校正到保护隐私的 WebP 相册。"
          ],
          [
            "文章",
            "Web Audio 时钟同步",
            "网页音游的判定与延迟校准。"
          ]
        ]
      },
      "ja": {
        "badge": "技術記事 · 英語原文",
        "title": "なぜ私のプログラムは鳥居を夕焼けと誤判定したのか？",
        "lead": "VRChat の夜景写真に夕焼け用の設定が適用されました。写真の上下反転と、シーン判定とハイライト保護を組み合わせた4通りの検証で、空と顔が明るくなる原因を探ります。",
        "links": [
          "GitHub で読む ↗",
          "検証スクリプト ↗",
          "VRC-Darkroom を見る →"
        ],
        "notice": "本文は英語です。実測値と比較画像を掲載しています。",
        "related": [
          [
            "制作物",
            "VRC-Darkroom",
            "VRChat の写真を CPU で自動色調補正。"
          ],
          [
            "記事",
            "Cloudflare R2 旅行写真パイプライン",
            "EXIF の向き補正からプライバシーに配慮した WebP アルバムまで。"
          ],
          [
            "記事",
            "Web Audio の時刻同期",
            "ブラウザ音楽ゲームの判定と遅延補正。"
          ]
        ]
      }
    },
    "web-rhythm-sync": {
      en: {
        badge: "ARTICLE · EN",
        title: "Audio Clock Synchronization and Latency Calibration in the Browser",
        lead: "Driving browser rhythm-game judgement with a single Web Audio clock (AudioContext.currentTime) and measuring real-world latency calibration across desktop and mobile devices.",
        links: ["Live Demo (GitHub Pages) ↗", "Source & Unit Tests ↗", "Rhythm Journey →"],
        notice: "",
        related: [
          ["PLAY", "Rhythm Journey Hall", "Six-year rhythm timeline across Arcaea, CHUNITHM, maimai DX, SDVX & Beat Saber."],
          ["PROJECT", "ArcSF Lost Score Tracker", "TypeScript + WebAssembly score & lost-note tracker built for Arcaea players."],
          ["ARTICLE", "Privacy-Conscious Photo Pipeline with R2", "EXIF-first stripping, RIFF verification, dHash dedup & real-world Cloudflare R2 numbers."]
        ]
      },
      zh: {
        badge: "技术文章 · 英文原文",
        title: "浏览器中的 Web Audio 时钟同步与延迟校准",
        lead: "用单一 Web Audio 硬件时钟（AudioContext.currentTime）驱动网页音游判定，并在桌面端、Android 扬声器与蓝牙耳机上实测端到端延迟校准。",
        links: ["在线演示 ↗", "GitHub 源码与测试 ↗", "音游履历馆 →"],
        notice: "英文原文 · 正文保留英文原始技术笔记与代码，并保留 GitHub 源码链接；三语正文后续再考虑。",
        related: [
          ["音游", "音游履历馆", "六年音游轨迹：Arcaea、CHUNITHM、maimai DX、SDVX 与 Beat Saber。"],
          ["项目", "ArcSF 谱面失分查询", "面向 Arcaea 玩家的 TypeScript + WebAssembly 失分与成绩追踪工具。"],
          ["文章", "Cloudflare R2 旅行照片隐私管线", "先校正方向再剥离 EXIF/GPS、RIFF 校验、dHash 去重与 R2 实测数据。"]
        ]
      },
      ja: {
        badge: "技術記事 · 英語原文",
        title: "ブラウザにおける Web Audio クロック同期とレイテンシ校正",
        lead: "単一の Web Audio ハードウェアクロック（AudioContext.currentTime）で音ゲー判定を駆動し、PC・スマホスピーカー・Bluetooth イヤホンで遅延校正を実測した技術ノート。",
        links: ["ライブデモ ↗", "GitHub ソース・テスト ↗", "音ゲーの歩み →"],
        notice: "英語原文 · 本文は英語のオリジナル技術ノートとコードをそのまま収録し、GitHub リンクを併記しています。",
        related: [
          ["音ゲー", "音ゲーの歩み展示館", "Arcaea・CHUNITHM・maimai DX・SDVX・Beat Saber の 6 年間の記録。"],
          ["制作物", "ArcSF 失点チェッカー", "Arcaea 向けの TypeScript + WebAssembly スコア・失点管理ツール。"],
          ["記事", "Cloudflare R2 旅写真パイプライン", "EXIF 回転適用後のメタデータ完全削除・RIFF 検証・dHash 重複除外と実測値。"]
        ]
      }
    },
    "angya-photo-pipeline-article": {
      en: {
        badge: "ARTICLE · EN",
        title: "Building a Privacy-Conscious Travel Photo Pipeline with Cloudflare R2",
        lead: "End-to-end travel photo pipeline: EXIF-first orientation, RIFF-verified metadata stripping, dHash deduplication, dual-size WebP on Cloudflare R2, and real-world storage numbers.",
        links: ["Live Gallery (Angya Map) →", "CLI Project Card →", "GitHub Source ↗"],
        notice: "",
        related: [
          ["ANGYA", "Nationwide Angya Map", "Interactive 47-prefecture map with live R2 photo galleries and lightbox viewer."],
          ["PROJECT", "angya-photo-sync CLI", "Python pipeline for EXIF stripping, dHash dedup, WebP export, and R2 upload."],
          ["ARTICLE", "Web Audio Sync & Latency Calibration", "Single-clock browser rhythm timing with MAD filtering and Bluetooth measurements."]
        ]
      },
      zh: {
        badge: "技术文章 · 英文原文",
        title: "基于 Cloudflare R2 的隐私优先旅行照片处理管线",
        lead: "个人旅行照片自动化处理全流程：先校正 EXIF 方向再做 RIFF 字节级元数据剥离与校验、64-bit dHash 去重、双尺寸 WebP 压缩与 Cloudflare R2 实测存储数据。",
        links: ["查看实装相册（全国行脚） →", "查看 CLI 项目卡片 →", "GitHub 源码 ↗"],
        notice: "英文原文 · 正文保留英文原始技术笔记与代码，并保留 GitHub 源码链接；三语正文后续再考虑。",
        related: [
          ["行脚", "日本全国行脚地图", "47 都道府县交互式足迹地图与基于 R2 的实时旅行相册。"],
          ["项目", "angya-photo-sync CLI", "自动完成 EXIF 剥离、dHash 去重、WebP 导出与 R2 上传的 Python 工具。"],
          ["文章", "Web Audio 时钟同步与延迟校准", "单时钟网页音游判定、MAD 异常值过滤与蓝牙延迟实测。"]
        ]
      },
      ja: {
        badge: "技術記事 · 英語原文",
        title: "Cloudflare R2 で構築するプライバシー重視の旅写真パイプライン",
        lead: "EXIF 回転を先に適用した上でのメタデータ完全削除・RIFF 検証、dHash 重複除外、WebP 二重サイズ書き出し、Cloudflare R2 配信と実測データまとめ。",
        links: ["実装ギャラリー（全国行脚） →", "CLI 制作物カード →", "GitHub ソース ↗"],
        notice: "英語原文 · 本文は英語のオリジナル技術ノートとコードをそのまま収録し、GitHub リンクを併記しています。",
        related: [
          ["全国行脚", "全国行脚マップ", "47 都道府県の訪問記録と Cloudflare R2 配信の写真ギャラリー。"],
          ["制作物", "angya-photo-sync CLI", "EXIF 削除・dHash 重複除外・WebP 変換・R2 アップロードを自動化する CLI。"],
          ["記事", "Web Audio クロック同期とレイテンシ校正", "単一クロック音ゲー判定と MAD フィルタ、Bluetooth 遅延の実測ノート。"]
        ]
      }
    }
  };

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  function detectLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && I18N[param]) return param;
    const saved = window.SiteCore?.getStorage?.("saigyouji-lang");
    if (saved && I18N[saved]) return saved;
    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("zh")) return "zh";
    if (nav.startsWith("ja")) return "ja";
    return "en";
  }

  let currentLang = detectLang();

  function applyLang() {
    const loc = I18N[currentLang] || I18N.en;
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    setText("footer-year", String(new Date().getFullYear()));
    setText("nav-home", loc.navHome);
    setText("nav-projects", loc.navProjects);
    setText("nav-arcade", loc.navArcade);
    setText("nav-travel", loc.navTravel);
    setText("nav-kitchen", loc.navKitchen);
    setText("article-back-link", loc.backWorks);
    setText("article-related-title", loc.relatedTitle);

    const articleId = document.querySelector("[data-article]")?.dataset.article;
    const art = articleId && ARTICLES[articleId] ? (ARTICLES[articleId][currentLang] || ARTICLES[articleId].en) : null;
    if (art) {
      document.title = `${art.title} · Saigyouji UUZ`;
      setText("article-badge", art.badge);
      setText("article-h1", art.title);
      setText("article-lead", art.lead);
      const prose = document.querySelector(".article-prose[data-bilingual]");
      if (prose) {
        const bodyLang = currentLang === "zh" ? "zh" : "en";
        prose.lang = bodyLang === "zh" ? "zh-CN" : "en";
        prose.querySelectorAll("[data-body-lang]").forEach(part => {
          part.hidden = part.dataset.bodyLang !== bodyLang;
        });
        prose.querySelectorAll("img[data-alt-zh]").forEach(img => {
          img.dataset.altEn ??= img.alt;
          img.alt = bodyLang === "zh" ? img.dataset.altZh : img.dataset.altEn;
        });
      }
      art.links.forEach((label, idx) => setText(`article-link-${idx + 1}`, label));
      const noticeEl = document.getElementById("article-lang-notice");
      if (noticeEl) {
        noticeEl.hidden = !art.notice;
        noticeEl.textContent = art.notice || "";
      }
      art.related.forEach(([kicker, title, desc], idx) => {
        setText(`rel-kicker-${idx + 1}`, kicker);
        setText(`rel-title-${idx + 1}`, title);
        setText(`rel-desc-${idx + 1}`, desc);
      });
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === currentLang);
    });
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!next || !I18N[next] || next === currentLang) return;
      currentLang = next;
      window.SiteCore?.setStorage?.("saigyouji-lang", currentLang);
      applyLang();
      window.SaigyoujiAchievements?.track("lang_change", { lang: currentLang });
    });
  });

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

  if (window.SiteCore && window.SiteCore.initSakura) {
    window.SiteCore.initSakura({
      petalCount: 10,
      ignoreSelector: "button, a, input, pre, code"
    });
  }

  applyLang();
})();
