"use client";

import { useCallback, useMemo, useReducer } from "react";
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
import { SectionLink } from "./section-navigation";
import { About } from "./about";
import styles from "./starlab-intro.module.css";
import chapter from "./chapter.module.css";

interface OverviewViewProps {
  profile: Profile;
}

export function OverviewView({ profile }: OverviewViewProps) {
  const { showToast, navigateToSection } = useSiteActions();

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

  return (
    <>
      <MagneticHero identity={profile.identity} onExploreWork={handleExploreStarLab} />

      <section
        id="starlab"
        tabIndex={-1}
        aria-labelledby="starlab-title"
        className={styles.section}
      >
        <div className={styles.intro}>
          <div className={styles.banner}>
            <div>
              <p className={chapter.chapter}>01 &nbsp; / &nbsp; {profile.starlab.eyebrow}</p>
              <h2 id="starlab-title" className={chapter.heading}>
                {profile.starlab.name}
              </h2>
            </div>
            <p className={styles.summary}>
              {profile.starlab.tagline}
              <span>{profile.starlab.summary}</span>
            </p>
            <svg aria-hidden="true" viewBox="0 0 64 64">
              <path
                d="M32 0C36 24 40 28 64 32C40 36 36 40 32 64C28 40 24 36 0 32C24 28 28 24 32 0"
                fill="currentColor"
              />
            </svg>
          </div>
          <SectionLink section="work" className={styles.jump}>
            Skip to work <span aria-hidden="true">↓</span>
          </SectionLink>
        </div>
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
        tabIndex={-1}
        aria-labelledby="work-heading"
        className="mt-20 border-t border-[var(--border-subtle)] pt-14 sm:mt-24 sm:pt-16"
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
      <About identity={profile.identity} />
    </>
  );
}

function ProjectExhibit({ project }: { project: ProjectItem }) {
  const hasMedia = project.media.kind !== "placeholder";

  return (
    <article
      id={project.slug}
      className={`mt-8 ${hasMedia ? "grid items-center gap-8 lg:grid-cols-2 lg:gap-12" : ""}`}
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
