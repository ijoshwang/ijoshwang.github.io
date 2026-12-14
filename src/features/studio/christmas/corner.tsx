import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useStudioView } from "../viewpoint";
import { CornerArt } from "./art";
import { playChime } from "./chime";
import { duration, hintDuration, liftFold, lightTree } from "./motion";
import styles from "./corner.module.css";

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
  if (document.hidden || document.querySelector("dialog[open]")) return "hidden";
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

// Remember mute and the first activation for this visit. Interrupting a show
// unmounts the performance, cancelling its sound and timers before it can resume.
export default function ChristmasCorner({ suspended }: { suspended: boolean }) {
  const { crossing, paused, reduced } = useStudioView();
  const page = useSyncExternalStore(observeReading, reading);
  const [muted, setMuted] = useState(false);
  const [seen, setSeen] = useState(false);
  if (suspended || crossing || page === "hidden") return null;
  const quiet = paused || reduced;
  return (
    <Performance
      key={quiet ? "still" : "motion"}
      quiet={quiet}
      muted={muted}
      toggleMute={() => setMuted(!muted)}
      onStart={() => setSeen(true)}
      allowHint={!seen && !quiet && page === "idle"}
    />
  );
}

interface PerformanceProps {
  quiet: boolean;
  muted: boolean;
  allowHint: boolean;
  toggleMute: () => void;
  onStart: () => void;
}

function usePerformance({ quiet, muted, allowHint, onStart }: PerformanceProps) {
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

function Performance(props: PerformanceProps) {
  const { quiet, muted, toggleMute } = props;
  const { lit, held, hint, setHover, setFocus, activate, button } = usePerformance(props);
  return (
    <div
      className={styles.corner}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={(event) => setFocus(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label="Light the agents’ Christmas tree"
        aria-pressed={lit}
        className={styles.trigger}
        data-flat={!lit && !quiet && !held && !hint}
        onClick={activate}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
        }}
      >
        <CornerArt />
      </button>
      {!quiet && (held || hint || lit || muted) && (
        <button
          type="button"
          className={styles.mute}
          aria-label="Mute Christmas bells"
          aria-pressed={muted}
          title={muted ? "Unmute Christmas bells" : "Mute Christmas bells"}
          onClick={toggleMute}
        >
          {muted ? <VolumeX size={14} aria-hidden /> : <Volume2 size={14} aria-hidden />}
        </button>
      )}
      <span className="sr-only" role="status">
        {lit ? "The three agents decorate a little Christmas tree together." : ""}
      </span>
    </div>
  );
}
