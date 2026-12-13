"use client";

import { useCallback, useMemo } from "react";
import { galleryProjects, type Profile } from "@/domain/profile-schema";
import { StarLabStage } from "@/features/starlab/starlab-stage";
import { MagneticHero } from "./magnetic-hero";
import { WorkGallery } from "./work-gallery";
import { useSiteActions } from "./site-shell";
import { SectionLink } from "./section-navigation";
import { About } from "./about";
import styles from "./starlab-intro.module.css";
import chapter from "./chapter.module.css";

interface OverviewViewProps {
  profile: Profile;
}

export function OverviewView({ profile }: OverviewViewProps) {
  const { navigateToSection } = useSiteActions();

  const { selected } = useMemo(() => galleryProjects(profile), [profile]);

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
        <StarLabStage starlab={profile.starlab} />
      </section>

      <WorkGallery projects={selected} />
      <About identity={profile.identity} />
    </>
  );
}
