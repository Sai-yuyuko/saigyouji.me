const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const chart = require("../rhythm/chart.json");
const { fallSeconds, speedRange, createSpeedPreview } = require("../rhythm/view.js");
const { normalizeSettings, bestRecord } = require("../rhythm/game.js");
const { validateChart, createRun, judge, createCalibration, CLICK_INTERVAL, COUNT_IN, CLICKS, MAX_BEATS, SAMPLE_END } = require("../rhythm/engine.js");
const { schedule } = require("../rhythm/music.js");

test("note speed scales the three-beat travel time inversely", () => {
  const normal = 3 * 60 / chart.bpm;
  assert.equal(fallSeconds(chart.bpm, 1), normal);
  assert.equal(fallSeconds(chart.bpm, speedRange.min), normal * 2);
  assert.equal(fallSeconds(chart.bpm, 1.5), normal / 1.5);
  assert.equal(fallSeconds(chart.bpm, speedRange.max), normal / 3);
});

test("live preview changes speed without restarting and stops when hidden or reduced", () => {
  const controller = new AbortController();
  const animations = [];
  const note = {
    style: {},
    animate(_, options) {
      const animation = { ...options, cancel() { this.cancelled = true; } };
      animations.push(animation);
      return animation;
    }
  };
  const preview = createSpeedPreview(note, chart.bpm, controller.signal);
  preview(1, false);
  assert.equal(animations.length, 0);
  const initialPosition = note.style.transform;
  preview(1, true);
  preview(1.5, true);
  assert.equal(animations.length, 1);
  assert.equal(animations[0].duration / animations[0].playbackRate, 937.5);
  preview(1.5, false);
  assert.notEqual(note.style.transform, initialPosition);
  assert.ok(animations[0].cancelled);
  preview(2, true);
  controller.abort();
  assert.ok(animations[1].cancelled);
});

test("legacy latency settings keep measured timing and snap trim to five milliseconds", () => {
  const settings = normalizeSettings({ base: -17, trim: 12, speed: 1.5 });
  assert.deepEqual(settings, { base: -17, trim: 10, speed: 1.5, volume: 20, reduce: false });
  assert.deepEqual(normalizeSettings({ volume: 0, reduce: true }),
    { base: null, trim: 0, speed: 1, volume: 0, reduce: true });
  assert.equal(normalizeSettings({ volume: 150 }).volume, 20);
});

test("best score and longest combo are independent personal records", () => {
  const first = bestRecord(null, { score: 1000, maxCombo: 2 });
  const second = bestRecord(first, { score: 2000, maxCombo: 1 });
  assert.deepEqual(second, { score: 2000, maxCombo: 2 });
  assert.deepEqual(bestRecord(second, { score: 1500, maxCombo: 3 }), { score: 2000, maxCombo: 3 });
});

test("file preview loads the same chart as a classic script without fetch or module imports", async () => {
  const source = fs.readFileSync(require.resolve("../rhythm/local.js"), "utf8");
  const controller = new AbortController();
  let removed = false;
  const document = {
    currentScript: {},
    createElement(name) {
      assert.equal(name, "link");
      return { remove() { removed = true; } };
    },
    head: {
      append(link) {
        assert.equal(String(link.href), "file:///E:/Myweb/rhythm/game.css");
        // Simulate exiting as the stylesheet loads, before the game needs a canvas.
        controller.abort();
        link.onload();
      }
    }
  };
  vm.runInNewContext(source, { document, URL });
  const game = document.currentScript.game;
  assert.deepEqual(JSON.parse(JSON.stringify(game.chart)), chart, "Rebuild rhythm/local.js per local-entry.js");
  await assert.rejects(
    game.openGame("zh", controller.signal, () => {}, new URL("file:///E:/Myweb/rhythm/"), game.chart),
    { name: "AbortError" }
  );
  assert.ok(removed);
});

test("judgement includes both edges of each window", () => {
  for (const sign of [1, -1]) {
    assert.equal(judge(0), "Perfect");
    assert.equal(judge(sign * 0.050), "Perfect");
    assert.equal(judge(sign * 0.05001), "Good");
    assert.equal(judge(sign * 0.110), "Good");
    assert.equal(judge(sign * 0.11001), "Miss");
  }
  const run = createRun([{ t: 23, lane: 1 }, { t: 24, lane: 0 }]);
  assert.equal(run.hit(1, 23.05), "Perfect");
  assert.equal(run.hit(0, 24.11), "Good");
});

test("nearest pending note in the pressed lane wins exactly once", () => {
  const run = createRun([{ t: 1, lane: 0 }, { t: 1.06, lane: 1 }, { t: 1.09, lane: 0 }]);
  assert.equal(run.hit(3, 1), undefined);
  assert.equal(run.hit(0, 1.06), "Perfect");
  assert.ok(run.judged.has(2));
  assert.equal(run.hit(0, 1.08), "Good");
  assert.equal(run.hit(0, 1.09), undefined);
  assert.equal(run.hit(1, 1.09), "Perfect");
  assert.equal(run.advance(10), undefined);
  assert.equal(run.stats.score, 2500);
  assert.equal(run.stats.combo, 3);
});

test("late frames expire skipped notes before a hit and preserve max combo", () => {
  const run = createRun(chart.notes.slice(0, 6));
  const [a, b, , , e] = chart.notes;
  run.hit(a.lane, a.t);
  run.hit(b.lane, b.t + 0.09);
  run.hit(e.lane, e.t);
  assert.deepEqual(run.stats, { Perfect: 2, Good: 1, Miss: 2, combo: 1, maxCombo: 2, score: 2500 });
  assert.equal(run.advance(30), "Miss");
  assert.equal(run.stats.combo, 0);
  assert.equal(run.stats.Miss, 3);
  assert.equal(run.advance(40), undefined);
});

test("fixed chart is valid, on the eighth-note grid, and replayable", () => {
  validateChart(chart);
  assert.equal(chart.duration, 30);
  assert.equal(chart.duration * chart.bpm / 60, 64);
  const run = createRun(chart.notes);
  for (const { t, lane } of chart.notes) {
    assert.ok(Number.isInteger(t * chart.bpm / 30));
    assert.equal(run.hit(lane, t), "Perfect");
  }
  assert.equal(run.stats.score, chart.notes.length * 1000);
  assert.equal(run.stats.maxCombo, chart.notes.length);
  assert.equal(createRun(chart.notes).first, 0);
});

test("invalid chart times, order and lanes are rejected", () => {
  const note = { t: 1, lane: 0 };
  for (const change of [{ t: 0.2 }, { t: 1 }, { t: 30 }, { t: NaN }, { lane: -1 }, { lane: 4 }, { lane: 1.5 }]) {
    assert.throws(() => validateChart({ ...chart, notes: [note, { t: 2, lane: 1, ...change }] }));
  }
  assert.throws(() => validateChart({ ...chart, notes: [] }));
});

test("calibration schedules a four-beat count-in and spare clicks up to the idle limit", () => {
  const clicks = [];
  const param = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
  const connect = target => target;
  const ctx = {
    createGain: () => ({ gain: param, connect }),
    createOscillator: () => ({ frequency: param, connect, start: t => clicks.push(t), stop() {} })
  };
  schedule(ctx, {}, 0.75, null);
  assert.deepEqual(clicks, Array.from({ length: 4 + MAX_BEATS }, (_, i) => 0.75 + i * 0.6));
  assert.ok(Math.abs(SAMPLE_END + 0.75 - 15) < 0.05);
});

const sampleAt = i => (i + COUNT_IN) * CLICK_INTERVAL;

test("count-in and duplicate taps never count, early and Bluetooth taps match the correct beat", () => {
  for (const delta of [-120, 0, 300, 400]) {
    const cal = createCalibration();
    for (let i = 0; i < 4; i++) cal.tap(i * CLICK_INTERVAL + delta / 1000);
    assert.equal(cal.samples.length, 0);
    assert.equal(cal.result(), null);
    for (let i = 0; i < CLICKS; i++) {
      const time = sampleAt(i) + delta / 1000;
      assert.deepEqual(cal.tap(time), { beat: i, delta });
      assert.equal(cal.tap(time + 0.005), undefined);
    }
    assert.equal(cal.samples.length, 8);
    assert.ok(cal.end < sampleAt(8));
    assert.equal(cal.result().median, delta);
    assert.ok(cal.result().stable);
  }
});

test("missed beats can be made up until the idle limit", () => {
  const cal = createCalibration();
  assert.equal(cal.tap(sampleAt(1)).beat, 1);
  assert.equal(cal.tap(sampleAt(6)).beat, 6);
  assert.equal(cal.samples.length, 2);
  assert.equal(cal.result().insufficient, true);
  assert.equal(cal.end, SAMPLE_END);
  for (let i = 7; i <= 12; i++) cal.tap(sampleAt(i));
  assert.equal(cal.result().stable, true);
  assert.equal(cal.tap(sampleAt(13)), undefined);
  assert.equal(createCalibration().tap(SAMPLE_END), undefined);
});

function measure(offsets) {
  const cal = createCalibration();
  offsets.forEach((ms, i) => cal.tap(sampleAt(i) + ms / 1000));
  return cal.result();
}

test("calibration replaces stray taps before reporting eight valid samples", () => {
  const offsets = [95, 98, 100, 100, 102, 105, 135, 405];
  assert.equal(measure(offsets).insufficient, true);
  assert.deepEqual(measure([...offsets, 100]), { median: 100, mean: 104, spread: 12, used: 8, total: 9, stable: true });
  assert.equal(measure([-20, -10, 0, 10, -20, -10, 0, 10]).median, -5);
});

test("a small sample, high spread or too many outliers requires a retry", () => {
  assert.equal(measure([0, 0, 0, 0, 0, 0, 0]).stable, false);
  assert.deepEqual(measure([-100, 110, -105, 100, -110, 100, 105, -100]), { stable: false, insufficient: false });
  assert.equal(measure([10, 10, 10, 10, 10, 250, 250, 250]).stable, false);
});
