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
      id: "ArcSF",
      featured: false,
      name: "ArcSF",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web"],
      stack: ["JavaScript", "Local SQLite", "Zero Upload", "Arcaea"],
      repoUrl: "https://github.com/Sai-yuyuko/ArcSF",
      preview: "./assets/arcsf-preview.jpg",
      extraLink: {
        url: "https://sai-yuyuko.github.io/ArcSF/",
        label: { en: "Open Live Tool ↗", zh: "在线使用 ↗", ja: "オンラインで使う ↗" }
      },
      summary: {
        en: "Local-first Arcaea 99.5% Shiny Pure & Lost Score (LS) tracker. Parses st3 saves 100% inside the browser with zero uploads across 760+ charts, complete with difficulty filters and custom charts.json import.",
        zh: "纯浏览器本地运行的 Arcaea 99.5% 大 P 达标与失分（LS）查询工具：100% 本地解析 st3 存档不上传任何数据，覆盖 760+ 谱面，支持难度筛选、失分排序与自定义 charts.json 导入。",
        ja: "完全ブラウザ内ローカル動作の Arcaea 99.5% 理論値・失点（LS）チェッカー。st3 セーブデータを外部送信せず解析し、760譜面以上の絞り込みやカスタム charts.json 読込に対応。"
      }
    },
    {
      id: "saigyouji-api",
      featured: false,
      name: "saigyouji-api",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web"],
      stack: ["Cloudflare Workers", "Workers KV", "Steam API", "ListenBrainz", "CI"],
      repoUrl: "https://github.com/Sai-yuyuko/saigyouji-api",
      summary: {
        en: "Serverless Cloudflare Workers + KV backend powering saigyouji.me's live status pill—aggregates authenticated mobile presets, Steam in-game detection, and ListenBrainz now-playing with edge caching and unit tests.",
        zh: "驱动 saigyouji.me 实时状态胶囊的 Serverless 后端（Cloudflare Workers + KV）：按优先级聚合手机密钥预设、Steam 游戏中状态与 ListenBrainz 实时听歌，附带边缘缓存、单元测试与 GitHub Actions CI。",
        ja: "saigyouji.me のリアルタイムステータスを支える Cloudflare Workers + KV バックエンド。手動プリセット・Steam プレイ中・ListenBrainz 再生中をエッジキャッシュ＆ユニットテスト付きで統合。"
      }
    },
    {
      id: "japan-angya-map",
      featured: false,
      name: "japan-angya-map",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web"],
      stack: ["SVG Map", "Zero Dependencies", "EN / ZH / JA", "GitHub Template"],
      repoUrl: "https://github.com/Sai-yuyuko/japan-angya-map",
      extraLink: {
        url: "./travel.html",
        label: { en: "Live Demo →", zh: "在线演示 →", ja: "ライブデモ →" }
      },
      summary: {
        en: "Open-source GitHub template for an interactive 47-prefecture Japan travel & nationwide angya map—zero build step, edit one data.js file and deploy straight to GitHub Pages with trilingual UI and dark/light themes.",
        zh: "开源可复用的日本 47 都道府县「全国行脚」互动地图模板：零构建、零依赖，只需修改一份 data.js 即可直接部署到 GitHub Pages，内置六大区域进度条、三语切换与明暗主题。",
        ja: "日本47都道府県「全国行脚」マップのオープンソーステンプレート。ゼロビルド・依存なしで data.js を編集するだけで GitHub Pages に公開でき、エリア別進捗・三言語・明暗テーマを標準搭載。"
      }
    },
    {
      id: "saigyouji.me",
      featured: false,
      name: "saigyouji.me",
      language: "JavaScript",
      langColor: "#f6c758",
      categories: ["web", "vrchat"],
      stack: ["HTML / CSS / JS", "SVG Map", "GitHub Pages"],
      repoUrl: "https://github.com/Sai-yuyuko/saigyouji.me",
      extraLink: {
        url: "./travel.html",
        label: { en: "Angya Map →", zh: "全国行脚地图 →", ja: "全国行脚マップ →" }
      },
      summary: {
        en: "This very Yuyuko-themed personal homepage & interactive Japan 47-prefecture Nationwide Angya map—zero-build static architecture with Arcaea dual typography, EN/ZH/JA i18n, and custom BGM player.",
        zh: "正是你正在浏览的幽幽子主题个人主页与日本 47 都道府县「全国行脚」互动地图——零构建纯静态架构，集成 Arcaea 双字体、三语切换与自定义 BGM 播放器。",
        ja: "今ご覧いただいている西行寺幽々子テーマの個人サイト＆47都道府県「全国行脚」マップ。ゼロビルド静的構成、Arcaea フォント、三言語切替、独自 BGM プレイヤーを搭載。"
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
