"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Database,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { Profile, StarLabAgentEntryId, StarLabModuleId } from "@/domain/profile-schema";
import type { StarLabViewMode, StarLabViewState } from "./starlab-view-model";

export interface StarLabStageProps {
  starlab: Profile["starlab"];
  view: StarLabViewState;
  onSetMode: (mode: StarLabViewMode) => void;
  onSelectAgent: (agentId: StarLabAgentEntryId) => void;
  onOnboardNextAgent: () => void;
  onSelectModule: (moduleId: StarLabModuleId) => void;
}

const MODE_OPTIONS: ReadonlyArray<{ id: StarLabViewMode; label: string }> = [
  { id: "before", label: "Before" },
  { id: "compare", label: "Compare" },
  { id: "after", label: "StarLab OS" },
];

const CHAOS_TILTS = ["-rotate-[1.4deg]", "rotate-[1.5deg]", "rotate-[0.9deg]", "-rotate-[1.3deg]"];

function ModuleGlyph({ id, color }: { id: StarLabModuleId; color: string }) {
  const style = { color };
  if (id === "memory")
    return <Database className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  if (id === "skills")
    return <BookOpen className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  if (id === "schedule") {
    return <CalendarClock className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
  }
  return <Sparkles className="h-4 w-4 shrink-0" style={style} aria-hidden="true" />;
}

function AgentDot({ id, color }: { id: StarLabAgentEntryId; color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2 w-2 shrink-0 rounded-full"
      style={{
        backgroundColor: color,
        opacity: id === "next-model" ? 0.85 : 1,
      }}
    />
  );
}

export function StarLabStage({
  starlab,
  view,
  onSetMode,
  onSelectAgent,
  onOnboardNextAgent,
  onSelectModule,
}: StarLabStageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const showBefore = view.mode === "compare" || view.mode === "before";
  const showAfter = view.mode === "compare" || view.mode === "after";

  return (
    <div className="select-text">
      {/* Clean Header: Title + 1-Line Thesis + Tactile Mode Switcher */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-[54ch]">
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

        <div
          role="tablist"
          aria-label="StarLab comparison view"
          className="inline-flex self-start rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1 md:self-auto"
        >
          {MODE_OPTIONS.map((option) => {
            const active = view.mode === option.id;
            return (
              <button
                key={option.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSetMode(option.id)}
                className={`craft-color relative cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium ${
                  active
                    ? "text-[var(--ink-primary)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="starlab-mode-pill"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-[var(--surface-elevated)] shadow-[var(--shadow-mini)]"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 360, damping: 32 }
                    }
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* High-Impact Visual Contrast Surface: Scattered Chaos -> Unified Modular OS */}
      <div
        className={`mt-7 grid grid-cols-1 gap-5 sm:mt-8 ${
          view.mode === "compare" ? "lg:grid-cols-12" : ""
        }`}
      >
        {/* BEFORE: Scattered Agent Silos & Cognitive Load */}
        {showBefore && (
          <motion.div
            layout={!prefersReducedMotion}
            className={`silo-plane-surface relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-dashed border-[var(--accent-danger-border)] p-5 sm:p-6 ${
              view.mode === "compare" ? "lg:col-span-5" : ""
            }`}
          >
            {/* Subtle tangled SVG connectors emphasizing disconnected manual sync */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 260"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
              preserveAspectRatio="none"
            >
              <path
                d="M 70 95 C 160 150, 260 60, 340 120"
                fill="none"
                stroke="var(--accent-danger)"
                strokeWidth="1.25"
                strokeDasharray="4 5"
              />
              <path
                d="M 80 190 C 190 120, 220 210, 350 175"
                fill="none"
                stroke="var(--accent-os)"
                strokeWidth="1.25"
                strokeDasharray="4 5"
              />
            </svg>

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 text-[var(--accent-danger)]"
                    aria-hidden="true"
                  />
                  <h3 className="text-body font-semibold text-[var(--ink-primary)]">
                    {starlab.beforeTitle}
                  </h3>
                </div>
                <span className="font-mono text-xs font-medium text-[var(--accent-danger)]">
                  {starlab.beforeLoadLabel}
                </span>
              </div>

              <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">{starlab.beforeSubtitle}</p>

              {/* Tilted, colliding isolated chat windows */}
              <div
                className={`mt-5 grid grid-cols-1 gap-3 ${
                  view.mode === "before" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"
                }`}
              >
                {starlab.chaosItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`rounded-[14px] border border-dashed border-[var(--accent-danger-border)] bg-[var(--surface-elevated)]/95 p-3.5 shadow-[var(--shadow-mini)] ${
                      CHAOS_TILTS[idx % CHAOS_TILTS.length]
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-[11px] font-medium text-[var(--accent-danger)]">
                        {item.tag}
                      </span>
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {item.windowLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-snug text-[var(--ink-secondary)]">
                      {item.friction}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Cognitive Load Friction Bar */}
            <div className="relative z-10 mt-6 border-t border-dashed border-[var(--border-strong)] pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[var(--ink-secondary)]">
                  Manual sync &amp; context switching
                </span>
                <span className="font-mono text-sm font-semibold text-[var(--accent-danger)]">
                  High
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--accent-danger-soft)]">
                <div className="h-full w-[88%] rounded-full bg-[var(--accent-danger)]" />
              </div>
            </div>
          </motion.div>
        )}

        {/* AFTER: StarLab Unified Personal OS (Swappable Agents + 4 Clean Modules) */}
        {showAfter && (
          <motion.div
            layout={!prefersReducedMotion}
            className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--accent-coding-border)] bg-[var(--surface-elevated)] p-5 sm:p-6 ${
              view.mode === "compare" ? "lg:col-span-7" : ""
            }`}
            style={{ boxShadow: "var(--shadow-stage)" }}
          >
            {/* Subtle 2px signature top precision hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[var(--accent-coding)] via-[var(--accent-shared)] to-[var(--accent-os)]"
            />

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 text-[var(--accent-shared)]"
                    aria-hidden="true"
                  />
                  <h3 className="text-body font-semibold text-[var(--ink-primary)]">
                    {starlab.afterTitle}
                  </h3>
                </div>
                <span className="font-mono text-xs font-medium text-[var(--accent-coding)]">
                  Own context · swap any agent
                </span>
              </div>

              <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">{starlab.afterSubtitle}</p>

              {/* Swappable Agent Entry Rail (+ Live Onboarding!) */}
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <AnimatePresence initial={false}>
                    {view.visibleAgents.map((item) => {
                      const active = item.isSelected;
                      return (
                        <motion.button
                          key={item.entry.id}
                          layout={!prefersReducedMotion}
                          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.18 }}
                          type="button"
                          onClick={() => onSelectAgent(item.entry.id)}
                          aria-pressed={active}
                          className="craft-interactive inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium"
                          style={{
                            borderColor: active ? item.tokens.color : "var(--border-subtle)",
                            backgroundColor: active ? item.tokens.soft : "var(--bg-canvas)",
                            color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                          }}
                        >
                          <AgentDot id={item.entry.id} color={item.tokens.color} />
                          <span>{item.entry.name}</span>
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={onOnboardNextAgent}
                    className="craft-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[var(--accent-coding-border)] bg-[var(--accent-coding-soft)]/55 px-3.5 py-1.5 text-sm font-medium text-[var(--accent-coding)] hover:border-[var(--accent-coding)] hover:bg-[var(--accent-coding-soft)]"
                  >
                    {view.canOnboardMore ? (
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{view.nextOnboardLabel}</span>
                  </button>
                </div>

                {/* Live Inheritance Conduit */}
                <div
                  className="craft-color mt-3 flex items-center gap-2.5 rounded-[12px] border px-3.5 py-2.5 text-sm"
                  style={{
                    borderColor: view.activeAgent.tokens.border,
                    backgroundColor: view.activeAgent.tokens.soft,
                    color: "var(--ink-primary)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: view.activeAgent.tokens.color }}
                  />
                  <span>{view.statusLine}</span>
                </div>
              </div>

              {/* Clean 4-Module Core: Memory · Unified Skills · Schedule · Self-Evolution */}
              <div
                className={`mt-4 grid grid-cols-1 gap-3 ${
                  view.mode === "after" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"
                }`}
              >
                {view.modules.map((item) => {
                  const selected = item.isSelected;
                  return (
                    <button
                      key={item.module.id}
                      type="button"
                      onClick={() => onSelectModule(item.module.id)}
                      aria-pressed={selected}
                      className="craft-interactive cursor-pointer rounded-[14px] border p-3.5 text-left"
                      style={{
                        borderColor: selected ? item.tokens.border : "var(--border-subtle)",
                        backgroundColor: selected ? "var(--surface-elevated)" : "var(--bg-canvas)",
                        boxShadow: selected ? "var(--shadow-mini)" : "none",
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <ModuleGlyph id={item.module.id} color={item.tokens.color} />
                        <span className="text-sm font-semibold text-[var(--ink-primary)]">
                          {item.module.name}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-snug text-[var(--ink-secondary)]">
                        {item.module.short}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Module Concise Architecture Footnote + Low Friction Meter */}
            <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                <p className="text-sm text-[var(--ink-secondary)]">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {view.selectedModule.module.name}:{" "}
                  </span>
                  {view.selectedModule.module.detail}
                </p>
                <span className="shrink-0 font-mono text-xs text-[var(--ink-muted)]">
                  {view.selectedModule.module.pathHint}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="font-medium text-[var(--ink-secondary)]">
                  Manual sync overhead
                </span>
                <span className="font-mono text-sm font-semibold text-[var(--accent-shared)]">
                  Near zero · Self-evolving
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--accent-shared-soft)]">
                <div className="h-full w-[14%] rounded-full bg-[var(--accent-shared)]" />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
