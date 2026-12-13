// Alexander Holm, Salamander Grand Piano (CC BY 3.0). Each key uses the
// nearest recorded pitch, transposed, shaped and mixed in the browser.
const samples = [
  [48, "C3"],
  [54, "Fs3"],
  [57, "A3"],
  [60, "C4"],
  [63, "Ds4"],
  [66, "Fs4"],
  [69, "A4"],
  [72, "C5"],
] as const;
const pitches = [55, 60, 62, 64, 67, 69, 72] as const;

// Each entry is [eighth note, phone, strength]. Only the full phrase adds bass.
const phrase = [
  [0, 1, 0.72],
  [1, 3, 0.65],
  [2, 4, 0.76],
  [3, 5, 0.84],
  [5, 4, 0.54],
  [6, 3, 0.75],
  [7.5, 2, 0.62],
  [8, 1, 0.52],
  [9, 0, 0.7],
  [11, 2, 0.6],
  [12, 3, 0.77],
  [13, 4, 0.68],
  [14, 5, 0.7],
  [15, 6, 0.88],
  [17, 5, 0.52],
  [18, 4, 0.72],
  [19, 2, 0.62],
  [20, 3, 0.68],
  [21, 1, 0.86],
] as const;
const bass = [
  [0, 48],
  [3, 55],
  [6, 45],
  [9, 52],
  [12, 41],
  [15, 48],
  [18, 43],
  [20, 55],
  [21, 48],
] as const;
const beat = 0.272;

export function openPiano(unavailable: () => void) {
  const context = new AudioContext({ latencyHint: "interactive" });
  const bus = context.createDynamicsCompressor();
  bus.threshold.value = -14;
  bus.knee.value = 10;
  bus.ratio.value = 4;
  bus.connect(context.destination);
  const pending = new AbortController();
  const voices = new Set<AudioBufferSourceNode>();
  const timers = new Set<number>();
  let generation = 0;

  const ready = Promise.all(
    samples.map(async ([pitch, name]) => {
      const response = await fetch("/work/phone-launch/note-" + name + ".mp3", {
        signal: pending.signal,
      });
      if (!response.ok) throw new Error("Missing piano sample");
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      return { pitch, buffer };
    }),
  ).then((recordings) => {
    return (midi: number, at: number, level: number, length: number) => {
      const { pitch, buffer } = recordings.reduce((a, b) =>
        Math.abs(a.pitch - midi) <= Math.abs(b.pitch - midi) ? a : b,
      );
      const player = context.createBufferSource();
      player.buffer = buffer;
      player.playbackRate.value = 2 ** ((midi - pitch) / 12);
      const gain = context.createGain();
      gain.gain.setValueAtTime(level, at);
      gain.gain.setTargetAtTime(0.0001, at + length * 0.48, length * 0.13);
      player.connect(gain).connect(bus);
      voices.add(player);
      player.addEventListener(
        "ended",
        () => {
          voices.delete(player);
          player.disconnect();
          gain.disconnect();
        },
        { once: true },
      );
      player.start(at, 0.005);
      player.stop(at + length * 1.42);
    };
  });

  function perform(play: (note: Awaited<typeof ready>) => void) {
    const request = generation;
    void Promise.all([ready, context.resume()])
      .then(([note]) => {
        if (request === generation) play(note);
      })
      .catch(() => {
        if (request === generation) unavailable();
      });
  }

  function stop() {
    generation++;
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    for (const voice of voices) voice.stop();
    voices.clear();
  }

  return {
    strike(index: number, delay = 0, glide = false) {
      const pitch = pitches[index];
      if (pitch !== undefined)
        perform((note) =>
          note(pitch, context.currentTime + delay, glide ? 0.78 : 0.89, glide ? 1.15 : 1.65),
        );
    },
    melody(delay: number, highlight: (i: number) => void, finish: () => void) {
      perform((note) => {
        const start = context.currentTime + delay + 0.03;
        for (const [offset, pitch] of bass) note(pitch, start + offset * beat, 0.37, 1.8);
        for (const [offset, index, volume] of phrase) {
          const when = start + offset * beat;
          note(pitches[index], when, volume, offset === 21 ? 2.4 : 1.24);
          timers.add(
            window.setTimeout(() => highlight(index), (when - context.currentTime) * 1000 - 35),
          );
        }
        timers.add(
          window.setTimeout(
            () => {
              timers.clear();
              finish();
            },
            (delay + 25 * beat) * 1000,
          ),
        );
      });
    },
    stop,
    close() {
      stop();
      pending.abort();
      void context.close();
    },
  };
}
