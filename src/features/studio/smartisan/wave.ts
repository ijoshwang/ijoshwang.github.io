export function crest(position: number, index: number) {
  const distance = Math.min(1, Math.abs(index + 0.5 - position) / 5);
  return 6.58 + 30.08 * (1 - Math.cos(distance * Math.PI));
}

export function startSweep(key: number, at: number) {
  return { previous: key, direction: key === 0 ? 1 : key === 6 ? -1 : 0, at };
}

// A fast swipe can skip several phones between pointer events. Reconstruct
// each intervening note, but only reward a continuous end-to-end sweep.
export function glideTo(sweep: ReturnType<typeof startSweep>, key: number, time: number) {
  const { previous, direction, at } = sweep;
  if (key === previous) return { sweep, keys: [], complete: false };
  const start = previous === -1 || time - at > 750;
  const step = Math.sign(key - previous);
  const count = start ? 1 : Math.abs(key - previous);
  const keys = Array.from({ length: count }, (_, j) => (start ? key : previous + (j + 1) * step));
  const forward = !start && direction === step;
  const next = startSweep(key, time);
  const complete = forward && next.direction !== 0;
  if (forward && !complete) next.direction = step;
  return { sweep: next, keys, complete };
}
