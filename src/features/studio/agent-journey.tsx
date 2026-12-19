import { useLayoutEffect, useRef } from "react";
import { ease } from "../motion";
import { scenes } from "./scene-art";
import { PORTRAITS, type Portrait } from "./studio-view-model";
import { useStudioView, type Side } from "./use-viewpoint";
import styles from "./studio-scene.module.css";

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

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fraction = (t: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (t - from) / (to - from)));

function curve(a: number, b: number, c: number, d: number, t: number) {
  const s = 1 - t;
  return s ** 3 * a + 3 * s * s * t * b + 3 * s * t * t * c + t ** 3 * d;
}

interface Traveler {
  agent: Portrait["agent"];
  sheet: HTMLImageElement;
  origin: HTMLElement;
  landing: HTMLElement;
}

function paintAgent(
  ctx: CanvasRenderingContext2D,
  { agent, sheet, origin, landing }: Traveler,
  side: Side,
  progress: number,
  scale: number,
  bottom: number,
  width: number,
) {
  const route = routes[agent];
  const [start, edge, turn, end] = route.times;
  const from = origin.getBoundingClientRect();
  const to = landing.getBoundingClientRect();
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  const left = agent === "codex";
  const lane = left ? 1 : -1;
  const unit = Math.min(73, Math.max(26, width * 0.054));
  const margin = Math.min(72, Math.max(18, width * 0.045));
  const wall = left ? margin : width - margin;
  const exit = bottom - unit * 0.62;
  // Desktop portraits sit alongside the label, mobile portraits sit above it.
  const ledge = width > 760 ? to.top : to.top - unit * 0.52;
  // The painted sprite extends 28.5% beyond each side of its CSS box.
  const finalSize = to.width * 1.57;
  const targetX = to.left + to.width / 2 + (agent === "gemini" ? finalSize * 0.05 : 0);

  // Sweep out to the page edges, clear the text, then turn into each card.
  function point(t: number) {
    if (t <= edge) {
      const a = fraction(t, start, edge);
      return {
        x: curve(x, x + lane * unit * 0.3, wall, wall, a),
        y:
          side === "outside" && left && width > 760
            ? curve(y, exit - unit * 0.65, exit - unit * 0.4, exit, a)
            : curve(y, y - unit * 0.32, exit - unit * 1.35, exit, a),
      };
    }
    if (t <= turn) {
      const b = fraction(t, edge, turn);
      return { x: wall - lane * Math.sin(b * Math.PI) * margin * 0.3, y: mix(exit, ledge, b) };
    }
    const c = fraction(t, turn, end);
    return {
      x: mix(wall, targetX, ease(c, 0, 0.86)),
      y: mix(ledge, to.top + to.height / 2, ease(c, 0.52, 1)),
    };
  }

  const pose = point(progress);
  const a = fraction(progress, start, edge);
  const c = fraction(progress, turn, end);
  const u = fraction(progress, start, end);
  const size = mix(
    mix(route[side] * scale * (320 / 124), unit * 1.53, ease(a, 0, 1)),
    finalSize,
    ease(c, 0.5, 1),
  );
  const rest = left ? 5 : 4;
  const frame = Math.round(
    side === "outside"
      ? mix(11, rest, ease(u, 0, 1))
      : rest * ease(u * 1.3, 0, 1) + (7 - rest) * Math.sin(u * Math.PI),
  );

  ctx.save();
  const trail = ease(u, 0, 0.25) * (1 - ease(u, 0.8, 1));
  if (trail > 0) {
    ctx.lineCap = "round";
    ctx.strokeStyle = route.tint;
    ctx.globalAlpha = trail * 0.48;
    let prev = pose;
    for (let k = 1; k <= 18; k++) {
      const next = point(progress - k * 0.0028);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(next.x, next.y);
      ctx.lineWidth = unit * 0.11 * (1 - k / 20);
      ctx.stroke();
      prev = next;
    }
  }
  ctx.globalAlpha = ease(progress, 0, 0.064);
  ctx.translate(pose.x, pose.y);
  ctx.rotate(lane * (0.37 * Math.sin(a * Math.PI) - 0.31 * Math.sin(c * Math.PI)));
  const cell = sheet.naturalWidth / 4;
  ctx.drawImage(
    sheet,
    (frame % 4) * cell,
    Math.floor(frame / 4) * cell,
    cell,
    cell,
    -size / 2,
    -size / 2,
    size,
    size,
  );
  ctx.restore();
}

export function AgentJourney() {
  const { side, unavailable, crossing, reduced } = useStudioView();
  const overlay = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (unavailable || crossing || reduced) return undefined;
    const canvas = overlay.current!;
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    const home = document.getElementById("home")!;
    const art = home.querySelector<HTMLElement>("." + styles.art)!;
    const empty = art.querySelector<HTMLImageElement>("." + styles.empty)!;
    const header = document.querySelector("header")!;
    const travelers = PORTRAITS.map(({ agent, slug }) => ({
      agent,
      sheet: new Image(),
      origin: document.getElementById("compare-" + slug)!,
      landing: document.querySelector<HTMLElement>(`[data-landing][data-agent="${agent}"]`)!,
    }));

    let frame = 0;
    let end = 0;
    function stop() {
      canvas.hidden = true;
      canvas.width = 0;
      home.removeAttribute("data-departed");
      home.style.removeProperty("--lift");
    }
    const paint = () => {
      frame = 0;
      const progress = fraction(scrollY, 10, end);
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
      const width = document.documentElement.clientWidth;
      const height = innerHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      const scale = art.getBoundingClientRect().width / scenes[side].width;
      if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
      if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      for (const traveler of travelers)
        paintAgent(context, traveler, side, progress, scale, bottom, width);
      home.toggleAttribute("data-departed", true);
      home.style.setProperty("--lift", String(ease(progress, 0, 0.064)));
      canvas.hidden = false;
    };
    function queue() {
      if (!frame && (scrollY < end || canvas.hasAttribute("data-awaiting"))) {
        frame = requestAnimationFrame(paint);
      }
    }
    function measure() {
      // Finish just before the bottom of the studio passes behind the header.
      end = Math.max(11, home.offsetHeight - header.offsetHeight - 22);
      queue();
    }

    // Keep both static endpoints intact until every piece is ready. Deep
    // links into Work or About need none of the extra images.
    let disposed = false;
    const resize = new ResizeObserver(measure);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || disposed) return;
      observer.disconnect();
      empty.src = `/scene/${side}-clear.webp`;
      const sheets = travelers.map(({ agent, sheet }) => {
        sheet.fetchPriority = "low";
        sheet.src = `/scene/${routes[agent].color}-journey.webp`;
        return sheet.decode();
      });
      void Promise.all([empty.decode(), ...sheets]).then(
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
  }, [side, unavailable, crossing, reduced]);

  return <canvas ref={overlay} className={styles.journey} data-journey aria-hidden="true" hidden />;
}
