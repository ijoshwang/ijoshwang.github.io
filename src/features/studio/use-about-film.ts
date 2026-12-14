import { useEffect, type RefObject } from "react";

// Rotation can clamp the old scroll position to the footer before scroll tracking
// runs. A focused player can still be visible when the footer owns the hash.
export function useAboutFilm(
  filmRef: RefObject<HTMLIFrameElement | null>,
  markLanding: () => void,
) {
  useEffect(() => {
    const film = filmRef.current;
    if (!film) return undefined;
    const orientation = window.matchMedia("(orientation: landscape)");
    let visible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = (entry?.intersectionRatio ?? 0) >= 0.5;
      },
      { threshold: 0.5 },
    );
    observer.observe(film);
    let beforeFullScreen: { landscape: boolean; top: number } | undefined;
    let restoreFrame = 0;
    const align = () => {
      if (beforeFullScreen) return;
      if (visible && document.activeElement === film) {
        film.scrollIntoView({ block: "center", behavior: "instant" });
        markLanding();
      }
    };
    function fullScreenChanged() {
      if (document.fullscreenElement === film) {
        beforeFullScreen = { landscape: orientation.matches, top: window.scrollY };
      } else if (beforeFullScreen) {
        const previous = beforeFullScreen;
        // Safari can adjust the document scroll again as it restores the window.
        const restore = () => {
          if (previous.landscape === orientation.matches) {
            window.scrollTo({ top: previous.top, behavior: "instant" });
          } else {
            film?.scrollIntoView({ block: "center", behavior: "instant" });
          }
          markLanding();
        };
        restore();
        restoreFrame = requestAnimationFrame(() => {
          restore();
          beforeFullScreen = undefined;
        });
      }
    }
    document.addEventListener("fullscreenchange", fullScreenChanged);
    orientation.addEventListener("change", align);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(restoreFrame);
      document.removeEventListener("fullscreenchange", fullScreenChanged);
      orientation.removeEventListener("change", align);
    };
  }, [filmRef, markLanding]);
}
