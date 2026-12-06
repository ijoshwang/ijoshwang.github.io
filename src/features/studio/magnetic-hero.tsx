"use client";

import { useCallback, useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import {
  buildPinGrid,
  clamp,
  drawStaticReducedMotionField,
  MAX_CONCURRENT_RIPPLES,
  readPaletteFromTheme,
  stepAndDrawField,
  type FieldSimulation,
} from "./magnetic-field-engine";

interface MagneticHeroProps {
  identity: Profile["identity"];
  onExploreWork: () => void;
}

export function MagneticHero({ identity, onExploreWork }: MagneticHeroProps) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<FieldSimulation | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = motionQuery.matches;

    const initialRect = stage.getBoundingClientRect();
    const initialWidth = Math.max(1, initialRect.width);
    const initialHeight = Math.max(1, initialRect.height);
    const initialGrid = buildPinGrid(initialWidth, initialHeight);
    const initialPalette = readPaletteFromTheme(stage);

    const sim: FieldSimulation = {
      width: initialWidth,
      height: initialHeight,
      spacing: initialGrid.spacing,
      pins: initialGrid.pins,
      ripples: [],
      nextRippleAccentIndex: 0,
      palette: initialPalette,
      pointer: {
        active: false,
        rawX: initialWidth * 0.5,
        rawY: initialHeight * 0.5,
        smoothX: initialWidth * 0.5,
        smoothY: initialHeight * 0.5,
        prevX: initialWidth * 0.5,
        prevY: initialHeight * 0.5,
        speed: 0,
        strength: 0,
      },
      lastTimestamp: 0,
    };
    simRef.current = sim;

    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sim.width = width;
      sim.height = height;
      const rebuilt = buildPinGrid(width, height);
      sim.pins = rebuilt.pins;
      sim.spacing = rebuilt.spacing;

      if (reducedMotionRef.current) {
        drawStaticReducedMotionField(ctx, sim);
      }
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
    });
    resizeObserver.observe(stage);

    const syncThemePalette = () => {
      sim.palette = readPaletteFromTheme(stage);
      if (reducedMotionRef.current) {
        drawStaticReducedMotionField(ctx, sim);
      }
    };

    const themeHost = stage.closest<HTMLElement>("[data-theme]");
    const themeObserver = new MutationObserver(() => {
      syncThemePalette();
    });
    if (themeHost) {
      themeObserver.observe(themeHost, {
        attributes: true,
        attributeFilter: ["data-theme", "class", "style"],
      });
    }
    if (themeHost !== document.documentElement) {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme", "class", "style"],
      });
    }

    let rafId = 0;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      if (reducedMotionRef.current || document.hidden) {
        rafId = 0;
        return;
      }
      stepAndDrawField(ctx, sim, performance.now());
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotionRef.current || document.hidden || rafId !== 0) return;
      sim.lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        stopLoop();
        sim.ripples = [];
        drawStaticReducedMotionField(ctx, sim);
      } else {
        startLoop();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reducedMotionRef.current) {
        startLoop();
      }
    };

    motionQuery.addEventListener("change", handleMotionPreferenceChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (reducedMotionRef.current) {
      drawStaticReducedMotionField(ctx, sim);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionPreferenceChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      simRef.current = null;
    };
  }, []);

  const updatePointerFromEvent = useCallback((clientX: number, clientY: number) => {
    const stage = stageRef.current;
    const sim = simRef.current;
    if (!stage || !sim || reducedMotionRef.current) return;

    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (!sim.pointer.active) {
      sim.pointer.smoothX = x;
      sim.pointer.smoothY = y;
      sim.pointer.prevX = x;
      sim.pointer.prevY = y;
    }
    sim.pointer.active = true;
    sim.pointer.rawX = x;
    sim.pointer.rawY = y;
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      updatePointerFromEvent(event.clientX, event.clientY);
    },
    [updatePointerFromEvent],
  );

  const handlePointerLeave = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    sim.pointer.active = false;
  }, []);

  const handlePointerRelease = useCallback((event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    const sim = simRef.current;
    if (!sim) return;
    sim.pointer.active = false;
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      if (event.target instanceof Element && event.target.closest("button, a, h1, p")) return;

      const stage = stageRef.current;
      const sim = simRef.current;
      if (!stage || !sim) return;

      updatePointerFromEvent(event.clientX, event.clientY);
      if (reducedMotionRef.current) return;

      const rect = stage.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const farCorner = Math.max(
        Math.hypot(x, y),
        Math.hypot(sim.width - x, y),
        Math.hypot(x, sim.height - y),
        Math.hypot(sim.width - x, sim.height - y),
      );

      const accentIndex = sim.nextRippleAccentIndex;
      sim.nextRippleAccentIndex += 1;

      if (sim.ripples.length >= MAX_CONCURRENT_RIPPLES) {
        sim.ripples.shift();
      }
      sim.ripples.push({
        x,
        y,
        startTime: performance.now(),
        duration: clamp(1250 + farCorner * 0.55, 1350, 2100),
        maxRadius: farCorner + 72,
        accentIndex,
      });
    },
    [updatePointerFromEvent],
  );

  return (
    <section
      ref={stageRef}
      aria-label={`${identity.name} interactive magnetic light field`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerRelease}
      onPointerCancel={handlePointerRelease}
      className="relative -mx-4 flex min-h-[460px] touch-pan-y items-center justify-center overflow-hidden sm:-mx-8 sm:min-h-[540px] xl:-mx-20 min-[1400px]:-mx-32"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Soft optical clearing backdrop feather for WCAG AA contrast without a card cage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 48% 54% at 50% 50%, color-mix(in srgb, var(--bg-canvas) 94%, transparent) 0%, color-mix(in srgb, var(--bg-canvas) 78%, transparent) 40%, color-mix(in srgb, var(--bg-canvas) 22%, transparent) 66%, transparent 84%)",
        }}
      />

      <div className="pointer-events-none relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-16">
        <h1 className="font-display pointer-events-auto max-w-[32ch] cursor-text select-text text-balance text-[clamp(2.05rem,4.3vw,3.75rem)] leading-[1.08] font-medium tracking-[-0.03em]">
          <span className="text-[var(--ink-primary)]/80">{identity.heroHeadlineLines[0]} </span>
          <span className="bg-gradient-to-r from-[var(--accent-coding)] via-[var(--ink-primary)]/90 to-[var(--accent-shared)] bg-clip-text font-semibold text-transparent">
            {identity.heroHeadlineLines[1]}
          </span>
        </h1>

        <p className="pointer-events-auto mt-5 max-w-[46ch] cursor-text select-text text-balance text-body text-[var(--ink-secondary)] sm:text-[1.125rem] sm:leading-[1.58]">
          {identity.heroSubheadline}
        </p>

        <div className="pointer-events-auto mt-8">
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onExploreWork}
            className="craft-interactive group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[var(--ink-primary)] px-6 py-3 text-sm font-medium text-[var(--bg-canvas)] shadow-[var(--shadow-mini)] hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-coding)]"
          >
            <span>{identity.heroCtaLabel}</span>
            <ArrowDown className="craft-interactive h-4 w-4 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
