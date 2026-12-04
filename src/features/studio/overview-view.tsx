"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  partitionProjectsByTier,
  type Profile,
  type ProjectItem,
  type StarLabEvolutionId,
} from "@/domain/profile-schema";
import { StarLabStage } from "@/features/starlab/starlab-stage";
import { buildStarLabViewState } from "@/features/starlab/starlab-view-model";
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

const OBSERVED_SECTION_IDS: readonly SectionId[] = [
  "starlab",
  "work",
  "tools",
  "thinking",
  "contact",
];

export function OverviewView({ profile }: OverviewViewProps) {
  const { showToast, syncScrolledSection, navigateToSection, isProgrammaticScrollActive } =
    useSiteActions();

  const [evolutionId, setEvolutionId] = useState<StarLabEvolutionId>("shared-context-os");
  const [scenarioId, setScenarioId] = useState<string>(
    profile.starlab.scenarios[0]?.id ?? "parallel-worktree-build",
  );
  const [approvedScenarioIds, setApprovedScenarioIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [fullSyncScenarioId, setFullSyncScenarioId] = useState<string | null>(null);

  const starlabView = useMemo(
    () =>
      buildStarLabViewState({
        starlab: profile.starlab,
        evolutionId,
        scenarioId,
        approvedScenarioIds,
        fullSyncScenarioId,
      }),
    [approvedScenarioIds, evolutionId, fullSyncScenarioId, profile.starlab, scenarioId],
  );

  const { flagship: flagshipProjects, tools: toolProjects } = useMemo(
    () => partitionProjectsByTier(profile.projects),
    [profile.projects],
  );

  const handleSelectEvolution = useCallback((nextEvolutionId: StarLabEvolutionId) => {
    setFullSyncScenarioId(null);
    setEvolutionId(nextEvolutionId);
  }, []);

  const handleSelectScenario = useCallback((nextScenarioId: string) => {
    setFullSyncScenarioId(null);
    setScenarioId(nextScenarioId);
  }, []);

  const handleTriggerFullSync = useCallback(() => {
    setFullSyncScenarioId(starlabView.activeScenario.id);
  }, [starlabView.activeScenario.id]);

  const handleApproveGate = useCallback(() => {
    setFullSyncScenarioId(null);
    setApprovedScenarioIds((prev) => {
      const next = new Set(prev);
      next.add(starlabView.activeScenario.id);
      return next;
    });
    showToast("Human sign-off confirmed.");
  }, [showToast, starlabView.activeScenario.id]);

  const handleExploreFoundation = useCallback(() => {
    navigateToSection("starlab");
  }, [navigateToSection]);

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
      <MagneticHero identity={profile.identity} onExploreWork={handleExploreFoundation} />

      {/* Operating Foundation: StarLab 4-Layer Closed-Loop Personal Agent OS */}
      <section
        id="starlab"
        aria-labelledby="starlab-stage-heading"
        className="mt-14 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-20 sm:pt-16"
      >
        <StarLabStage
          starlab={profile.starlab}
          view={starlabView}
          onSelectEvolution={handleSelectEvolution}
          onSelectScenario={handleSelectScenario}
          onTriggerFullSync={handleTriggerFullSync}
          onApproveGate={handleApproveGate}
        />
      </section>

      {/* Selected Work: Flagship products built on top of StarLab */}
      <section
        id="work"
        aria-labelledby="flagship-work-heading"
        className="mt-20 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-24 sm:pt-16"
      >
        <div className="max-w-[58ch] select-text">
          <h2
            id="flagship-work-heading"
            className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            Selected work
          </h2>
          <p className="mt-2 text-body text-[var(--ink-secondary)]">
            Products designed, built, and evolved on top of the StarLab operating foundation.
          </p>
        </div>

        {flagshipProjects.map((project, index) => (
          <FlagshipExhibit key={project.id} project={project} isFirst={index === 0} />
        ))}
      </section>

      {/* Craft & Tools: Focused everyday utilities built on top of StarLab */}
      <section
        id="tools"
        aria-labelledby="tools-heading"
        className="mt-20 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-24 sm:pt-16"
      >
        <div className="max-w-[58ch] select-text">
          <h2
            id="tools-heading"
            className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            Craft &amp; tools
          </h2>
          <p className="mt-2 text-body text-[var(--ink-secondary)]">
            Focused macOS and browser utilities built on top of StarLab&apos;s coding workflows and
            verification checks.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
          {toolProjects.map((project) => (
            <ToolExhibit key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* Brief Design Notes: Ultra-concise, zero bragging */}
      <section
        id="thinking"
        aria-labelledby="thinking-heading"
        className="mt-20 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-24 sm:pt-16"
      >
        <h2
          id="thinking-heading"
          className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)] select-text"
        >
          Design notes
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
          {profile.designNotes.map((note) => (
            <article
              key={note.id}
              className="border-t border-[var(--border-subtle)] pt-5 select-text"
            >
              <h3 className="text-body font-semibold text-[var(--ink-primary)]">{note.title}</h3>
              <p className="mt-2 text-body text-[var(--ink-secondary)]">{note.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function FlagshipExhibit({ project, isFirst }: { project: ProjectItem; isFirst: boolean }) {
  return (
    <article
      id={project.slug}
      className={`grid scroll-mt-24 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 ${
        isFirst ? "mt-10" : "mt-16 border-t border-[var(--border-subtle)] pt-14 lg:mt-20 lg:pt-16"
      }`}
    >
      <div className="select-text lg:col-span-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            {project.name}
          </h3>
          <span className="text-sm text-[var(--ink-muted)]">{project.period}</span>
        </div>

        <p className="mt-2 text-body font-medium text-[var(--ink-primary)]">{project.tagline}</p>

        <p className="mt-1.5 text-sm font-medium text-[var(--accent-coding)]">
          {project.metricBadge}
        </p>

        <p className="mt-4 max-w-[54ch] text-body text-[var(--ink-secondary)]">{project.summary}</p>

        <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-[var(--ink-muted)]">
          {project.craftNote}
        </p>

        <p className="mt-4 text-sm text-[var(--ink-muted)]">{project.stack.join(" · ")}</p>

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
  return (
    <article id={project.slug} className="flex scroll-mt-24 flex-col">
      <ShowcaseFrame media={project.media} aspectClassName="aspect-[16/10]" />

      <div className="mt-5 select-text">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-body font-semibold text-[var(--ink-primary)]">{project.name}</h3>
          <span className="text-sm text-[var(--ink-muted)]">
            {project.metricBadge} · {project.period}
          </span>
        </div>

        <p className="mt-1.5 text-body font-medium text-[var(--ink-secondary)]">
          {project.tagline}
        </p>

        <p className="mt-2.5 max-w-[56ch] text-body text-[var(--ink-secondary)]">
          {project.summary}
        </p>

        <p className="mt-2.5 text-sm text-[var(--ink-muted)]">{project.craftNote}</p>

        <p className="mt-3 text-sm text-[var(--ink-muted)]">{project.stack.join(" · ")}</p>
      </div>
    </article>
  );
}
