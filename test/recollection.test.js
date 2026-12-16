const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { Window } = require("happy-dom");

const source = fs.readFileSync(require.resolve("../recollection.js"), "utf8");

// Independent frame and timeout queues so background time can pass without rendering.
async function mount(t, { coarse = false, reduced = false, options = {} } = {}) {
  const win = new Window();
  const doc = win.document;
  let time = 0, id = 0, hidden = false;
  const frames = new Map(), timers = new Map();
  const stats = { petals: [], sizes: [], audio: [], prism: 0, complete: 0 };
  Object.defineProperty(doc, "hidden", { get: () => hidden });
  Object.defineProperty(win, "performance", { value: { now: () => time } });
  Object.defineProperty(win.navigator, "hardwareConcurrency", { value: 8 });
  win.matchMedia = query => ({ matches: query.includes("coarse") ? coarse : reduced });
  const noop = () => {};
  const fake = obj => new Proxy(obj, { get: (o, k) => o[k] ?? noop });
  win.AudioContext = class {
    currentTime = 0;
    createGain() { return fake({ gain: fake({}) }); }
    createOscillator() { return fake({ frequency: fake({}) }); }
    async suspend() { stats.audio.push("pause"); }
    async resume() { stats.audio.push("resume"); }
    async close() { stats.audio.push("close"); }
  };
  win.HTMLCanvasElement.prototype.getContext = function () {
    if (this.classList.contains("rec-canvas")) {
      let first;
      return fake({
        clearRect() { first = true; },
        translate(x, y) { if (first) stats.petals.push(y); first = false; }
      });
    }
    for (const key of ["width", "height"]) {
      let size = 0;
      Object.defineProperty(this, key, {
        get: () => size,
        set(value) { size = value; stats.sizes.push(value); }
      });
    }
    return fake({ createRadialGradient: () => fake({}) });
  };
  vm.runInNewContext(source, {
    window: win, document: doc, Math: Object.assign(Object.create(Math), { random: () => 0.5 }),
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    setTimeout(fn, ms) { timers.set(++id, { fn, due: time + ms }); return id; },
    clearTimeout(key) { timers.delete(key); }
  });
  const api = win.SaigyoujiRecollection;
  t.after(() => { api.close(); win.close(); });
  api.open({
    cachedLetter: { paragraphs: ["Example"] }, ...options,
    onKaleidoscopeComplete() { stats.prism++; },
    onComplete() { stats.complete++; }
  });
  await Promise.resolve();
  function advance(ms) {
    const end = time + ms;
    for (;;) {
      const next = [...timers].sort((a, b) => a[1].due - b[1].due)[0];
      if (!next || next[1].due > end) break;
      timers.delete(next[0]);
      time = next[1].due;
      next[1].fn();
    }
    time = end;
    for (const [key, fn] of [...frames]) if (frames.delete(key)) fn(time);
  }
  function hide(value) {
    hidden = value;
    doc.dispatchEvent(new win.Event("visibilitychange"));
  }
  return { api, win, doc, advance, hide, frames, timers, stats };
}

test("PRiSM resizes only on dimension changes and releases after the fade", async t => {
  const { advance, win, doc, stats } = await mount(t);
  advance(50);
  advance(100);
  assert.equal(stats.sizes.length, 2);
  win.innerWidth += 100;
  advance(100);
  assert.equal(stats.sizes.length, 3);
  advance(10050);
  assert.equal(stats.prism, 1);
  assert.ok(doc.querySelector(".rec-kaleido-canvas"));
  advance(960);
  assert.equal(doc.querySelector(".rec-kaleido-canvas"), null);
  assert.deepEqual(stats.sizes.slice(-2), [0, 0]);
});

test("skip fades out without a PRiSM unlock, reduced motion keeps a static mandala", async t => {
  const normal = await mount(t);
  normal.advance(100);
  normal.doc.querySelector(".rec-ctrl-btn").click();
  normal.advance(1000);
  assert.equal(normal.doc.querySelector(".rec-kaleido-canvas"), null);
  assert.equal(normal.stats.prism, 0);
  const reduced = await mount(t, { reduced: true });
  reduced.advance(12000);
  assert.ok(reduced.doc.querySelector(".rec-kaleido-canvas.is-static"));
  assert.equal(reduced.stats.prism, 1);
  assert.equal(reduced.frames.size, 0);
});

test("petals cover equal distance at 60/144 Hz and at the coarse-pointer 30 fps cap", async t => {
  for (const [hz, coarse] of [[60, false], [144, false], [120, true]]) {
    const { advance, stats, api, win } = await mount(t, { coarse });
    for (let i = 0; i < hz; i++) advance(1000 / hz);
    assert.ok(Math.abs(stats.petals.length - (coarse ? 30 : 60)) <= 1);
    assert.ok(Math.abs(stats.petals.at(-1) - (win.innerHeight / 2 + 60 * 0.625)) < 0.01);
    api.close();
  }
});

test("hidden time pauses music, captions, PRiSM and letter timers without replay or leaks", async t => {
  const { advance, hide, doc, stats, frames, timers, api } = await mount(t);
  advance(3800);
  hide(true);
  advance(60000);
  assert.equal(frames.size + timers.size, 0);
  assert.equal(doc.querySelector(".rec-intro-sub").textContent, "");
  assert.equal(stats.prism, 0);
  hide(false);
  advance(110);
  assert.ok(doc.querySelector(".rec-intro-sub").textContent);
  advance(6400);
  assert.equal(stats.prism, 1);
  hide(true);
  advance(30000);
  assert.equal(stats.complete, 0);
  hide(false);
  advance(1000);
  assert.equal(stats.complete, 1);
  hide(true);
  api.close();
  hide(false);
  assert.equal(frames.size + timers.size, 0);
  assert.deepEqual(stats.audio, ["pause", "resume", "pause", "resume", "pause", "close"]);
});

test("letter times out, can retry, and aborts on exit", async t => {
  const signals = [];
  const { advance, doc, api } = await mount(t, { reduced: true, options: {
    cachedLetter: null,
    fetch(url, { signal }) {
      signals.push(signal);
      return new Promise((_, reject) => signal.addEventListener("abort", () => reject(Error("aborted"))));
    }
  } });
  advance(10001);
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(signals[0].aborted);
  doc.querySelector(".rec-letter button").click();
  assert.equal(signals.length, 2);
  api.close();
  assert.ok(signals[1].aborted);
});
