import { useLayoutEffect, useRef, useState } from "react";
import { ease } from "../motion";
import { type Sprite, clearFrame, drawFlight, fraction, mix, spriteAnchor } from "./agent-flight";
import { mountTour } from "./agent-tour";
import { scenes } from "./scene-art";
import { PORTRAITS } from "./studio-view-model";
import { useStudioView, type Side } from "./use-viewpoint";
import styles from "./studio-scene.module.css";

const FLIGHT_IDLE_MS = 2000;

// Pose sheets are four columns by three rows. The final frames match the
// portraits in starlab-art.module.css. Each character takes a different route.
const routes = {
  codex: {
    color: "green",
    tint: "#96c448",
    inside: 190,
    outside: 48,
    times: [0.068, 0.382, 0.697, 0.941],
  },
  gemini: {
    color: "purple",
    tint: "#c57fca",
    inside: 195,
    outside: 52,
    times: [0.051, 0.335, 0.623, 0.931],
  },
  "shopping-agent": {
    color: "orange",
    tint: "#ff962f",
    inside: 184,
    outside: 71,
    times: [0.09, 0.476, 0.769, 0.994],
  },
} as const;

function curve(a: number, b: number, c: number, d: number, t: number) {
  const s = 1 - t;
  return s ** 3 * a + 3 * s * s * t * b + 3 * s * t * t * c + t ** 3 * d;
}

function center(node: HTMLElement) {
  return scrollY + node.getBoundingClientRect().top + node.offsetHeight / 2;
}

interface Traveler extends Sprite {
  origin: HTMLElement;
  landing: HTMLElement;
}

function paintAgent(
  ctx: CanvasRenderingContext2D,
  traveler: Traveler,
  side: Side,
  progress: number,
  scale: number,
  bottom: number,
  width: number,
) {
  const { agent, origin, landing } = traveler;
  const route = routes[agent];
  const [start, edge, turn, end] = route.times;
  const from = origin.getBoundingClientRect();
  const target = spriteAnchor(landing, agent);
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  const left = agent === "codex";
  const lane = left ? 1 : -1;
  const unit = Math.min(73, Math.max(26, width * 0.054));
  const margin = Math.min(72, Math.max(18, width * 0.045));
  const wall = left ? margin : width - margin;
  const floor = innerHeight - unit * 0.9;
  const exit = Math.min(floor, Math.max(innerHeight * 0.36, bottom - unit * 0.62));
  // Desktop portraits sit alongside the label, mobile portraits sit above it.
  const ledge = Math.min(floor, target.top - (width > 760 ? 0 : unit * 0.52));

  // Sweep out to the page edges, clear the text, then turn into each card.
  function point(t: number) {
    if (t <= edge) {
      const a = fraction(t, start, edge);
      return {
        x: curve(x, x + lane * unit * 0.3, wall, wall, a),
        // The delayed launch puts the triangle close to the header. Let
        // it drop immediately and send the sphere below the desktop copy.
        y:
          left && width > 760
            ? curve(y, exit - unit * 0.65, exit - unit * 0.4, exit, a)
            : curve(
                y,
                y + unit * (agent === "shopping-agent" ? 0.9 : -0.32),
                exit - unit * 1.35,
                exit,
                a,
              ),
      };
    }
    if (t <= turn) {
      const b = fraction(t, edge, turn);
      return { x: wall - lane * Math.sin(b * Math.PI) * margin * 0.3, y: mix(exit, ledge, b) };
    }
    const c = fraction(t, turn, end);
    return {
      x: mix(wall, target.x, ease(c, 0, 0.86)),
      y: mix(ledge, target.y, ease(c, 0.52, 1)),
    };
  }

  const a = fraction(progress, start, edge);
  const c = fraction(progress, turn, end);
  const u = fraction(progress, start, end);
  const size = mix(
    mix(route[side] * scale * (320 / 124), unit * 1.53, ease(a, 0, 1)),
    target.size,
    ease(c, 0.5, 1),
  );
  const rest = left ? 5 : 4;
  const frame = Math.round(
    side === "outside"
      ? mix(11, rest, ease(u, 0, 1))
      : rest * ease(u * 1.3, 0, 1) + (7 - rest) * Math.sin(u * Math.PI),
  );

  const angle = lane * (0.37 * Math.sin(a * Math.PI) - 0.31 * Math.sin(c * Math.PI));
  const trail = ease(u, 0, 0.25) * (1 - ease(u, 0.8, 1));
  drawFlight(
    ctx,
    traveler,
    point,
    progress,
    frame,
    size,
    angle,
    trail,
    unit,
    ease(progress, 0, 0.064),
  );
}

export function AgentJourney() {
  const { side, unavailable, crossing, reduced } = useStudioView();
  const tour = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const [sprites, setSprites] = useState<Sprite[]>();

  // Share one pause across the canvases and the workspace jump. Repainting
  // for a resize or a new note must not wake the agents while someone reads.
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const main = overlay.current!.closest("main")!;
    const hide = () => main.setAttribute("data-agents-idle", "");
    let lastY = scrollY;
    let timer = window.setTimeout(hide, FLIGHT_IDLE_MS);
    function resume() {
      if (lastY === scrollY) return;
      lastY = scrollY;
      main.removeAttribute("data-agents-idle");
      window.clearTimeout(timer);
      timer = window.setTimeout(hide, FLIGHT_IDLE_MS);
    }
    window.addEventListener("scroll", resume, { passive: true });
    return () => {
      window.removeEventListener("scroll", resume);
      window.clearTimeout(timer);
      main.removeAttribute("data-agents-idle");
    };
  }, [reduced]);

  // The same poses travel the whole page, even when entering on a deep
  // link or switching viewpoints midway through the gallery.
  useLayoutEffect(() => {
    if (reduced || sprites) return undefined;
    let disposed = false;
    const sheets = PORTRAITS.map(async ({ agent }) => {
      const sheet = new Image();
      sheet.fetchPriority = "low";
      sheet.src = `/scene/${routes[agent].color}-journey.webp`;
      await sheet.decode();
      return { agent, sheet, tint: routes[agent].tint };
    });
    void Promise.all(sheets).then(
      (loaded) => {
        if (!disposed) setSprites(loaded);
      },
      () => {}, // Leave all static portraits intact if a sheet fails.
    );
    return () => {
      disposed = true;
    };
  }, [reduced, sprites]);

  useLayoutEffect(() => {
    if (reduced || !sprites) return undefined;
    return mountTour(tour.current!, sprites, document.querySelector("header")!);
  }, [reduced, sprites]);

  useLayoutEffect(() => {
    if (!sprites || unavailable || crossing || reduced) return undefined;
    const canvas = overlay.current!;
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    const home = document.getElementById("home")!;
    const art = home.querySelector<HTMLElement>("." + styles.art)!;
    const empty = art.querySelector<HTMLImageElement>("." + styles.empty)!;
    const header = document.querySelector("header")!;
    const travelers = PORTRAITS.map(({ agent, slug }, i) => ({
      ...sprites[i]!,
      origin: document.getElementById("compare-" + slug)!,
      landing: document.querySelector<HTMLElement>(`[data-landing][data-agent="${agent}"]`)!,
    }));

    let frame = 0;
    let start = 0;
    let end = 0;
    function stop() {
      canvas.hidden = true;
      canvas.removeAttribute("data-airborne");
      canvas.width = 0;
      home.removeAttribute("data-departed");
      home.style.removeProperty("--lift");
    }
    const paint = () => {
      frame = 0;
      const progress = fraction(scrollY, start, end);
      // Returning from a portrait can scroll its opener to the middle of the
      // viewport. Keep the illustration visible while the reader tabs through it.
      const inspecting = travelers.some(({ origin }) =>
        origin.matches(':focus-visible, [aria-expanded="true"]'),
      );
      canvas.toggleAttribute("data-awaiting", progress < 1);
      if (progress === 0 || progress === 1 || inspecting) {
        if (!canvas.hidden) stop();
        return;
      }
      const { bottom } = home.getBoundingClientRect();
      const width = clearFrame(canvas, context);
      const scale = art.getBoundingClientRect().width / scenes[side].width;
      for (const traveler of travelers)
        paintAgent(context, traveler, side, progress, scale, bottom, width);
      home.toggleAttribute("data-departed", true);
      const lift = ease(progress, 0, 0.064);
      home.style.setProperty("--lift", String(lift));
      canvas.toggleAttribute("data-airborne", lift === 1);
      canvas.hidden = false;
    };
    function queue() {
      if (!frame && (scrollY < end || canvas.hasAttribute("data-awaiting"))) {
        frame = requestAnimationFrame(paint);
      }
    }
    function measure() {
      // Landscape phones have to scroll to reveal the illustration itself.
      // Keep both the departure and the landing inside the viewport.
      const short = innerHeight < 616;
      const hold = Math.min(innerHeight * 0.12, home.offsetHeight * 0.14);
      start = short
        ? Math.max(hold, ...travelers.map(({ origin }) => center(origin) - innerHeight * 0.8))
        : hold;
      end = Math.max(
        start + 1,
        home.offsetHeight - header.offsetHeight - 22,
        short ? center(travelers[0]!.landing) - innerHeight * 0.72 : 0,
      );
      queue();
    }

    let disposed = false;
    const resize = new ResizeObserver(measure);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || disposed) return;
      observer.disconnect();
      empty.src = `/scene/${side}-clear.webp`;
      void empty.decode().then(
        () => {
          if (disposed) return;
          [home, art, header, document.getElementById("starlab")!].forEach((el) =>
            resize.observe(el),
          );
          window.addEventListener("scroll", queue, { passive: true });
          window.addEventListener("resize", measure);
          home.addEventListener("focusin", queue);
          home.addEventListener("focusout", queue);
          measure();
        },
        () => {},
      );
    });
    observer.observe(home);
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
      home.removeEventListener("focusin", queue);
      home.removeEventListener("focusout", queue);
      canvas.removeAttribute("data-awaiting");
      stop();
    };
  }, [sprites, side, unavailable, crossing, reduced]);

  return (
    <>
      <canvas ref={overlay} className={styles.journey} data-journey aria-hidden="true" hidden />
      <canvas
        ref={tour}
        className={styles.journey}
        data-tour
        data-airborne
        aria-hidden="true"
        hidden
      />
    </>
  );
}
