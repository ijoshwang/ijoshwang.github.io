import type { Profile } from "@/domain/profile-schema";
import { scenes, spot } from "./scene-art";
import { Portraits } from "./portraits";
import { useStudioView } from "./viewpoint";
import styles from "./studio-scene.module.css";

export function StudioScene({
  identity,
  agents,
}: {
  identity: Profile["identity"];
  agents: Profile["starlab"]["agentChips"];
}) {
  const { side, label, change, unavailable, failed, fail } = useStudioView();
  const [opening, subject] = identity.heroHeadlineLines;
  return (
    <section
      id="home"
      className={styles.home}
      data-side={side}
      data-unavailable={failed[side]}
      aria-labelledby="opening-title"
    >
      <div className={styles.cover}>
        <div className={styles.intro}>
          <div className={styles.role}>
            <span>{identity.role}</span> / <span>{identity.location.split(" / ")[0]}</span>
          </div>
          <h1 id="opening-title" className={styles.title}>
            <span>{opening}</span>{" "}
            {subject.endsWith(".") ? (
              <>
                {subject.slice(0, -1)}
                <span className={styles.dot}>.</span>
              </>
            ) : (
              subject
            )}
          </h1>
          <p>{identity.heroSubheadline}</p>
        </div>
        {!failed[side] && (
          <div className={styles.frame}>
            <div className={styles.art}>
              {(["inside", "outside"] as const).map((view) => {
                if (failed[view]) return null;
                const { width, height, alt, sizes } = scenes[view];
                return (
                  <img
                    key={view}
                    hidden={side !== view}
                    src={`/scene/${view}.webp`}
                    srcSet={`/scene/${view}-small.webp ${width / 2}w, /scene/${view}.webp ${width}w`}
                    sizes={sizes}
                    alt={alt}
                    width={width}
                    height={height}
                    fetchPriority={view === "inside" ? "high" : "low"}
                    ref={(image) => {
                      if (image?.complete && !image.naturalWidth) fail(view);
                    }}
                    onError={() => fail(view)}
                  />
                );
              })}
              {!unavailable && (
                <>
                  <button
                    className={styles.window}
                    style={spot(side, scenes[side].sun)}
                    type="button"
                    aria-label={
                      side === "inside"
                        ? "Follow the agents through the window"
                        : "Follow the agents back through the star"
                    }
                    onClick={change}
                  >
                    <span>{label}</span>
                  </button>
                  <button
                    className={styles.arch}
                    style={spot(side, scenes[side].arch)}
                    type="button"
                    aria-label={`${label} through the arch`}
                    onClick={change}
                  />
                  <Portraits side={side} agents={agents} />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
