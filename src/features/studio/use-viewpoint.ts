import { createContext, useContext, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { hasOpenDialog } from "../dom";
import { useReducedMotion } from "../motion";
import { crossWindow, prepareCrossing } from "./scene-crossing";
import { READING_LINE_RATIO } from "./studio-view-model";

export type Side = "inside" | "outside";

const VIEWPOINT_FADE_MS = 600;
const FONT_WAIT_MS = 120;

interface ChapterAnchor {
  chapter: Element;
  top: number;
}

function anchorChapter(): ChapterAnchor | null {
  const chapter = Array.from(
    document.querySelectorAll("main > section[id]:not(#home), #architecture, #day, #contact"),
  ).findLast((node) => node.getBoundingClientRect().top <= innerHeight * READING_LINE_RATIO);
  return chapter ? { chapter, top: chapter.getBoundingClientRect().top } : null;
}

function waitForFonts(timeoutMs: number): Promise<void> {
  if (!("fonts" in document)) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, timeoutMs);
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    void document.fonts.ready.then(done, done);
  });
}

function clearFallbackFade(fadeTimer: RefObject<number | null>) {
  if (fadeTimer.current !== null) {
    window.clearTimeout(fadeTimer.current);
    fadeTimer.current = null;
  }
  delete document.documentElement.dataset.viewpointFade;
}

function cancelThemeTransition(
  activeTransition: RefObject<ViewTransition | null>,
  fadeTimer: RefObject<number | null>,
) {
  if (activeTransition.current) {
    activeTransition.current.skipTransition();
    activeTransition.current = null;
  }
  delete document.documentElement.dataset.viewpointTransition;
  clearFallbackFade(fadeTimer);
}

export function useViewpoint(
  onPositionRestored: () => void,
  headerRef: RefObject<HTMLElement | null>,
) {
  const reduced = useReducedMotion();
  const crossingClip = useRef<HTMLVideoElement>(null);
  const activeTransition = useRef<ViewTransition | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const [crossing, setCrossing] = useState(false);
  const [selected, setSide] = useState<Side>("inside");
  const [failed, setFailed] = useState({ inside: false, outside: false });
  const side = failed[selected] ? (selected === "inside" ? "outside" : "inside") : selected;
  const unavailable = failed.inside || failed.outside;

  useEffect(() => () => cancelThemeTransition(activeTransition, fadeTimer), []);

  useEffect(() => {
    if (reduced) cancelThemeTransition(activeTransition, fadeTimer);
  }, [reduced]);

  function fail(view: Side) {
    setFailed((previous) => (previous[view] ? previous : { ...previous, [view]: true }));
  }
  const label = side === "inside" ? "Step outside" : "Back inside";
  function prepare() {
    const clip = crossingClip.current;
    if (!clip || unavailable || reduced || crossing) return null;
    const { connection } = navigator as Navigator & { connection?: { saveData: boolean } };
    return !connection?.saveData && prepareCrossing(clip, side) ? clip : null;
  }
  function restoreAnchor(anchor: ChapterAnchor | null, notify: boolean) {
    if (!anchor) return;
    const delta = anchor.chapter.getBoundingClientRect().top - anchor.top;
    if (delta !== 0) window.scrollBy({ top: delta, behavior: "instant" });
    if (notify) onPositionRestored();
  }
  function arrive(next: Side, clearClip?: () => void) {
    // Both the hero crop and the headings above the reader can change height.
    // Use the same reading line as section navigation.
    const anchor = anchorChapter();
    clearClip?.();
    flushSync(() => {
      setSide(next);
      setCrossing(false);
    });
    // Only an in-place switch preserves the current anchor. A clip starts
    // at the opening, so reaching a chapter during playback is navigation.
    restoreAnchor(anchor, !clearClip);
  }
  function transitionViewpoint(next: Side) {
    if (reduced || document.hidden) return arrive(next);
    if (typeof document.startViewTransition !== "function") {
      clearFallbackFade(fadeTimer);
      const root = document.documentElement;
      root.dataset.viewpointFade = "true";
      void root.offsetWidth;
      arrive(next);
      fadeTimer.current = window.setTimeout(() => {
        delete root.dataset.viewpointFade;
        fadeTimer.current = null;
      }, VIEWPOINT_FADE_MS);
      return;
    }

    cancelThemeTransition(activeTransition, fadeTimer);
    const root = document.documentElement;
    root.dataset.viewpointTransition = next;
    const transition = document.startViewTransition(async () => {
      const anchor = anchorChapter();
      flushSync(() => {
        setSide(next);
        setCrossing(false);
      });
      if (anchor) restoreAnchor(anchor, false);
      else void root.offsetWidth;
      // Outfit is not preloaded; give it a short window before capturing the Outside snapshot.
      if (next === "outside") await waitForFonts(FONT_WAIT_MS);
      restoreAnchor(anchor, true);
    });
    activeTransition.current = transition;
    void transition.finished
      .catch(() => {})
      .finally(() => {
        if (activeTransition.current === transition) {
          activeTransition.current = null;
          delete root.dataset.viewpointTransition;
        }
      });
  }
  function change() {
    if (crossing || unavailable || hasOpenDialog()) return;
    const next = side === "inside" ? "outside" : "inside";
    const clip = prepare();
    if (!clip) return transitionViewpoint(next);
    cancelThemeTransition(activeTransition, fadeTimer);
    flushSync(() => setCrossing(true));
    crossWindow(
      clip,
      side,
      headerRef.current,
      () => flushSync(() => setSide(next)),
      (clear) => arrive(next, clear),
    );
  }
  const controls = {
    onFocus: prepare,
    onPointerEnter: prepare,
    onClick: change,
    "aria-disabled": crossing,
  };
  return {
    side,
    controls,
    label,
    unavailable,
    failed,
    fail,
    reduced,
    crossing,
    crossingClip,
  };
}

export const Viewpoint = createContext<ReturnType<typeof useViewpoint> | null>(null);

export function useStudioView() {
  const view = useContext(Viewpoint);
  if (!view) throw new Error("The studio needs a viewpoint.");
  return view;
}
