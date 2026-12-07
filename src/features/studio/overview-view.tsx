"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  partitionProjectsByTier,
  type Profile,
  type ProjectItem,
  type StarLabAgentEntryId,
  type StarLabModuleId,
} from "@/domain/profile-schema";
import { StarLabStage } from "@/features/starlab/starlab-stage";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
  type StarLabViewMode,
} from "@/features/starlab/starlab-view-model";
import { MagneticHero } from "./magnetic-hero";
import { ShowcaseFrame } from "./showcase-frame";
import { useSiteActions } from "./site-shell";
import {
  parseSectionHash,
  resolveScrolledSection,
  type SectionId,
  type SectionPosition,
} from "./studio-view-model";

interface OverviewViewProps {
  profile: Profile;
}

const OBSERVED_SECTION_IDS: readonly SectionId[] = ["starlab", "work", "tools", "contact"];

export function OverviewView({ profile }: OverviewViewProps) {
  const { syncScrolledSection, isProgrammaticScrollActive } = useSiteActions();

  const [starlabInteraction, dispatchStarLab] = useReducer(
    (
      state: ReturnType<typeof createInitialStarLabInteractionState>,
      action: Parameters<typeof reduceStarLabInteraction>[1],
    ) => reduceStarLabInteraction(state, action, profile.starlab),
    profile.starlab,
    createInitialStarLabInteractionState,
  );

  const starlabView = useMemo(
    () =>
      buildStarLabViewState({
        starlab: profile.starlab,
        ...starlabInteraction,
      }),
    [profile.starlab, starlabInteraction],
  );

  const { flagship: flagshipProjects, tools: toolProjects } = useMemo(
    () => partitionProjectsByTier(profile.projects),
    [profile.projects],
  );

  const handleSetMode = useCallback((mode: StarLabViewMode) => {
    dispatchStarLab({ type: "set-mode", mode });
  }, []);

  const handleSelectAgent = useCallback((agentId: StarLabAgentEntryId) => {
    dispatchStarLab({ type: "select-agent", agentId });
  }, []);

  const handleOnboardNextAgent = useCallback(() => {
    dispatchStarLab({ type: "onboard-next-agent" });
  }, []);

  const handleSelectModule = useCallback((moduleId: StarLabModuleId) => {
    dispatchStarLab({ type: "select-module", moduleId });
  }, []);

  // Sync URL #hash with scroll position via history.replaceState (never mutating Back history)
  useEffect(() => {
    const initialSection = parseSectionHash(window.location.hash);
    if (initialSection !== "top") {
      syncScrolledSection(initialSection);
    }

    const syncFromScroll = () => {
      if (isProgrammaticScrollActive()) return;

      const scrollTop = window.scrollY;
      const sectionPositions: SectionPosition[] = [];
      for (const id of OBSERVED_SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        sectionPositions.push({
          id,
          top: element.getBoundingClientRect().top + scrollTop,
        });
      }

      const current = resolveScrolledSection({
        scrollTop,
        viewportHeight: window.innerHeight,
        docHeight: document.documentElement.scrollHeight,
        sectionPositions,
      });
      syncScrolledSection(current);
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncFromScroll();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isProgrammaticScrollActive, syncScrolledSection]);

  return (
    <>
      <MagneticHero identity={profile.identity} />

      {/* StarLab: Visual Chaos -> Order Contrast & Modular Personal OS */}
      <section
        id="starlab"
        aria-labelledby="starlab-stage-heading"
        className="mt-8 scroll-mt-24 border-t border-[var(--border-subtle)] pt-12 sm:mt-10 sm:pt-14"
      >
        <StarLabStage
          starlab={profile.starlab}
          view={starlabView}
          onSetMode={handleSetMode}
          onSelectAgent={handleSelectAgent}
          onOnboardNextAgent={handleOnboardNextAgent}
          onSelectModule={handleSelectModule}
        />
      </section>

      {/* Selected Work: Flagship Products & Concise Daily Tools */}
      <section
        id="work"
        aria-labelledby="flagship-work-heading"
        className="mt-20 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-24 sm:pt-16"
      >
        <div className="max-w-[54ch] select-text">
          <h2
            id="flagship-work-heading"
            className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            Selected work
          </h2>
          <p className="mt-2 text-body text-[var(--ink-secondary)]">
            Shipped products and focused daily utilities.
          </p>
        </div>

        {flagshipProjects.map((project, index) => (
          <FlagshipExhibit key={project.id} project={project} isFirst={index === 0} />
        ))}

        {/* Compact Daily Tools Shelf (avoids empty placeholder boxes until real clips land) */}
        {toolProjects.length > 0 && (
          <div
            id="tools"
            className="mt-14 scroll-mt-24 border-t border-[var(--border-subtle)] pt-10"
          >
            <h3 className="text-body font-semibold text-[var(--ink-primary)] select-text">
              Daily tools built with agents
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {toolProjects.map((project) => (
                <ToolExhibit key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function FlagshipExhibit({ project, isFirst }: { project: ProjectItem; isFirst: boolean }) {
  return (
    <article
      id={project.slug}
      className={`grid scroll-mt-24 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 ${
        isFirst ? "mt-10" : "mt-16 border-t border-[var(--border-subtle)] pt-14"
      }`}
    >
      <div className="select-text lg:col-span-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            {project.name}
          </h3>
          <span className="font-mono text-sm text-[var(--ink-muted)]">{project.period}</span>
        </div>

        <p className="mt-2 text-body font-medium text-[var(--ink-primary)]">{project.tagline}</p>

        <p className="mt-1.5 text-sm font-medium text-[var(--accent-coding)]">
          {project.metricBadge}
          {project.status ? ` · ${project.status}` : ""}
        </p>

        <p className="mt-4 max-w-[52ch] text-body text-[var(--ink-secondary)]">{project.summary}</p>

        <p className="mt-3 max-w-[52ch] text-sm text-[var(--ink-muted)]">{project.craftNote}</p>

        <p className="mt-4 font-mono text-sm text-[var(--ink-muted)]">
          {project.stack.join(" · ")}
        </p>

        {project.links.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-5">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="craft-color inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-[var(--accent-coding)] hover:underline hover:underline-offset-4 hover:opacity-85"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-7">
        <ShowcaseFrame media={project.media} aspectClassName="aspect-[16/10]" />
      </div>
    </article>
  );
}

function ToolExhibit({ project }: { project: ProjectItem }) {
  const hasRealMedia = project.media.kind === "image" || project.media.kind === "video";

  return (
    <article
      id={project.slug}
      className="flex scroll-mt-24 flex-col justify-between rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 select-text sm:p-6"
    >
      <div>
        {hasRealMedia && (
          <div className="mb-5">
            <ShowcaseFrame media={project.media} aspectClassName="aspect-[16/10]" />
          </div>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-body font-semibold text-[var(--ink-primary)]">{project.name}</h4>
          <span className="font-mono text-sm text-[var(--ink-muted)]">
            {project.metricBadge} · {project.period}
          </span>
        </div>

        <p className="mt-1.5 text-body font-medium text-[var(--ink-secondary)]">
          {project.tagline}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {project.summary}
        </p>
      </div>

      <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 font-mono text-sm text-[var(--ink-muted)]">
        {project.stack.join(" · ")}
      </p>
    </article>
  );
}
