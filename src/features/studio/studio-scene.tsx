import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Profile } from "@/domain/profile-schema";
import { scenes, spot } from "./scene-art";
import { Portraits } from "./portraits";
import { useStudioView, type Side } from "./viewpoint";
import styles from "./studio-scene.module.css";

// The still remains underneath the clip, including while loading or when autoplay fails.
function useSceneLoop(side: Side, play: boolean) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const attach = useCallback((element: HTMLVideoElement | null) => {
    video.current = element;
    setReady(false);
  }, []);
  useEffect(() => {
    const clip = video.current;
    if (!play || !clip) return undefined;
    let visible = false;
    let disposed = false;
    const update = () => {
      if (!visible || document.hidden) {
        clip.pause();
        return;
      }
      if (!clip.src) {
        const image = clip.parentElement?.querySelector<HTMLImageElement>(
          ":scope > img:not([hidden])",
        );
        if (side === "inside" && image)
          clip.style.maskImage = `url("${image.currentSrc || image.src}")`;
        clip.src = `/scene/${side}.mp4`;
      }
      clip.play().catch(() => {
        if (!disposed && visible && !document.hidden) setReady(false);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    observer.observe(clip);
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      clip.pause();
    };
  }, [side, play]);
  return { video: attach, ready, setReady };
}

export function StudioScene({
  identity,
  agents,
}: {
  identity: Profile["identity"];
  agents: Profile["starlab"]["agentChips"];
}) {
  const {
    side,
    label,
    controls,
    crossing,
    crossingClip,
    unavailable,
    failed,
    fail,
    paused,
    setPaused,
    reduced,
  } = useStudioView();
  const { video, ready, setReady } = useSceneLoop(
    side,
    !reduced && !paused && !crossing && !failed[side],
  );
  const motionLabel = paused ? "Resume scene animation" : "Pause scene animation";
  const [opening, subject] = identity.heroHeadlineLines;
  return (
    <section
      id="home"
      className={styles.home}
      data-side={side}
      data-crossing={crossing}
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
              {!reduced && (
                <video
                  key={side + "-motion"}
                  ref={video}
                  className={styles.loop}
                  data-ready={ready}
                  muted
                  loop
                  playsInline
                  preload="none"
                  disablePictureInPicture
                  aria-hidden="true"
                  onPlaying={() => setReady(true)}
                  onError={() => setReady(false)}
                />
              )}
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
                    {...controls}
                  >
                    <span>{label}</span>
                  </button>
                  <button
                    className={styles.arch}
                    style={spot(side, scenes[side].arch)}
                    type="button"
                    aria-label={`${label} through the arch`}
                    {...controls}
                  />
                  <Portraits side={side} agents={agents} />
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <video
        ref={crossingClip}
        className={styles.passage}
        preload="auto"
        muted
        playsInline
        disablePictureInPicture
        aria-hidden="true"
      />
      {!reduced && !crossing && !failed[side] && (ready || paused) && (
        <button
          type="button"
          className={styles.pause}
          aria-label={motionLabel}
          title={motionLabel}
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <Play size={18} fill="currentColor" aria-hidden />
          ) : (
            <Pause size={18} fill="currentColor" aria-hidden />
          )}
        </button>
      )}
    </section>
  );
}
