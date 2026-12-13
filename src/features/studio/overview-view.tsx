"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { galleryProjects, type Profile, type StarLabScenarioId } from "@/domain/profile-schema";
import { StarLabStage } from "@/features/starlab/starlab-stage";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
} from "@/features/starlab/starlab-view-model";
import { MagneticHero } from "./magnetic-hero";
import { WorkGallery } from "./work-gallery";
import { useSiteActions } from "./site-shell";
import {
  parseSectionHash,
  findExhibit,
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

  const { selected } = useMemo(() => galleryProjects(profile), [profile]);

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
    const navigateFromHash = (event?: HashChangeEvent) => {
      if (event && findExhibit(selected, new URL(event.oldURL).hash)) return;
      const section = parseSectionHash(window.location.hash);
      if (section !== "top") {
        navigateToSection(section);
      }
    };

    navigateFromHash();
    window.addEventListener("hashchange", navigateFromHash);

    const syncFromScroll = () => {
      if (isProgrammaticScrollActive() || findExhibit(selected, window.location.hash)) return;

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
  }, [isProgrammaticScrollActive, navigateToSection, syncScrolledSection, selected]);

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

      <WorkGallery projects={selected} />
    </>
  );
}
