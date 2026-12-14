import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { hasOpenDialog } from "../../dom";
import { useStudioView } from "../use-viewpoint";
import { playChime } from "./chime";
import { duration, hintDuration, liftFold, lightTree } from "./motion";

function observeReading(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", update);
  document.addEventListener("selectionchange", update);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
    document.removeEventListener("selectionchange", update);
  };
}

function reading() {
  if (document.hidden || hasOpenDialog()) return "hidden";
  return document.getSelection()?.isCollapsed ? "idle" : "selecting";
}

function useHint(enabled: boolean) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!enabled) return undefined;
    function hint() {
      setShow(true);
      timer = window.setTimeout(() => {
        setShow(false);
        timer = window.setTimeout(hint, 4000 + Math.random() * 2000);
      }, hintDuration);
    }
    let timer = window.setTimeout(hint, 2100);
    return () => {
      clearTimeout(timer);
      setShow(false);
    };
  }, [enabled]);
  return enabled && show;
}

function useFilmPlaying() {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    function onMessage(event: MessageEvent<unknown>) {
      if (event.origin !== location.origin || typeof event.data !== "object" || !event.data) {
        return;
      }
      const data = event.data as { type?: unknown; playing?: unknown };
      if (data.type === "film-playback" && typeof data.playing === "boolean") {
        setPlaying(data.playing);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return playing;
}

export interface PerformanceProps {
  quiet: boolean;
  muted: boolean;
  allowHint: boolean;
  toggleMute: () => void;
  onStart: () => void;
}

export function useChristmasCorner(suspended: boolean) {
  const { crossing, reduced: quiet } = useStudioView();
  const page = useSyncExternalStore(observeReading, reading);
  const filmPlaying = useFilmPlaying();
  const [muted, setMuted] = useState(false);
  const [seen, setSeen] = useState(false);

  return {
    visible: !(suspended || crossing || filmPlaying || page === "hidden"),
    performance: {
      quiet,
      muted,
      toggleMute: () => setMuted((value) => !value),
      onStart: () => setSeen(true),
      allowHint: !seen && !quiet && page === "idle",
    } satisfies PerformanceProps,
  };
}

export function usePerformance({ quiet, muted, allowHint, onStart }: PerformanceProps) {
  const [lit, setLit] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const playing = lit && !quiet;
  const held = hover || focus;
  const hint = useHint(allowHint && !held);
  const button = useRef<HTMLButtonElement>(null);
  const stopSound = useRef<(() => void) | undefined>(undefined);
  const fromFlat = useRef(false);

  function activate() {
    if (lit) return setLit(false);
    onStart();
    if (!quiet && !muted) stopSound.current = playChime();
    fromFlat.current = !held && !hint;
    setLit(true);
  }

  useLayoutEffect(() => {
    if (!playing || muted) return undefined;
    return () => {
      stopSound.current?.();
      stopSound.current = undefined;
    };
  }, [playing, muted]);

  useLayoutEffect(() => {
    const root = button.current;
    if (!root) return undefined;
    if (hint) return liftFold(root);
    if (!playing) return undefined;
    const cancel = lightTree(root, fromFlat.current);
    const timer = window.setTimeout(() => setLit(false), duration);
    return () => {
      cancel();
      clearTimeout(timer);
    };
  }, [playing, hint]);

  useEffect(() => {
    if (!lit) return undefined;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLit(false);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [lit]);

  return { lit, held, hint, setHover, setFocus, activate, button };
}
