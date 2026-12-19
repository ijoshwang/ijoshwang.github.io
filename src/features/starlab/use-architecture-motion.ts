import { ease } from "../motion";
import { useLayoutEffect, useRef } from "react";
import styles from "./architecture.module.css";
import desk from "./desk.module.css";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Cache untransformed centers at layout time. Reading bounding boxes during
// a flight would feed a frame's own transform back into the next one.
function center(node: HTMLElement, stage: HTMLElement) {
  let x = node.offsetWidth / 2;
  let y = node.offsetHeight / 2;
  for (
    let p: HTMLElement | null = node;
    p && p !== stage;
    p = p.offsetParent instanceof HTMLElement ? p.offsetParent : null
  ) {
    x += p.offsetLeft;
    y += p.offsetTop;
  }
  return { x, y };
}

function measureFlights(stage: HTMLElement) {
  const table = stage.querySelector<HTMLElement>("." + desk.table)!;
  const agents = stage.querySelector<HTMLElement>("." + styles.rack)!;
  const core = stage.querySelector<HTMLElement>("." + styles.plate)!;
  const targets = Array.from(core.querySelectorAll<HTMLElement>("." + styles.item), (node) =>
    center(node, stage),
  );
  const tray = center(stage.querySelector<HTMLElement>("." + styles.bays)!, stage);
  const gap = Math.max(
    0,
    stage.querySelector<HTMLElement>("." + styles.before)!.offsetHeight - table.offsetTop,
  );
  const actors = Array.from(
    table.querySelectorAll<HTMLElement>("." + desk.workspace),
    (workspace) => {
      const actor = workspace.querySelector<HTMLElement>("." + desk.figure)!;
      const key = agents.querySelector<HTMLElement>(
        `[data-agent="${workspace.dataset.agent}"] .${styles.actor}`,
      )!;
      const from = center(actor, stage),
        to = center(key, stage);
      return {
        actor,
        key,
        dx: to.x - from.x,
        dy: to.y - from.y,
        scale: key.offsetWidth / actor.offsetWidth,
      };
    },
  );
  const files = Array.from(table.querySelectorAll<HTMLElement>("." + desk.file), (file, i) => {
    const col = Math.floor(i / 3),
      row = i % 3;
    const from = center(file, stage);
    const to = targets[file.dataset.kind === "Skills" ? 1 : 0]!;
    const x = tray.x + (col - 1) * table.offsetWidth * 0.25;
    const y = tray.y + (row - 1) * table.offsetHeight * 0.212;
    return { file, col, row, x: x - from.x, y: y - from.y, dx: to.x - x, dy: to.y - y };
  });

  return (t: number) => {
    const unpack = ease(t, 0.085, 0.29);
    const open = ease(t, 0.094, 0.403);
    table.style.transform = `translateY(${gap * (1 - open)}px)`;
    table.style.setProperty("--unpack", String(unpack));
    actors.forEach(({ actor, key, dx, dy, scale }, i) => {
      const jump = ease(t, 0.09 + i * 0.013, 0.369 + i * 0.013);
      const arc = Math.sin(Math.PI * jump);
      // The workspace portrait and its key briefly overlap during handover.
      const airborne = jump > 0 && jump < 1;
      actor.toggleAttribute("data-airborne", airborne);
      key.toggleAttribute("data-airborne", airborne);
      actor.style.transform = `translate3d(${dx * jump}px,${dy * jump - arc * 32}px,0) rotate(${arc * (i === 1 ? -9 : 8)}deg) scale(${1 + (scale - 1) * jump})`;
      actor.style.opacity = String(1 - ease(t, 0.364, 0.412));
    });
    files.forEach(({ file, col, row, x, y, dx, dy }) => {
      const time = t - col * 0.056 - row * 0.024;
      const fold = ease(time, 0.286, 0.427);
      const fly = ease(time, 0.416, 0.637);
      const land = ease(time, 0.57, 0.654);
      const arc = Math.sin(Math.PI * fly);
      file.style.transform = `translate3d(${x * open + dx * fly}px,${y * open + dy * fly + arc * (row - 1) * 26}px,0) rotate(${(col - 1) * 3 * (open - fold) - arc * 10}deg) scale(${1 - 0.23 * open + 0.18 * fold - 0.43 * land})`;
      file.style.setProperty("--fold", String(fold));
      file.style.opacity = String(1 - land);
    });
  };
}

export function useArchitectureMotion() {
  const story = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = story.current!;
    const one = (className: string | undefined) =>
      root.querySelector<HTMLElement>("." + className)!;
    const stage = one(styles.stage),
      assembly = one(styles.assembly);
    const scrub = one(styles.scrub);
    const range = scrub.querySelector("input")!;
    const before = one(styles.start),
      after = one(styles.end);
    let top = 0,
      distance = 0,
      last = -1,
      frame = 0;
    let updateFileFlights: ReturnType<typeof measureFlights>;
    let keyboardJump = false;

    function position() {
      frame = 0;
      // Hold the entire scene together. Keep the handle tracking the actual
      // scroll position even before the first file or character moves.
      const fraction = distance ? clamp((top - root.getBoundingClientRect().top) / distance) : 1;
      const pct = Math.round(fraction * 100);
      if (distance && range.valueAsNumber !== pct) range.valueAsNumber = pct;
      const progress = clamp((fraction - 0.1) / 0.9);
      if (last === progress && !keyboardJump) return;
      const ready = progress >= 0.875;
      const phase = ready
        ? "ready"
        : progress < 0.245
          ? "before"
          : progress < 0.755
            ? "moving"
            : "after";
      if (stage.dataset.phase !== phase) {
        stage.dataset.phase = phase;
        if (assembly.inert === ready) assembly.inert = !ready;
        before.setAttribute("aria-pressed", String(phase === "before"));
        after.setAttribute("aria-pressed", String(ready));
      }
      if (distance) {
        if (!ready || last < 0.875) updateFileFlights(progress);
        if (last < 0.9 || progress < 0.9) {
          assembly.style.setProperty("--keys", String(ease(progress, 0.295, 0.415)));
          assembly.style.setProperty("--handover", String(ease(progress, 0.367, 0.411)));
          assembly.style.setProperty("--connect", String(ease(progress, 0.39, 0.55)));
          assembly.style.setProperty("--case-in", String(ease(progress, 0.3, 0.51)));
          assembly.style.setProperty("--core-in", String(ease(progress, 0.475, 0.63)));
          assembly.style.setProperty("--icons", String(ease(progress, 0.61, 0.675)));
          assembly.style.setProperty("--labels", String(ease(progress, 0.755, 0.87)));
          assembly.style.setProperty("--loop", String(ease(progress, 0.659, 0.785)));
          assembly.style.setProperty("--arrows", String(ease(progress, 0.735, 0.865)));
        }
      }
      last = progress;
      if (keyboardJump && progress >= 0.99) {
        keyboardJump = false;
        assembly
          .querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
          ?.focus({ preventScroll: true });
      }
    }

    function measure() {
      const style = getComputedStyle(stage);
      distance = style.position === "sticky" ? root.offsetHeight - stage.offsetHeight : 0;
      top = parseFloat(style.top) || 0;
      if (distance) updateFileFlights = measureFlights(stage);
      else {
        // Both endpoints are in reading order for short screens and reduced motion.
        const offset = one(styles.after).offsetTop;
        root.style.setProperty("--static-top", offset + "px");
      }
      last = -1;
      position();
    }

    function queue() {
      if (distance && !frame) frame = requestAnimationFrame(position);
    }
    function release() {
      scrub.style.transition = "";
      scrub.style.transform = "";
    }
    function seek(event: Event) {
      // A first drag can pull the diagram into its sticky position. Hold the
      // vertical track under the pointer until the native slider is released.
      if (event.target === range && !scrub.style.transform) {
        const offset = stage.getBoundingClientRect().top - top;
        if (Math.abs(offset) > 1) {
          scrub.style.transition = "none";
          scrub.style.transform = "translateY(" + offset + "px)";
        }
      }
      const fraction =
        event.target === range ? range.valueAsNumber / 100 : Number(event.target === after);
      const y = scrollY + root.getBoundingClientRect().top - top + fraction * distance;
      keyboardJump = event.target === after && event instanceof MouseEvent && event.detail === 0;
      window.scrollTo({ top: y, behavior: event.target === range ? "instant" : "smooth" });
      if (Math.abs(scrollY - y) < 1) queue();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      stage.toggleAttribute("data-visible", entry?.isIntersecting ?? false);
    });
    visibility.observe(assembly);
    const observer = new ResizeObserver(measure);
    [root, stage, one(desk.table), one(styles.before), assembly].forEach((node) =>
      observer.observe(node),
    );
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    before.addEventListener("click", seek);
    after.addEventListener("click", seek);
    range.addEventListener("input", seek);
    range.addEventListener("change", release);
    range.addEventListener("pointerup", release);
    range.addEventListener("pointercancel", release);
    return () => {
      observer.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
      before.removeEventListener("click", seek);
      after.removeEventListener("click", seek);
      range.removeEventListener("input", seek);
      range.removeEventListener("change", release);
      range.removeEventListener("pointerup", release);
      range.removeEventListener("pointercancel", release);
    };
  }, []);
  return story;
}
