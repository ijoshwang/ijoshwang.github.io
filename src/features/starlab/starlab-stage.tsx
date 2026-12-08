"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowLeftRight,
  BellRing,
  BookOpen,
  CalendarClock,
  Check,
  Database,
  Lock,
  RefreshCw,
  RotateCcw,
  Scale,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
} from "lucide-react";
import type {
  Profile,
  StarLabAgentId,
  StarLabCorePillarId,
  StarLabLoopStageId,
  StarLabScenarioId,
} from "@/domain/profile-schema";
import {
  SWAP_SPECIALIST_ORDER,
  type EnrichedAgentChip,
  type StarLabViewState,
} from "./starlab-view-model";

export interface StarLabStageProps {
  starlab: Profile["starlab"];
  view: StarLabViewState;
  onSelectScenario: (scenarioId: StarLabScenarioId) => void;
  onAdvanceSwapAgent: () => void;
  onApproveGate: () => void;
  onReplay: () => void;
}

const EASE_CRAFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SPRING_SNAP = {
  type: "spring" as const,
  stiffness: 280,
  damping: 26,
  mass: 0.8,
};

interface AgentTraceSpec {
  topXPercent: string;
  downPath: string;
  upPath: string;
  bottomXPercent: string;
}

/**
 * Coordinates in viewBox "0 0 1000 72" connecting the 5 external agent chips
 * down into the left Shared OS Core (x: 200..440) of the StarLab OS chassis.
 */
const AGENT_TRACE_SPECS: Record<StarLabAgentId, AgentTraceSpec> = {
  "chatgpt-dot": {
    topXPercent: "12.5%",
    bottomXPercent: "22%",
    downPath: "M 125 0 C 125 40, 220 30, 220 72",
    upPath: "M 220 72 C 220 30, 125 40, 125 0",
  },
  "grok-bot": {
    topXPercent: "31%",
    bottomXPercent: "27%",
    downPath: "M 310 0 C 310 38, 270 34, 270 72",
    upPath: "M 270 72 C 270 34, 310 38, 310 0",
  },
  codex: {
    topXPercent: "52.5%",
    bottomXPercent: "33%",
    downPath: "M 525 0 C 525 42, 330 28, 330 72",
    upPath: "M 330 72 C 330 28, 525 42, 525 0",
  },
  antigravity: {
    topXPercent: "69.5%",
    bottomXPercent: "38%",
    downPath: "M 695 0 C 695 46, 380 24, 380 72",
    upPath: "M 380 72 C 380 24, 695 46, 695 0",
  },
  "claude-code": {
    topXPercent: "86.5%",
    bottomXPercent: "43%",
    downPath: "M 865 0 C 865 48, 430 20, 430 72",
    upPath: "M 430 72 C 430 20, 865 48, 865 0",
  },
};

function AgentGlyph({ id, color, softBg }: { id: StarLabAgentId; color: string; softBg?: string }) {
  const badgeStyle = {
    color,
    backgroundColor: softBg ?? `color-mix(in srgb, ${color} 12%, var(--surface-subtle))`,
    borderColor: `color-mix(in srgb, ${color} 28%, var(--border-subtle))`,
  };

  return (
    <span
      aria-hidden="true"
      className="craft-color inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] border"
      style={badgeStyle}
    >
      {id === "chatgpt-dot" && (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <g stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" opacity="0.88">
            <ellipse cx="12" cy="12" rx="8" ry="4.4" transform="rotate(0 12 12)" />
            <ellipse cx="12" cy="12" rx="8" ry="4.4" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="8" ry="4.4" transform="rotate(120 12 12)" />
          </g>
          <circle cx="12" cy="12" r="2.9" fill="currentColor" />
        </svg>
      )}

      {id === "grok-bot" && (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <circle
            cx="12"
            cy="12"
            r="7.2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeDasharray="34 9"
            strokeLinecap="round"
            transform="rotate(-24 12 12)"
          />
          <path
            d="M 6.5 18.2 L 18.2 5.8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="9.6" cy="10.4" r="1.25" fill="currentColor" />
          <circle cx="14.6" cy="13.8" r="1.25" fill="currentColor" />
        </svg>
      )}

      {id === "codex" && (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <rect
            x="3.2"
            y="4.5"
            width="17.6"
            height="15"
            rx="4.6"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M 7.8 9.7 L 10.7 12 L 7.8 14.3"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="12.6"
            y1="14.3"
            x2="16.2"
            y2="14.3"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="15.4" cy="9.6" r="1.15" fill="currentColor" />
        </svg>
      )}

      {id === "antigravity" && (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <path
            d="M 10.8 3.6 C 11.4 8 13.7 10.3 18.1 11 C 13.7 11.7 11.4 14 10.8 18.4 C 10.1 14 7.8 11.7 3.4 11 C 7.8 10.3 10.1 8 10.8 3.6 Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M 18.4 14.5 C 18.7 16.4 19.6 17.3 21.5 17.6 C 19.6 17.9 18.7 18.8 18.4 20.7 C 18.1 18.8 17.2 17.9 15.3 17.6 C 17.2 17.3 18.1 16.4 18.4 14.5 Z"
            fill="currentColor"
          />
        </svg>
      )}

      {id === "claude-code" && (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <path
            d="M12 3.5V20.5M4.6 7.8L19.4 16.2M19.4 7.8L4.6 16.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="12"
            cy="12"
            r="2.2"
            fill="var(--surface-elevated)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      )}
    </span>
  );
}

function CorePillarGlyph({ id, color }: { id: StarLabCorePillarId; color: string }) {
  const style = { color };
  if (id === "memory") {
    return <Database className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  }
  if (id === "skills") {
    return <BookOpen className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  }
  return <ShieldCheck className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
}

function LoopStageGlyph({ id, color }: { id: StarLabLoopStageId; color: string }) {
  const style = { color };
  if (id === "schedules") {
    return <CalendarClock className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  }
  if (id === "evals") {
    return <Scale className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  }
  return <UserCheck className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
}

function ScenarioTabGlyph({ id }: { id: StarLabScenarioId }) {
  if (id === "swap-agents") {
    return <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  if (id === "daily-ops") {
    return <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  if (id === "proactive-shopping") {
    return <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  return <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

/**
 * Precision SVG gear path helper for the interlocking Core <-> Evolution Loop mechanism.
 */
function GearWheelSvg({
  size = 28,
  color,
  teeth = 8,
  spinDirection = 1,
  spinning = false,
  prefersReducedMotion = false,
  duration = 12,
}: {
  size?: number;
  color: string;
  teeth?: number;
  spinDirection?: 1 | -1;
  spinning?: boolean;
  prefersReducedMotion?: boolean;
  duration?: number;
}) {
  const angles = Array.from({ length: teeth }, (_, idx) => (idx * 360) / teeth);

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="none"
      animate={spinning && !prefersReducedMotion ? { rotate: spinDirection * 360 } : { rotate: 0 }}
      transition={
        spinning && !prefersReducedMotion
          ? { repeat: Infinity, duration, ease: "linear" }
          : { duration: 0.4, ease: EASE_CRAFT }
      }
      className="shrink-0"
    >
      {angles.map((angle) => (
        <rect
          key={angle}
          x="18.2"
          y="3"
          width="3.6"
          height="5.4"
          rx="1.2"
          fill={color}
          opacity="0.88"
          transform={`rotate(${angle} 20 20)`}
        />
      ))}
      <circle
        cx="20"
        cy="20"
        r="11.5"
        fill="var(--surface-elevated)"
        stroke={color}
        strokeWidth="2.1"
      />
      <circle
        cx="20"
        cy="20"
        r="4.5"
        fill={color}
        fillOpacity="0.2"
        stroke={color}
        strokeWidth="1.7"
      />
    </motion.svg>
  );
}

/**
 * Expressive, stressed Overloaded Human Brain graphic for the "Before" contrast.
 * Pulses, jitters slightly, and radiates red tension waves to convey imminent cognitive overload.
 */
function OverloadedBrainVisual({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  return (
    <div className="relative flex h-[112px] w-[116px] shrink-0 items-center justify-center">
      {/* Expanding red pressure shockwaves */}
      {!prefersReducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full border border-[var(--accent-danger)]/45"
            animate={{ scale: [0.84, 1.16], opacity: [0.55, 0] }}
            transition={{ repeat: Infinity, duration: 1.65, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full bg-[var(--accent-danger)]/12 blur-[6px]"
            animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.45, 0.85, 0.45] }}
            transition={{ repeat: Infinity, duration: 1.15, ease: "easeInOut" }}
          />
        </>
      )}

      <motion.svg
        aria-hidden="true"
        viewBox="0 0 116 108"
        className="relative z-10 h-[106px] w-[112px]"
        fill="none"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, -1.1, 1.2, -0.8, 0.9, 0],
                y: [0, -1, 0.6, -1.2, 0.4, 0],
                rotate: [0, -1.4, 1.5, -1.1, 1.1, 0],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                repeat: Infinity,
                duration: 0.72,
                repeatDelay: 0.55,
                ease: "easeInOut",
              }
        }
      >
        {/* Radiating overload sparks & fracture bolts */}
        <motion.g
          stroke="var(--accent-danger)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { repeat: Infinity, duration: 0.9, ease: "easeInOut" }
          }
        >
          <path d="M58 4 L58 12" />
          <path d="M23 14 L29 20" />
          <path d="M93 14 L87 20" />
          <path d="M10 38 L18 40" />
          <path d="M106 38 L98 40" />
          {/* Twin lightning stress bolts */}
          <path d="M19 25 L25 27 L22 31 L28 33" />
          <path d="M97 25 L91 27 L94 31 L88 33" />
        </motion.g>

        {/* Pressure wave arcs around the swollen brain dome */}
        <path
          d="M27 29 C23 22, 26 14, 34 11"
          stroke="var(--accent-danger)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M89 29 C93 22, 90 14, 82 11"
          stroke="var(--accent-danger)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Swollen Overloaded Brain Hemispheres */}
        <path
          d="M42 54 C31 54, 25 46, 28 37 C24 29, 31 20, 41 21 C45 15, 54 14, 58 19 C62 14, 71 15, 75 21 C85 20, 92 29, 88 37 C91 46, 85 54, 74 54 Z"
          fill="var(--accent-danger-soft)"
          stroke="var(--accent-danger)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Tangled neural overload fissures */}
        <path
          d="M58 19 V53 M37 30 C43 27, 46 34, 52 31 M64 31 C70 34, 73 27, 79 30 M35 42 C41 39, 46 46, 53 42 M63 42 C70 46, 75 39, 81 42 M45 23 L49 27 M71 23 L67 27"
          stroke="var(--accent-danger)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Heat core glow inside brain */}
        <circle cx="58" cy="36" r="6" fill="var(--accent-danger)" fillOpacity="0.24" />
        <circle cx="58" cy="36" r="2.5" fill="var(--accent-danger)" />

        {/* Strained dashed tether to human head */}
        <path
          d="M58 54 V62"
          stroke="var(--accent-danger)"
          strokeWidth="1.6"
          strokeDasharray="2.5 2.5"
        />

        {/* Human silhouette carrying the mental load */}
        <circle
          cx="58"
          cy="72"
          r="9.5"
          fill="var(--surface-elevated)"
          stroke="var(--ink-secondary)"
          strokeWidth="1.8"
        />
        <path
          d="M38 103 C40 89, 48 84, 58 84 C68 84, 76 89, 78 103"
          fill="var(--surface-elevated)"
          stroke="var(--ink-secondary)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </motion.svg>
    </div>
  );
}

/**
 * Scroll-driven morph conduit connecting the chaotic red overloaded brain ("Before")
 * downward into the calm structured externalized brain ("StarLab OS").
 */
function BrainExternalizationConduit({
  label,
  prefersReducedMotion,
}: {
  label: string;
  prefersReducedMotion: boolean;
}) {
  const conduitRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: conduitRef,
    offset: ["start 86%", "end 34%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.45,
  });

  const badgeY = useTransform(smoothProgress, [0, 1], [-18, 18]);
  const dangerOpacity = useTransform(smoothProgress, [0, 0.45, 0.72], [1, 0.4, 0]);
  const dangerScale = useTransform(smoothProgress, [0, 0.65], [1, 0.72]);
  const dangerRotate = useTransform(smoothProgress, [0, 0.65], [0, -18]);

  const calmOpacity = useTransform(smoothProgress, [0.28, 0.62, 1], [0, 0.8, 1]);
  const calmScale = useTransform(smoothProgress, [0.28, 1], [0.72, 1.04]);
  const calmRotate = useTransform(smoothProgress, [0.28, 1], [18, 0]);

  const calmTrackScaleY = useTransform(smoothProgress, [0, 1], [0.05, 1]);

  return (
    <div
      ref={conduitRef}
      className="relative flex flex-col items-center justify-center py-5 sm:py-7"
    >
      {/* Vertical conduit rail behind the morphing brain medallion */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative flex h-[72px] w-12 items-center justify-center sm:h-[86px]"
      >
        {/* Background dashed danger-to-indigo rail */}
        <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[var(--accent-danger-border)] via-[var(--border-strong)] to-[var(--accent-coding-border)]" />

        {/* Scroll-filled calm indigo/teal rail */}
        <motion.span
          className="absolute inset-y-0 left-1/2 w-[2.5px] origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-[var(--accent-coding)] to-[var(--accent-shared)]"
          style={prefersReducedMotion ? { scaleY: 1 } : { scaleY: calmTrackScaleY }}
        />

        {/* Floating morphing brain medallion riding down the scroll progress */}
        <motion.div
          className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent-coding-border)] bg-[var(--surface-elevated)] shadow-[var(--shadow-mini)]"
          style={prefersReducedMotion ? undefined : { y: badgeY }}
        >
          {/* Chaotic overloaded red brain (visible near top of scroll) */}
          <motion.svg
            viewBox="0 0 36 36"
            className="absolute inset-0 h-full w-full p-1.5"
            fill="none"
            style={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: dangerOpacity, scale: dangerScale, rotate: dangerRotate }
            }
          >
            <path
              d="M12 24 C8 24, 6.5 21, 7.8 18 C6.5 14.8, 9.2 11.2, 13.2 12 C14.8 9.6, 17.4 9.6, 18 11.6 C18.6 9.6, 21.2 9.6, 22.8 12 C26.8 11.2, 29.5 14.8, 28.2 18 C29.5 21, 28 24, 24 24 Z"
              fill="var(--accent-danger-soft)"
              stroke="var(--accent-danger)"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M18 11.5 V23.5 M12 17 L15 19 M24 17 L21 19 M18 4 V7 M8 8 L10 10 M28 8 L26 10"
              stroke="var(--accent-danger)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </motion.svg>

          {/* Calm structured externalized StarLab OS brain (blooms in as you scroll down) */}
          <motion.svg
            viewBox="0 0 36 36"
            className="absolute inset-0 h-full w-full p-1.5"
            fill="none"
            style={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: calmOpacity, scale: calmScale, rotate: calmRotate }
            }
          >
            <path
              d="M14 25 C10.5 25, 9 22.5, 10.2 19.6 C9.2 17, 11.4 13.8, 14.5 14.3 C15.8 12.2, 18 11.8, 18 14 L18 25 Z"
              fill="var(--accent-coding-soft)"
              stroke="var(--accent-coding)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M22 25 C25.5 25, 27 22.5, 25.8 19.6 C26.8 17, 24.6 13.8, 21.5 14.3 C20.2 12.2, 18 11.8, 18 14 L18 25 Z"
              fill="var(--accent-shared-soft)"
              stroke="var(--accent-shared)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="14" cy="18.5" r="1.4" fill="var(--accent-coding)" />
            <circle cx="22" cy="18.5" r="1.4" fill="var(--accent-shared)" />
            <path
              d="M14 21.5 H18 M18 16.5 H22"
              stroke="var(--ink-muted)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </motion.svg>
        </motion.div>

        {/* Bottom downward arrowhead */}
        <svg
          viewBox="0 0 16 10"
          className="absolute -bottom-1 left-1/2 h-2.5 w-4 -translate-x-1/2"
          fill="none"
        >
          <path
            d="M3 2 L8 8 L13 2"
            stroke="var(--accent-coding)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <span className="mt-1.5 inline-flex items-center gap-2 rounded-full border border-[var(--accent-coding-border)] bg-[var(--accent-coding-soft)]/70 px-3.5 py-1 text-xs font-medium text-[var(--accent-coding)] select-text sm:text-sm">
        <span>{label}</span>
      </span>
    </div>
  );
}

function AgentChipCard({
  item,
  interactive,
  onClick,
  prefersReducedMotion,
}: {
  item: EnrichedAgentChip;
  interactive: boolean;
  onClick?: () => void;
  prefersReducedMotion: boolean;
}) {
  const isSolid = item.connectionStyle === "solid";
  const isDashed = item.connectionStyle === "dashed";

  const content = (
    <>
      <div className="flex items-center gap-2">
        <AgentGlyph
          id={item.chip.id}
          color={isSolid ? item.tokens.color : "var(--ink-muted)"}
          softBg={isSolid ? item.tokens.soft : undefined}
        />
        <div className="min-w-0 text-left">
          <div
            className="truncate font-display text-xs leading-tight font-semibold tracking-[-0.01em] sm:text-[13px]"
            style={{ color: isSolid ? "var(--ink-primary)" : "var(--ink-secondary)" }}
          >
            {item.chip.name}
          </div>
          <div className="truncate text-[11px] leading-tight text-[var(--ink-muted)]">
            {item.chip.short}
          </div>
        </div>
      </div>

      <div className="ml-1 flex shrink-0 items-center gap-1.5">
        {item.statusPill && (
          <span
            className="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
            style={{
              backgroundColor: isSolid ? item.tokens.soft : "var(--surface-subtle)",
              color: isSolid ? item.tokens.color : "var(--ink-muted)",
              border: `1px solid ${isSolid ? item.tokens.border : "var(--border-subtle)"}`,
            }}
          >
            {item.statusPill}
          </span>
        )}
        <span
          aria-hidden="true"
          className="craft-color h-2 w-2 rounded-full"
          style={{
            backgroundColor: isSolid ? item.tokens.color : "var(--border-strong)",
            boxShadow: isSolid
              ? `0 0 8px 1px color-mix(in srgb, ${item.tokens.color} 72%, transparent)`
              : "none",
          }}
        />
      </div>
    </>
  );

  const sharedClasses =
    "craft-interactive relative flex min-w-0 items-center justify-between gap-2 rounded-[12px] border px-2.5 py-2";
  const sharedStyle = {
    borderStyle: isDashed ? ("dashed" as const) : ("solid" as const),
    borderColor: isSolid
      ? item.tokens.color
      : isDashed
        ? item.tokens.border
        : "var(--border-subtle)",
    backgroundColor: isSolid
      ? `color-mix(in srgb, ${item.tokens.soft} 68%, var(--surface-elevated))`
      : "var(--surface-elevated)",
    boxShadow: isSolid
      ? `0 0 0 1px color-mix(in srgb, ${item.tokens.color} 14%, transparent), var(--shadow-mini)`
      : "none",
  };

  if (interactive && onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        className={`${sharedClasses} cursor-pointer hover:-translate-y-0.5`}
        style={sharedStyle}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <div className={sharedClasses} style={sharedStyle}>
      {content}
    </div>
  );
}

export function StarLabStage({
  starlab,
  view,
  onSelectScenario,
  onAdvanceSwapAgent,
  onApproveGate,
  onReplay,
}: StarLabStageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const uid = useId().replace(/:/g, "");
  const scenarioTabRefs = useRef<Partial<Record<StarLabScenarioId, HTMLButtonElement | null>>>({});

  // Derive step phase (0 -> 1 -> 2) from scenario + replayNonce without synchronous setState in effects
  const phaseKey = `${view.activeScenario.id}:${view.replayNonce}`;
  const [phaseProgress, setPhaseProgress] = useState<{ key: string; step: number }>({
    key: phaseKey,
    step: 2,
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }
    const activeKey = phaseKey;
    const t1 = window.setTimeout(() => {
      setPhaseProgress({ key: activeKey, step: 1 });
    }, 460);
    const t2 = window.setTimeout(() => {
      setPhaseProgress({ key: activeKey, step: 2 });
    }, 1050);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phaseKey, prefersReducedMotion]);

  const phase = prefersReducedMotion ? 2 : phaseProgress.key === phaseKey ? phaseProgress.step : 0;

  // Gently auto-swap specialist agents during Case 1 so the solid/dashed connector animation stays alive
  useEffect(() => {
    if (prefersReducedMotion || view.activeScenario.id !== "swap-agents") {
      return undefined;
    }
    const interval = window.setInterval(() => {
      onAdvanceSwapAgent();
    }, 3000);
    return () => {
      window.clearInterval(interval);
    };
  }, [view.activeScenario.id, prefersReducedMotion, onAdvanceSwapAgent]);

  const handleScenarioKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      const total = view.scenarios.length;
      if (total === 0) return;

      let targetIndex: number | null = null;
      if (event.key === "ArrowRight") {
        targetIndex = (currentIndex + 1) % total;
      } else if (event.key === "ArrowLeft") {
        targetIndex = (currentIndex - 1 + total) % total;
      } else if (event.key === "Home") {
        targetIndex = 0;
      } else if (event.key === "End") {
        targetIndex = total - 1;
      }

      if (targetIndex === null) return;
      const next = view.scenarios[targetIndex];
      if (!next) return;

      event.preventDefault();
      onSelectScenario(next.id);
      scenarioTabRefs.current[next.id]?.focus();
    },
    [onSelectScenario, view.scenarios],
  );

  const isSwapCase = view.activeScenario.id === "swap-agents";
  const isDailyOps = view.activeScenario.id === "daily-ops";
  const isShopping = view.activeScenario.id === "proactive-shopping";
  const isSelfEvo = view.activeScenario.id === "self-evolution";

  const showOrchestratorPush =
    Boolean(view.activeScenario.orchestratorPushLabel) && (prefersReducedMotion || phase >= 2);
  const showRulesChecked =
    Boolean(view.activeScenario.checkedRules?.length) && (prefersReducedMotion || phase >= 1);

  const stageAmbientBackground = isSelfEvo
    ? "radial-gradient(48% 68% at 22% 18%, var(--glow-coding), transparent 72%), radial-gradient(46% 68% at 50% 52%, var(--glow-os), transparent 70%), radial-gradient(48% 68% at 78% 18%, var(--glow-shared), transparent 72%)"
    : `radial-gradient(56% 72% at 50% 38%, color-mix(in srgb, ${view.activeTokens.color} 11%, transparent), transparent 74%)`;

  return (
    <div className="select-text">
      {/* Section Header */}
      <div className="max-w-[66ch]">
        <p className="font-mono text-xs font-medium tracking-[0.04em] text-[var(--accent-coding)] uppercase">
          {starlab.eyebrow}
        </p>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <h2
            id="starlab-stage-heading"
            className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            {starlab.name}
          </h2>
          <span className="font-mono text-sm text-[var(--ink-muted)]">{starlab.period}</span>
        </div>

        <p className="mt-2.5 text-[1.0625rem] leading-snug font-medium tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[1.125rem]">
          {starlab.tagline}
        </p>

        <p className="mt-2 text-body text-[var(--ink-secondary)]">{starlab.summary}</p>
      </div>

      {/* ===================================================================
          BEFORE: Tall Vertical Vendor Silos -> Overloaded Human Brain (Near Explosion)
          =================================================================== */}
      <div className="silo-plane-surface relative mt-7 overflow-hidden rounded-[22px] border border-dashed border-[var(--accent-danger-border)] p-4 sm:mt-8 sm:p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2"
          style={{
            background:
              "radial-gradient(72% 88% at 80% 50%, color-mix(in srgb, var(--accent-danger) 12%, transparent), transparent 74%)",
          }}
        />

        <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-body font-semibold text-[var(--ink-primary)]">
              {starlab.beforeTitle}
            </h3>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{starlab.beforeSubtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-danger-border)] bg-[var(--accent-danger-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-danger)]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent-danger)]"
            />
            {starlab.beforeLoadLabel}
          </span>
        </div>

        <div className="relative z-10 mt-4 grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-3">
          {/* 3 Sealed Vertical Silo Wells */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:col-span-6">
            {starlab.beforeSilos.map((silo) => (
              <div
                key={silo.id}
                className="flex flex-col overflow-hidden rounded-t-[8px] rounded-b-[14px] border-x-2 border-t border-b-[3px] border-[var(--border-strong)] bg-[var(--surface-elevated)]/95"
              >
                <div className="flex items-center justify-between gap-1 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1.5">
                  <span className="truncate text-xs font-semibold text-[var(--ink-primary)] sm:text-sm">
                    {silo.name}
                  </span>
                  <Lock className="h-3 w-3 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                </div>
                <div className="flex flex-1 flex-col divide-y divide-dashed divide-[var(--border-subtle)] px-2 py-1">
                  {silo.layers.map((layer, idx) => (
                    <div
                      key={layer}
                      className={`py-2 text-center text-xs leading-tight sm:text-[13px] ${
                        idx === 2
                          ? "font-medium text-[var(--accent-danger)]"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {layer}
                    </div>
                  ))}
                </div>
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full bg-gradient-to-r from-[var(--accent-danger-soft)] via-[var(--accent-danger-border)] to-[var(--accent-danger-soft)]"
                />
              </div>
            ))}
          </div>

          {/* Animated Red Chaos Streams slamming into the Brain (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden items-center justify-center lg:col-span-1 lg:flex"
          >
            <svg viewBox="0 0 56 108" className="h-[104px] w-14 overflow-visible" fill="none">
              {["M2 20 C24 20, 24 54, 52 54", "M2 54 H52", "M2 88 C24 88, 24 54, 52 54"].map(
                (pathD, idx) => (
                  <g key={pathD}>
                    <path
                      d={pathD}
                      stroke="var(--accent-danger)"
                      strokeWidth="1.6"
                      strokeOpacity="0.45"
                      strokeDasharray="4 4"
                    />
                    {!prefersReducedMotion && (
                      <motion.path
                        d={pathD}
                        stroke="var(--accent-danger)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                        animate={{
                          pathLength: [0.04, 0.28, 0.04],
                          pathOffset: [0, 0.45, 0.96],
                          opacity: [0, 0.95, 0],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.35,
                          delay: idx * 0.35,
                          ease: EASE_CRAFT,
                        }}
                      />
                    )}
                  </g>
                ),
              )}
              <path
                d="M46 49 L53 54 L46 59"
                stroke="var(--accent-danger)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Focal Point: Expressive Overloaded Human Brain */}
          <div className="flex items-center gap-3.5 rounded-[16px] border border-[var(--accent-danger-border)] bg-[var(--surface-elevated)]/95 px-4 py-3 shadow-[var(--shadow-mini)] lg:col-span-5">
            <OverloadedBrainVisual prefersReducedMotion={prefersReducedMotion} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {starlab.beforeHumanLabel}
                </p>
                <span className="font-mono text-[11px] font-semibold text-[var(--accent-danger)]">
                  MAX
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
                Copy-pasting memory, taste rules, and decisions by hand across every closed harness.
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--accent-danger-soft)]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--accent-os)] via-[var(--accent-danger)] to-[var(--accent-danger)]"
                  initial={{ width: "92%" }}
                  animate={
                    prefersReducedMotion ? { width: "96%" } : { width: ["91%", "99%", "94%"] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { repeat: Infinity, duration: 1.8, ease: "easeInOut" }
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          SCROLL-DRIVEN CONDUIT: Overloaded Brain Morphs -> Calm StarLab OS Brain
          =================================================================== */}
      <BrainExternalizationConduit
        label={starlab.bridgeLabel}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* ===================================================================
          EXTERNAL LAYER (ABOVE & OUTSIDE STARLAB OS): Lively Pluggable Agents
          =================================================================== */}
      <div className="relative">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium tracking-[0.02em] text-[var(--ink-muted)]">
            {starlab.externalLayerLabel}
          </span>
          {isSwapCase && (
            <span className="font-mono text-xs text-[var(--accent-coding)]">
              Click any specialist or watch hot-swap live
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Orchestrator Group */}
          <div className="relative rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/90 p-3 shadow-[var(--shadow-mini)] lg:col-span-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[var(--ink-primary)] sm:text-sm">
                  Orchestrator
                </span>
                <span className="ml-2 text-xs text-[var(--ink-muted)]">Daily coordinator</span>
              </div>

              {/* Live incoming push notification badge on Orchestrator (Cases 2 & 3) */}
              <AnimatePresence mode="wait">
                {showOrchestratorPush && view.activeScenario.orchestratorPushLabel && (
                  <motion.span
                    key={`${view.activeScenario.id}-${view.isGateApproved ? "ok" : "wait"}`}
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 4 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    transition={SPRING_SNAP}
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      borderColor: view.isGateApproved
                        ? "var(--accent-shared-border)"
                        : "var(--accent-os-border)",
                      backgroundColor: view.isGateApproved
                        ? "var(--accent-shared-soft)"
                        : "var(--accent-os-soft)",
                      color: view.isGateApproved ? "var(--accent-shared)" : "var(--accent-os)",
                    }}
                  >
                    {view.isGateApproved ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>{isShopping ? "Order confirmed" : "Approved"}</span>
                      </>
                    ) : (
                      <>
                        <BellRing className="h-3 w-3" aria-hidden="true" />
                        <span>{view.activeScenario.orchestratorPushLabel}</span>
                      </>
                    )}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {view.orchestrators.map((item) => (
                <AgentChipCard
                  key={item.chip.id}
                  item={item}
                  interactive={false}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </div>

          {/* Specialist Agents Group */}
          <div className="relative rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/90 p-3 shadow-[var(--shadow-mini)] lg:col-span-7">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[var(--ink-primary)] sm:text-sm">
                  Specialist Agents
                </span>
                <span className="ml-2 text-xs text-[var(--ink-muted)]">
                  Coding, research &amp; domain execution
                </span>
              </div>
              <span className="hidden rounded-full border border-dashed border-[var(--border-strong)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] sm:inline-block">
                + Any model
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {view.specialists.map((item) => (
                <AgentChipCard
                  key={item.chip.id}
                  item={item}
                  interactive={isSwapCase}
                  onClick={
                    isSwapCase
                      ? () => {
                          if (item.chip.id !== view.swapActiveAgentId) {
                            onAdvanceSwapAgent();
                          }
                        }
                      : undefined
                  }
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ===================================================================
            ANIMATED CURVED BEZIER CONNECTORS: External Agents <-> StarLab OS
            =================================================================== */}
        <div aria-hidden="true" className="relative hidden h-[68px] w-full lg:block">
          {/* Top junction pins */}
          {view.allAgents.map((item) => {
            const spec = AGENT_TRACE_SPECS[item.chip.id];
            const isSolid = item.connectionStyle === "solid";
            return (
              <span
                key={`top-pin-${item.chip.id}`}
                className="craft-color pointer-events-none absolute -top-[4px] z-20 h-[8px] w-[8px] -translate-x-1/2 rounded-full border"
                style={{
                  left: spec.topXPercent,
                  borderColor: isSolid ? item.tokens.color : "var(--border-strong)",
                  backgroundColor: isSolid ? item.tokens.color : "var(--surface-elevated)",
                  boxShadow: isSolid
                    ? `0 0 10px color-mix(in srgb, ${item.tokens.color} 72%, transparent)`
                    : "none",
                }}
              />
            );
          })}

          <svg
            viewBox="0 0 1000 72"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            {view.allAgents.map((item) => {
              const spec = AGENT_TRACE_SPECS[item.chip.id];
              const isSolid = item.connectionStyle === "solid";
              const isDashed = item.connectionStyle === "dashed";
              const isPushUp =
                (isDailyOps || isShopping) && item.chip.roleGroup === "orchestrator" && isSolid;
              const pulsePath = isPushUp ? spec.upPath : spec.downPath;
              const pulseColor =
                isPushUp && view.isGateApproved ? "var(--accent-shared)" : item.tokens.color;

              return (
                <g key={`trace-${item.chip.id}`}>
                  {/* Subtle baseline trace */}
                  <path
                    d={spec.downPath}
                    stroke="var(--border-strong)"
                    strokeWidth="1.4"
                    strokeOpacity="0.35"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Active Solid or Dashed Handoff Trace */}
                  {(isSolid || isDashed) && (
                    <motion.path
                      d={spec.downPath}
                      stroke={item.tokens.color}
                      strokeWidth={isSolid ? 2.2 : 1.7}
                      strokeDasharray={isDashed ? "6 6" : undefined}
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      initial={false}
                      animate={{
                        opacity: isSolid ? 0.85 : 0.48,
                        strokeDashoffset: isDashed && !prefersReducedMotion ? [0, -24] : 0,
                      }}
                      transition={
                        isDashed && !prefersReducedMotion
                          ? { repeat: Infinity, duration: 1.6, ease: "linear" }
                          : { duration: 0.28, ease: EASE_CRAFT }
                      }
                    />
                  )}

                  {/* Travelling Eased Light Pulse (Downward for Swap/Core, Upward for Orchestrator Push) */}
                  {!prefersReducedMotion && isSolid && (
                    <>
                      <motion.path
                        key={`glow-${view.activeScenario.id}-${view.swapActiveAgentId}-${view.replayNonce}-${item.chip.id}`}
                        d={pulsePath}
                        stroke={pulseColor}
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                        animate={{
                          pathLength: [0.02, 0.26, 0.04],
                          pathOffset: [0, 0.44, 0.96],
                          opacity: [0, 0.36, 0],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.4,
                          repeatDelay: 0.45,
                          ease: EASE_CRAFT,
                        }}
                      />
                      <motion.path
                        key={`beam-${view.activeScenario.id}-${view.swapActiveAgentId}-${view.replayNonce}-${item.chip.id}`}
                        d={pulsePath}
                        stroke={pulseColor}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                        animate={{
                          pathLength: [0.02, 0.22, 0.04],
                          pathOffset: [0, 0.46, 0.97],
                          opacity: [0, 1, 0],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.4,
                          repeatDelay: 0.45,
                          ease: EASE_CRAFT,
                        }}
                      />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Bottom pins landing on the StarLab OS chassis */}
          {view.allAgents.map((item) => {
            const spec = AGENT_TRACE_SPECS[item.chip.id];
            const isSolid = item.connectionStyle === "solid";
            return (
              <span
                key={`bottom-pin-${item.chip.id}`}
                className="craft-color pointer-events-none absolute -bottom-[4px] z-20 h-[8px] w-[8px] -translate-x-1/2 rounded-full border"
                style={{
                  left: spec.bottomXPercent,
                  borderColor: isSolid ? item.tokens.color : "var(--border-strong)",
                  backgroundColor: isSolid ? item.tokens.color : "var(--surface-elevated)",
                }}
              />
            );
          })}
        </div>

        {/* Mobile compact connector arrow */}
        <div aria-hidden="true" className="flex justify-center py-2 lg:hidden">
          <svg viewBox="0 0 24 22" className="h-5 w-6" fill="none">
            <path
              d="M12 1 V18 M7 13 L12 19 L17 13"
              stroke={view.activeTokens.color}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* ===================================================================
          MACHINED STARLAB OS CHASSIS
          Upper: 1. Shared OS Core <-> Interlocking Gears & Bridge <-> 2. Evolution Loop
          Lower: Compact 4-Case Scenario Tab Bar + Minimal Live Action Strip
          =================================================================== */}
      <div
        className="relative overflow-hidden rounded-[24px] border border-[var(--accent-coding-border)] bg-[var(--surface-elevated)]"
        style={{ boxShadow: "var(--shadow-stage)" }}
      >
        {/* Prismatic 2.5px precision top hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] bg-gradient-to-r from-[var(--accent-coding)] via-[var(--accent-shared)] to-[var(--accent-os)]"
        />

        {/* Ambient Chromatic Wash */}
        <div
          aria-hidden="true"
          className="craft-color pointer-events-none absolute inset-0"
          style={{ background: stageAmbientBackground }}
        />

        {/* Masked Precision Dotted Instrument Floor */}
        <div
          aria-hidden="true"
          className="desk-dot-surface pointer-events-none absolute inset-0 opacity-65"
          style={{
            maskImage: "radial-gradient(80% 85% at 50% 42%, black 35%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(80% 85% at 50% 42%, black 35%, transparent 100%)",
          }}
        />

        {/* UPPER ARCHITECTURE CANVAS */}
        <div className="relative z-10 p-4 sm:p-6">
          {/* OS Chassis Header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: view.activeTokens.color,
                  boxShadow: `0 0 8px color-mix(in srgb, ${view.activeTokens.color} 72%, transparent)`,
                }}
              />
              <h3 className="font-display text-sm font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[15px]">
                {starlab.osTitle}
              </h3>
              <span className="hidden text-xs text-[var(--ink-muted)] sm:inline">
                {starlab.osSubtitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/90 px-2.5 py-0.5">
                Git-native SSoT
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/90 px-2.5 py-0.5">
                A0-A4 Policy
              </span>
            </div>
          </div>

          {/* 2-Subsystem Grid: Shared OS Core (Left) <-> Clockwise Gears Bridge <-> Evolution Loop (Right) */}
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1.22fr)_92px_minmax(0,1fr)] lg:gap-0">
            {/* LEFT: 1. Shared OS Core */}
            <div
              className="craft-color flex flex-col justify-between rounded-[18px] border bg-[var(--bg-canvas)]/92 p-4 sm:p-5"
              style={{
                borderColor: view.showCoreUpgradeReturn
                  ? "var(--accent-shared)"
                  : isSwapCase
                    ? "var(--accent-coding-border)"
                    : "var(--border-subtle)",
                boxShadow: view.showCoreUpgradeReturn
                  ? "0 0 0 1px color-mix(in srgb, var(--accent-shared) 22%, transparent), 0 16px 32px -22px var(--glow-shared)"
                  : "none",
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <GearWheelSvg
                      size={30}
                      color={
                        view.showCoreUpgradeReturn ? "var(--accent-shared)" : "var(--accent-coding)"
                      }
                      teeth={10}
                      spinDirection={1}
                      spinning={view.showInterlockingGears || view.showCoreUpgradeReturn}
                      prefersReducedMotion={prefersReducedMotion}
                      duration={11}
                    />
                    <div>
                      <h4 className="text-sm font-semibold text-[var(--ink-primary)] sm:text-body">
                        1. {starlab.coreTitle}
                      </h4>
                      <p className="text-xs text-[var(--ink-secondary)] sm:text-[13px]">
                        {starlab.coreSubtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3 Static Pillars */}
                <div className="mt-4 flex flex-col gap-2">
                  {view.corePillars.map((item) => (
                    <div
                      key={item.pillar.id}
                      className="craft-color flex items-start justify-between gap-3 rounded-[12px] border px-3 py-2.5"
                      style={{
                        borderColor: item.isUpgraded
                          ? "var(--accent-shared)"
                          : item.isActive
                            ? item.tokens.border
                            : "var(--border-subtle)",
                        backgroundColor: item.isUpgraded
                          ? "color-mix(in srgb, var(--accent-shared-soft) 72%, var(--surface-elevated))"
                          : item.isActive
                            ? `color-mix(in srgb, ${item.tokens.soft} 52%, var(--surface-elevated))`
                            : "var(--surface-elevated)",
                      }}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5">
                          <CorePillarGlyph
                            id={item.pillar.id}
                            color={
                              item.isUpgraded
                                ? "var(--accent-shared)"
                                : item.isActive
                                  ? item.tokens.color
                                  : "var(--ink-muted)"
                            }
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[var(--ink-primary)]">
                            {item.pillar.name}
                          </div>
                          <div className="text-xs leading-snug text-[var(--ink-secondary)]">
                            {item.pillar.short}
                          </div>
                        </div>
                      </div>

                      {item.statusPill && (
                        <span
                          className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                          style={{
                            borderColor: item.isUpgraded
                              ? "var(--accent-shared-border)"
                              : item.tokens.border,
                            backgroundColor: item.isUpgraded
                              ? "var(--accent-shared-soft)"
                              : item.tokens.soft,
                            color: item.isUpgraded ? "var(--accent-shared)" : item.tokens.color,
                          }}
                        >
                          {item.statusPill}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Case 3 (Proactive Shopping): Compact Inline Rule Check Strip right inside the diagram */}
                <AnimatePresence initial={false}>
                  {isShopping && view.activeScenario.checkedRules && (
                    <motion.div
                      key="shopping-rules-strip"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: EASE_CRAFT }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 rounded-[12px] border border-[var(--accent-shared-border)] bg-[var(--accent-shared-soft)]/55 p-2.5">
                        <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-[0.03em] text-[var(--accent-shared)] uppercase">
                          Automated rule checks
                        </div>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {view.activeScenario.checkedRules.map((rule, idx) => (
                            <motion.div
                              key={rule}
                              initial={
                                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -4 }
                              }
                              animate={{
                                opacity: showRulesChecked ? 1 : 0.35,
                                x: showRulesChecked ? 0 : -4,
                              }}
                              transition={{
                                duration: 0.22,
                                delay: prefersReducedMotion ? 0 : idx * 0.12,
                                ease: EASE_CRAFT,
                              }}
                              className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]"
                            >
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-shared)] text-white">
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                              </span>
                              <span className="truncate">{rule}</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* CENTER BRIDGE (Desktop): Clockwise Flows + Interlocking Precision Gears */}
            <div aria-hidden="true" className="hidden flex-col justify-between py-6 lg:flex">
              {/* Top Arrow: Core -> Evolution Loop (or Schedule -> Core in Daily/Shopping) */}
              <div className="flex flex-col items-center px-1">
                <span className="font-mono text-[10px] font-medium text-[var(--ink-muted)]">
                  {isDailyOps || isShopping ? "Schedule" : "Logs"}
                </span>
                <svg viewBox="0 0 84 18" className="mt-1 h-4 w-full overflow-visible" fill="none">
                  {isDailyOps || isShopping ? (
                    <>
                      <path
                        d="M80 9 H6 M12 4 L5 9 L12 14"
                        stroke={view.activeTokens.color}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {!prefersReducedMotion && (
                        <motion.path
                          d="M80 9 H6"
                          stroke={view.activeTokens.color}
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                          animate={{
                            pathLength: [0.02, 0.35, 0.05],
                            pathOffset: [0, 0.4, 0.95],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 1.35,
                            repeatDelay: 0.55,
                            ease: EASE_CRAFT,
                          }}
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <path
                        d="M4 9 H78 M72 4 L79 9 L72 14"
                        stroke={isSelfEvo ? "var(--accent-coding)" : "var(--border-strong)"}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {!prefersReducedMotion && isSelfEvo && (
                        <motion.path
                          d="M4 9 H78"
                          stroke="var(--accent-coding)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                          animate={{
                            pathLength: [0.02, 0.35, 0.05],
                            pathOffset: [0, 0.4, 0.95],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 1.25,
                            repeatDelay: 0.45,
                            ease: EASE_CRAFT,
                          }}
                        />
                      )}
                    </>
                  )}
                </svg>
              </div>

              {/* Center Interlocking Twin-Gear Drive (Visibly turning in Self-Evolution Loop!) */}
              <div className="flex flex-col items-center justify-center">
                <div
                  className="craft-color relative flex h-12 w-16 items-center justify-center rounded-full border bg-[var(--surface-elevated)]/95"
                  style={{
                    borderColor: view.showInterlockingGears
                      ? "var(--accent-coding-border)"
                      : "var(--border-subtle)",
                    boxShadow: view.showInterlockingGears ? "var(--shadow-mini)" : "none",
                  }}
                >
                  <div className="relative flex items-center">
                    <div className="-mr-1.5">
                      <GearWheelSvg
                        size={28}
                        color={
                          view.showInterlockingGears
                            ? "var(--accent-coding)"
                            : "var(--border-strong)"
                        }
                        teeth={8}
                        spinDirection={1}
                        spinning={view.showInterlockingGears}
                        prefersReducedMotion={prefersReducedMotion}
                        duration={7}
                      />
                    </div>
                    <div className="-ml-1 mt-2">
                      <GearWheelSvg
                        size={22}
                        color={
                          view.showInterlockingGears
                            ? "var(--accent-shared)"
                            : "var(--border-strong)"
                        }
                        teeth={7}
                        spinDirection={-1}
                        spinning={view.showInterlockingGears}
                        prefersReducedMotion={prefersReducedMotion}
                        duration={5.8}
                      />
                    </div>
                  </div>
                </div>
                <span className="mt-1 font-mono text-[9px] tracking-[0.04em] text-[var(--ink-muted)] uppercase">
                  {view.showInterlockingGears ? "Auto cycle" : "Closed loop"}
                </span>
              </div>

              {/* Bottom Return Arrow: Approved PR / Verified Price -> Updates Core */}
              <div className="flex flex-col items-center px-1">
                <svg viewBox="0 0 84 18" className="h-4 w-full overflow-visible" fill="none">
                  <path
                    d="M80 9 H6 M12 4 L5 9 L12 14"
                    stroke={
                      view.showCoreUpgradeReturn
                        ? "var(--accent-shared)"
                        : isSelfEvo
                          ? "var(--accent-os)"
                          : "var(--border-strong)"
                    }
                    strokeWidth={view.showCoreUpgradeReturn || isSelfEvo ? "2" : "1.6"}
                    strokeDasharray={isSelfEvo && !view.isGateApproved ? "5 4" : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {!prefersReducedMotion && (view.showCoreUpgradeReturn || isSelfEvo) && (
                    <motion.path
                      d="M80 9 H6"
                      stroke={
                        view.showCoreUpgradeReturn ? "var(--accent-shared)" : "var(--accent-os)"
                      }
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                      animate={{
                        pathLength: [0.02, 0.38, 0.05],
                        pathOffset: [0, 0.42, 0.96],
                        opacity: [0, 1, 0],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.3,
                        repeatDelay: 0.5,
                        ease: EASE_CRAFT,
                      }}
                    />
                  )}
                </svg>
                <span
                  className="mt-1 font-mono text-[10px] font-semibold"
                  style={{
                    color: view.showCoreUpgradeReturn
                      ? "var(--accent-shared)"
                      : isSelfEvo
                        ? "var(--accent-os)"
                        : "var(--ink-muted)",
                  }}
                >
                  {isShopping ? "Price sync" : "PR gate"}
                </span>
              </div>
            </div>

            {/* RIGHT: 2. Deterministic Runtime & Evolution Loop */}
            <div
              className="craft-color flex flex-col justify-between rounded-[18px] border bg-[var(--surface-subtle)]/82 p-4 sm:p-5"
              style={{
                borderColor: view.showInterlockingGears
                  ? "var(--accent-shared-border)"
                  : view.isGatePending
                    ? "var(--accent-os-border)"
                    : "var(--border-subtle)",
              }}
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <GearWheelSvg
                    size={28}
                    color={
                      view.showInterlockingGears
                        ? "var(--accent-shared)"
                        : view.isGatePending
                          ? "var(--accent-os)"
                          : "var(--ink-muted)"
                    }
                    teeth={8}
                    spinDirection={-1}
                    spinning={view.showInterlockingGears}
                    prefersReducedMotion={prefersReducedMotion}
                    duration={9}
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--ink-primary)] sm:text-body">
                      2. {starlab.loopTitle}
                    </h4>
                    <p className="text-xs text-[var(--ink-secondary)] sm:text-[13px]">
                      {starlab.loopSubtitle}
                    </p>
                  </div>
                </div>

                {/* 3 Vertical Clockwise Steps */}
                <div className="mt-4 flex flex-col">
                  {view.loopStages.map((item, idx) => {
                    const isSchedulePing =
                      item.stage.id === "schedules" && item.isActive && !prefersReducedMotion;

                    return (
                      <div key={item.stage.id} className="flex flex-col">
                        <div
                          className="craft-color relative flex items-start justify-between gap-2.5 rounded-[12px] border px-3 py-2.5"
                          style={{
                            borderColor: item.isGateApproved
                              ? "var(--accent-shared)"
                              : item.isGatePending
                                ? "var(--accent-os)"
                                : item.isActive
                                  ? item.tokens.border
                                  : "var(--border-subtle)",
                            backgroundColor: item.isGateApproved
                              ? "color-mix(in srgb, var(--accent-shared-soft) 72%, var(--surface-elevated))"
                              : item.isGatePending
                                ? "color-mix(in srgb, var(--accent-os-soft) 72%, var(--surface-elevated))"
                                : item.isActive
                                  ? `color-mix(in srgb, ${item.tokens.soft} 50%, var(--surface-elevated))`
                                  : "var(--surface-elevated)",
                          }}
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span className="relative mt-0.5 inline-flex">
                              <LoopStageGlyph
                                id={item.stage.id}
                                color={
                                  item.isGateApproved
                                    ? "var(--accent-shared)"
                                    : item.isActive
                                      ? item.tokens.color
                                      : "var(--ink-muted)"
                                }
                              />
                              {isSchedulePing && (
                                <motion.span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -inset-1 rounded-full border border-[var(--accent-shared)]"
                                  animate={{ scale: [0.9, 1.75], opacity: [0.65, 0] }}
                                  transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }}
                                />
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                                {item.stage.name}
                              </div>
                              <div className="text-xs leading-snug text-[var(--ink-secondary)]">
                                {item.stage.short}
                              </div>
                            </div>
                          </div>

                          {item.statusPill && (
                            <span
                              className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                              style={{
                                borderColor: item.isGateApproved
                                  ? "var(--accent-shared-border)"
                                  : item.isGatePending
                                    ? "var(--accent-os-border)"
                                    : item.tokens.border,
                                backgroundColor: item.isGateApproved
                                  ? "var(--accent-shared-soft)"
                                  : item.isGatePending
                                    ? "var(--accent-os-soft)"
                                    : item.tokens.soft,
                                color: item.isGateApproved
                                  ? "var(--accent-shared)"
                                  : item.isGatePending
                                    ? "var(--accent-os)"
                                    : item.tokens.color,
                              }}
                            >
                              {item.statusPill}
                            </span>
                          )}
                        </div>

                        {idx < view.loopStages.length - 1 && (
                          <div aria-hidden="true" className="flex justify-center py-0.5">
                            <svg viewBox="0 0 16 14" className="h-3.5 w-4" fill="none">
                              <path
                                d="M8 1 V11 M4.5 8 L8 12 L11.5 8"
                                stroke={
                                  view.showInterlockingGears
                                    ? "var(--accent-coding)"
                                    : "var(--border-strong)"
                                }
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            COMPACT BOTTOM SCENARIO BAR + MINIMAL LIVE ACTION STRIP
            (Keeps the architecture diagram above as the unmistakable hero)
            =================================================================== */}
        <div className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50">
          {/* Row 1: 4 Scenario Tabs + Replay */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 pt-2 sm:px-6">
            <div
              role="tablist"
              aria-label="StarLab live scenarios"
              className="flex flex-wrap items-center gap-1 sm:gap-2"
            >
              {view.scenarios.map((scenario, idx) => {
                const selected = scenario.id === view.activeScenario.id;
                return (
                  <button
                    key={scenario.id}
                    ref={(el) => {
                      scenarioTabRefs.current[scenario.id] = el;
                    }}
                    id={`${uid}-tab-${scenario.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`${uid}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => onSelectScenario(scenario.id)}
                    onKeyDown={(event) => handleScenarioKeyDown(event, idx)}
                    className="craft-color relative inline-flex cursor-pointer items-center gap-1.5 px-2.5 pt-2 pb-2.5 text-xs font-medium sm:px-3 sm:text-sm"
                    style={{
                      color: selected ? "var(--ink-primary)" : "var(--ink-muted)",
                    }}
                  >
                    <span style={{ color: selected ? view.activeTokens.color : "inherit" }}>
                      <ScenarioTabGlyph id={scenario.id} />
                    </span>
                    <span className={selected ? "font-semibold" : undefined}>
                      {scenario.shortLabel}
                    </span>

                    {selected && (
                      <motion.span
                        layoutId={`starlab-tab-underline-${uid}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1 bottom-0 h-[2px] rounded-full"
                        style={{ backgroundColor: view.activeTokens.color }}
                        transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_SNAP}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onReplay}
              className="craft-interactive mb-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--accent-coding-border)] hover:text-[var(--ink-primary)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>

          {/* Row 2: Single Sleek Live Readout & Lightweight Micro-Control */}
          <div
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${view.activeScenario.id}`}
            className="flex flex-col justify-between gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center"
          >
            <div className="min-w-0 max-w-[58ch]">
              <p className="text-sm font-semibold text-[var(--ink-primary)]">
                {view.activeScenario.headline}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
                {view.isGateApproved && view.activeScenario.approvedNote
                  ? view.activeScenario.approvedNote
                  : view.activeScenario.summary}
              </p>
            </div>

            {/* Scenario-Specific Minimal Control */}
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              {isSwapCase && (
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[var(--accent-coding-border)] bg-[var(--accent-coding-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--accent-coding)]">
                    Active:{" "}
                    {starlab.agentChips.find((c) => c.id === view.swapActiveAgentId)?.name ??
                      SWAP_SPECIALIST_ORDER[0]}{" "}
                    · 0 context lost
                  </span>
                  <button
                    type="button"
                    onClick={onAdvanceSwapAgent}
                    className="craft-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:-translate-y-0.5 hover:border-[var(--accent-coding)]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--accent-coding)]" />
                    <span>Swap agent</span>
                  </button>
                </div>
              )}

              {view.activeScenario.approvalItems &&
                view.activeScenario.approvalItems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 shadow-[var(--shadow-mini)]">
                    <div className="flex flex-col gap-1">
                      {view.activeScenario.approvalItems.map((item) => (
                        <div key={item.id} className="flex items-center gap-2 text-xs">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: view.isGateApproved
                                ? "var(--accent-shared)"
                                : "var(--accent-os)",
                            }}
                          />
                          <span className="font-medium text-[var(--ink-primary)]">
                            {item.label}
                          </span>
                          <span className="rounded border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                            {item.scopeBadge}
                          </span>
                        </div>
                      ))}
                    </div>

                    {view.isGatePending && (
                      <button
                        type="button"
                        onClick={onApproveGate}
                        className="craft-interactive ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent-os-border)] bg-[var(--accent-os-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:-translate-y-0.5 hover:border-[var(--accent-os)]"
                      >
                        <ShieldCheck
                          className="h-3.5 w-3.5 text-[var(--accent-os)]"
                          aria-hidden="true"
                        />
                        <span>{view.activeScenario.approveActionLabel ?? "Approve"}</span>
                      </button>
                    )}

                    {view.isGateApproved && (
                      <span
                        role="status"
                        aria-live="polite"
                        className="ml-1 inline-flex items-center gap-1 rounded-full border border-[var(--accent-shared-border)] bg-[var(--accent-shared-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-shared)]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Approved</span>
                      </span>
                    )}
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
