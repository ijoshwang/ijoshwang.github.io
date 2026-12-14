"use client";

import { useContext, useRef } from "react";
import type { Profile } from "@/domain/profile-schema";
import { RelatedNotes } from "./notes";
import { SectionLink, SectionNavigation } from "./section-navigation";
import { useAboutFilm } from "./use-about-film";
import chapter from "./chapter.module.css";
import styles from "./about.module.css";

export function About({ identity }: { identity: Profile["identity"] }) {
  const film = useRef<HTMLIFrameElement>(null);
  const { markLanding } = useContext(SectionNavigation);
  useAboutFilm(film, markLanding);

  return (
    <section id="about" aria-labelledby="about-heading" tabIndex={-1} className={styles.about}>
      <div className={styles.bio}>
        <div>
          <p className={chapter.chapter}>About</p>
          <h2 id="about-heading" className={chapter.heading}>
            {identity.name}
          </h2>
          {identity.bio.map((paragraph) => (
            <p key={paragraph} className={styles.copy}>
              {paragraph}
            </p>
          ))}
          <RelatedNotes />
          <SectionLink section="contact" className={styles.contact}>
            Get in touch <span aria-hidden="true">↓</span>
          </SectionLink>
        </div>
        <div className={styles.film}>
          {/* oxlint-disable-next-line react/iframe-missing-sandbox -- This local player needs scripts and same-origin access to its captions. */}
          <iframe
            ref={film}
            title="The Joy of Building by Josh Wang"
            src="/film/index.html"
            loading="lazy"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
