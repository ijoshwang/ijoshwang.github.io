import { scenes } from "./scene-art";
import type { Side } from "./viewpoint";
import styles from "./studio-scene.module.css";

export const motionQuery = "(prefers-reduced-motion: reduce)";
const phoneQuery = "(max-width: 760px)";

export function prepareCrossing(clip: HTMLVideoElement, side: Side) {
  const home = clip.parentElement!;
  const bounds = home.getBoundingClientRect();
  if (document.hidden || bounds.bottom < bounds.height * 0.78) return false;
  const crop = matchMedia(phoneQuery).matches ? "mobile" : "desktop";
  const source = `/scene/${crop}-${side === "inside" ? "out" : "back"}.mp4`;
  if (clip.getAttribute("src") !== source) clip.src = source;
  return !clip.error;
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function ease(start: number, end: number, time: number) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Register the two end poses against the full artwork, including the part
// cropped by the frame. The mobile clip's 900px camera starts 300px in.
function camera(home: HTMLElement, clip: HTMLVideoElement, side: Side) {
  const mobile = matchMedia(phoneQuery).matches;
  const width = home.clientWidth;
  const image = home.querySelector<HTMLImageElement>(`.${styles.art} > img:not([hidden])`)!;
  const frame = home.querySelector<HTMLElement>(`.${styles.frame}`)!;
  const intro = home.querySelector<HTMLElement>(`.${styles.intro}`)!;
  const header = document.querySelector("header")!;
  const height = mobile ? 1440 : 900;
  clip.style.width = mobile ? "1260px" : "1860px";
  clip.style.height = `${height}px`;

  // Use the live layout for each view. Restore it before the browser paints.
  function pose(view: Side, left: number, top: number, scale: number) {
    home.dataset.side = view;
    const bounds = home.getBoundingClientRect();
    const art = image.getBoundingClientRect();
    const zoom = art.width / scenes[view].width / scale;
    return {
      x: art.left - bounds.left - left * zoom,
      y: art.top - bounds.top - top * zoom,
      zoom,
      height: bounds.height - 1,
    };
  }
  const room = mobile
    ? pose("inside", 308, 818, 884 / 1536)
    : pose("inside", 737, 140, 1084 / 1536);
  const sky = mobile
    ? pose("outside", 300 - ((1860 * 864) / 846 - 900) * 0.895, 576, 864 / 846)
    : pose("outside", 0, 54, 1);
  home.dataset.side = side;

  function move(t: number) {
    const h = mix(room.height, sky.height, ease(0.17, 0.81, t));
    const wide = Math.max(width / (mobile ? 900 : 1860), h / height);
    const travel = ease(0.04, 0.365, t);
    const approach = ease(0.645, 0.887, t);
    const position = (key: "x" | "y" | "zoom", middle: number) =>
      mix(mix(room[key], middle, travel), sky[key], approach);
    const x = position("x", width / 2 - (mobile ? 750 : 930) * wide);
    const y = position("y", (h - height * wide) * 0.52);
    clip.style.transform = `translate3d(${x}px,${y}px,0) scale(${position("zoom", wide)})`;
    home.style.height = `${h + 1}px`;
    intro.style.opacity = String(1 - ease(0.052, 0.218, t) + ease(0.796, 0.96, t));
    header.style.opacity = String(1 - ease(0.112, 0.252, t) + ease(0.77, 0.948, t));
    const blend = ease(0.325, 0.55, t);
    home.style.background = `rgb(${mix(255, 179, blend)} ${mix(223, 218, blend)} ${mix(131, 255, blend)})`;
    const alpha = ease(0.001, 0.039, t) * (1 - ease(0.972, 1, t));
    clip.style.opacity = String(alpha);
    frame.style.opacity = alpha > 0.998 ? "0" : "";
  }

  function clear() {
    home.style.height = home.style.background = "";
    intro.style.opacity = header.style.opacity = frame.style.opacity = "";
    clip.style.opacity = clip.style.transform = "";
  }
  return { move, clear };
}

export function crossWindow(
  clip: HTMLVideoElement,
  side: Side,
  swap: () => void,
  finish: (clear: () => void) => void,
) {
  const { move, clear } = camera(clip.parentElement!, clip, side);
  let frame = 0;
  let swapped = false;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  function complete() {
    if (listeners.signal.aborted) return;
    listeners.abort();
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    clip.pause();
    finish(clear);
  }

  // Use the same clock as the 180 frames. Slow decoders must not leave the
  // camera ahead of the agents. Return to the still swiftly if playback stalls.
  let last = -1;
  let advanced = performance.now();
  function update() {
    if (clip.readyState >= 2 && !clip.seeking && clip.currentTime !== last) {
      last = clip.currentTime;
      advanced = performance.now();
      const progress = Math.min(1, (last * 60) / 179);
      if (!swapped && progress >= 0.5) {
        swapped = true;
        swap();
      }
      move(side === "inside" ? progress : 1 - progress);
    }
    if (performance.now() - advanced > 750) return complete();
    frame = requestAnimationFrame(update);
  }

  const timeout = window.setTimeout(complete, 5000);
  clip.addEventListener("error", complete, options);
  clip.addEventListener("ended", complete, options);
  document.addEventListener("visibilitychange", complete, options);
  window.addEventListener("resize", complete, options);
  window.addEventListener("scroll", complete, options);
  matchMedia(motionQuery).addEventListener("change", complete, options);
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" || event.key === "Tab") complete();
    },
    options,
  );
  // A still-only return can leave this direction cued partway through.
  if (clip.currentTime) clip.currentTime = 0;
  clip.play().catch(complete);
  frame = requestAnimationFrame(update);
}
