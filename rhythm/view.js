import { CLICKS, COUNT_IN, CLICK_INTERVAL, SAMPLE_START } from "./engine.js";

const copy = {
  zh: {
    sound: "静音", exit: "退出游戏", pause: "暂停", resume: "继续", paused: "已暂停",
    guide: "音符落到判定线时，按下对应键或轻触下方按键。",
    latency: "延迟校准", calibrate: "跟拍校准", trim: "微调",
    total: "总偏移", unset: "未校准", reset: "重置为 0", muted: "已静音，点击开启声音",
    earlier: "← 画面更早", later: "画面更晚 →", bluetooth: "使用蓝牙耳机请先校准。",
    hint: value => (value < 0 ? "画面已提前。" : value > 0 ? "画面已延后。" : "") + "按早了往左调，按晚了往右调。",
    average: n => n ? `平均比节拍${n < 0 ? "早" : "晚"}按了 ${Math.abs(n)} ms。` : "平均按键时间与节拍一致。",
    recommended: "推荐", volume: "音量", reduce: "减少特效", system: "跟随系统", best: "最佳",
    speedText: (speed, time) => `${speed} 倍，下落时间 ${time} 毫秒`,
    trimText: (trim, total) => `微调 ${trim} 毫秒，总偏移 ${total} 毫秒`,
    speed: "音符流速", travel: "下落时间",
    listen: "先听 4 拍，再听着节拍按 8 次。",
    controls: "D F J K · 空格 · 回车 · 轻触下方按键",
    ready: "准备…", early: "偏早", late: "偏晚", exact: "正好", measured: "测得",
    remaining: n => n ? "还需要 " + n + " 拍" : "采样完成",
    report: "校准结果", mean: "平均偏移", median: "中位数", spread: "标准差",
    shaky: "节奏不稳定，请再试一次。",
    few: "有效跟拍不足 8 次，请再试一次。", used: "有效采样",
    apply: "应用", again: "重试", restart: "从预备拍重新开始",
    idle: "没有检测到跟拍，还要继续吗？",
    start: "开始游戏", retry: "再来一次", setup: "返回设置",
    score: "分数", combo: "连击", max: "最大连击", result: "演奏结束",
    audioError: "无法启动音频，请检查浏览器音频权限后重试。",
    unmute: "请先取消静音再校准。"
  },
  en: {
    sound: "Mute", exit: "Exit game", pause: "Pause", resume: "Resume", paused: "Paused",
    guide: "Press the matching key or tap a pad when the note reaches the line.",
    latency: "Latency", calibrate: "Calibrate", trim: "Fine tune",
    total: "Total offset", unset: "Uncalibrated", reset: "Reset to 0", muted: "Muted. Click to unmute",
    earlier: "← Notes earlier", later: "Notes later →", bluetooth: "Using Bluetooth headphones? Calibrate first.",
    hint: value => (value < 0 ? "Notes arrive earlier. " : value > 0 ? "Notes arrive later. " : "") + "Move left if you tap early, right if you tap late.",
    average: n => n ? `You tapped ${Math.abs(n)} ms ${n < 0 ? "early" : "late"} on average.` : "Your taps were on time on average.",
    recommended: "Recommended", volume: "Volume", reduce: "Reduce effects", system: "System setting", best: "Best",
    speedText: (speed, time) => `${speed} times, travel time ${time} milliseconds`,
    trimText: (trim, total) => `Adjustment ${trim} milliseconds, total offset ${total} milliseconds`,
    speed: "Note speed", travel: "Travel time",
    listen: "Listen for 4 beats, then tap with the next 8 beeps.",
    controls: "D F J K · Space · Enter · Tap a pad",
    ready: "Get ready…", early: "Early", late: "Late", exact: "On time", measured: "Measured",
    remaining: n => n ? n + (n === 1 ? " beat left" : " beats left") : "Complete",
    report: "Calibration results", mean: "Mean offset", median: "Median", spread: "Std. deviation",
    shaky: "Your timing varied. Try another round.",
    few: "Try again and tap at least 8 beats.", used: "Samples used",
    apply: "Apply", again: "Retry", restart: "Restart from count-in",
    idle: "No taps detected. Continue?",
    start: "Start game", retry: "Play again", setup: "Back to settings",
    score: "Score", combo: "Combo", max: "Max combo", result: "Track complete",
    audioError: "Audio unavailable. Check browser permissions and try again.",
    unmute: "Unmute to calibrate."
  },
  ja: {
    sound: "ミュート", exit: "ゲームを終了", pause: "一時停止", resume: "再開", paused: "一時停止中",
    guide: "ノーツが判定線に重なったら、対応するキーを押すか、下のボタンをタップ。",
    latency: "遅延補正", calibrate: "タップで測定", trim: "微調整",
    total: "合計補正", unset: "未測定", reset: "0 に戻す", muted: "ミュート中。押すと解除",
    earlier: "← 表示を早く", later: "表示を遅く →", bluetooth: "Bluetooth イヤホンは事前に遅延を測定してください。",
    hint: value => (value < 0 ? "表示を早めました。" : value > 0 ? "表示を遅らせました。" : "") + "押すのが早ければ左へ、遅ければ右へ。",
    average: n => n ? `平均で拍より ${Math.abs(n)} ms ${n < 0 ? "早く" : "遅く"}押しました。` : "平均の入力は拍と一致しました。",
    recommended: "おすすめ", volume: "音量", reduce: "演出を減らす", system: "端末の設定", best: "ベスト",
    speedText: (speed, time) => `${speed} 倍、落下時間 ${time} ミリ秒`,
    trimText: (trim, total) => `微調整 ${trim} ミリ秒、合計補正 ${total} ミリ秒`,
    speed: "ノーツ速度", travel: "落下時間",
    listen: "最初の4拍を聴き、続く8拍の音に合わせてタップ。",
    controls: "D F J K · スペース · Enter · 下のボタン",
    ready: "準備中…", early: "早い", late: "遅い", exact: "ぴったり", measured: "測定値",
    remaining: n => n ? "あと " + n + " 拍" : "測定完了",
    report: "測定結果", mean: "平均のずれ", median: "中央値", spread: "標準偏差",
    shaky: "リズムにばらつきがあります。もう一度お試しください。",
    few: "有効な入力が8拍未満です。もう一度お試しください。", used: "有効な入力",
    apply: "適用", again: "再測定", restart: "予備拍からやり直す",
    idle: "入力がありません。続けますか？",
    start: "スタート", retry: "もう一度", setup: "設定に戻る",
    score: "スコア", combo: "コンボ", max: "最大コンボ", result: "演奏終了",
    audioError: "音声を開始できません。ブラウザの音声設定をご確認ください。",
    unmute: "ミュートを解除してから測定してください。"
  }
};

export const keys = ["D", "F", "J", "K"];
export const speedRange = { min: 0.5, max: 3, step: 0.1 };
export const trimStep = 5;

// At 1×, notes take three beats to travel from the top to the judgement line.
export function fallSeconds(bpm, speed) {
  return (3 * 60 / bpm) / speed;
}

export function createSpeedPreview(note, bpm, signal) {
  let animation;
  function stop() {
    animation?.cancel();
    animation = null;
  }
  signal.addEventListener("abort", stop);
  return (speed, active) => {
    // The static version marks how far the note would travel in 300 ms.
    note.style.transform = "translateY(" + (30 / fallSeconds(bpm, speed)) + "%)";
    if (!active || !note.animate) return stop();
    if (!animation) {
      animation = note.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }],
        { duration: 1000 * fallSeconds(bpm, 1), iterations: Infinity, easing: "linear" }
      );
    }
    // Change rate in place so dragging the slider never restarts the fall.
    animation.playbackRate = speed;
  };
}

const svg = path => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;

export function createDialog(lang, chart) {
  const c = copy[lang] || copy.en;
  const dialog = document.createElement("dialog");
  dialog.className = "rhythm";
  dialog.setAttribute("aria-labelledby", "rhythm-title");
  dialog.innerHTML = `
    <header>
      ${svg("M2 10v4m5-9v14m5-17v20m5-15v10m5-7v4")}
      <strong id="rhythm-title"></strong>
      <button id="pause" title="${c.pause}" aria-label="${c.pause}" hidden>${svg("M8 5v14m8-14v14")}</button>
      <button id="sound" title="${c.sound}" aria-label="${c.sound}" aria-pressed="false">
        ${svg("M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8m3-11q6 7 0 14")}
        ${svg("M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6")}
      </button>
      <button id="exit" title="${c.exit}" aria-label="${c.exit} (Esc)">Esc ${svg("M6 6l12 12M18 6 6 18")}</button>
    </header>
    <section id="menu">
      <div class="moon-art">
        <span>${chart.bpm} BPM &nbsp; / &nbsp; 0:${chart.duration}</span>
      </div>
      <div class="key-guide">${keys.map(k => `<kbd>${k}</kbd>`).join("")}</div>
      <p>${c.guide}</p>
      <div class="settings">
        <div class="speed-row">
          <div class="speed-controls">
            <label for="speed" class="speed-label">
              <strong>${c.speed}</strong><output id="speed-value" for="speed"></output>
            </label>
            <input id="speed" type="range" aria-label="${c.speed}" min="${speedRange.min}" max="${speedRange.max}" step="${speedRange.step}" value="1">
            <small><span>${speedRange.min}×</span><span id="travel-time"></span><span>${speedRange.max.toFixed(1)}×</span></small>
          </div>
          <span class="speed-preview" aria-hidden="true"><span class="preview-note"></span></span>
        </div>
        <div class="offset-row">
          <strong>${c.total} <output id="offset" for="trim"></output></strong>
          <button id="calibrate"><span id="recommend" title="${c.recommended}"><span class="sr-only">${c.recommended} </span></span>${c.calibrate}</button>
        </div>
        <small id="breakdown"></small>
        <input id="trim" type="range" min="-200" max="200" step="${trimStep}" value="0"
               aria-label="${c.trim}" aria-describedby="trim-direction trim-hint">
        <small id="trim-direction"><span>${c.earlier}</span><span>${c.later}</span></small>
        <p id="trim-hint"></p>
        <div class="offset-help">
          <span>${c.bluetooth}</span>
          <button id="reset-offset">${c.reset}</button>
        </div>
        <div class="preferences">
          <label for="volume">${c.volume} <output id="volume-level" for="volume"></output></label>
          <input id="volume" type="range" min="0" max="100" step="1" aria-label="${c.volume}">
          <label class="effects-label">
            <input id="reduce" type="checkbox" role="switch">
            <span>${c.reduce}<small id="system-motion" hidden>${c.system}</small></span>
          </label>
        </div>
      </div>
      <p id="notice" role="status"></p>
      <p id="record" hidden></p>
      <button class="main-action" id="start" autofocus>${svg("M7 4l12 8-12 8z")} ${c.start}</button>
    </section>
    <section id="stage" hidden>
      <div id="hud">
        <span>${c.score} <b id="score"></b></span>
        <strong id="grade"></strong>
        <span>${c.combo} <b id="combo"></b></span>
      </div>
      <div id="progress"><div></div></div>
      <div class="field">
        <canvas aria-label="${c.guide}"></canvas>
        <div id="listen" tabindex="-1" aria-label="${c.latency}" hidden>
          <div class="listen-guide">
            <strong>${c.latency}</strong>
            <p>${c.listen}</p>
            <small>${c.controls}</small>
          </div>
          <div class="beat-orbit" aria-hidden="true"><div class="beat-moon"></div></div>
          <div class="beat-feedback">
            <strong id="samples" role="status"></strong>
            <div class="beat-dots" aria-hidden="true">${"<i></i>".repeat(CLICKS)}</div>
            <span id="timing"></span>
          </div>
        </div>
      </div>
      <div class="pads">${keys.map(k => `<button>${k}</button>`).join("")}</div>
      <div id="cover" hidden>
        <strong role="status"></strong>
        <button id="resume" class="main-action">${c.resume}</button>
      </div>
    </section>
    <section id="cal-result" hidden>
      <div class="moon-art"><span>${c.report}</span></div>
      <div id="cal-metrics" class="counts">
        <span>${c.mean}<b id="cal-mean"></b></span>
        <span>${c.median}<b id="cal-median"></b></span>
        <span>${c.spread}<b id="cal-spread"></b></span>
      </div>
      <p id="cal-used"></p>
      <strong id="cal-message" role="status"></strong>
      <button id="apply" class="main-action"></button>
      <button id="measure"></button>
      <button id="back">${c.setup}</button>
    </section>
    <section id="results" hidden>
      <div class="moon-art"><span>${c.result}</span><i id="results-shard" class="results-shard" aria-hidden="true" hidden></i></div>
      <div class="totals">
        <span>${c.score}<b id="total"></b></span>
        <span>${c.max}<b id="best"></b></span>
      </div>
      <div class="counts">${["Perfect", "Good", "Miss"].map(g => `<span data-grade="${g}">${g}<b id="${g}"></b></span>`).join("")}</div>
      <button class="main-action" id="retry">${c.retry}</button>
      <button id="setup">${c.setup}</button>
      <button id="fate-choice" class="fate-choice" hidden></button>
    </section>`;
  dialog.querySelector("#rhythm-title").textContent = chart.title;
  return { dialog, c };
}

export function createCalibrationView(dialog, c) {
  const find = selector => dialog.querySelector(selector);
  const moon = find(".beat-moon");
  const samples = find("#samples");
  const timing = find("#timing");
  const dots = [...dialog.querySelectorAll(".beat-dots i")];
  let lastStep;

  function frame(time) {
    // Derive both size and count-in from the same time used to schedule the beeps.
    const beat = Math.floor((time + 1e-9) / CLICK_INTERVAL);
    if (dialog.dataset.reduced !== "true") {
      const age = time - beat * CLICK_INTERVAL;
      const pulse = time < 0 ? 0 : Math.max(0, 1 - age / 0.36);
      moon.style.transform = "scale(" + (1 + 0.13 * pulse * pulse) + ")";
    }
    const step = time < SAMPLE_START ? beat : COUNT_IN;
    if (step === lastStep) return;
    lastStep = step;
    const ready = step < COUNT_IN;
    samples.textContent = ready ? c.ready : c.remaining(CLICKS);
    timing.textContent = "";
    dots.forEach((dot, i) => {
      dot.hidden = ready && i >= COUNT_IN;
      dot.dataset.timing = ready && i <= step ? "ready" : "";
    });
  }

  function hit({ delta }, accepted) {
    const kind = value => value < 0 ? "early" : value > 0 ? "late" : "exact";
    dots.forEach((dot, i) => {
      dot.dataset.timing = i < accepted.length ? kind(accepted[i]) : "";
    });
    samples.textContent = c.remaining(Math.max(0, CLICKS - accepted.length));
    timing.dataset.timing = kind(delta);
    timing.textContent = c[kind(delta)] + " " + Math.abs(delta) + " ms";
  }

  function review(result, ms) {
    const stable = result?.stable;
    find("#cal-metrics").hidden = find("#cal-used").hidden = !stable;
    if (stable) {
      find("#cal-mean").textContent = ms(result.mean);
      find("#cal-median").textContent = ms(result.median);
      find("#cal-spread").textContent = result.spread + " ms";
      find("#cal-used").textContent = c.used + " " + result.used + " / " + result.total;
    }
    find("#cal-message").textContent = !result ? c.idle : stable ? c.average(result.mean) : result.insufficient ? c.few : c.shaky;
    find("#apply").hidden = !stable;
    if (stable) find("#apply").textContent = c.apply + " " + ms(result.median);
    find("#measure").textContent = result ? c.again : c.restart;
    find("#measure").classList.toggle("main-action", !stable);
  }

  return { frame, hit, review };
}

export function createRenderer(canvas, chart, signal) {
  const pen = canvas.getContext("2d");
  const style = getComputedStyle(canvas);
  const colors = ["--sakura", "--cerulean", "--border", "--text-primary"].map(name => style.getPropertyValue(name));
  const [pink, blue, border, line] = colors;
  const beat = 60 / chart.bpm;
  let width, height;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  signal.addEventListener("abort", () => observer.disconnect());

  return (run, time, speed) => {
    const fall = fallSeconds(chart.bpm, speed);
    if (!width || !height) resize();
    const laneWidth = width / 4;
    const target = height * 0.89;
    const y = t => target * (1 - (t - time) / fall);
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = border;
    for (let i = 1; i < 4; i++) pen.fillRect(i * laneWidth, 0, 1, height);
    for (let i = Math.ceil(time / beat); i * beat <= time + fall; i++) {
      pen.fillRect(0, y(i * beat), width, 1);
    }
    pen.fillStyle = line;
    pen.fillRect(0, target - 1, width, 2);
    for (let i = run.first; i < chart.notes.length; i++) {
      const { t, lane } = chart.notes[i];
      const top = y(t) - 6;
      if (top < -12) break;
      if (run.judged.has(i)) continue;
      pen.fillStyle = lane === 0 || lane === 3 ? pink : blue;
      pen.beginPath();
      pen.roundRect((lane + 0.08) * laneWidth, top, laneWidth * 0.84, 12, 5);
      pen.fill();
    }
  };
}
