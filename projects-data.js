// ============================================================================
// Works / Projects Data for saigyouji.me/projects.html (Local Preview)
// ============================================================================

window.PROJECTS_DATA = {
  releasesApi: "https://saigyouji-status.saigyouji.workers.dev/releases",
  filters: [
    { id: "all",    label: { en: "All",         zh: "全部",       ja: "すべて" } },
    { id: "vrchat", label: { en: "VRChat",      zh: "VRChat",     ja: "VRChat" } },
    { id: "ai",     label: { en: "AI & Vision", zh: "AI & 视觉",  ja: "AI・画像処理" } },
    { id: "web",    label: { en: "Web",         zh: "Web",        ja: "Web" } }
  ],

  projects: [
    {
      id: "vrchat-whisper-osc",
      featured: true,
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
      preview: "./assets/arcsf-preview.jpg",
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
      id: "web-rhythm-sync",
      featured: false,
      name: "web-rhythm-sync",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web"],
      stack: ["Web Audio API", "Canvas", "MAD Calibration", "node:test", "GitHub Pages"],
      repoUrl: "https://github.com/Sai-yuyuko/web-rhythm-sync",
      extraLinks: [
        {
          url: "https://sai-yuyuko.github.io/web-rhythm-sync/",
          label: { en: "Live Calibration Demo ↗", zh: "在线校准演示 ↗", ja: "オンライン校正デモ ↗" }
        },
        {
          url: "https://github.com/Sai-yuyuko/web-rhythm-sync/blob/main/ARTICLE.md",
          label: { en: "Read Article ↗", zh: "阅读短文 ↗", ja: "技術記事を読む ↗" }
        }
      ],
      summary: {
        en: "Technical write-up, minimal zero-dependency GitHub Pages demo, and node:test suite on Web Audio clock synchronization and MAD-filtered latency calibration—backed by real measurements across USB, phone speaker, and Bluetooth (+246 ms jump).",
        zh: "源自本站隐藏音游的 Web Audio 音频时钟同步与延迟校准短文、最小可运行演示页与单元测试：涵盖单一音频时钟、蓝牙非对称捕获窗口、MAD 离群点过滤以及三组真实设备延迟对照数据。",
        ja: "本サイトの隠し音ゲーから切り出した Web Audio クロック同期＆レイテンシ校正の技術記事・最小デモ・テスト集。単一クロック設計、Bluetooth 向け非対称ウィンドウ、MAD 外れ値除去と実測データを収録。"
      }
    },
    {
      id: "saigyouji.me",
      featured: false,
      name: "saigyouji.me Ecosystem",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web", "vrchat"],
      stack: ["Cloudflare Workers", "Workers KV", "GitHub Actions CI", "SVG Map", "GitHub Pages"],
      repoUrl: "https://github.com/Sai-yuyuko/saigyouji.me",
      repoLabel: { en: "Website Repo ↗", zh: "网站源码 ↗", ja: "サイト本体 ↗" },
      extraLinks: [
        {
          url: "https://github.com/Sai-yuyuko/saigyouji-api",
          label: { en: "Workers API ↗", zh: "后端 API ↗", ja: "バックエンド API ↗" }
        },
        {
          url: "https://github.com/Sai-yuyuko/japan-angya-map",
          label: { en: "Angya Template ↗", zh: "行脚地图模板 ↗", ja: "行脚マップ雛形 ↗" }
        },
        {
          url: "./travel.html",
          label: { en: "Live Angya Map →", zh: "体验全国行脚 →", ja: "全国行脚マップ →" }
        }
      ],
      summary: {
        en: "The full-stack system behind this site: a zero-build trilingual static site on GitHub Pages, a tested & auto-deployed Cloudflare Workers + KV API (live status, Steam/ListenBrainz sync, release feed, privacy-first views), and an open-source 47-prefecture Japan Angya map template.",
        zh: "驱动本站的完整三仓库体系：GitHub Pages 纯静态三语前端、带自动化测试与部署的 Cloudflare Workers + KV 后端（实时状态、Steam/听歌同步、Release 同步与无 Cookie 访问计数），以及独立开源的日本 47 县行脚地图模板。",
        ja: "本サイトを支える3リポジトリ構成のフルスタック基盤：GitHub Pages 静的フロントエンド、自動テスト・デプロイ付き Cloudflare Workers + KV バックエンド、そして独立公開した日本47都道府県行脚マップテンプレート。"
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
      eyebrow: "CODE & SIDE PROJECTS",
      title: "Selected Works",
      subtitle: "VRChat utility tools, computer vision prototypes, AI engineering labs, and web experiments.",
      featuredBadge: "★ FEATURED",
      viewRepo: "View on GitHub ↗",
      downloadLatest: "Download Latest",
      countSuffix: "projects"
    },
    zh: {
      siteTitle: "作品集 · 幽幽子的白玉楼",
      navHome: "主页",
      navProjects: "作品",
      navArcade: "音游",
      navTravel: "全国行脚",
      eyebrow: "CODE & SIDE PROJECTS",
      title: "精选作品",
      subtitle: "VRChat 实用工具、计算机视觉自动化、AI 工程原型与个人网页实践。",
      featuredBadge: "★ 主推项目",
      viewRepo: "查看 GitHub ↗",
      downloadLatest: "下载最新版",
      countSuffix: "个项目"
    },
    ja: {
      siteTitle: "制作物 · 幽々子の白玉楼",
      navHome: "ホーム",
      navProjects: "制作物",
      navArcade: "音ゲー",
      navTravel: "全国行脚",
      eyebrow: "CODE & SIDE PROJECTS",
      title: "制作物・プロジェクト",
      subtitle: "VRChat 向け便利ツール、画像処理自動化、AI プロトタイプ、Web 制作のまとめ。",
      featuredBadge: "★ ピックアップ",
      viewRepo: "GitHub で見る ↗",
      downloadLatest: "最新版をダウンロード",
      countSuffix: "件"
    }
  }
};
