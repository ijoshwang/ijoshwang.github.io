// A single Jingle Bells chorus, synthesized locally after a deliberate activation.
export const beatTime = (beat: number) => 90 + 208 * beat;

export function playChime() {
  const request = performance.now();
  let context: AudioContext;
  try {
    context = new AudioContext();
  } catch {
    return undefined;
  }
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    void context.close().catch(() => {});
  };
  void context
    .resume()
    .then(() => {
      const elapsed = performance.now() - request;
      if (stopped || document.hidden || elapsed > 220) return stop();
      const start = context.currentTime + Math.max(0.01, (beatTime(0) - elapsed) / 1000);

      function partial(time: number, hz: number, level: number, length: number, attack = 0.006) {
        const tone = context.createOscillator();
        const envelope = context.createGain();
        tone.frequency.value = hz;
        envelope.gain.setValueAtTime(0, time);
        envelope.gain.linearRampToValueAtTime(level, time + attack);
        envelope.gain.exponentialRampToValueAtTime(level * 0.009, time + length * 0.92);
        envelope.gain.linearRampToValueAtTime(0, time + length);
        tone.connect(envelope).connect(context.destination);
        tone.start(time);
        tone.stop(time + length + 0.008);
      }
      const C = 523.25,
        D = 587.33,
        E = 659.26,
        G = 783.99;

      const notes = [
        [0, E],
        [1, E],
        [2, E],
        [4, E],
        [5, E],
        [6, E],
        [8, E],
        [9, G],
        [10, C],
        [11, D],
        [12, E],
      ] as const;

      notes.forEach(([beat, hz]) => {
        const time = start + (beatTime(beat) - beatTime(0)) / 1000;
        const length = beat === 12 ? 1.04 : beat === 2 || beat === 6 ? 0.84 : 0.62;
        const level = beat % 2 ? 0.033 : 0.045;
        // A soft body, a nearly pure octave and a brief inharmonic glass attack.
        partial(time, hz, level, length);
        partial(time, hz * 2.003, level * 0.42, length * 0.74);
        partial(time, hz * 2.756, level * 0.16, length * 0.35, 0.003);
        partial(time + 0.008, hz * 4.017, level * 0.12, length * 0.55);
        // A light double shake on the first beat of each group.
        if (beat % 4 === 0) {
          partial(time, C / 2, 0.012, length, 0.018);
          partial(time + 0.015, G / 2, 0.01, length * 0.9, 0.022);
          partial(time + 0.005, 3927, 0.0027, 0.085, 0.002);
          partial(time + 0.023, 4798, 0.0019, 0.103, 0.002);
          partial(time + 0.031, 3682, 0.0017, 0.075, 0.002);
        }
      });
    })
    .catch(stop);
  return stop;
}
