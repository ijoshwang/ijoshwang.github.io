import type { Profile } from "@/domain/profile-schema";
import { useStudioView } from "./viewpoint";
import { scenes } from "./scene-art";
import { RelatedNotes } from "./notes";
import { SectionLink } from "./section-navigation";
import chapter from "./chapter.module.css";
import styles from "./about.module.css";

export function About({ identity }: { identity: Profile["identity"] }) {
  const { side } = useStudioView();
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
        <figure className={styles.poster}>
          <img
            key={side}
            src={"/scene/" + side + ".webp"}
            alt=""
            loading="lazy"
            width={scenes[side].width}
            height={scenes[side].height}
            ref={(image) => {
              if (image?.complete && !image.naturalWidth) image.hidden = true;
            }}
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
          <figcaption>
            <span>Video résumé</span>
            <small>Placeholder · 45–60 sec</small>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
