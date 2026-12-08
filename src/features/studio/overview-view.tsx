"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  partitionProjectsByTier,
  type Profile,
  type ProjectItem,
  type StarLabScenarioId,
} from "@/domain/profile-schema";
import { WORK_SECTION_LABEL } from "@/domain/site-config";
import { StarLabStage } from "@/features/starlab/starlab-stage";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
} from "@/features/starlab/starlab-view-model";
import { MagneticHero } from "./magnetic-hero";
import { ShowcaseFrame } from "./showcase-frame";
import { useSiteActions } from "./site-shell";
import {
  parseSectionHash,
  PRIMARY_NAV_ITEMS,
  resolveScrolledSection,
  type SectionPosition,
} from "./studio-view-model";

interface OverviewViewProps {
  profile: Profile;
}

export function OverviewView({ profile }: OverviewViewProps) {
  const { showToast, syncScrolledSection, navigateToSection, isProgrammaticScrollActive } =
    useSiteActions();

  const [starlabInteraction, dispatchStarLab] = useReducer(
    reduceStarLabInteraction,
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

  const { flagship: featuredProjects } = useMemo(
    () => partitionProjectsByTier(profile.projects),
    [profile.projects],
  );

  const handleSelectScenario = useCallback((scenarioId: StarLabScenarioId) => {
    dispatchStarLab({ type: "select-scenario", scenarioId });
  }, []);

  const handleAdvanceSwapAgent = useCallback(() => {
    dispatchStarLab({ type: "advance-swap-agent" });
  }, []);

  const handleReplay = useCallback(() => {
    dispatchStarLab({ type: "replay" });
  }, []);

  const handleApproveGate = useCallback(() => {
    dispatchStarLab({ type: "approve-gate", scenarioId: starlabView.activeScenario.id });
    showToast(starlabView.activeScenario.approvedNote ?? "Human sign-off confirmed.");
  }, [showToast, starlabView.activeScenario.approvedNote, starlabView.activeScenario.id]);

  const handleExploreStarLab = useCallback(() => {
    navigateToSection("starlab");
  }, [navigateToSection]);

  // Sync URL #hash with scroll position via history.replaceState (never mutating Back history)
  useEffect(() => {
    const navigateFromHash = () => {
      const section = parseSectionHash(window.location.hash);
      if (section !== "top") {
        navigateToSection(section);
      }
    };

    navigateFromHash();
    window.addEventListener("hashchange", navigateFromHash);

    const syncFromScroll = () => {
      if (isProgrammaticScrollActive()) return;

      const scrollTop = window.scrollY;
      const sectionPositions: SectionPosition[] = [];
      for (const { id } of PRIMARY_NAV_ITEMS) {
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
      window.removeEventListener("hashchange", navigateFromHash);
      window.removeEventListener("scroll", onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isProgrammaticScrollActive, navigateToSection, syncScrolledSection]);

  return (
    <>
      <MagneticHero identity={profile.identity} onExploreWork={handleExploreStarLab} />

      <section
        id="starlab"
        aria-labelledby="starlab-stage-heading"
        className="mt-14 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-20 sm:pt-16"
      >
        <StarLabStage
          starlab={profile.starlab}
          view={starlabView}
          onSelectScenario={handleSelectScenario}
          onAdvanceSwapAgent={handleAdvanceSwapAgent}
          onApproveGate={handleApproveGate}
          onReplay={handleReplay}
        />
      </section>

      <section
        id="work"
        aria-labelledby="work-heading"
        className="mt-20 scroll-mt-24 border-t border-[var(--border-subtle)] pt-14 sm:mt-24 sm:pt-16"
      >
        <h2
          id="work-heading"
          className="font-display select-text text-heading font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
        >
          {WORK_SECTION_LABEL}
        </h2>

        {featuredProjects.map((project) => (
          <ProjectExhibit key={project.id} project={project} />
        ))}
      </section>
    </>
  );
}

function ProjectExhibit({ project }: { project: ProjectItem }) {
  const hasMedia = project.media.kind !== "placeholder";

  return (
    <article
      id={project.slug}
      className={`mt-8 scroll-mt-24 ${hasMedia ? "grid items-center gap-8 lg:grid-cols-2 lg:gap-12" : ""}`}
    >
      <div className="max-w-[64ch] select-text">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
            {project.name}
          </h3>
          <span className="text-sm text-[var(--ink-muted)]">{project.period}</span>
        </div>

        <p className="mt-2.5 text-body text-[var(--ink-secondary)]">{project.summary}</p>

        {project.highlights && project.highlights.length > 0 && (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-body text-[var(--ink-secondary)]">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        )}

        <p className="mt-4 text-sm text-[var(--ink-muted)]">{project.stack.join(" · ")}</p>

        {project.links.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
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

      {hasMedia && <ShowcaseFrame media={project.media} />}
    </article>
  );
}
