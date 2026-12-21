// ============================================================================
// Works / Projects Data for saigyouji.me/projects.html (Local Preview)
// ============================================================================

window.PROJECTS_DATA = {
  releasesApi: "https://saigyouji-status.saigyouji.workers.dev/releases",
  filters: [
    { id: "all",    label: { en: "All",         zh: "全部",       ja: "すべて" } },
    { id: "worlds", label: { en: "Worlds",      zh: "世界",       ja: "ワールド" } },
    { id: "vrchat", label: { en: "VRChat",      zh: "VRChat",     ja: "VRChat" } },
    { id: "ai",      label: { en: "AI & Vision", zh: "AI & 视觉",  ja: "AI・画像処理" } },
    { id: "web",     label: { en: "Web",         zh: "Web",        ja: "Web" } },
    { id: "article", label: { en: "Articles",    zh: "文章",       ja: "記事" } }
  ],

  worlds: [
    {
      id: "arcahv-aftertide",
      name: "Arcahv - AFTERTIDE",
      worldId: "wrld_5caaaa56-0c92-403a-80df-916b37d716ec",
      worldUrl: "https://vrchat.com/home/world/wrld_5caaaa56-0c92-403a-80df-916b37d716ec",
      cover: "./assets/arcahv-aftertide-cover.webp",
      categories: ["worlds", "vrchat"],
      meta: ["VRChat · PCVR", "Public", "38.87 MB", "by Sa1gyoujiUUZ"],
      stack: ["Unity 2022", "HLSL / Shaders", "Audio-Reactive", "PCVR"],
      darkroomUrl: "",
      summary: {
        en: "Fan-made VRChat PCVR audiovisual world inspired by Arcaea VS-8 \"Arcahv\", featuring custom shaders, audio-reactive choreography, spatial lyrics, and a rewind sequence.",
        zh: "受《Arcaea》VS-8《Arcahv》启发的同人 VRChat PCVR 视听空间。包含自定义水体与碎裂天空着色器、音频同步演出、双语空间歌词与倒流回溯彩蛋。",
        ja: "『Arcaea』VS-8「Arcahv」に着想を得た VRChat PCVR 向け視聴覚ワールド。カスタムシェーダー、音楽同期演出、空間歌詞、巻き戻しギミックを実装。"
      }
    }
  ],

  projects: [
    {
      id: "VRC-Darkroom",
      featured: true,
      name: "VRC-Darkroom",
      language: "Python",
      langColor: "#7eaef0",
      categories: ["vrchat", "ai"],
      stack: ["Python", "NumPy", "Pillow", "WebView2", "OpenVR"],
      repoUrl: "https://github.com/Sai-yuyuko/VRC-Darkroom",
      releaseUrl: "https://github.com/Sai-yuyuko/VRC-Darkroom/releases/latest",
      releaseTag: "v1.0.0",
      extraLinks: [{ url: "./article-torii-sunset.html", label: { en: "Grading case study →", zh: "调色开发手记 →", ja: "色調補正の開発ノート →" } }],
      preview: "./assets/vrc-darkroom-preview.webp",
      previewBefore: "./assets/vrc-darkroom-before.webp",
      previewLabels: {
        before: { en: "Original", zh: "原片", ja: "原版" },
        after: { en: "Airy v3.7", zh: "Airy v3.7", ja: "Airy v3.7" }
      },
      summary: {
        en: "Lightweight CPU-only background darkroom and SteamVR left-hand wrist overlay for VRChat photography. Features the Adaptive Airy v3.7 multi-scene color engine (4 presets + local highlight protection), optional VRCX photo frames, and 3-tier metadata privacy exports.",
        zh: "纯 CPU 运行的 VRChat 后台摄影暗房与 SteamVR 左手悬浮控制面板。搭载 Adaptive Airy v3.7 多场景自适应调色引擎（4 套预设 + 局部高光保护）、VRCX 摄影边框以及三档元数据隐私导出模式。",
        ja: "CPU のみで動作する VRChat 向けバックグラウンド現像＆SteamVR 左手リストオーバーレイ。Adaptive Airy v3.7 連続シーン調色（4 プリセット＋局所ハイライト保護）、VRCX フォトフレーム、3 段階のプライバシー書き出しに対応。"
      }
    },
    {
      id: "vrchat-whisper-osc",
      featured: false,
      name: "vrchat-whisper-osc",
      language: "Python",
      langColor: "#7eaef0",
      categories: ["vrchat", "ai"],
      stack: ["Faster-Whisper", "CUDA", "VRChat OSC", "Tkinter", "CLI"],
      repoUrl: "https://github.com/Sai-yuyuko/vrchat-whisper-osc",
      releaseUrl: "https://github.com/Sai-yuyuko/vrchat-whisper-osc/releases/latest",
      releaseTag: "v0.1.0",
      preview: "", // Optional: drop a screenshot/GIF into assets/ and set path here
      summary: {
        en: "Offline local speech-to-text and VRChat OSC chatbox captioning tool. Runs Faster-Whisper on GPU (CUDA float16) or CPU, safely trims text to VRChat's 144 UTF-16 unit limit (CJK & emoji safe), and supports both Tkinter GUI and CLI.",
        zh: "基于 Faster-Whisper（CUDA 加速 / CPU 回退）的本地离线语音转文字与 VRChat OSC 字幕工具。严格按 VRChat UTF-16 144 单元上限安全截断（兼容中日文与 Emoji），同时提供 Tkinter 桌面界面与命令行模式。",
        ja: "Faster-Whisper（CUDA / CPU 対応）によるローカル音声認識＆VRChat OSC チャットボックス字幕送信ツール。UTF-16 144 単位の上限に合わせた安全なトリミングと GUI・CLI 両対応を実装。"
      },
      highlights: {
        en: ["100% Offline ASR", "UTF-16 144-Unit Safe", "Atomic WAV+JSON Logs"],
        zh: ["完全离线本地识别", "UTF-16 安全截断", "音频与日志原子持久化"],
        ja: ["完全オフライン認識", "UTF-16 安全トリミング", "WAV・JSON 永続化"]
      }
    },
    {
      id: "ArcSF",
      featured: false,
      name: "ArcSF",
      language: "TypeScript",
      langColor: "#5b9cf5",
      categories: ["web"],
      stack: ["TypeScript", "React", "Vite", "WebAssembly", "SQLite"],
      repoUrl: "https://github.com/Sai-yuyuko/ArcSF",
      preview: "./assets/arcsf-preview.webp",
      extraLink: {
        url: "https://sai-yuyuko.github.io/ArcSF/",
        label: { en: "Open Live Tool ↗", zh: "在线使用 ↗", ja: "オンラインで使う ↗" }
      },
      summary: {
        en: "Local-first Arcaea 99.5% Shiny Pure & Lost Score (LS) tracker built with React, Vite, and WebAssembly SQLite. Parses st3 saves 100% inside the browser with zero uploads across 760+ charts.",
        zh: "基于 React + Vite + WebAssembly SQLite 构建的本地优先 Arcaea 99.5% 大 P 与失分（LS）查询工具：100% 浏览器内解析 st3 存档不上传数据，覆盖 760+ 谱面并支持自定义 charts.json。",
        ja: "React・Vite・WebAssembly SQLite で構築したローカル完結型 Arcaea 99.5% 理論値・失点（LS）チェッカー。st3 セーブデータを外部送信せずブラウザ内で解析し、760譜面以上に対応。"
      }
    },
    {
      id: "cv-screen-trigger",
      featured: false,
      name: "cv-screen-trigger",
      language: "Python",
      langColor: "#7eaef0",
      categories: ["ai"],
      stack: ["Python", "OpenCV", "mss", "pynput"],
      repoUrl: "https://github.com/Sai-yuyuko/cv-screen-trigger",
      preview: "https://raw.githubusercontent.com/Sai-yuyuko/cv-screen-trigger/main/assets/demo.gif",
      summary: {
        en: "Low-latency screen region vision trigger and desktop automation testing tool using HSV color range or template matching, consecutive-frame debounce, cooldown control, and a global ESC kill switch.",
        zh: "低延迟屏幕区域视觉检测与桌面自动化测试工具：支持 HSV 色域与模板匹配、多帧防抖、冷却时间控制以及全局 ESC 紧急停止。",
        ja: "HSV 色域・テンプレートマッチングを用いた低遅延画面認識トリガー＆デスクトップ自動化ツール。連続フレームデバウンス、クールダウン制御、グローバル ESC 緊急停止に対応。"
      }
    },
    {
      id: "VRChatCaptureTranslator",
      featured: false,
      name: "VRChatCaptureTranslator",
      language: "C#",
      langColor: "#f5a9c7",
      categories: ["vrchat", "ai"],
      stack: ["C#", ".NET 4.8", "SteamVR", "Windows OCR"],
      repoUrl: "https://github.com/Sai-yuyuko/VRChatCaptureTranslator",
      releaseUrl: "https://github.com/Sai-yuyuko/VRChatCaptureTranslator/releases/latest",
      releaseTag: "v0.3.1",
      preview: "",
      summary: {
        en: "Lightweight SteamVR (Quest 3 via Virtual Desktop) & Windows overlay: box-select Japanese/English text in VR to run local Windows OCR and display Simplified Chinese translations directly over the captured frame.",
        zh: "面向 SteamVR（Quest 3 / Virtual Desktop）与 Windows 桌面的轻量浮层翻译工具：VR 内双击手柄 X 框选日英文文本，调用本地 Windows OCR 识别并将中文译文直接叠加显示在画面上。",
        ja: "SteamVR（Quest 3 / Virtual Desktop）＆Windows 向けの軽量オーバーレイ翻訳ツール。VR 内で範囲選択した日英テキストをローカル Windows OCR で認識し、画面上に翻訳を重ねて表示。"
      }
    },
    {
      id: "gemini-adk-labs",
      featured: false,
      name: "gemini-adk-labs",
      language: "Python",
      langColor: "#7eaef0",
      categories: ["ai"],
      stack: ["Gemini API", "Function Calling", "Multimodal RAG", "ADK"],
      repoUrl: "https://github.com/Sai-yuyuko/gemini-adk-labs",
      summary: {
        en: "Engineering prototypes for the Gemini API (google-genai): manual & automatic Function Calling with parallel tool execution, HTTP 429 retry handling, prompt design patterns, Multimodal RAG, and ADK Agents.",
        zh: "Gemini API（google-genai）工程原型与实践：涵盖多轮并行 Function Calling、HTTP 429 重试策略、Prompt 设计模式、多模态 RAG 与 ADK Agent 实验。",
        ja: "Gemini API（google-genai）の実装プロトタイプ集。並列 Function Calling、HTTP 429 リトライ制御、プロンプト設計、マルチモーダル RAG、ADK エージェントを検証。"
      }
    },
    {
      id: "angya-photo-sync",
      featured: false,
      name: "angya-photo-sync",
      language: "Python",
      langColor: "#7eaef0",
      categories: ["ai", "web"],
      stack: ["Python", "Pillow", "WebP", "dHash", "Cloudflare R2"],
      repoUrl: "https://github.com/Sai-yuyuko/angya-photo-sync",
      extraLink: {
        url: "./travel.html",
        label: { en: "Live Gallery →", zh: "查看实装相册 →", ja: "実装ギャラリー →" }
      },
      summary: {
        en: "Privacy-first CLI pipeline for travel photos: applies EXIF orientation first, strips & RIFF-verifies zero EXIF/GPS/XMP metadata, skips burst duplicates via 64-bit dHash, exports WebP pairs, and uploads directly to Cloudflare R2.",
        zh: "隐私优先的旅行照片自动化 CLI：先校正 EXIF 方向再彻底剥离并做 RIFF 字节级元数据校验、64-bit dHash 自动去重、导出双尺寸 WebP 并支持直传 Cloudflare R2 与自动更新行脚数据。",
        ja: "プライバシー重視の旅写真処理 CLI。EXIF 回転を先に適用してからメタデータを完全削除・RIFF 検証し、64-bit dHash 重複除外・WebP 生成・Cloudflare R2 直アップロードまで自動化。"
      }
    },
    {
      "id": "darkroom-photography",
      "type": "article",
      "articleLang": "EN / 中文",
      "featured": false,
      "name": "How Building a Photo Editor Made Me Actually Learn Photography",
      "language": "Article",
      "langColor": "#9ec5f8",
      "categories": [
        "article",
        "vrchat"
      ],
      "stack": [
        "VRChat",
        "VRC-Darkroom",
        "Photography",
        "Adaptive Airy"
      ],
      "repoUrl": "./article-darkroom-photography.html",
      "repoLabel": {
        "en": "Read article →",
        "zh": "阅读全文 →",
        "ja": "記事を読む →"
      },
      "summary": {
        "en": "I went looking for a camera angle that would break my sky detector. Three VRChat photos later, I had a short list of things to change the next time I picked up the camera.",
        "zh": "为了让夜空判定失灵，我跑到二楼俯拍便利店。拍完三张 VRChat 照片，记下来的却是下次该往哪儿站、画面里该留多少暗部，还有光圈该收多少。",
        "ja": "夜空の判定を外そうと、2階からコンビニを見下ろして撮ってみた。VRChat で3枚撮って手元に残ったのは、次に立つ位置や画面に残す暗部、絞り加減についてのメモだった。"
      }
    },
    {
      "id": "torii-sunset",
      "type": "article",
      "articleLang": "EN",
      "featured": false,
      "name": "Why Did My Program Mistake a Torii Gate for a Sunset?",
      "language": "Article",
      "langColor": "#9ec5f8",
      "categories": [
        "article",
        "vrchat",
        "ai"
      ],
      "stack": [
        "VRChat",
        "Python",
        "NumPy",
        "Pillow",
        "Adaptive Airy"
      ],
      "repoUrl": "./article-torii-sunset.html",
      "repoLabel": {
        "en": "Read article →",
        "zh": "阅读全文 →",
        "ja": "記事を読む →"
      },
      "extraLinks": [
        {
          "url": "https://github.com/Sai-yuyuko/VRC-Darkroom/blob/39d1cb85b1d9a2111dc62c4d1985ef02a25aad96/docs/torii-sunset.md",
          "label": {
            "en": "GitHub ↗",
            "zh": "GitHub 原文 ↗",
            "ja": "GitHub 原文 ↗"
          }
        }
      ],
      "summary": {
        "en": "A night shot in VRChat triggered the sunset profile. I flipped the frame and tested four combinations of scene detection and highlight protection to find out why the sky and face both changed.",
        "zh": "一张 VRChat 夜景照触发了夕阳预设。我把照片上下翻转，又分别开关场景检测与高光保护，看看天空和人脸为什么会一起变亮。",
        "ja": "VRChat の夜景写真に夕焼け用の設定が適用されました。写真の上下反転と、シーン判定とハイライト保護を組み合わせた4通りの検証で、空と顔が明るくなる原因を探ります。"
      }
    },
    {
      id: "web-rhythm-sync",
      type: "article",
      articleLang: "EN",
      featured: false,
      name: "Audio Clock Synchronization and Latency Calibration in the Browser",
      language: "Article",
      langColor: "#9ec5f8",
      categories: ["article", "web"],
      stack: ["Web Audio", "Rhythm Game", "Latency"],
      repoUrl: "./article-web-rhythm-sync.html",
      repoLabel: { en: "Read article →", zh: "阅读全文 →", ja: "記事を読む →" },
      extraLinks: [
        {
          url: "https://sai-yuyuko.github.io/web-rhythm-sync/",
          label: { en: "Live demo ↗", zh: "在线演示 ↗", ja: "ライブデモ ↗" }
        },
        {
          url: "https://github.com/Sai-yuyuko/web-rhythm-sync",
          label: { en: "Source ↗", zh: "源码 ↗", ja: "ソース ↗" }
        }
      ],
      summary: {
        en: "Driving browser rhythm-game judgement with a single Web Audio clock and measuring real-world latency calibration across desktop and mobile devices.",
        zh: "用 Web Audio 时钟做网页音游判定，并在多种设备上实测延迟校准。",
        ja: "単一の Web Audio クロックでブラウザ音ゲーの判定を駆動し、複数端末でレイテンシ校正を実測した技術記事。"
      }
    },
    {
      id: "angya-photo-pipeline-article",
      type: "article",
      articleLang: "EN",
      featured: false,
      name: "Building a Privacy-Conscious Travel Photo Pipeline with Cloudflare R2",
      language: "Article",
      langColor: "#9ec5f8",
      categories: ["article", "web"],
      stack: ["Cloudflare R2", "Pillow", "WebP", "Privacy"],
      repoUrl: "./article-r2-photo-pipeline.html",
      repoLabel: { en: "Read article →", zh: "阅读全文 →", ja: "記事を読む →" },
      extraLinks: [
        {
          url: "./travel.html",
          label: { en: "Live gallery →", zh: "查看实装相册 →", ja: "実装ギャラリー →" }
        },
        {
          url: "https://github.com/Sai-yuyuko/angya-photo-sync",
          label: { en: "Source ↗", zh: "源码 ↗", ja: "ソース ↗" }
        }
      ],
      summary: {
        en: "End-to-end travel photo pipeline: EXIF-first orientation, RIFF-verified metadata stripping, dHash deduplication, dual-size WebP on Cloudflare R2, and real-world storage numbers.",
        zh: "基于 Cloudflare R2 的个人旅行照片隐私处理全流程：先校正方向再剥离并校验 EXIF/GPS、dHash 去重、双尺寸 WebP 压缩与实际存储性能数据。",
        ja: "Cloudflare R2 を用いたプライバシー重視の旅写真パイプライン解説：EXIF 回転適用後のメタデータ完全削除・RIFF 検証、dHash 重複除外、WebP 配信と実測データ。"
      }
    },
    {
      id: "saigyouji.me",
      featured: false,
      name: "saigyouji.me Ecosystem",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web", "vrchat"],
      stack: ["Cloudflare Workers", "Cloudflare R2", "Workers KV", "GitHub Actions CI", "SVG Map", "GitHub Pages"],
      repoUrl: "https://github.com/Sai-yuyuko/saigyouji.me",
      repoLabel: { en: "Website Repo ↗", zh: "网站源码 ↗", ja: "サイト本体 ↗" },
      extraLinks: [
        {
          url: "https://github.com/Sai-yuyuko/saigyouji-api",
          label: { en: "Workers API ↗", zh: "后端 API ↗", ja: "バックエンド API ↗" }
        }
      ],
      secondaryLinks: [
        {
          url: "https://github.com/Sai-yuyuko/japan-angya-map",
          label: { en: "Angya Template ↗", zh: "行脚地图模板 ↗", ja: "行脚マップ雛形 ↗" }
        },
        {
          url: "https://github.com/Sai-yuyuko/angya-photo-sync",
          label: { en: "Photo Sync CLI ↗", zh: "照片同步 CLI ↗", ja: "写真同期 CLI ↗" }
        },
        {
          url: "./travel.html",
          label: { en: "Live Angya Map →", zh: "体验全国行脚 →", ja: "全国行脚マップ →" }
        }
      ],
      summary: {
        en: "The full-stack system behind this site: a zero-build trilingual static site on GitHub Pages, a tested & auto-deployed Cloudflare Workers + KV API, Cloudflare R2 photo hosting, an open-source 47-prefecture Japan Angya map template, and a privacy-first photo sync CLI.",
        zh: "驱动本站的完整四仓库体系：GitHub Pages 纯静态三语前端、带自动化测试与部署的 Cloudflare Workers + KV 后端、Cloudflare R2 旅拍图床，以及独立开源的日本 47 县行脚地图模板与隐私优先照片同步 CLI。",
        ja: "本サイトを支える4リポジトリ構成のフルスタック基盤：GitHub Pages 静的フロントエンド、自動テスト・デプロイ付き Cloudflare Workers + KV バックエンド、Cloudflare R2 写真配信、日本47都道府県行脚マップ雛形と写真同期 CLI。"
      }
    }
  ],

  i18n: {
    en: {
      siteTitle: "Works · Hakugyokurou",
      navHome: "Home",
      navProjects: "Works",
      navArcade: "Play",
      navTravel: "Angya",
      navKitchen: "Kitchen",
      eyebrow: "CODE & SIDE PROJECTS",
      title: "Selected Works",
      subtitle: "VRChat utility tools, computer vision prototypes, AI engineering labs, and web experiments.",
      featuredBadge: "★ FEATURED",
      worldsHeading: "Worlds",
      articlesHeading: "Writing",
      viewRepo: "View on GitHub ↗",
      downloadLatest: "Download Latest",
      launchWorld: "Launch in VRChat ↗",
      copyWorldId: "Copy World ID",
      copiedWorldId: "Copied",
      copyManual: "Copy manually",
      viewDarkroom: "Photos in Darkroom →",
      countSuffix: "projects",
      worldUnit: "World",
      worldUnitPlural: "Worlds",
      projectUnit: "Project",
      projectUnitPlural: "Projects",
      articleUnit: "Article",
      articleUnitPlural: "Articles"
    },
    zh: {
      siteTitle: "作品集 · 幽幽子的白玉楼",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      navKitchen: "厨房",
      eyebrow: "CODE & SIDE PROJECTS",
      title: "精选作品",
      subtitle: "VRChat 实用工具、计算机视觉自动化、AI 工程原型与个人网页实践。",
      featuredBadge: "★ 主推项目",
      worldsHeading: "世界 · VRChat Worlds",
      articlesHeading: "技术文章 · Writing",
      viewRepo: "查看 GitHub ↗",
      downloadLatest: "下载最新版",
      launchWorld: "前往 VRChat 世界页 ↗",
      copyWorldId: "复制 World ID",
      copiedWorldId: "已复制",
      copyManual: "请手动复制",
      viewDarkroom: "暗房样片 →",
      countSuffix: "个项目",
      worldUnit: "个世界",
      projectUnit: "个项目",
      articleUnit: "篇文章"
    },
    ja: {
      siteTitle: "制作物 · 幽々子の白玉楼",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      navKitchen: "キッチン",
      eyebrow: "CODE & SIDE PROJECTS",
      title: "制作物・プロジェクト",
      subtitle: "VRChat 向け便利ツール、画像処理自動化、AI プロトタイプ、Web 制作のまとめ。",
      featuredBadge: "★ ピックアップ",
      worldsHeading: "ワールド · VRChat Worlds",
      articlesHeading: "技術記事 · Writing",
      viewRepo: "GitHub で見る ↗",
      downloadLatest: "最新版をダウンロード",
      launchWorld: "VRChat でワールドを見る ↗",
      copyWorldId: "World ID をコピー",
      copiedWorldId: "コピーしました",
      copyManual: "手動でコピー",
      viewDarkroom: "暗室で見る →",
      countSuffix: "件",
      worldUnit: "ワールド",
      projectUnit: "作品",
      articleUnit: "記事"
    }
  }
};
