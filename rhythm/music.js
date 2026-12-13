import { MAX_BEATS, COUNT_IN, CLICK_INTERVAL } from "./engine.js";

// One chord per bar. Each lane plays a different voice of the current chord.
const chords = [
  [38, 62, 66, 69, 76], [33, 61, 64, 69, 71],
  [35, 62, 66, 69, 74], [31, 62, 67, 69, 71],
  [40, 64, 67, 71, 74], [30, 61, 66, 69, 73],
  [31, 62, 67, 71, 74], [33, 61, 64, 69, 76]
];

export function schedule(ctx, output, startAt, chart) {
  function tone(time, hz, length, volume, type = "sine", endHz = hz) {
    const at = startAt + time;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, at);
    if (endHz !== hz) osc.frequency.exponentialRampToValueAtTime(endHz, at + length * 0.55);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(volume, at + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(env).connect(output);
    osc.start(at);
    osc.stop(at + length);
  }

  if (!chart) {
    for (let i = 0; i < COUNT_IN + MAX_BEATS; i++) {
      tone(i * CLICK_INTERVAL, i < COUNT_IN ? 1040 : 1320, 0.10, 0.54);
    }
    return;
  }

  const beat = 60 / chart.bpm;
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
  const chordAt = bar => chords[bar === 15 ? 0 : bar % chords.length];
  for (let bar = 0; bar < 16; bar++) {
    const chord = chordAt(bar);
    const at = bar * 4 * beat;
    // Bass, a soft pitched kick, snare and offbeat ticks.
    for (let i = 0; i < 4; i++) {
      const t = at + i * beat;
      if (i % 2 === 0) {
        tone(t, 158, 0.23, 0.48, "sine", 43);
        tone(t, frequency(chord[0]), beat * 1.95, 0.29, "triangle");
      } else {
        tone(t, 290, 0.14, 0.16, "triangle", 147);
      }
      tone(t + beat / 2, 6200, 0.048, 0.043, "square", 3250);
    }
    for (const pitch of chord.slice(1)) tone(at, frequency(pitch - 12), beat * 4, 0.085);
  }
  for (const { t, lane } of chart.notes) {
    const hz = frequency(chordAt(Math.floor(t / (4 * beat)))[1 + lane]);
    tone(t, hz, 0.68, 0.38);
    tone(t, hz * 2, 0.23, 0.12, "triangle");
  }
}
