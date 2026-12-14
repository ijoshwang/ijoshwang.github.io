import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { isEditableTarget } from "../../dom";
import { openPiano } from "./piano";
import { crest, glideTo, startSweep } from "./wave";

export const phones = [
  { color: "Red", note: "G3", resting: 61.95, light: "#ff7979" },
  { color: "Orange", note: "C4", resting: 47.8, light: "#ffb675" },
  { color: "Yellow", note: "D4", resting: 67.69, light: "#ffe171" },
  { color: "Green", note: "E4", resting: 47.8, light: "#e4fb87" },
  { color: "Cyan", note: "G4", resting: 27.92, light: "#8bf4f3" },
  { color: "Blue", note: "A4", resting: 50.67, light: "#97b4fc" },
  { color: "Purple", note: "C5", resting: 61.95, light: "#c9a6ee" },
];

export function phoneStyle(
  phone: (typeof phones)[number],
): CSSProperties & { "--rest": string; "--tone": string } {
  return { "--rest": phone.resting + "%", "--tone": phone.light };
}

export function previewStyle(
  index: number,
  resting: number,
): CSSProperties & Record<"--crest" | "--rest" | "--delay", string> {
  return {
    "--crest": crest(phones.length / 2, index) + "%",
    // Keep the lower edges of all seven phones below the card crop.
    "--rest": resting - 25 + "%",
    "--delay": index * 45 + "ms",
  };
}

export function phoneImage(index: number) {
  return "/work/phone-launch/jianguo-" + index + ".webp";
}

export interface JianguoProps {
  onError: () => void;
  pianoUnavailable: boolean;
  onAudioError: () => void;
}

export function useJianguo({ pianoUnavailable, onAudioError }: JianguoProps) {
  const [active, setActive] = useState<number | null>(null);
  const covers = useRef<(HTMLSpanElement | null)[]>([]);
  // One crest lifts the seven backs together. A camera near the pointer
  // rises to a small inset, then the wave tapers over five phone widths.
  function aim(x: number) {
    setActive(Math.floor(x));
    covers.current.forEach((back, i) => {
      back?.style.setProperty("--crest", crest(x, i) + "%");
    });
  }
  const piano = useRef<ReturnType<typeof openPiano> | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const sweep = useRef(startSweep(-1, 0));
  const touch = useRef<{ key: number; x: number; y: number } | null>(null);
  const release = useRef<number | undefined>(undefined);
  function releaseSoon() {
    clearTimeout(release.current);
    release.current = window.setTimeout(rest, 480);
  }

  function rest() {
    clearTimeout(release.current);
    setActive(null);
    sweep.current = startSweep(-1, 0);
  }
  function finish() {
    setPlaying(false);
    rest();
  }
  function stop() {
    piano.current?.stop();
    finish();
  }
  function mute() {
    piano.current?.close();
    piano.current = null;
    setEnabled(false);
    finish();
  }
  function unavailable() {
    mute();
    onAudioError();
  }
  function activate() {
    if (pianoUnavailable) return null;
    if (!piano.current) {
      try {
        piano.current = openPiano(unavailable);
        setEnabled(true);
      } catch {
        unavailable();
      }
    }
    return piano.current;
  }
  function melody(delay = 0) {
    clearTimeout(release.current);
    setPlaying(true);
    activate()?.melody(delay, (i) => aim(i + 0.5), finish);
  }
  function press(i: number, at: number) {
    clearTimeout(release.current);
    if (playing) stop();
    sweep.current = startSweep(i, at);
    aim(i + 0.5);
    activate()?.strike(i);
  }
  function glide(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    if (event.pointerType !== "mouse" && !event.currentTarget.hasPointerCapture(event.pointerId))
      return;
    // The browser may still claim a vertical scroll. Wait for a deliberate
    // sweep before sounding its starting note and any intervening keys.
    const startKey = touch.current;
    if (startKey) {
      const dx = Math.abs(event.clientX - startKey.x);
      const dy = Math.abs(event.clientY - startKey.y);
      if (dx < 8 || dx < dy * 1.5) return;
      touch.current = null;
      press(startKey.key, event.timeStamp);
    } else if (playing) return;
    clearTimeout(release.current);
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(6.9999, (7 * (event.clientX - left)) / width));
    aim(x);
    const result = glideTo(sweep.current, Math.floor(x), event.timeStamp);
    sweep.current = result.sweep;
    result.keys.forEach((key, j) => piano.current?.strike(key, j * 0.033, true));
    if (piano.current && result.complete) melody(0.25 + result.keys.length * 0.033);
  }
  const keyboard = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.repeat)
      return;
    if (isEditableTarget(event.target)) return;
    const index = "asdfghj1234567".indexOf(event.key.toLowerCase()) % 7;
    if (index < 0) return;
    if (event.type === "keydown") {
      event.preventDefault();
      press(index, event.timeStamp);
    } else if (!playing && active === index) rest();
  });
  const leave = useEffectEvent(mute);
  useLayoutEffect(() => {
    function handleKey(event: KeyboardEvent) {
      keyboard(event);
    }
    function onVisibility() {
      if (document.hidden) leave();
    }
    document.addEventListener("keydown", handleKey);
    document.addEventListener("keyup", handleKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("keyup", handleKey);
      document.removeEventListener("visibilitychange", onVisibility);
      leave();
    };
  }, []);
  function tap(i: number, time: number) {
    press(i, time);
    releaseSoon();
  }
  function startNote(event: PointerEvent<HTMLButtonElement>, i: number) {
    if (event.button !== 0 || !event.isPrimary) return;
    if (event.pointerType === "touch")
      touch.current = { key: i, x: event.clientX, y: event.clientY };
    else press(i, event.timeStamp);
  }
  function bindCover(i: number, back: HTMLSpanElement | null) {
    covers.current[i] = back;
  }
  return {
    active,
    enabled,
    playing,
    bindCover,
    startNote,
    tap,
    gestures: {
      onPointerDown(event: PointerEvent<HTMLDivElement>) {
        if (event.button === 0 && event.isPrimary)
          event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove: glide,
      onPointerLeave(event: PointerEvent<HTMLDivElement>) {
        if (!playing && event.pointerType === "mouse") rest();
      },
      onPointerUp(event: PointerEvent<HTMLDivElement>) {
        if (!event.isPrimary) return;
        const start = touch.current;
        touch.current = null;
        if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) {
          tap(start.key, event.timeStamp);
        } else if (!playing && event.pointerType !== "mouse") releaseSoon();
      },
      onPointerCancel(event: PointerEvent<HTMLDivElement>) {
        if (!event.isPrimary) return;
        touch.current = null;
        if (!playing) rest();
      },
    },

    togglePiano: () => (enabled ? mute() : activate()?.strike(1)),
    toggleMelody: () => (playing ? stop() : melody()),
  };
}
