import type { Profile } from "@/domain/profile-schema";
import { RelatedNotes } from "./notes";
import { SectionLink } from "./section-navigation";
import chapter from "./chapter.module.css";
import styles from "./about.module.css";

export function About({ identity }: { identity: Profile["identity"] }) {
  return (
    <section id="about" aria-labelledby="about-heading" tabIndex={-1} className={styles.about}>
      <div className={styles.bio}>
        <div>
          <p className={chapter.chapter}>About</p>
          <h2 id="about-heading" className={chapter.heading}>
            {identity.name}
          </h2>
          <p className={styles.lead}>{identity.bio[0]}</p>
          <p className={styles.detail}>{identity.bio[1]}</p>
          <RelatedNotes />
          <SectionLink section="contact" className={styles.contact}>
            Get in touch <span aria-hidden="true">↓</span>
          </SectionLink>
        </div>
        <div className={styles.film}>
          {/* oxlint-disable-next-line react/iframe-missing-sandbox -- This local player needs scripts and same-origin access to its captions. */}
          <iframe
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
