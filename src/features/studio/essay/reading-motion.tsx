"use client";

import { useEffect, useRef } from "react";
import type { StoryBlock } from "@/domain/starlab-note";
import { expressiveFrame } from "./tree-frame";

type Step = Extract<StoryBlock, { type: "decision" }>;
type Playback = { from: number; to: number; start: number; duration: number };

function diagram(figure: HTMLElement) {
  const art = figure.querySelector<HTMLElement>(".etching")!;
  return {
    figure,
    art,
    target: Number(figure.dataset.start),
    step: -1,
    position: -1,
    manual: null as number | null,
    playback: null as Playback | null,
    title: figure.querySelector<HTMLElement>(".name")!,
    number: figure.querySelector<HTMLElement>(".no")!,
    caption: figure.querySelector("figcaption")!,
    dots: [...figure.querySelectorAll<HTMLButtonElement>("[data-at]")],
    replay: figure.querySelector<HTMLButtonElement>(".replay")!,
    views: [...art.querySelectorAll<SVGSVGElement>("svg.view")].map((svg) => ({
      phone: svg.classList.contains("narrow"),
      nodes: [svg, ...svg.querySelectorAll<SVGElement>("[data-draw]")].filter(
        (node) => node.dataset.draw,
      ),
    })),
  };
}

type Diagram = ReturnType<typeof diagram>;

function draw(item: Diagram, progress: number, steps: Step[]) {
  const position = Math.round(progress * 10000) / 10000;
  if (position === item.position) return;
  item.position = position;
  const index = Math.round(position);
  if (index !== item.step) {
    item.step = index;
    const step = steps[index]!;
    item.number.textContent = String(index + 1).padStart(2, "0");
    item.title.textContent = step.title;
    item.caption.textContent = step.text;
    item.figure.setAttribute("aria-label", "Starting a task · " + step.title);
    item.art.setAttribute("aria-label", step.alt);
    item.dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(index === i)));
  }
  for (const { nodes, phone } of item.views) {
    const pose = expressiveFrame(position, phone);
    for (const node of nodes) {
      for (const [attr, value] of Object.entries(pose[node.dataset.draw!]!)) {
        const str = String(value);
        if (node.getAttribute(attr) !== str) node.setAttribute(attr, str);
      }
    }
  }
  item.figure.dataset.position = String(position);
}

// Start in the preceding state and complete the transition at reading height.
// Reversing the scroll follows exactly the same path.
function scrollPosition(rect: DOMRect, height: number, top: number) {
  const space = height - top;
  const start = height - Math.min(rect.height * 0.995, space * 0.84);
  const finish = Math.max(top + 8, top + (space - rect.height) * 0.43);
  const end = Math.min(finish, start - Math.max(110, space * 0.18));
  return Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
}

function animate(bar: HTMLElement, steps: Step[]) {
  const article = bar.closest("article")!;
  const header = document.querySelector("header")!;
  const items = [...article.querySelectorAll<HTMLElement>("figure.leaf")].map(diagram);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const { signal } = events;
  let raf = 0,
    lastTick = 0,
    printing = false;

  function schedule() {
    if (!raf && !signal.aborted) raf = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    raf = 0;
    // Read the whole layout before writing to any SVG or progress indicator.
    const height = innerHeight,
      top = header.offsetHeight;
    const rects = items.map((item) => item.art.getBoundingClientRect());
    const progress = scrollY / Math.max(1, document.documentElement.scrollHeight - height);
    const dt = Math.min(40, Math.max(6, now - lastTick));
    lastTick = now;
    bar.style.setProperty("--progress", String(progress));
    items.forEach((item, i) => {
      const rect = rects[i]!;
      if (printing) {
        draw(item, item.target, steps);
        return;
      }
      const away = rect.top > height + 70 || rect.bottom < top - 70;
      if (away) {
        item.manual = null;
        item.playback = null;
      }
      if (item.playback) {
        const { from, to, start, duration } = item.playback;
        const t = Math.max(0, (now - start) / duration);
        if (t >= 1 || reduced.matches) {
          item.playback = null;
          item.manual = to;
          draw(item, to, steps);
        } else {
          draw(item, from + (to - from) * t * t * (3 - 2 * t), steps);
          schedule();
        }
        return;
      }
      if (item.manual !== null) {
        draw(item, item.manual, steps);
        return;
      }
      if (!item.target || reduced.matches) {
        draw(item, item.target, steps);
        return;
      }
      const goal = item.target - 1 + scrollPosition(rect, height, top);
      const delta = goal - item.position,
        limit = dt / 640;
      if (
        item.position >= 0 &&
        rect.bottom >= top &&
        rect.top <= height &&
        Math.abs(delta) > limit + 0.0001
      ) {
        draw(item, item.position + Math.sign(delta) * limit, steps);
        schedule();
      } else draw(item, goal, steps);
    });
  }
  function play(item: Diagram, to: number, replay = false) {
    const from = replay ? item.target - 1 : item.position;
    if (reduced.matches || from === to) {
      item.manual = to;
      item.playback = null;
      draw(item, to, steps);
      return;
    }
    item.manual = null;
    item.playback = {
      from,
      to,
      start: performance.now() + (replay ? 265 : 0),
      duration: replay ? 2100 : Math.max(690, Math.abs(to - from) * 1150),
    };
    schedule();
  }
  for (const item of items) {
    item.dots.forEach((dot, i) => {
      dot.addEventListener("click", () => play(item, i), { signal });
      dot.addEventListener(
        "keydown",
        (e) => {
          if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
          e.preventDefault();
          const n = steps.length;
          const goal =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? n - 1
                : (i + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
          item.dots[goal]!.focus({ preventScroll: true });
          play(item, goal);
        },
        { signal },
      );
    });
    if (item.target)
      item.replay.addEventListener("click", () => play(item, item.target, true), { signal });
  }
  reduced.addEventListener(
    "change",
    () => {
      items.forEach((item) => {
        item.manual = null;
        item.playback = null;
      });
      schedule();
    },
    { signal },
  );
  window.addEventListener(
    "beforeprint",
    () => {
      printing = true;
      items.forEach((item) => draw(item, item.target, steps));
    },
    { signal },
  );
  window.addEventListener(
    "afterprint",
    () => {
      printing = false;
      schedule();
    },
    { signal },
  );
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", schedule, { signal });
  window.addEventListener("pageshow", schedule, { signal });
  const observer = new ResizeObserver(schedule);
  observer.observe(article);
  void document.fonts.ready.then(schedule);
  article.dataset.ready = "true";
  tick(performance.now());
  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    delete article.dataset.ready;
  };
}

export function ReadingMotion({ steps }: { steps: Step[] }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => animate(bar.current!, steps), [steps]);
  return <div className="reading-progress" aria-hidden="true" ref={bar} />;
}
