export const GOOD = 0.110;
const EPSILON = 1e-9; // Keep exact millisecond boundaries after subtraction.

export function judge(delta) {
  if (Math.abs(delta) <= 0.050 + EPSILON) return "Perfect";
  if (Math.abs(delta) <= GOOD + EPSILON) return "Good";
  return "Miss";
}

export function validateChart({ title, bpm, duration, notes }) {
  if (!title || !Number.isFinite(bpm) || bpm <= 0 || !Number.isFinite(duration) ||
      !Array.isArray(notes) || !notes.length) throw new Error("Invalid chart");
  let previous = -1;
  for (const { t, lane } of notes) {
    if (!Number.isFinite(t) || t < 0 || t <= previous || t + GOOD > duration ||
        !Number.isInteger(lane) || lane < 0 || lane > 3) throw new Error("Invalid note");
    previous = t;
  }
}

export function createRun(notes) {
  const stats = { Perfect: 0, Good: 0, Miss: 0, score: 0, combo: 0, maxCombo: 0 };
  const judged = new Set();
  let first = 0;
  let lastNoteGrade = null;

  function record(index, grade) {
    judged.add(index);
    if (index === notes.length - 1) lastNoteGrade = grade;
    stats[grade]++;
    stats.combo = grade === "Miss" ? 0 : stats.combo + 1;
    stats.maxCombo = Math.max(stats.maxCombo, stats.combo);
    stats.score = stats.Perfect * 1000 + stats.Good * 500;
    while (judged.has(first)) first++;
    return grade;
  }

  function advance(time) {
    let grade;
    while (first < notes.length && time - notes[first].t > GOOD + EPSILON) {
      grade = record(first, "Miss");
    }
    return grade;
  }

  function hit(lane, time) {
    // Process overdue notes even if the previous frame was delayed.
    const missed = advance(time);
    let best = -1;
    let distance = Infinity;
    for (let i = first; i < notes.length && notes[i].t <= time + GOOD + EPSILON; i++) {
      const delta = Math.abs(time - notes[i].t);
      if (notes[i].lane === lane && !judged.has(i) && delta < distance) {
        best = i;
        distance = delta;
      }
    }
    return best < 0 ? missed : record(best, judge(distance));
  }

  return { stats, advance, hit, judged, get first() { return first; }, get lastNoteGrade() { return lastNoteGrade; } };
}

export const CLICK_INTERVAL = 60 / 100;
export const COUNT_IN = 4;
export const CLICKS = 8;
// Schedule enough beats for missed or rejected taps, up to the 15 s idle prompt.
export const MAX_BEATS = 20;
// Leave room for Bluetooth output latency. Each window spans −180 to +420 ms.
const EARLY = 0.18;
export const SAMPLE_START = COUNT_IN * CLICK_INTERVAL - EARLY;
export const SAMPLE_END = SAMPLE_START + MAX_BEATS * CLICK_INTERVAL;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function filterOffsets(offsets) {
  if (offsets.length < CLICKS) return offsets;
  const center = median(offsets);
  const mad = median(offsets.map(x => Math.abs(x - center)));
  // Median absolute deviation resists a single stray tap. The floor tolerates
  // ordinary human variation even when most taps land on the same millisecond.
  // Compare to the player's median so a consistent Bluetooth lag stays valid.
  const cutoff = Math.min(300, Math.max(60, 4.5 * mad));
  return offsets.filter(x => Math.abs(x - center) <= cutoff);
}

function summarize(kept, total) {
  if (!total) return null;
  if (total < CLICKS) return { stable: false, insufficient: true };
  const mean = kept.reduce((sum, x) => sum + x, 0) / kept.length;
  const spread = Math.sqrt(kept.reduce((sum, x) => sum + (x - mean) ** 2, 0) / kept.length);
  if (kept.length < total * 0.75 || spread > 45) return { stable: false, insufficient: false };
  if (kept.length < CLICKS) return { stable: false, insufficient: true };
  return {
    mean: Math.round(mean), median: Math.round(median(kept)), spread: Math.round(spread),
    used: kept.length, total, stable: true
  };
}

export function createCalibration() {
  const offsets = [];
  let samples = [];
  let lastBeat = -1;
  let end = SAMPLE_END;
  let result = null;
  return {
    tap(time) {
      if (time < SAMPLE_START || time >= end) return;
      const beat = Math.floor((time + EARLY + EPSILON) / CLICK_INTERVAL) - COUNT_IN;
      if (beat >= MAX_BEATS || beat <= lastBeat) return;
      lastBeat = beat;
      const delta = Math.round((time - (beat + COUNT_IN) * CLICK_INTERVAL) * 1000) || 0;
      offsets.push(delta);
      samples = filterOffsets(offsets);
      result = summarize(samples, offsets.length);
      if (!result.insufficient) end = SAMPLE_START + (beat + 1) * CLICK_INTERVAL;
      return { beat, delta };
    },
    get samples() { return samples; },
    get end() { return end; },
    result() { return result; }
  };
}
