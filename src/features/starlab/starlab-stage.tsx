"use client";

import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Database,
  FileText,
  RefreshCw,
  Scale,
  ShieldCheck,
  Unlink,
} from "lucide-react";
import type {
  Profile,
  StarLabAgentEntryId,
  StarLabCorePillarId,
  StarLabEvolutionId,
  StarLabScenario,
} from "@/domain/profile-schema";
import {
  getAccentTokens,
  getEvolutionPalette,
  type StarLabGeometryKey,
  type StarLabViewState,
} from "./starlab-view-model";

export interface StarLabStageProps {
  starlab: Profile["starlab"];
  view: StarLabViewState;
  onSelectEvolution: (evolutionId: StarLabEvolutionId) => void;
  onSelectScenario: (scenarioId: string) => void;
  onTriggerFullSync: () => void;
  onApproveGate: () => void;
}

interface GeometryPreset {
  outerPolygon: string;
  innerPolygon: string;
  orbitA: { rx: number; ry: number; rotate: number };
  orbitB: { rx: number; ry: number; rotate: number };
  dialAngle: number;
  innerRotate: number;
}

interface UpperTraceSpec {
  topPinLeftPercent: string;
  bottomPinLeftPercent: string;
  tracePath: string;
  siloStubPath: string;
  gatewayTracePath: string;
}

interface LowerTraceSpec {
  topPinLeftPercent: string;
  bottomPinLeftPercent: string;
  tracePath: string;
}

interface UpperSignalPulse {
  id: number;
  agentId: StarLabAgentEntryId;
  color: string;
  delay: number;
}

interface LowerSignalPulse {
  id: number;
  scenarioIndex: number;
  color: string;
  delay: number;
}

interface CoreRipple {
  id: number;
  color: string;
  delay: number;
}

const UPPER_TRACE_SPECS: Record<StarLabAgentEntryId, UpperTraceSpec> = {
  "grok-bot": {
    topPinLeftPercent: "12.08%",
    bottomPinLeftPercent: "39.58%",
    tracePath: "M 116 0 C 116 46, 286 32, 380 78",
    siloStubPath: "M 116 0 L 116 52",
    gatewayTracePath: "M 116 0 C 116 58, 390 42, 456 88",
  },
  "chatgpt-dot": {
    topPinLeftPercent: "37.4%",
    bottomPinLeftPercent: "46.56%",
    tracePath: "M 359 0 C 359 40, 424 38, 447 78",
    siloStubPath: "M 359 0 L 359 46",
    gatewayTracePath: "M 359 0 C 359 50, 444 46, 472 88",
  },
  codex: {
    topPinLeftPercent: "62.6%",
    bottomPinLeftPercent: "53.44%",
    tracePath: "M 601 0 C 601 40, 536 38, 513 78",
    siloStubPath: "M 601 0 L 601 46",
    gatewayTracePath: "M 601 0 C 601 50, 516 46, 488 88",
  },
  gemini: {
    topPinLeftPercent: "87.92%",
    bottomPinLeftPercent: "60.42%",
    tracePath: "M 844 0 C 844 46, 674 32, 580 78",
    siloStubPath: "M 844 0 L 844 52",
    gatewayTracePath: "M 844 0 C 844 58, 570 42, 504 88",
  },
};

const LOWER_TRACE_SPECS: readonly LowerTraceSpec[] = [
  {
    topPinLeftPercent: "45.42%",
    bottomPinLeftPercent: "16.25%",
    tracePath: "M 436 0 C 436 42, 156 26, 156 74",
  },
  {
    topPinLeftPercent: "50%",
    bottomPinLeftPercent: "50%",
    tracePath: "M 480 0 C 480 28, 480 46, 480 74",
  },
  {
    topPinLeftPercent: "54.58%",
    bottomPinLeftPercent: "83.75%",
    tracePath: "M 524 0 C 524 42, 804 26, 804 74",
  },
];

const HANDOFF_GEOMETRY: GeometryPreset = {
  outerPolygon: "M 90 46 L 104 76 L 134 90 L 104 104 L 90 134 L 76 104 L 46 90 L 76 76 Z",
  innerPolygon: "M 107 73 L 104 90 L 107 107 L 90 104 L 73 107 L 76 90 L 73 73 L 90 76 Z",
  orbitA: { rx: 66, ry: 26, rotate: -32 },
  orbitB: { rx: 66, ry: 26, rotate: 32 },
  dialAngle: 0,
  innerRotate: 0,
};

const GATE_PENDING_GEOMETRY: GeometryPreset = {
  outerPolygon: "M 68 50 L 112 50 L 130 68 L 130 112 L 112 130 L 68 130 L 50 112 L 50 68 Z",
  innerPolygon: "M 80 64 L 100 64 L 116 80 L 116 100 L 100 116 L 80 116 L 64 100 L 64 80 Z",
  orbitA: { rx: 68, ry: 22, rotate: 12 },
  orbitB: { rx: 56, ry: 28, rotate: -78 },
  dialAngle: 60,
  innerRotate: 22,
};

const GATE_APPROVED_GEOMETRY: GeometryPreset = {
  outerPolygon: "M 90 42 L 116 64 L 138 90 L 116 116 L 90 138 L 64 116 L 42 90 L 64 64 Z",
  innerPolygon: "M 90 62 L 106 74 L 118 90 L 106 106 L 90 118 L 74 106 L 62 90 L 74 74 Z",
  orbitA: { rx: 72, ry: 26, rotate: -18 },
  orbitB: { rx: 72, ry: 26, rotate: 72 },
  dialAngle: 90,
  innerRotate: 45,
};

const EXPENSE_LEDGER_GEOMETRY: GeometryPreset = {
  outerPolygon: "M 90 46 L 122 58 L 134 90 L 122 122 L 90 134 L 58 122 L 46 90 L 58 58 Z",
  innerPolygon: "M 90 66 L 108 72 L 114 90 L 108 108 L 90 114 L 72 108 L 66 90 L 72 72 Z",
  orbitA: { rx: 70, ry: 20, rotate: -42 },
  orbitB: { rx: 60, ry: 26, rotate: 46 },
  dialAngle: 120,
  innerRotate: -15,
};

const FULL_SYNC_GEOMETRY: GeometryPreset = {
  outerPolygon: "M 90 38 L 107 73 L 142 90 L 107 107 L 90 142 L 73 107 L 38 90 L 73 73 Z",
  innerPolygon: "M 122 58 L 106 90 L 122 122 L 90 106 L 58 122 L 74 90 L 58 58 L 90 74 Z",
  orbitA: { rx: 74, ry: 34, rotate: -26 },
  orbitB: { rx: 74, ry: 34, rotate: 26 },
  dialAngle: 270,
  innerRotate: -90,
};

const DIAL_TICK_ANGLES: readonly number[] = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const SPRING_CORE = {
  type: "spring" as const,
  stiffness: 240,
  damping: 22,
  mass: 0.85,
};

const COLOR_TRANSITION_STYLE = {
  transitionProperty: "stroke, fill, opacity",
  transitionDuration: "240ms",
  transitionTimingFunction: "var(--ease-craft)",
};

const GEOMETRY_PRESETS: Record<StarLabGeometryKey, GeometryPreset> = {
  "worktree-flow": HANDOFF_GEOMETRY,
  "gate-pending": GATE_PENDING_GEOMETRY,
  "gate-approved": GATE_APPROVED_GEOMETRY,
  "loop-verified": EXPENSE_LEDGER_GEOMETRY,
  "full-sync": FULL_SYNC_GEOMETRY,
};

function AgentEntryGlyph({
  id,
  color,
  softBg,
}: {
  id: StarLabAgentEntryId;
  color: string;
  softBg?: string;
}) {
  const badgeStyle = {
    color,
    backgroundColor: softBg ?? `color-mix(in srgb, ${color} 12%, var(--surface-subtle))`,
    borderColor: `color-mix(in srgb, ${color} 26%, var(--border-subtle))`,
  };

  return (
    <span
      aria-hidden="true"
      className="craft-color inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border"
      style={badgeStyle}
    >
      {id === "grok-bot" && (
        /* Cute Grok cosmic slash-ring with twin mini visor eyes */
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none">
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

      {id === "chatgpt-dot" && (
        /* Playful woven blossom halo around a glowing floating dot */
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none">
          <g stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" opacity="0.88">
            <ellipse cx="12" cy="12" rx="8" ry="4.4" transform="rotate(0 12 12)" />
            <ellipse cx="12" cy="12" rx="8" ry="4.4" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="8" ry="4.4" transform="rotate(120 12 12)" />
          </g>
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
      )}

      {id === "codex" && (
        /* Cute rounded mini terminal face with >_ prompt & glowing cursor dot */
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none">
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

      {id === "gemini" && (
        /* Iconic curved four-point Gemini star with a cute companion sparkle */
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none">
          <path
            d="M 10.6 3.6 C 11.3 8.1 13.7 10.5 18.2 11.2 C 13.7 11.9 11.3 14.3 10.6 18.8 C 9.9 14.3 7.5 11.9 3 11.2 C 7.5 10.5 9.9 8.1 10.6 3.6 Z"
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
    </span>
  );
}

function CorePillarGlyph({ id, color }: { id: StarLabCorePillarId; color: string }) {
  const iconStyle = { color };
  if (id === "memory") {
    return <Database className="h-3.5 w-3.5 shrink-0" style={iconStyle} aria-hidden="true" />;
  }
  if (id === "skills") {
    return <BookOpen className="h-3.5 w-3.5 shrink-0" style={iconStyle} aria-hidden="true" />;
  }
  if (id === "evals") {
    return <Scale className="h-3.5 w-3.5 shrink-0" style={iconStyle} aria-hidden="true" />;
  }
  return <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={iconStyle} aria-hidden="true" />;
}

export function StarLabStage({
  starlab,
  view,
  onSelectEvolution,
  onSelectScenario,
  onTriggerFullSync,
  onApproveGate,
}: StarLabStageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const uid = useId().replace(/:/g, "");
  const coreGradientId = `starlab-core-grad-${uid}`;

  const [syncSpins, setSyncSpins] = useState(0);
  const [upperPulses, setUpperPulses] = useState<readonly UpperSignalPulse[]>([]);
  const [lowerPulses, setLowerPulses] = useState<readonly LowerSignalPulse[]>([]);
  const [ripples, setRipples] = useState<readonly CoreRipple[]>([]);

  const nextIdRef = useRef(1);
  const evolutionTabRefs = useRef<Partial<Record<StarLabEvolutionId, HTMLButtonElement | null>>>(
    {},
  );
  const scenarioTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const allocateId = useCallback(() => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return id;
  }, []);

  const isFullSync = view.isFullSync;

  const fireScenarioPulses = useCallback(
    (scenario: StarLabScenario) => {
      if (prefersReducedMotion) return;

      const isCurrentApproved = scenario.id === view.activeScenario.id && view.isGateApproved;
      const scenarioTokens = getAccentTokens(isCurrentApproved ? "teal" : scenario.accent);
      const agentColorMap = new Map<StarLabAgentEntryId, string>(
        starlab.agentEntries.map((entry) => [entry.id, getAccentTokens(entry.accent).color]),
      );

      const nextUpper: UpperSignalPulse[] = scenario.activeAgentIds.map((agentId, index) => ({
        id: allocateId(),
        agentId,
        color: agentColorMap.get(agentId) ?? scenarioTokens.color,
        delay: index * 0.055,
      }));

      const scenarioIndex = view.scenarios.findIndex((item) => item.id === scenario.id);
      const nextLower: LowerSignalPulse[] =
        scenarioIndex >= 0 && scenarioIndex < LOWER_TRACE_SPECS.length
          ? [
              {
                id: allocateId(),
                scenarioIndex,
                color: scenarioTokens.color,
                delay: 0.36,
              },
            ]
          : [];

      setUpperPulses((prev) => [...prev.slice(-6), ...nextUpper]);
      setLowerPulses((prev) => [...prev.slice(-4), ...nextLower]);
      setRipples((prev) => [
        ...prev.slice(-4),
        { id: allocateId(), color: scenarioTokens.color, delay: 0.28 },
      ]);
    },
    [
      allocateId,
      prefersReducedMotion,
      starlab.agentEntries,
      view.activeScenario.id,
      view.isGateApproved,
      view.scenarios,
    ],
  );

  const handleSelectEvolution = useCallback(
    (evolutionId: StarLabEvolutionId) => {
      if (evolutionId !== "shared-context-os") {
        setUpperPulses([]);
        setLowerPulses([]);
        setRipples([]);
      }
      onSelectEvolution(evolutionId);
      if (evolutionId === "shared-context-os" && view.activeEvolution.id !== "shared-context-os") {
        fireScenarioPulses(view.activeScenario);
      }
    },
    [fireScenarioPulses, onSelectEvolution, view.activeEvolution.id, view.activeScenario],
  );

  const handleEvolutionKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      const total = view.evolutionSteps.length;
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
      const nextStep = view.evolutionSteps[targetIndex];
      if (!nextStep) return;

      event.preventDefault();
      handleSelectEvolution(nextStep.id);
      evolutionTabRefs.current[nextStep.id]?.focus();
    },
    [handleSelectEvolution, view.evolutionSteps],
  );

  const handleSelectScenario = useCallback(
    (scenario: StarLabScenario) => {
      onSelectScenario(scenario.id);
      fireScenarioPulses(scenario);
    },
    [fireScenarioPulses, onSelectScenario],
  );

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
      const nextScenario = view.scenarios[targetIndex];
      if (!nextScenario) return;

      event.preventDefault();
      handleSelectScenario(nextScenario);
      scenarioTabRefs.current[nextScenario.id]?.focus();
    },
    [handleSelectScenario, view.scenarios],
  );

  const handleFullSystemSync = useCallback(() => {
    onTriggerFullSync();
    setSyncSpins((spins) => spins + 1);

    if (prefersReducedMotion) return;

    const batchUpper: UpperSignalPulse[] = view.agentEntries.map((item, index) => ({
      id: allocateId(),
      agentId: item.entry.id,
      color: item.tokens.color,
      delay: index * 0.05,
    }));

    const batchRipples: CoreRipple[] = [
      { id: allocateId(), color: "var(--accent-coding)", delay: 0.28 },
      { id: allocateId(), color: "var(--accent-os)", delay: 0.38 },
      { id: allocateId(), color: "var(--accent-shared)", delay: 0.48 },
    ];

    const batchLower: LowerSignalPulse[] = view.scenarios
      .slice(0, LOWER_TRACE_SPECS.length)
      .map((scenario, index) => ({
        id: allocateId(),
        scenarioIndex: index,
        color: getAccentTokens(scenario.accent).color,
        delay: 0.42 + index * 0.055,
      }));

    setUpperPulses((prev) => [...prev.slice(-4), ...batchUpper]);
    setRipples((prev) => [...prev.slice(-3), ...batchRipples]);
    setLowerPulses((prev) => [...prev.slice(-3), ...batchLower]);
  }, [allocateId, onTriggerFullSync, prefersReducedMotion, view.agentEntries, view.scenarios]);

  const handleApproveGate = useCallback(() => {
    onApproveGate();

    if (prefersReducedMotion) return;

    const approvedColor = "var(--accent-shared)";
    const activeIndex = view.activeScenarioIndex;

    setRipples((prev) => [
      ...prev.slice(-4),
      { id: allocateId(), color: approvedColor, delay: 0 },
      { id: allocateId(), color: approvedColor, delay: 0.14 },
    ]);

    if (activeIndex >= 0 && activeIndex < LOWER_TRACE_SPECS.length) {
      setLowerPulses((prev) => [
        ...prev.slice(-4),
        {
          id: allocateId(),
          scenarioIndex: activeIndex,
          color: approvedColor,
          delay: 0.16,
        },
      ]);
    }
  }, [allocateId, onApproveGate, prefersReducedMotion, view.activeScenarioIndex]);

  const removeUpperPulse = useCallback((pulseId: number) => {
    setUpperPulses((prev) => prev.filter((item) => item.id !== pulseId));
  }, []);

  const removeLowerPulse = useCallback((pulseId: number) => {
    setLowerPulses((prev) => prev.filter((item) => item.id !== pulseId));
  }, []);

  const removeRipple = useCallback((rippleId: number) => {
    setRipples((prev) => prev.filter((item) => item.id !== rippleId));
  }, []);

  const activeGeometry = GEOMETRY_PRESETS[view.geometryKey];
  const coreAccent = isFullSync ? "var(--accent-coding)" : view.activeTokens.color;
  const coreAccentSoft = isFullSync ? "var(--accent-coding-soft)" : view.activeTokens.soft;
  const coreAccentBorder = isFullSync ? "var(--accent-coding-border)" : view.activeTokens.border;
  const coreStrokePaint = isFullSync ? `url(#${coreGradientId})` : coreAccent;

  const outerRotate = prefersReducedMotion ? 0 : isFullSync ? syncSpins * 90 : 0;
  const innerRotate = prefersReducedMotion
    ? 0
    : isFullSync
      ? activeGeometry.innerRotate - syncSpins * 90
      : activeGeometry.innerRotate;
  const dialRotate = prefersReducedMotion
    ? 0
    : activeGeometry.dialAngle + (isFullSync ? syncSpins * 60 : 0);

  const stageAmbientBackground =
    view.activeEvolution.id === "siloed-chats"
      ? "radial-gradient(56% 72% at 50% 42%, color-mix(in srgb, var(--accent-danger) 9%, transparent), transparent 72%)"
      : view.activeEvolution.id === "custom-gateways"
        ? "radial-gradient(56% 72% at 50% 44%, color-mix(in srgb, var(--accent-os) 11%, transparent), transparent 72%)"
        : isFullSync
          ? "radial-gradient(48% 68% at 22% 18%, var(--glow-coding), transparent 72%), radial-gradient(46% 68% at 50% 52%, var(--glow-os), transparent 70%), radial-gradient(48% 68% at 78% 18%, var(--glow-shared), transparent 72%)"
          : `radial-gradient(56% 72% at 50% 48%, color-mix(in srgb, ${coreAccent} 12%, transparent), transparent 72%)`;

  return (
    <div className="select-text">
      {/* Editorial Operating Foundation Header */}
      <div className="max-w-[68ch] select-text">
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

        <p className="mt-2.5 text-body text-[var(--ink-secondary)]">{starlab.summary}</p>
      </div>

      {/* Interactive 3-Stage Architecture Evolution Selector */}
      <div
        role="tablist"
        aria-label="StarLab architecture evolution"
        className="mt-7 grid grid-cols-1 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] sm:mt-8 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        {view.evolutionSteps.map((step, index) => {
          const isSelected = step.id === view.activeEvolution.id;
          const palette = getEvolutionPalette(step.id);

          return (
            <div
              key={step.id}
              className={`craft-color relative flex min-w-0 flex-col px-3 py-4 sm:px-5 sm:py-5 ${
                isSelected ? "" : "hover:bg-[var(--surface-subtle)]/70"
              }`}
              style={{
                backgroundColor: isSelected
                  ? `color-mix(in srgb, ${palette.soft} 38%, transparent)`
                  : undefined,
              }}
            >
              {isSelected && (
                <motion.span
                  layoutId="starlab-evolution-bar"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-px h-[2px]"
                  style={{ backgroundColor: palette.color }}
                  transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                />
              )}

              <button
                ref={(element) => {
                  evolutionTabRefs.current[step.id] = element;
                }}
                id={`${uid}-evo-tab-${step.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`${uid}-evo-panel`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => handleSelectEvolution(step.id)}
                onKeyDown={(event) => handleEvolutionKeyDown(event, index)}
                className="craft-color group flex w-full cursor-pointer items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ outlineColor: palette.color }}
              >
                <span className="flex items-baseline gap-2.5">
                  <span
                    className="craft-color font-mono text-xs font-semibold"
                    style={{
                      color: isSelected ? palette.color : "var(--ink-muted)",
                    }}
                  >
                    {step.phase}
                  </span>
                  <span
                    className="craft-color font-display text-sm font-semibold tracking-[-0.015em] group-hover:text-[var(--ink-primary)] sm:text-[15px]"
                    style={{
                      color: isSelected ? "var(--ink-primary)" : "var(--ink-secondary)",
                    }}
                  >
                    {step.title}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="craft-color h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: isSelected ? palette.color : "var(--border-strong)",
                    boxShadow: isSelected
                      ? `0 0 8px 1px color-mix(in srgb, ${palette.color} 68%, transparent)`
                      : "none",
                  }}
                />
              </button>

              <p
                className="craft-color mt-1.5 cursor-text text-sm leading-relaxed select-text"
                style={{
                  color: isSelected ? "var(--ink-secondary)" : "var(--ink-muted)",
                }}
              >
                {step.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Machined Signal Architecture Chassis */}
      <div
        id={`${uid}-evo-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-evo-tab-${view.activeEvolution.id}`}
        className="relative mt-7 overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] sm:mt-8"
        style={{ boxShadow: "var(--shadow-stage)" }}
      >
        {/* Ambient Chromatic Reflection Wash */}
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
            maskImage: "radial-gradient(78% 84% at 50% 46%, black 35%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(78% 84% at 50% 46%, black 35%, transparent 100%)",
          }}
        />

        <AnimatePresence mode="wait" initial={false}>
          {view.activeEvolution.id === "siloed-chats" && (
            <motion.div
              key="siloed-chats"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10"
            >
              {/* Stage 01 Schematic Canvas */}
              <div className="px-4 pt-5 pb-7 sm:px-6 sm:pt-6 sm:pb-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--ink-muted)] select-text">
                    Stage 01 · Isolated agent windows
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectEvolution("shared-context-os")}
                    className="craft-color inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--accent-coding)] select-none hover:underline hover:underline-offset-4 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coding)]"
                  >
                    <span>Jump to 03 StarLab OS</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* 4 Disconnected Dashed Agent Boxes */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                  {view.agentEntries.map((item) => (
                    <div
                      key={item.entry.id}
                      className="silo-plane-surface relative flex min-w-0 flex-col justify-between rounded-[14px] border border-dashed border-[var(--border-strong)] px-3 py-3 select-text sm:px-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <AgentEntryGlyph id={item.entry.id} color="var(--ink-muted)" />
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]"
                        />
                      </div>

                      <div className="mt-2.5">
                        <div className="font-display text-[13px] leading-snug font-semibold tracking-[-0.015em] text-[var(--ink-secondary)] sm:text-sm">
                          {item.entry.name}
                        </div>
                        <div className="mt-0.5 text-xs leading-snug text-[var(--ink-muted)]">
                          {item.entry.role}
                        </div>
                      </div>

                      <div className="mt-2.5 border-t border-dashed border-[var(--border-subtle)] pt-2 font-mono text-[11px] text-[var(--ink-muted)]">
                        Isolated window
                      </div>
                    </div>
                  ))}
                </div>

                {/* Broken Dashed Stubs Going Nowhere */}
                <div className="relative h-[64px] w-full sm:h-[78px]">
                  {view.agentEntries.map((item) => {
                    const spec = UPPER_TRACE_SPECS[item.entry.id];
                    return (
                      <span
                        key={`silo-pin-${item.entry.id}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-[3.5px] z-10 hidden h-[7px] w-[7px] -translate-x-1/2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] sm:block"
                        style={{ left: spec.topPinLeftPercent }}
                      />
                    );
                  })}

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 960 78"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    {view.agentEntries.map((item) => {
                      const spec = UPPER_TRACE_SPECS[item.entry.id];
                      return (
                        <path
                          key={`silo-stub-${item.entry.id}`}
                          d={spec.siloStubPath}
                          fill="none"
                          stroke="var(--accent-danger)"
                          strokeWidth={1.75}
                          strokeOpacity={0.58}
                          strokeDasharray="5 5"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      );
                    })}
                  </svg>

                  {/* Disconnected Terminal Break Markers (HTML overlay to avoid SVG aspect distortion) */}
                  {view.agentEntries.map((item, idx) => {
                    const spec = UPPER_TRACE_SPECS[item.entry.id];
                    const isOuter = idx === 0 || idx === 3;
                    return (
                      <span
                        key={`silo-break-${item.entry.id}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 font-mono text-[11px] leading-none font-semibold text-[var(--accent-danger)] opacity-80 sm:block"
                        style={{
                          left: spec.topPinLeftPercent,
                          top: isOuter ? "70%" : "62%",
                        }}
                      >
                        ×
                      </span>
                    );
                  })}
                </div>

                {/* Empty Dashed Center Chamber */}
                <div className="mx-auto max-w-[490px] rounded-[18px] border border-dashed border-[var(--accent-danger-border)] bg-[var(--accent-danger-soft)]/50 px-5 py-5 text-center select-text">
                  <div className="flex items-center justify-center gap-2 text-[var(--accent-danger)]">
                    <Unlink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[15px]">
                      No shared core. Context stays trapped inside each thread.
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-[var(--ink-muted)]">
                    Switching tools means repeating rules, prompts, and priorities by hand.
                  </p>
                </div>
              </div>

              {/* Stage 01 Readout Footer */}
              <div className="flex flex-col gap-4 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/35 px-4 py-5 select-text sm:px-6 sm:py-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 max-w-[64ch]">
                  <div className="font-mono text-xs text-[var(--accent-danger)]">
                    01 · {view.activeEvolution.title}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[15px]">
                    {view.activeEvolution.stageSummary}
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectEvolution("shared-context-os")}
                    className="craft-interactive inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--accent-coding-border)] bg-[var(--accent-coding-soft)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] select-none hover:-translate-y-0.5 hover:border-[var(--accent-coding)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coding)]"
                  >
                    <span>See how StarLab solves this</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--accent-coding)]"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view.activeEvolution.id === "custom-gateways" && (
            <motion.div
              key="custom-gateways"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10"
            >
              {/* Stage 02 Schematic Canvas */}
              <div className="px-4 pt-5 pb-7 sm:px-6 sm:pt-6 sm:pb-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--ink-muted)] select-text">
                    Stage 02 · Fragile middleware bottleneck
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectEvolution("shared-context-os")}
                    className="craft-color inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--accent-coding)] select-none hover:underline hover:underline-offset-4 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coding)]"
                  >
                    <span>Jump to 03 StarLab OS</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* 4 Agent Entries Funneling Under Strain */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                  {view.agentEntries.map((item) => (
                    <div
                      key={item.entry.id}
                      className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[14px] border border-[var(--accent-os-border)]/75 bg-[var(--surface-elevated)]/90 px-3 py-3 select-text sm:px-3.5"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--accent-os)]/55"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <AgentEntryGlyph id={item.entry.id} color="var(--accent-os)" />
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-os)]/75"
                        />
                      </div>

                      <div className="mt-2.5">
                        <div className="font-display text-[13px] leading-snug font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-sm">
                          {item.entry.name}
                        </div>
                        <div className="mt-0.5 text-xs leading-snug text-[var(--ink-muted)]">
                          {item.entry.role}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Strained Amber Dashed Traces Funneling Into One Narrow Choke Point */}
                <div className="relative h-[74px] w-full sm:h-[88px]">
                  {view.agentEntries.map((item) => {
                    const spec = UPPER_TRACE_SPECS[item.entry.id];
                    return (
                      <span
                        key={`gw-pin-${item.entry.id}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-[3.5px] z-10 hidden h-[7px] w-[7px] -translate-x-1/2 rounded-full border border-[var(--accent-os)] bg-[var(--accent-os-soft)] sm:block"
                        style={{ left: spec.topPinLeftPercent }}
                      />
                    );
                  })}

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 960 88"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    {view.agentEntries.map((item) => {
                      const spec = UPPER_TRACE_SPECS[item.entry.id];
                      return (
                        <path
                          key={`gw-trace-${item.entry.id}`}
                          d={spec.gatewayTracePath}
                          fill="none"
                          stroke="var(--accent-os)"
                          strokeWidth={1.85}
                          strokeOpacity={0.78}
                          strokeDasharray="6 5"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      );
                    })}
                  </svg>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[4px] left-1/2 z-10 h-[8px] w-[8px] -translate-x-1/2 rounded-full border border-[var(--accent-os)] bg-[var(--accent-os)]"
                    style={{
                      boxShadow: "0 0 10px color-mix(in srgb, var(--accent-os) 68%, transparent)",
                    }}
                  />
                </div>

                {/* Single Narrow Fragile Custom Middleware Box */}
                <div
                  className="mx-auto max-w-[340px] rounded-[16px] border border-dashed border-[var(--accent-os-border)] bg-[var(--accent-os-soft)]/60 px-4 py-4 text-center select-text"
                  style={{
                    boxShadow:
                      "0 0 0 1px color-mix(in srgb, var(--accent-os) 14%, transparent), 0 14px 28px -18px color-mix(in srgb, var(--accent-os) 46%, transparent)",
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <AlertTriangle
                      className="h-4 w-4 shrink-0 text-[var(--accent-os)]"
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[15px]">
                      Custom polling gateway
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-[var(--ink-secondary)]">
                    Token overhead &amp; brittle model glue
                  </p>
                </div>
              </div>

              {/* Stage 02 Readout Footer */}
              <div className="flex flex-col gap-4 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/35 px-4 py-5 select-text sm:px-6 sm:py-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 max-w-[64ch]">
                  <div className="font-mono text-xs text-[var(--accent-os)]">
                    02 · {view.activeEvolution.title}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[15px]">
                    {view.activeEvolution.stageSummary}
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectEvolution("shared-context-os")}
                    className="craft-interactive inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--accent-coding-border)] bg-[var(--accent-coding-soft)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] select-none hover:-translate-y-0.5 hover:border-[var(--accent-coding)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coding)]"
                  >
                    <span>See how StarLab solves this</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--accent-coding)]"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view.activeEvolution.id === "shared-context-os" && (
            <motion.div
              key="shared-context-os"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10"
            >
              {/* True 3-Layer Top-to-Bottom Signal Architecture */}
              <div className="px-3.5 pt-5 pb-5 sm:px-6 sm:pt-6 sm:pb-6">
                {/* LAYER 1: Agent entries */}
                <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--ink-muted)] select-text">
                    Layer 1 · Agent entries
                  </span>
                  <span className="hidden font-mono text-xs text-[var(--ink-muted)] select-text sm:inline">
                    Swappable edge interfaces
                  </span>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                  {view.agentEntries.map((item) => {
                    const isLit = item.isLit;

                    return (
                      <div
                        key={item.entry.id}
                        className="craft-color relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[14px] border px-3 py-2.5 select-text sm:px-3.5 sm:py-3"
                        style={{
                          borderColor: isLit ? item.tokens.border : "var(--border-subtle)",
                          backgroundColor: isLit
                            ? `color-mix(in srgb, ${item.tokens.soft} 58%, var(--surface-elevated))`
                            : "color-mix(in srgb, var(--surface-elevated) 84%, var(--surface-subtle))",
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="craft-color pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                          style={{
                            backgroundColor: isLit ? item.tokens.color : "transparent",
                          }}
                        />

                        <div className="flex items-center justify-between gap-2">
                          <AgentEntryGlyph
                            id={item.entry.id}
                            color={isLit ? item.tokens.color : "var(--ink-muted)"}
                            softBg={isLit ? item.tokens.soft : undefined}
                          />
                          <span
                            aria-hidden="true"
                            className="craft-color h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: isLit ? item.tokens.color : "var(--border-strong)",
                              boxShadow: isLit
                                ? `0 0 8px 1px color-mix(in srgb, ${item.tokens.color} 72%, transparent)`
                                : "none",
                            }}
                          />
                        </div>

                        <div className="mt-2">
                          <div
                            className="font-display text-[13px] leading-snug font-semibold tracking-[-0.015em] sm:text-sm"
                            style={{
                              color: isLit ? "var(--ink-primary)" : "var(--ink-secondary)",
                            }}
                          >
                            {item.entry.name}
                          </div>
                          <div className="mt-0.5 text-xs leading-snug text-[var(--ink-muted)]">
                            {item.entry.role}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* UPPER CURVED SVG SIGNAL TRACES: Layer 1 -> Layer 2 */}
                <div className="relative h-[54px] w-full sm:h-[78px]">
                  {view.agentEntries.map((item) => {
                    const spec = UPPER_TRACE_SPECS[item.entry.id];
                    const isLit = item.isLit;

                    return (
                      <span
                        key={`upper-top-pin-${item.entry.id}`}
                        aria-hidden="true"
                        className="craft-color pointer-events-none absolute -top-[3.5px] z-10 hidden h-[7px] w-[7px] -translate-x-1/2 rounded-full border sm:block"
                        style={{
                          left: spec.topPinLeftPercent,
                          borderColor: isLit ? item.tokens.color : "var(--border-strong)",
                          backgroundColor: isLit ? item.tokens.color : "var(--surface-elevated)",
                          boxShadow: isLit
                            ? `0 0 10px color-mix(in srgb, ${item.tokens.color} 75%, transparent)`
                            : "none",
                        }}
                      />
                    );
                  })}

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 960 78"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    {view.agentEntries.map((item) => {
                      const spec = UPPER_TRACE_SPECS[item.entry.id];
                      const isLit = item.isLit;

                      return (
                        <g key={`upper-trace-${item.entry.id}`}>
                          <path
                            d={spec.tracePath}
                            fill="none"
                            stroke="var(--border-strong)"
                            strokeWidth={1.5}
                            strokeOpacity={0.42}
                            vectorEffect="non-scaling-stroke"
                          />
                          <path
                            d={spec.tracePath}
                            fill="none"
                            strokeWidth={2}
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                            style={{
                              ...COLOR_TRANSITION_STYLE,
                              stroke: item.tokens.color,
                              opacity: isLit ? (prefersReducedMotion ? 0.88 : 0.68) : 0,
                            }}
                          />
                        </g>
                      );
                    })}

                    {!prefersReducedMotion &&
                      upperPulses.map((pulse) => {
                        const spec = UPPER_TRACE_SPECS[pulse.agentId];
                        return (
                          <g key={pulse.id}>
                            <motion.path
                              d={spec.tracePath}
                              fill="none"
                              stroke={pulse.color}
                              strokeWidth={7.5}
                              strokeLinecap="round"
                              vectorEffect="non-scaling-stroke"
                              initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                              animate={{
                                pathLength: [0.01, 0.28, 0.05],
                                pathOffset: [0, 0.42, 0.96],
                                opacity: [0, 0.36, 0.24, 0],
                              }}
                              transition={{
                                duration: 0.48,
                                delay: pulse.delay,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                            <motion.path
                              d={spec.tracePath}
                              fill="none"
                              stroke={pulse.color}
                              strokeWidth={2.8}
                              strokeLinecap="round"
                              vectorEffect="non-scaling-stroke"
                              initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                              animate={{
                                pathLength: [0.01, 0.22, 0.04],
                                pathOffset: [0, 0.45, 0.97],
                                opacity: [0, 1, 0.95, 0],
                              }}
                              transition={{
                                duration: 0.48,
                                delay: pulse.delay,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              onAnimationComplete={() => removeUpperPulse(pulse.id)}
                            />
                          </g>
                        );
                      })}
                  </svg>

                  {view.agentEntries.map((item) => {
                    const spec = UPPER_TRACE_SPECS[item.entry.id];
                    const isLit = item.isLit;

                    return (
                      <span
                        key={`upper-bottom-pin-${item.entry.id}`}
                        aria-hidden="true"
                        className="craft-color pointer-events-none absolute -bottom-[3.5px] z-20 hidden h-[7px] w-[7px] -translate-x-1/2 rounded-full border sm:block"
                        style={{
                          left: spec.bottomPinLeftPercent,
                          borderColor: isLit ? item.tokens.color : "var(--border-strong)",
                          backgroundColor: isLit ? item.tokens.color : "var(--surface-elevated)",
                        }}
                      />
                    );
                  })}
                </div>

                {/* LAYER 2: Unified StarLab Core Band (Clickable Morphing Orb + 3 Internal Pillars) */}
                <div
                  className="craft-color relative z-10 overflow-hidden rounded-[20px] border bg-[var(--surface-elevated)]/92 px-4 py-4 sm:px-5 sm:py-5"
                  style={{
                    borderColor: isFullSync
                      ? "var(--accent-coding-border)"
                      : `color-mix(in srgb, ${coreAccentBorder} 75%, var(--border-subtle))`,
                    boxShadow: isFullSync
                      ? "0 0 0 1px color-mix(in srgb, var(--accent-coding) 18%, transparent), 0 18px 40px -24px var(--glow-coding)"
                      : `0 0 0 1px color-mix(in srgb, ${coreAccent} 10%, transparent), 0 16px 34px -24px color-mix(in srgb, ${coreAccent} 26%, transparent)`,
                  }}
                >
                  {/* Quiet Layer 2 Header */}
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-xs text-[var(--ink-muted)] select-text">
                      Layer 2 · {starlab.coreLabel} · 4-Layer Closed-Loop Core
                    </span>
                    <span
                      className="craft-color font-mono text-xs select-text"
                      style={{ color: view.coreStatusColor }}
                    >
                      {view.coreStatusLabel}
                    </span>
                  </div>

                  {/* Unified Core Orb + 4 Foundational Layers */}
                  <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[240px_1fr] lg:gap-6">
                    {/* Clickable Living Morphing Geometric Core */}
                    <div className="flex flex-col items-center text-center">
                      <motion.button
                        type="button"
                        onClick={handleFullSystemSync}
                        aria-pressed={isFullSync}
                        aria-label={`${starlab.coreLabel}: trigger full-system sync pulse across all four foundational layers`}
                        title="Trigger full-system sync"
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.035 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.955 }}
                        transition={{ type: "spring", stiffness: 360, damping: 24 }}
                        className="craft-interactive group relative flex h-[126px] w-[126px] cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] select-none hover:border-[var(--accent-coding)] hover:bg-[var(--surface-hover)]/60 focus-visible:outline-2 focus-visible:outline-offset-4 sm:h-[138px] sm:w-[138px]"
                        style={{
                          outlineColor: coreAccent,
                          boxShadow: isFullSync
                            ? "0 0 0 1px var(--accent-coding-border), 0 0 42px -8px var(--glow-coding), 0 0 36px -8px var(--glow-shared), var(--shadow-mini)"
                            : `0 0 0 1px ${coreAccentBorder}, 0 0 36px -8px color-mix(in srgb, ${coreAccent} 34%, transparent), var(--shadow-mini)`,
                        }}
                      >
                        <svg
                          viewBox="0 0 180 180"
                          aria-hidden="true"
                          className="h-full w-full overflow-visible"
                        >
                          <defs>
                            <linearGradient id={coreGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="var(--accent-coding)" />
                              <stop offset="50%" stopColor="var(--accent-os)" />
                              <stop offset="100%" stopColor="var(--accent-shared)" />
                            </linearGradient>
                          </defs>

                          {/* Outer Machined Dial Bezel Ticks */}
                          <motion.g
                            style={{ transformOrigin: "90px 90px" }}
                            animate={{ rotate: dialRotate }}
                            transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                          >
                            <circle
                              cx={90}
                              cy={90}
                              r={80}
                              fill="none"
                              stroke="var(--border-subtle)"
                              strokeWidth={1}
                              strokeDasharray="2 6"
                            />
                            {DIAL_TICK_ANGLES.map((angle) => {
                              const isMajor = angle % 90 === 0;
                              return (
                                <line
                                  key={angle}
                                  x1={90}
                                  y1={isMajor ? 6 : 9}
                                  x2={90}
                                  y2={14}
                                  stroke={isMajor ? coreStrokePaint : "var(--border-strong)"}
                                  strokeWidth={isMajor ? 1.6 : 1}
                                  strokeLinecap="round"
                                  transform={`rotate(${angle} 90 90)`}
                                  style={COLOR_TRANSITION_STYLE}
                                />
                              );
                            })}
                          </motion.g>

                          {/* Impact Shockwave Ripples */}
                          {!prefersReducedMotion &&
                            ripples.map((ripple) => (
                              <motion.circle
                                key={ripple.id}
                                cx={90}
                                cy={90}
                                r={50}
                                fill="none"
                                stroke={ripple.color}
                                strokeWidth={1.8}
                                style={{ transformOrigin: "90px 90px" }}
                                initial={{ scale: 0.72, opacity: 0 }}
                                animate={{ scale: [0.72, 1.56], opacity: [0.75, 0] }}
                                transition={{
                                  duration: 0.68,
                                  delay: ripple.delay,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                onAnimationComplete={() => removeRipple(ripple.id)}
                              />
                            ))}

                          {/* Orbital Ring A + Satellite Node */}
                          <motion.g
                            style={{ transformOrigin: "90px 90px" }}
                            animate={{ rotate: activeGeometry.orbitA.rotate }}
                            transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                          >
                            <motion.ellipse
                              cx={90}
                              cy={90}
                              fill="none"
                              strokeWidth={1.35}
                              style={{
                                ...COLOR_TRANSITION_STYLE,
                                stroke: coreStrokePaint,
                                opacity: 0.48,
                              }}
                              animate={{
                                rx: activeGeometry.orbitA.rx,
                                ry: activeGeometry.orbitA.ry,
                              }}
                              transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                            />
                            <motion.circle
                              cy={90}
                              r={2.8}
                              style={{ ...COLOR_TRANSITION_STYLE, fill: coreStrokePaint }}
                              animate={{ cx: 90 + activeGeometry.orbitA.rx }}
                              transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                            />
                          </motion.g>

                          {/* Orbital Ring B + Counter Satellite Node */}
                          <motion.g
                            style={{ transformOrigin: "90px 90px" }}
                            animate={{ rotate: activeGeometry.orbitB.rotate }}
                            transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                          >
                            <motion.ellipse
                              cx={90}
                              cy={90}
                              fill="none"
                              strokeWidth={1.35}
                              strokeDasharray="4 4"
                              style={{
                                ...COLOR_TRANSITION_STYLE,
                                stroke: coreStrokePaint,
                                opacity: 0.4,
                              }}
                              animate={{
                                rx: activeGeometry.orbitB.rx,
                                ry: activeGeometry.orbitB.ry,
                              }}
                              transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                            />
                            <motion.circle
                              cy={90}
                              r={2.4}
                              style={{
                                ...COLOR_TRANSITION_STYLE,
                                fill: coreStrokePaint,
                                opacity: 0.85,
                              }}
                              animate={{ cx: 90 - activeGeometry.orbitB.rx }}
                              transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                            />
                          </motion.g>

                          {/* Outer Morphing 8-Vertex Faceted Polyhedron Shell */}
                          <motion.path
                            d={activeGeometry.outerPolygon}
                            strokeWidth={2}
                            strokeLinejoin="round"
                            style={{
                              ...COLOR_TRANSITION_STYLE,
                              fill: coreAccentSoft,
                              stroke: coreStrokePaint,
                              transformOrigin: "90px 90px",
                            }}
                            animate={{
                              d: activeGeometry.outerPolygon,
                              rotate: outerRotate,
                              scale: isFullSync ? 1.05 : 1,
                            }}
                            transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                          />

                          {/* Inner Counter-Rotated Crystalline Core */}
                          <motion.path
                            d={activeGeometry.innerPolygon}
                            strokeWidth={1.5}
                            strokeLinejoin="round"
                            style={{
                              ...COLOR_TRANSITION_STYLE,
                              fill: coreStrokePaint,
                              fillOpacity: 0.2,
                              stroke: coreStrokePaint,
                              transformOrigin: "90px 90px",
                            }}
                            animate={{
                              d: activeGeometry.innerPolygon,
                              rotate: innerRotate,
                            }}
                            transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                          />

                          {/* Center Optical Jewel */}
                          <circle
                            cx={90}
                            cy={90}
                            r={7.5}
                            style={{
                              ...COLOR_TRANSITION_STYLE,
                              fill: coreStrokePaint,
                            }}
                          />
                          <circle
                            cx={88}
                            cy={88}
                            r={2}
                            fill="var(--surface-elevated)"
                            fillOpacity={0.85}
                          />
                        </svg>
                      </motion.button>

                      {/* Selectable Central Core Label */}
                      <div className="mt-3 select-text">
                        <div className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="craft-color h-2 w-2 shrink-0 rounded-full"
                            style={{
                              background: isFullSync
                                ? "linear-gradient(135deg, var(--accent-coding), var(--accent-os), var(--accent-shared))"
                                : coreAccent,
                            }}
                          />
                          <span className="font-display text-sm font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[15px]">
                            {starlab.coreLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-[var(--ink-muted)]">
                          {starlab.coreSublabel}
                        </p>
                      </div>
                    </div>

                    {/* 4 Foundational StarLab Core Layers */}
                    <div className="border-t border-[var(--border-subtle)] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                      <div className="mb-2.5 font-mono text-xs text-[var(--ink-muted)] select-text">
                        4 foundational layers
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {view.corePillars.map((item) => {
                          const isLit = item.isLit;
                          const gateShadow = item.isGatePending
                            ? "0 0 0 1px color-mix(in srgb, var(--accent-os) 22%, transparent), 0 10px 22px -12px color-mix(in srgb, var(--accent-os) 55%, transparent)"
                            : item.isGateApproved
                              ? "0 0 0 1px color-mix(in srgb, var(--accent-shared) 22%, transparent), 0 10px 22px -12px color-mix(in srgb, var(--accent-shared) 48%, transparent)"
                              : undefined;

                          return (
                            <div
                              key={item.pillar.id}
                              className="craft-color relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[14px] border px-3 py-3 select-text sm:px-3.5"
                              style={{
                                borderColor: isLit ? item.tokens.border : "var(--border-subtle)",
                                backgroundColor: isLit
                                  ? `color-mix(in srgb, ${item.tokens.soft} 64%, var(--surface-elevated))`
                                  : "color-mix(in srgb, var(--surface-elevated) 84%, var(--surface-subtle))",
                                boxShadow: gateShadow,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="craft-color pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                                style={{
                                  backgroundColor: isLit ? item.tokens.color : "transparent",
                                }}
                              />

                              <div className="flex items-center justify-between gap-2">
                                <CorePillarGlyph
                                  id={item.pillar.id}
                                  color={isLit ? item.tokens.color : "var(--ink-muted)"}
                                />
                                <span
                                  aria-hidden="true"
                                  className="craft-color h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{
                                    backgroundColor: isLit
                                      ? item.tokens.color
                                      : "var(--border-strong)",
                                    boxShadow: isLit
                                      ? `0 0 8px 1px color-mix(in srgb, ${item.tokens.color} 72%, transparent)`
                                      : "none",
                                  }}
                                />
                              </div>

                              <div className="mt-2.5">
                                <div
                                  className="font-display text-[13px] leading-snug font-semibold tracking-[-0.015em] sm:text-sm"
                                  style={{
                                    color: isLit ? "var(--ink-primary)" : "var(--ink-secondary)",
                                  }}
                                >
                                  {item.pillar.name}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                                  {item.pillar.detail}
                                </p>
                              </div>

                              {item.isGatePending && (
                                <div className="mt-2.5 font-mono text-[11px] font-medium text-[var(--accent-os)]">
                                  Awaiting sign-off
                                </div>
                              )}

                              {item.isGateApproved && (
                                <div className="mt-2.5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--accent-shared)]">
                                  <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>Approved</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Closed-Loop Overnight Self-Evolution Strip */}
                  <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 select-text">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        <RefreshCw
                          className="h-3.5 w-3.5 shrink-0 text-[var(--accent-shared)]"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                          {starlab.evolutionLoop.title}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {starlab.evolutionLoop.summary}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {view.loopBeats.map((item) => {
                        const isLit = item.isLit;
                        return (
                          <div
                            key={item.beat.id}
                            className="craft-color relative flex min-w-0 flex-col justify-between rounded-[12px] border px-3 py-2.5 select-text"
                            style={{
                              borderColor: isLit ? item.tokens.border : "var(--border-subtle)",
                              backgroundColor: isLit
                                ? `color-mix(in srgb, ${item.tokens.soft} 52%, var(--surface-elevated))`
                                : "color-mix(in srgb, var(--surface-subtle) 65%, var(--surface-elevated))",
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="craft-color font-mono text-[11px] font-medium"
                                style={{
                                  color: isLit ? item.tokens.color : "var(--ink-muted)",
                                }}
                              >
                                {item.beat.cadence}
                              </span>
                              <span
                                aria-hidden="true"
                                className="craft-color h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: isLit
                                    ? item.tokens.color
                                    : "var(--border-strong)",
                                }}
                              />
                            </div>
                            <div
                              className="mt-1.5 font-display text-xs font-semibold tracking-[-0.01em]"
                              style={{
                                color: isLit ? "var(--ink-primary)" : "var(--ink-secondary)",
                              }}
                            >
                              {item.beat.title}
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                              {item.beat.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* LOWER CURVED SVG SIGNAL TRACES: Layer 2 -> Layer 3 */}
                <div className="relative h-[48px] w-full sm:h-[74px]">
                  {view.scenarioItems.slice(0, LOWER_TRACE_SPECS.length).map((item) => {
                    const spec = LOWER_TRACE_SPECS[item.index];
                    if (!spec) return null;

                    return (
                      <span
                        key={`lower-top-pin-${item.scenario.id}`}
                        aria-hidden="true"
                        className="craft-color pointer-events-none absolute -top-[3.5px] z-20 hidden h-[7px] w-[7px] -translate-x-1/2 rounded-full border sm:block"
                        style={{
                          left: spec.topPinLeftPercent,
                          borderColor: item.isLit
                            ? item.effectiveTokens.color
                            : "var(--border-strong)",
                          backgroundColor: item.isLit
                            ? item.effectiveTokens.color
                            : "var(--surface-elevated)",
                        }}
                      />
                    );
                  })}

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 960 74"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    {view.scenarioItems.slice(0, LOWER_TRACE_SPECS.length).map((item) => {
                      const spec = LOWER_TRACE_SPECS[item.index];
                      if (!spec) return null;

                      return (
                        <g key={`lower-trace-${item.scenario.id}`}>
                          <path
                            d={spec.tracePath}
                            fill="none"
                            stroke="var(--border-strong)"
                            strokeWidth={1.5}
                            strokeOpacity={0.42}
                            vectorEffect="non-scaling-stroke"
                          />
                          <path
                            d={spec.tracePath}
                            fill="none"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeDasharray={item.isPaused ? "6 5" : undefined}
                            vectorEffect="non-scaling-stroke"
                            style={{
                              ...COLOR_TRANSITION_STYLE,
                              stroke: item.effectiveTokens.color,
                              opacity: item.isLit ? (prefersReducedMotion ? 0.88 : 0.72) : 0,
                            }}
                          />
                        </g>
                      );
                    })}

                    {!prefersReducedMotion &&
                      lowerPulses.map((pulse) => {
                        const spec = LOWER_TRACE_SPECS[pulse.scenarioIndex];
                        if (!spec) return null;

                        return (
                          <g key={pulse.id}>
                            <motion.path
                              d={spec.tracePath}
                              fill="none"
                              stroke={pulse.color}
                              strokeWidth={7.5}
                              strokeLinecap="round"
                              vectorEffect="non-scaling-stroke"
                              initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                              animate={{
                                pathLength: [0.01, 0.28, 0.05],
                                pathOffset: [0, 0.44, 0.96],
                                opacity: [0, 0.36, 0.24, 0],
                              }}
                              transition={{
                                duration: 0.48,
                                delay: pulse.delay,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                            <motion.path
                              d={spec.tracePath}
                              fill="none"
                              stroke={pulse.color}
                              strokeWidth={2.8}
                              strokeLinecap="round"
                              vectorEffect="non-scaling-stroke"
                              initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
                              animate={{
                                pathLength: [0.01, 0.22, 0.04],
                                pathOffset: [0, 0.46, 0.97],
                                opacity: [0, 1, 0.95, 0],
                              }}
                              transition={{
                                duration: 0.48,
                                delay: pulse.delay,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              onAnimationComplete={() => removeLowerPulse(pulse.id)}
                            />
                          </g>
                        );
                      })}
                  </svg>

                  {view.scenarioItems.slice(0, LOWER_TRACE_SPECS.length).map((item) => {
                    const spec = LOWER_TRACE_SPECS[item.index];
                    if (!spec) return null;

                    return (
                      <span
                        key={`lower-bottom-pin-${item.scenario.id}`}
                        aria-hidden="true"
                        className="craft-color pointer-events-none absolute -bottom-[3.5px] z-20 hidden h-[7px] w-[7px] -translate-x-1/2 rounded-full border sm:block"
                        style={{
                          left: spec.bottomPinLeftPercent,
                          borderColor: item.isLit
                            ? item.effectiveTokens.color
                            : "var(--border-strong)",
                          backgroundColor: item.isLit
                            ? item.effectiveTokens.color
                            : "var(--surface-elevated)",
                          boxShadow: item.isLit
                            ? `0 0 10px color-mix(in srgb, ${item.effectiveTokens.color} 75%, transparent)`
                            : "none",
                        }}
                      />
                    );
                  })}
                </div>

                {/* LAYER 3: Foundational scenarios (Interactive Tactile Scenario Keys) */}
                <div
                  role="tablist"
                  aria-label="StarLab foundational scenarios"
                  className="relative z-10 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3.5"
                >
                  {view.scenarioItems.map((item) => {
                    const { scenario, index, isSelected, effectiveTokens } = item;

                    return (
                      <motion.button
                        key={scenario.id}
                        ref={(element) => {
                          scenarioTabRefs.current[scenario.id] = element;
                        }}
                        id={`${uid}-scenario-tab-${scenario.id}`}
                        role="tab"
                        type="button"
                        aria-selected={isSelected}
                        aria-controls={`${uid}-scenario-panel`}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => handleSelectScenario(scenario)}
                        onKeyDown={(event) => handleScenarioKeyDown(event, index)}
                        whileTap={prefersReducedMotion ? undefined : { y: 1.5 }}
                        transition={{ duration: 0.12 }}
                        className={`craft-interactive relative flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-3.5 py-2.5 text-left hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 sm:flex-col sm:items-stretch sm:justify-start sm:gap-1.5 sm:rounded-[16px] sm:px-4 sm:py-3 ${
                          isSelected
                            ? "bg-[var(--surface-elevated)]"
                            : "border-[var(--border-subtle)] bg-[var(--surface-subtle)]/70 hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                        }`}
                        style={{
                          borderColor: isSelected ? effectiveTokens.border : undefined,
                          boxShadow: isSelected
                            ? `0 0 0 1px color-mix(in srgb, ${effectiveTokens.color} 15%, transparent), 0 10px 22px -14px color-mix(in srgb, ${effectiveTokens.color} 42%, transparent)`
                            : "0 2px 0 0 var(--border-subtle)",
                          outlineColor: effectiveTokens.color,
                        }}
                      >
                        <div className="flex min-w-0 items-center gap-2.5 sm:w-full sm:justify-between">
                          <span
                            className="craft-color font-mono text-[11px] leading-none font-medium"
                            style={{
                              color: isSelected ? effectiveTokens.color : "var(--ink-muted)",
                            }}
                          >
                            {scenario.indexLabel}
                          </span>

                          <span className="font-display truncate text-sm leading-tight font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:hidden">
                            {scenario.shortLabel}
                          </span>

                          <span
                            aria-hidden="true"
                            className="craft-color hidden h-2 w-2 shrink-0 rounded-full sm:block"
                            style={{
                              backgroundColor: isSelected
                                ? effectiveTokens.color
                                : "var(--border-strong)",
                              boxShadow: isSelected
                                ? `0 0 10px 1px color-mix(in srgb, ${effectiveTokens.color} 70%, transparent)`
                                : "none",
                            }}
                          />
                        </div>

                        <span className="font-display hidden truncate text-[15px] leading-tight font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:block">
                          {scenario.shortLabel}
                        </span>

                        <span
                          aria-hidden="true"
                          className="craft-color h-2 w-2 shrink-0 rounded-full sm:hidden"
                          style={{
                            backgroundColor: isSelected
                              ? effectiveTokens.color
                              : "var(--border-strong)",
                            boxShadow: isSelected
                              ? `0 0 10px 1px color-mix(in srgb, ${effectiveTokens.color} 70%, transparent)`
                              : "none",
                          }}
                        />

                        {isSelected && (
                          <motion.span
                            layoutId={`starlab-scenario-bar-${uid}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-4 -bottom-px h-[2px] rounded-full"
                            style={{ backgroundColor: effectiveTokens.color }}
                            transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CORE}
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--ink-muted)] select-text">
                    Layer 3 · Foundational scenarios
                  </span>
                  <span className="hidden font-mono text-xs text-[var(--ink-muted)] select-text sm:inline">
                    Select a scenario to trace signal flow
                  </span>
                </div>
              </div>

              {/* Bottom Selectable Scenario Readout & Shared State Comparison */}
              <div
                id={`${uid}-scenario-panel`}
                role="tabpanel"
                aria-labelledby={`${uid}-scenario-tab-${view.activeScenario.id}`}
                className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/35 select-text"
              >
                <div className="flex flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 max-w-[66ch]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={view.activeScenario.id}
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -3 }}
                        transition={{
                          duration: prefersReducedMotion ? 0.01 : 0.18,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <h3 className="font-display text-[1.0625rem] leading-snug font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[1.15rem]">
                          {view.activeScenario.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[15px]">
                          {view.activeScenario.summary}
                        </p>
                        <p className="mt-3 flex items-start gap-2 font-mono text-xs leading-relaxed text-[var(--ink-muted)]">
                          <span
                            aria-hidden="true"
                            className="craft-color mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: view.activeTokens.color }}
                          />
                          <span>{view.activeScenario.flowCaption}</span>
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {view.isGatePending && (
                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={handleApproveGate}
                        className="craft-interactive inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--accent-os-border)] bg-[var(--accent-os-soft)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] select-none hover:-translate-y-0.5 hover:border-[var(--accent-os)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-os)]"
                        style={{
                          boxShadow:
                            "0 0 0 1px color-mix(in srgb, var(--accent-os) 16%, transparent), 0 10px 22px -12px color-mix(in srgb, var(--accent-os) 55%, transparent)",
                        }}
                      >
                        <ShieldCheck
                          className="h-4 w-4 shrink-0 text-[var(--accent-os)]"
                          aria-hidden="true"
                        />
                        <span>{view.activeScenario.gateActionLabel ?? "Approve"}</span>
                      </button>
                    </div>
                  )}

                  {view.isGateApproved && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="inline-flex shrink-0 items-center gap-1.5 self-start pt-1 text-sm font-semibold text-[var(--accent-shared)]"
                    >
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Approved</span>
                    </div>
                  )}
                </div>

                {/* Shared State Comparison Strip */}
                <div className="border-t border-[var(--border-subtle)] px-4 py-4 sm:px-6 sm:py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                      Shared state
                    </span>
                    <code
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-medium sm:text-[13px]"
                      style={{ color: view.activeTokens.color }}
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
                      <span>{view.activeScenario.contextPath}</span>
                    </code>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                    <div>
                      <div className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                        Before
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {view.activeScenario.beforeState}
                      </p>
                    </div>

                    <div
                      className="craft-color border-l-2 pl-3.5"
                      style={{ borderColor: view.activeTokens.color }}
                    >
                      <div
                        className="craft-color font-mono text-xs font-medium"
                        style={{ color: view.activeTokens.color }}
                      >
                        {view.displayAfterLabel}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                        {view.displayAfterState}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
