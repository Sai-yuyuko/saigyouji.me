import { createRun, createCalibration, validateChart } from "./engine.js";
import { schedule } from "./music.js";
import { createDialog, createRenderer, createCalibrationView, createSpeedPreview, fallSeconds, keys, speedRange, trimStep } from "./view.js";

const storageKey = "saigyouji-rhythm-latency";
const recordKey = "saigyouji-rhythm-best";
const defaultVolume = 20;
// Leave headroom for overlapping notes and percussion at the top of the slider.
const outputGain = percent => 0.85 * (percent / 100);
const ms = value => `${value > 0 ? "+" : ""}${value} ms`;
const totalOffset = settings => (settings.base ?? 0) + settings.trim;

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function saveLocal(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* Session only. */ }
}

export function normalizeSettings({ base, trim, speed, volume, reduce }) {
  const validSpeed = Number.isFinite(speed) && speed >= speedRange.min && speed <= speedRange.max;
  return {
    base: Number.isInteger(base) && Math.abs(base) <= 450 ? base : null,
    trim: Number.isInteger(trim) && Math.abs(trim) <= 200 ? Math.round(trim / trimStep) * trimStep : 0,
    speed: validSpeed ? Number(speed.toFixed(1)) : 1,
    volume: Number.isInteger(volume) && volume >= 0 && volume <= 100 ? volume : defaultVolume,
    reduce: reduce === true
  };
}

export function bestRecord(previous, stats) {
  return {
    score: Math.max(previous?.score ?? 0, stats.score),
    maxCombo: Math.max(previous?.maxCombo ?? 0, stats.maxCombo)
  };
}

function loadStyle(base) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("game.css", base);
  const ready = new Promise((resolve, reject) => {
    link.onload = resolve;
    link.onerror = () => reject(new Error("Cannot load rhythm/game.css"));
  });
  document.head.append(link);
  return { link, ready };
}

export async function openGame(lang, signal, restoreFocus, base, bundledChart) {
  const { link, ready } = loadStyle(base);
  try {
    const [chart] = await Promise.all([
      bundledChart ?? fetch(new URL("chart.json", base), { signal }).then(res => {
        if (!res.ok) throw new Error("Chart unavailable");
        return res.json();
      }),
      ready
    ]);
    signal.throwIfAborted();
    validateChart(chart);
    mount(chart, lang, () => {
      link.remove();
      restoreFocus();
    });
  } catch (error) {
    link.remove();
    throw error;
  }
}

function mount(chart, lang, onExit) {
  const { dialog, c } = createDialog(lang, chart);
  const find = selector => dialog.querySelector(selector);
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const settings = normalizeSettings(readLocal(storageKey) ?? {});
  let record = readLocal(recordKey);
  if (!Number.isInteger(record?.score) || !Number.isInteger(record?.maxCombo) ||
      record.score < 0 || record.score > chart.notes.length * 1000 ||
      record.maxCombo < 0 || record.maxCombo > chart.notes.length) record = null;
  const pads = [...dialog.querySelectorAll(".pads button")];
  const canvas = find("canvas");
  const progress = find("#progress div");
  const gradeLabel = find("#grade");
  const bgm = document.querySelector("#bgm-toggle.is-playing");
  let muted = settings.volume === 0;
  let ctx, gain, frame, startAt, offset, run, calibration;
  let report;
  const litUntil = new Map();
  let phase = "menu";
  let gradeUntil = 0;
  let autoResume = false;

  document.body.append(dialog);
  try {
    dialog.showModal();
  } catch (error) {
    dialog.remove();
    throw error;
  }
  if (bgm) bgm.click();
  const render = createRenderer(canvas, chart, signal);
  const calibrationView = createCalibrationView(dialog, c);
  const preview = createSpeedPreview(find(".preview-note"), chart.bpm, signal);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const petals = document.getElementById("sakura-canvas");
  const petalsHidden = petals?.hidden;
  signal.addEventListener("abort", () => { if (petals) petals.hidden = petalsHidden; });

  function syncPreview() {
    preview(settings.speed, phase === "menu" && !document.hidden && dialog.dataset.reduced !== "true");
  }

  function syncEffects() {
    const reduced = motion.matches || settings.reduce;
    dialog.dataset.reduced = String(reduced);
    find("#reduce").checked = reduced;
    find("#reduce").disabled = motion.matches;
    find("#system-motion").hidden = !motion.matches;
    if (petals) petals.hidden = reduced || petalsHidden;
    syncPreview();
  }
  motion.addEventListener("change", syncEffects, { signal });

  function syncSound() {
    const level = muted ? 0 : settings.volume;
    find("#sound").setAttribute("aria-pressed", String(muted));
    find("#sound").title = muted ? c.muted : c.sound;
    find("#volume").value = level;
    find("#volume").setAttribute("aria-valuetext", level + "%");
    find("#volume-level").textContent = level + "%";
    if (gain) gain.gain.setTargetAtTime(outputGain(level), ctx.currentTime, 0.01);
  }

  let fateTimer1 = null;
  let fateTimer2 = null;
  let fateSwapTimer = null;

  function hasSecret(id) {
    return Boolean(window.SaigyoujiAchievements &&
      typeof window.SaigyoujiAchievements.isUnlocked === "function" &&
      window.SaigyoujiAchievements.isUnlocked(id));
  }

  function resetFateChoice() {
    for (const timer of [fateTimer1, fateTimer2, fateSwapTimer]) {
      if (timer) clearTimeout(timer);
    }
    fateTimer1 = fateTimer2 = fateSwapTimer = null;
    const shard = find("#results-shard");
    if (shard) shard.hidden = true;
    const btn = find("#fate-choice");
    if (btn) {
      btn.hidden = true;
      btn.disabled = false;
      btn.textContent = "";
      delete btn.dataset.choice;
      btn.classList.remove("is-visible", "is-moment", "is-eternity");
    }
  }

  function show(section, focus) {
    if (section !== "results") resetFateChoice();
    for (const el of dialog.querySelectorAll("section")) el.hidden = el.id !== section;
    dialog.dataset.stage = String(section === "stage");
    dialog.scrollTop = 0;
    find("#pause").hidden = section !== "stage";
    syncPreview();
    find(focus).focus({ preventScroll: true });
  }

  function updateSettings(save) {
    const multiplier = settings.speed.toFixed(1) + "×";
    const travelMs = Math.round(fallSeconds(chart.bpm, settings.speed) * 1000);
    find("#speed").value = settings.speed;
    find("#speed").setAttribute("aria-valuetext", c.speedText(settings.speed.toFixed(1), travelMs));
    find("#speed-value").textContent = multiplier;
    find("#travel-time").textContent = c.travel + " " + travelMs + " ms";
    const unset = settings.base === null && settings.trim === 0;
    find("#recommend").hidden = settings.base !== null;
    find("#offset").textContent = unset ? c.unset : ms(totalOffset(settings));
    const source = settings.base === null ? c.unset + " · " : c.measured + " " + ms(settings.base) + " + ";
    find("#breakdown").textContent = unset ? "" : source + c.trim + " " + settings.trim + " ms";
    find("#trim").value = settings.trim;
    find("#trim").setAttribute("aria-valuetext", c.trimText(settings.trim, totalOffset(settings)));
    find("#trim-hint").textContent = c.hint(settings.trim);
    find("#reset-offset").disabled = unset;
    if (save) saveLocal(storageKey, settings);
  }

  function menu(message = "") {
    phase = "menu";
    find("#notice").textContent = message;
    find("#record").hidden = !record;
    if (record) find("#record").textContent = c.best + " " + record.score.toLocaleString() + " · Max Combo " + record.maxCombo;
    updateSettings(false);
    show("menu", "#start");
  }

  function stop() {
    cancelAnimationFrame(frame);
    for (const button of litUntil.keys()) button.classList.remove("is-lit");
    litUntil.clear();
    if (ctx) ctx.close().catch(() => {});
    ctx = gain = null;
    autoResume = false;
  }

  function dispatchAchievement(event, payload = {}) {
    window.dispatchEvent(new CustomEvent("saigyouji:achievement", {
      detail: { event, payload }
    }));
  }

  function exit() {
    resetFateChoice();
    lifetime.abort();
    stop();
    dialog.close();
    dialog.remove();
    dispatchAchievement("game_exit");
    if (bgm && !bgm.classList.contains("is-playing")) bgm.click();
    onExit();
  }

  function finish() {
    stop();
    if (calibration) {
      phase = "review";
      report = calibration.result();
      calibrationView.review(report, ms);
      show("cal-result", report?.stable ? "#apply" : "#measure");
      return;
    }
    phase = "results";
    const { stats } = run;
    record = bestRecord(record, stats);
    saveLocal(recordKey, record);
    dispatchAchievement("game_complete", {
      perfect: stats.Perfect,
      good: stats.Good,
      miss: stats.Miss,
      total: chart.notes.length,
      lastNoteGrade: run.lastNoteGrade,
      season: document.documentElement?.getAttribute("data-season") || null
    });
    find("#total").textContent = stats.score.toLocaleString();
    find("#best").textContent = stats.maxCombo;
    for (const grade of ["Perfect", "Good", "Miss"]) find("#" + grade).textContent = stats[grade];
    resetFateChoice();
    show("results", "#retry");
    if (hasSecret("testify")) {
      const shard = find("#results-shard");
      if (shard && !hasSecret("last_eternity")) shard.hidden = false;
      const canEternity = hasSecret("last_moment") &&
        stats.score === 0 && stats.Perfect === 0 && stats.Good === 0 && stats.Miss === chart.notes.length;
      fateTimer1 = setTimeout(() => {
        fateTimer1 = null;
        if (phase !== "results") return;
        const btn = find("#fate-choice");
        if (!btn) return;
        btn.textContent = "Refuse Fate";
        btn.dataset.choice = "moment";
        btn.classList.remove("is-eternity");
        btn.classList.add("is-moment");
        btn.hidden = false;
        requestAnimationFrame(() => btn.classList.add("is-visible"));

        if (canEternity) {
          fateTimer2 = setTimeout(() => {
            fateTimer2 = null;
            if (phase !== "results" || btn.disabled || btn.hidden) return;
            btn.classList.remove("is-visible");
            fateSwapTimer = setTimeout(() => {
              fateSwapTimer = null;
              if (phase !== "results" || btn.disabled || btn.hidden) return;
              btn.textContent = "Accept Arcaea";
              btn.dataset.choice = "eternity";
              btn.classList.remove("is-moment");
              btn.classList.add("is-eternity");
              requestAnimationFrame(() => btn.classList.add("is-visible"));
            }, 400);
            if (fateSwapTimer && typeof fateSwapTimer.unref === "function") fateSwapTimer.unref();
          }, 10000);
          if (fateTimer2 && typeof fateTimer2.unref === "function") fateTimer2.unref();
        }
      }, 5000);
      if (fateTimer1 && typeof fateTimer1.unref === "function") fateTimer1.unref();
    }
  }

  function displayGrade(grade, time) {
    if (!grade) return;
    gradeUntil = time + 0.38;
    gradeLabel.dataset.grade = grade;
    gradeLabel.textContent = grade;
    find("#score").textContent = run.stats.score.toLocaleString();
    find("#combo").textContent = run.stats.combo;
  }

  // The input handler and renderer sample exactly the same clock, including pre-roll.
  const songTime = () => ctx.currentTime - startAt - offset;

  function tick() {
    const time = songTime();
    for (const [button, until] of litUntil) {
      if (ctx.currentTime >= until) {
        button.classList.remove("is-lit");
        litUntil.delete(button);
      }
    }
    if (calibration) {
      if (time >= calibration.end) return finish();
      calibrationView.frame(time);
    } else {
      displayGrade(run.advance(time), time);
      if (time > gradeUntil && gradeLabel.textContent) gradeLabel.textContent = "";
      render(run, time, settings.speed);
      progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, time / chart.duration)) + ")";
      if (time >= chart.duration && ctx.currentTime - startAt >= chart.duration) return finish();
    }
    frame = requestAnimationFrame(tick);
  }

  function tap(lane) {
    if (phase !== "active") return;
    const time = songTime();
    if (dialog.dataset.reduced !== "true") {
      for (const button of lane < 0 ? pads : [pads[lane]]) {
        button.classList.add("is-lit");
        litUntil.set(button, ctx.currentTime + 0.1);
      }
    }
    if (calibration) {
      const sample = calibration.tap(time);
      if (sample) {
        calibrationView.frame(time);
        calibrationView.hit(sample, calibration.samples);
      }
    } else {
      displayGrade(run.hit(lane, time), time);
    }
  }

  async function begin(calibrate) {
    if (!["menu", "results", "review", "paused"].includes(phase)) return;
    if (calibrate && muted) return menu(c.unmute);
    phase = "starting";
    report = null;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      await ctx.resume();
      if (signal.aborted) return;
      gain = ctx.createGain();
      gain.gain.value = muted ? 0 : outputGain(settings.volume);
      gain.connect(ctx.destination);
      offset = calibrate ? 0 : totalOffset(settings) / 1000;
      calibration = calibrate ? createCalibration() : null;
      run = calibrate ? null : createRun(chart.notes);
      startAt = ctx.currentTime + 0.75;
      schedule(ctx, gain, startAt, calibrate ? null : chart);
      find("#listen").hidden = !calibrate;
      find("#hud").hidden = find("#progress").hidden = canvas.hidden = calibrate;
      find("#cover").hidden = true;
      find("#pause").disabled = false;
      find("#score").textContent = find("#combo").textContent = "0";
      gradeLabel.textContent = "";
      find(".pads").inert = false;
      show("stage", calibrate ? "#listen" : "#pause");
      phase = "active";
      if (!calibrate) dispatchAchievement("game_start");
      if (document.hidden) pause(true);
      else tick();
    } catch {
      if (signal.aborted) return;
      stop();
      menu(c.audioError);
    }
  }

  function pause(automatic) {
    if (phase !== "active" && phase !== "countdown") return;
    cancelAnimationFrame(frame);
    phase = "paused";
    autoResume = automatic;
    ctx.suspend().catch(() => {});
    find(".pads").inert = true;
    find("#pause").disabled = true;
    find("#cover").hidden = false;
    find("#cover strong").textContent = c.paused;
    find("#resume").textContent = calibration ? c.restart : c.resume;
    find("#resume").hidden = false;
    find("#resume").focus();
  }

  function countdown() {
    if (phase !== "paused") return;
    if (calibration) {
      stop();
      return begin(true);
    }
    phase = "countdown";
    autoResume = false;
    find("#resume").hidden = true;
    // Only the countdown uses wall time. The audio clock stays frozen throughout.
    const deadline = performance.now() + 3000;
    const step = async () => {
      const left = Math.ceil((deadline - performance.now()) / 1000);
      if (left > 0) {
        const label = find("#cover strong");
        if (label.textContent !== String(left)) label.textContent = left;
        frame = requestAnimationFrame(step);
        return;
      }
      try {
        await ctx.resume();
        if (signal.aborted || phase !== "countdown") return;
        phase = "active";
        find(".pads").inert = false;
        find("#cover").hidden = true;
        find("#pause").disabled = false;
        find("#pause").focus();
        tick();
      } catch {
        if (!signal.aborted) pause(false);
      }
    };
    step();
  }

  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    exit();
  }, { signal });
  find("#exit").onclick = exit;
  find("#speed").oninput = event => {
    settings.speed = Number(event.target.value);
    syncPreview();
    updateSettings(true);
  };
  find("#trim").oninput = event => {
    settings.trim = Number(event.target.value);
    updateSettings(true);
  };
  find("#reset-offset").onclick = () => {
    settings.base = null;
    settings.trim = 0;
    updateSettings(true);
    find("#trim").focus();
  };
  find("#reduce").onchange = event => {
    settings.reduce = event.target.checked;
    syncEffects();
    saveLocal(storageKey, settings);
  };
  find("#volume").oninput = event => {
    settings.volume = Number(event.target.value);
    muted = settings.volume === 0;
    syncSound();
    if (!muted) find("#notice").textContent = "";
    saveLocal(storageKey, settings);
  };
  find("#sound").onclick = () => {
    muted = !muted;
    if (!muted && !settings.volume) {
      settings.volume = defaultVolume;
      saveLocal(storageKey, settings);
    }
    syncSound();
    if (muted && calibration && ctx && phase !== "starting") {
      stop();
      menu(c.unmute);
    } else if (!muted && phase === "menu") find("#notice").textContent = "";
  };
  find("#calibrate").onclick = () => begin(true);
  find("#apply").onclick = () => {
    if (phase !== "review" || !report?.stable) return;
    settings.base = report.median;
    settings.trim = 0;
    updateSettings(true);
    menu();
  };
  find("#measure").onclick = () => begin(true);
  find("#back").onclick = () => menu();
  find("#start").onclick = find("#retry").onclick = () => begin(false);
  find("#setup").onclick = () => menu();
  find("#fate-choice").onclick = () => {
    const btn = find("#fate-choice");
    const choice = btn && btn.dataset.choice;
    resetFateChoice();
    if (choice === "moment") dispatchAchievement("refuse_fate");
    else if (choice === "eternity") dispatchAchievement("accept_arcaea");
  };
  find("#pause").onclick = () => pause(false);
  find("#resume").onclick = countdown;
  document.addEventListener("visibilitychange", () => {
    syncPreview();
    if (document.hidden) pause(true);
    else if (autoResume) countdown();
  }, { signal });
  window.addEventListener("keydown", event => {
    if (event.code === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      exit();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    const lane = keys.findIndex(key => event.code === "Key" + key);
    const calibrationKey = calibration && ["Space", "Enter", "NumpadEnter"].includes(event.code);
    // A key held through the last beep must not activate the newly focused Apply button.
    if (calibrationKey && event.repeat) {
      event.preventDefault();
      return;
    }
    if (phase !== "active" || (lane < 0 && !calibrationKey)) return;
    if (calibrationKey && event.target.closest?.("header button")) return;
    event.preventDefault();
    if (!event.repeat) tap(lane);
  }, { capture: true, signal });
  pads.forEach((pad, lane) => {
    pad.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      event.preventDefault();
      tap(lane);
    }, { signal });
    // Keyboard and assistive activation don't fire pointerdown.
    pad.onclick = event => { if (event.detail === 0) tap(lane); };
  });
  syncSound();
  syncEffects();
  menu();
}
