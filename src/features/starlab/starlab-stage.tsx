"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  CalendarClock,
  Database,
  Plus,
  RotateCcw,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type {
  Profile,
  StarLabCorePillarId,
  StarLabLoopStageId,
  StarLabNodeId,
} from "@/domain/profile-schema";
import type { StarLabViewState } from "./starlab-view-model";

export interface StarLabStageProps {
  starlab: Profile["starlab"];
  view: StarLabViewState;
  onSelectNode: (nodeId: StarLabNodeId) => void;
  onPlugNextAgent: () => void;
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

/**
 * Compact editorial line-art illustration: a human silhouette carrying an
 * overloaded brain with jagged tension arcs, visually representing manual sync
 * across tall vertical agent silos.
 */
function OverloadedHumanBrainIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 86" className="h-[72px] w-[80px] shrink-0" fill="none">
      {/* Stress aura arcs around brain */}
      <path
        d="M22 25 C18 19, 20 12, 26 9"
        stroke="var(--accent-danger)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="2.5 3"
      />
      <path
        d="M74 25 C78 19, 76 12, 70 9"
        stroke="var(--accent-danger)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="2.5 3"
      />
      <path
        d="M15 35 L21 33 M75 33 L81 35 M48 4 L48 9"
        stroke="var(--accent-danger)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Overloaded brain cloud above / inside head */}
      <path
        d="M36 33 C30 33, 27 28, 29 23 C27 18, 32 13, 38 14 C41 11, 46 10, 48 13 C50 10, 55 11, 58 14 C64 13, 69 18, 67 23 C69 28, 66 33, 60 33 Z"
        fill="var(--accent-danger-soft)"
        stroke="var(--accent-danger)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Tangled internal neural squiggles (cognitive overload) */}
      <path
        d="M48 14 L48 32 M36 21 C40 19, 43 23, 45 21 M51 21 C54 23, 57 19, 60 21 M37 28 C41 26, 44 29, 46 27 M50 27 C53 29, 56 26, 59 28"
        stroke="var(--accent-danger)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Human head & shoulders underneath carrying the mental load */}
      <circle
        cx="48"
        cy="47"
        r="9"
        fill="var(--surface-elevated)"
        stroke="var(--ink-secondary)"
        strokeWidth="1.6"
      />
      <path
        d="M30 78 C31 65, 39 59, 48 59 C57 59, 65 65, 66 78"
        fill="var(--surface-elevated)"
        stroke="var(--ink-secondary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Subtle strain line connecting brain to head */}
      <path
        d="M48 33 L48 38"
        stroke="var(--accent-danger)"
        strokeWidth="1.4"
        strokeDasharray="2 2"
      />
    </svg>
  );
}

/**
 * Calm architectural Brain-OS emblem: the exact brain metaphor from "Before",
 * externalized into a structured, geometric core.
 */
function ExternalizedBrainMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" className="h-8 w-8 shrink-0" fill="none">
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="9"
        fill="var(--accent-coding-soft)"
        stroke="var(--accent-coding-border)"
        strokeWidth="1.4"
      />
      <path
        d="M14 25 C10.5 25, 9 22.5, 10.2 19.6 C9.2 17, 11.4 13.8, 14.5 14.3 C15.8 12.2, 18 11.8, 18 14 L18 25 Z"
        fill="var(--surface-elevated)"
        stroke="var(--accent-coding)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M22 25 C25.5 25, 27 22.5, 25.8 19.6 C26.8 17, 24.6 13.8, 21.5 14.3 C20.2 12.2, 18 11.8, 18 14 L18 25 Z"
        fill="var(--surface-elevated)"
        stroke="var(--accent-shared)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="18.5" r="1.2" fill="var(--accent-coding)" />
      <circle cx="22" cy="18.5" r="1.2" fill="var(--accent-shared)" />
      <path
        d="M14 21.5 H18 M18 16.5 H22"
        stroke="var(--ink-muted)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StarLabStage({ starlab, view, onSelectNode, onPlugNextAgent }: StarLabStageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const agentsActive = view.activeZone === "agents";
  const coreActive = view.activeZone === "core";
  const loopActive = view.activeZone === "loop";

  return (
    <div className="select-text">
      {/* Section Header: Direct H2 + 1-line thesis (no eyebrow, no mode toggle clutter) */}
      <div className="max-w-[60ch]">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="starlab-stage-heading"
            className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            {starlab.name}
          </h2>
          <span className="font-mono text-sm text-[var(--ink-muted)]">{starlab.period}</span>
        </div>
        <p className="mt-2 text-body text-[var(--ink-secondary)]">{starlab.tagline}</p>
      </div>

      {/* ===================================================================
          BEFORE (~22% height): Tall, Deep Vertical Harness Silos + Overloaded Human Brain
          =================================================================== */}
      <div className="silo-plane-surface mt-7 overflow-hidden rounded-[20px] border border-dashed border-[var(--accent-danger-border)] p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-body font-semibold text-[var(--ink-primary)]">
              {starlab.beforeTitle}
            </h3>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{starlab.beforeSubtitle}</p>
          </div>
          <span className="font-mono text-sm font-medium text-[var(--accent-danger)]">
            {starlab.beforeLoadLabel}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-3">
          {/* 3 Deep, Sealed Vertical Silo Wells */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:col-span-7">
            {starlab.beforeSilos.map((silo) => (
              <div
                key={silo.id}
                className="flex flex-col overflow-hidden rounded-b-[14px] rounded-t-[6px] border-x-2 border-b-[3px] border-t border-[var(--border-strong)] bg-[var(--surface-elevated)]/95"
              >
                <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-center text-sm font-semibold text-[var(--ink-primary)]">
                  {silo.name}
                </div>
                <div className="flex flex-1 flex-col divide-y divide-dashed divide-[var(--border-subtle)] px-2 py-1">
                  {silo.layers.map((layer, idx) => (
                    <div
                      key={layer}
                      className={`py-2.5 text-center text-sm leading-tight ${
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

          {/* Tangled Sync Arrows Connector (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden items-center justify-center lg:col-span-1 lg:flex"
          >
            <svg viewBox="0 0 48 96" className="h-24 w-12" fill="none">
              <path
                d="M2 20 C20 20, 22 48, 44 48"
                stroke="var(--accent-danger)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M2 48 H44"
                stroke="var(--accent-danger)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M2 76 C20 76, 22 48, 44 48"
                stroke="var(--accent-danger)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M39 43 L45 48 L39 53"
                stroke="var(--accent-danger)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Overloaded Human + Brain Manual Sync Hub */}
          <div className="flex items-center gap-3.5 rounded-[14px] border border-dashed border-[var(--accent-danger-border)] bg-[var(--surface-elevated)]/95 px-4 py-3 lg:col-span-4">
            <OverloadedHumanBrainIllustration />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--ink-primary)]">
                {starlab.beforeHumanLabel}
              </p>
              <p className="mt-0.5 text-sm leading-snug text-[var(--ink-secondary)]">
                Copy-pasting context and rules across every closed harness.
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--accent-danger-soft)]">
                <div className="h-full w-[88%] rounded-full bg-[var(--accent-danger)]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          TRANSITION CONDUIT: Lift the Brain Out of Silos into StarLab OS
          =================================================================== */}
      <div className="flex flex-col items-center py-3">
        <svg aria-hidden="true" viewBox="0 0 24 22" className="h-5 w-6" fill="none">
          <path
            d="M12 1 V18 M7 13 L12 19 L17 13"
            stroke="var(--accent-coding)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="mt-0.5 text-sm font-medium text-[var(--accent-coding)]">
          {starlab.bridgeLabel}
        </span>
      </div>

      {/* ===================================================================
          AFTER (~78% height): STARLAB PERSONAL AGENT OS CENTERPIECE DIAGRAM
          1. Swappable Agents (Top)
          2. Shared OS Core (Left · Static Externalized Brain) <-> 3. Evolution Loop (Right · Dynamic Cycle)
          =================================================================== */}
      <div
        className="relative overflow-hidden rounded-[22px] border border-[var(--accent-coding-border)] bg-[var(--surface-elevated)] p-5 sm:p-6"
        style={{ boxShadow: "var(--shadow-stage)" }}
      >
        {/* Subtle 2px signature top precision hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[var(--accent-coding)] via-[var(--accent-shared)] to-[var(--accent-os)]"
        />

        {/* Centerpiece Header */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          <div>
            <h3 className="text-body font-semibold text-[var(--ink-primary)]">
              {starlab.afterTitle}
            </h3>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{starlab.afterSubtitle}</p>
          </div>
        </div>

        {/* -----------------------------------------------------------------
            LAYER 1 · SWAPPABLE AGENTS (Role-First, Open-Ended Examples)
            ----------------------------------------------------------------- */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--ink-primary)]">
              1. Swappable agents
            </span>
            <button
              type="button"
              onClick={onPlugNextAgent}
              className="craft-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[var(--accent-coding-border)] bg-[var(--accent-coding-soft)]/55 px-3 py-1 text-sm font-medium text-[var(--accent-coding)] hover:border-[var(--accent-coding)] hover:bg-[var(--accent-coding-soft)]"
            >
              {view.canPlugMore ? (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{view.nextPlugLabel}</span>
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {view.agentRoles.map((item) => {
              const selected = item.isSelected;
              return (
                <button
                  key={item.role.id}
                  type="button"
                  onClick={() => onSelectNode(item.role.id)}
                  onMouseEnter={() => onSelectNode(item.role.id)}
                  aria-pressed={selected}
                  className="craft-interactive cursor-pointer rounded-[14px] border p-3.5 text-left"
                  style={{
                    borderColor: selected ? item.tokens.color : "var(--border-subtle)",
                    backgroundColor: selected ? item.tokens.soft : "var(--bg-canvas)",
                    boxShadow: selected ? "var(--shadow-mini)" : "none",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-body font-semibold text-[var(--ink-primary)]">
                      {item.role.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.tokens.color }}
                    />
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{item.role.short}</p>
                  <p className="mt-2 font-mono text-sm text-[var(--ink-muted)]">
                    {item.visibleExamples.map((example, idx) => {
                      const isAdded = item.addedExamples.includes(example);
                      return (
                        <span key={example}>
                          {idx > 0 ? " · " : ""}
                          <span
                            style={
                              isAdded ? { color: item.tokens.color, fontWeight: 600 } : undefined
                            }
                          >
                            {example}
                          </span>
                        </span>
                      );
                    })}
                    {" · etc."}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean SVG Bus Connector: Both Swappable Agent Roles -> Directly into Shared OS Core */}
        <div aria-hidden="true" className="my-1">
          {/* Desktop bus: funnels both 50/50 agent roles straight into the left Shared OS Core */}
          <svg
            viewBox="0 0 1000 36"
            className="hidden h-9 w-full lg:block"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M250 2 V33 M750 2 V14 C750 18, 745 20, 738 20 H250"
              stroke={agentsActive ? "var(--accent-coding)" : "var(--border-strong)"}
              strokeWidth={agentsActive ? "2" : "1.5"}
              strokeLinecap="round"
            />
            <path
              d="M244 27 L250 34 L256 27"
              stroke={agentsActive ? "var(--accent-coding)" : "var(--border-strong)"}
              strokeWidth={agentsActive ? "2" : "1.5"}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* Mobile / Tablet bus: centered downward arrow into full-width Shared OS Core */}
          <svg
            viewBox="0 0 320 28"
            className="mx-auto block h-7 w-full max-w-[320px] lg:hidden"
            fill="none"
          >
            <path
              d="M160 2 V24 M154 18 L160 25 L166 18"
              stroke={agentsActive ? "var(--accent-coding)" : "var(--border-strong)"}
              strokeWidth={agentsActive ? "2" : "1.5"}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* -----------------------------------------------------------------
            ROW 2 · SIDE-BY-SIDE:
            2. SHARED OS CORE (Left · Externalized Brain, Static SSoT)
            <->
            3. EVOLUTION LOOP (Right · Deterministic Runtime, Dynamic Cycle)
            ----------------------------------------------------------------- */}
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1.22fr)_64px_minmax(0,1fr)] lg:gap-0">
          {/* LEFT: 2. Shared OS Core (Static Externalized Brain) */}
          <div
            className="craft-color flex flex-col justify-between rounded-[16px] border p-4 sm:p-5"
            style={{
              borderColor: coreActive ? "var(--accent-coding-border)" : "var(--border-subtle)",
              backgroundColor: "var(--bg-canvas)",
            }}
          >
            <div>
              <div className="flex items-center gap-3">
                <ExternalizedBrainMark />
                <div>
                  <h4 className="text-body font-semibold text-[var(--ink-primary)]">
                    2. {starlab.coreTitle}
                  </h4>
                  <p className="text-sm text-[var(--ink-secondary)]">{starlab.coreSubtitle}</p>
                </div>
              </div>

              {/* 3 Static Pillars separated by clean surfaces & hairlines */}
              <div className="mt-4 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                {view.corePillars.map((item) => {
                  const selected = item.isSelected;
                  return (
                    <button
                      key={item.pillar.id}
                      type="button"
                      onClick={() => onSelectNode(item.pillar.id)}
                      onMouseEnter={() => onSelectNode(item.pillar.id)}
                      aria-pressed={selected}
                      className="craft-color flex w-full cursor-pointer items-start gap-3 px-3.5 py-3 text-left"
                      style={{
                        backgroundColor: selected ? item.tokens.soft : "transparent",
                      }}
                    >
                      <span className="mt-0.5">
                        <CorePillarGlyph id={item.pillar.id} color={item.tokens.color} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                          {item.pillar.name}
                        </span>
                        <span className="mt-0.5 block text-sm leading-snug text-[var(--ink-secondary)]">
                          {item.pillar.short}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              Git-native Single Source of Truth shared across every plugged-in agent.
            </p>
          </div>

          {/* CENTER BRIDGE (Desktop): Clockwise Closed-Loop Arrows Core <-> Evolution Loop */}
          <div aria-hidden="true" className="hidden flex-col justify-between py-12 lg:flex">
            {/* Top Arrow: Core -> Evolution Loop (Logs & Commits) */}
            <div className="flex flex-col items-center">
              <span className="font-mono text-xs text-[var(--ink-muted)]">Logs</span>
              <svg viewBox="0 0 64 16" className="mt-1 h-4 w-full" fill="none">
                <path
                  d="M2 8 H58 M52 3 L59 8 L52 13"
                  stroke={loopActive ? "var(--accent-shared)" : "var(--border-strong)"}
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Bottom Return Arrow: Human Sign-Off -> Core (Approved PR Updates) */}
            <div className="flex flex-col items-center">
              <svg viewBox="0 0 64 16" className="h-4 w-full" fill="none">
                <path
                  d="M62 8 H6 M12 3 L5 8 L12 13"
                  stroke="var(--accent-os)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="mt-1 font-mono text-xs font-medium text-[var(--accent-os)]">
                PR gate
              </span>
            </div>
          </div>

          {/* Mobile Bridge Label */}
          <div className="flex items-center justify-center gap-2 text-sm text-[var(--ink-muted)] lg:hidden">
            <span>Core logs flow into Evolution Loop, approved PRs update Core</span>
          </div>

          {/* RIGHT: 3. Deterministic Runtime & Evolution Loop (Dynamic Cycle) */}
          <div
            className="craft-color flex flex-col justify-between rounded-[16px] border p-4 sm:p-5"
            style={{
              borderColor: loopActive ? "var(--accent-os-border)" : "var(--border-subtle)",
              backgroundColor: "var(--surface-subtle)",
            }}
          >
            <div>
              <h4 className="text-body font-semibold text-[var(--ink-primary)]">
                3. {starlab.loopTitle}
              </h4>
              <p className="text-sm text-[var(--ink-secondary)]">{starlab.loopSubtitle}</p>

              {/* 3 Clockwise Vertical Steps */}
              <div className="mt-4 flex flex-col">
                {view.loopStages.map((item, idx) => {
                  const selected = item.isSelected;
                  const isHumanGate = item.stage.id === "validation";
                  return (
                    <div key={item.stage.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => onSelectNode(item.stage.id)}
                        onMouseEnter={() => onSelectNode(item.stage.id)}
                        aria-pressed={selected}
                        className="craft-interactive flex w-full cursor-pointer items-start gap-3 rounded-[12px] border px-3.5 py-2.5 text-left"
                        style={{
                          borderColor: selected
                            ? item.tokens.color
                            : isHumanGate
                              ? "var(--accent-os-border)"
                              : "var(--border-subtle)",
                          backgroundColor: selected ? item.tokens.soft : "var(--surface-elevated)",
                        }}
                      >
                        <span className="mt-0.5">
                          <LoopStageGlyph id={item.stage.id} color={item.tokens.color} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                            {item.stage.name}
                          </span>
                          <span className="mt-0.5 block text-sm leading-snug text-[var(--ink-secondary)]">
                            {item.stage.short}
                          </span>
                        </span>
                      </button>

                      {idx < view.loopStages.length - 1 && (
                        <div aria-hidden="true" className="flex justify-center py-0.5">
                          <svg viewBox="0 0 16 14" className="h-3.5 w-4" fill="none">
                            <path
                              d="M8 1 V11 M4.5 8 L8 12 L11.5 8"
                              stroke="var(--border-strong)"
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

            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              You steer by approving PRs instead of manually syncing chat threads.
            </p>
          </div>
        </div>

        {/* -----------------------------------------------------------------
            BOTTOM INSPECTOR STRIP (Progressive Disclosure on Hover / Click)
            ----------------------------------------------------------------- */}
        <motion.div
          key={view.inspected.id}
          initial={prefersReducedMotion ? false : { opacity: 0.72, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="mt-5 border-t border-[var(--border-subtle)] pt-4"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <p className="text-sm text-[var(--ink-secondary)]">
              <span className="font-semibold" style={{ color: view.inspected.tokens.color }}>
                {view.inspected.name}:{" "}
              </span>
              {view.inspected.detail}
            </p>
            <span className="shrink-0 font-mono text-sm text-[var(--ink-muted)]">
              {view.inspected.pathHint}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
