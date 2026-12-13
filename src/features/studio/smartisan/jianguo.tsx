import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import { openPiano } from "./piano";
import "./jianguo.css";

const phones = [
  { color: "Red", note: "G3", resting: 61.95, light: "#ff7979" },
  { color: "Orange", note: "C4", resting: 47.8, light: "#ffb675" },
  { color: "Yellow", note: "D4", resting: 67.69, light: "#ffe171" },
  { color: "Green", note: "E4", resting: 47.8, light: "#e4fb87" },
  { color: "Cyan", note: "G4", resting: 27.92, light: "#8bf4f3" },
  { color: "Blue", note: "A4", resting: 50.67, light: "#97b4fc" },
  { color: "Purple", note: "C5", resting: 61.95, light: "#c9a6ee" },
];

function phoneStyle(
  phone: (typeof phones)[number],
): CSSProperties & { "--rest": string; "--tone": string } {
  return { "--rest": phone.resting + "%", "--tone": phone.light };
}

interface JianguoProps {
  onError: () => void;
  pianoUnavailable: boolean;
  onAudioError: () => void;
}

export function Jianguo({ onError, pianoUnavailable, onAudioError }: JianguoProps) {
  const [active, setActive] = useState<number | null>(null);
  const covers = useRef<(HTMLSpanElement | null)[]>([]);
  // One crest lifts the seven backs together. A camera near the pointer
  // rises to a small inset, then the wave tapers over five phone widths.
  function aim(x: number) {
    setActive(Math.floor(x));
    covers.current.forEach((back, i) => {
      const distance = Math.min(1, Math.abs(i + 0.5 - x) / 5);
      const rise = 6.58 + 30.08 * (1 - Math.cos(distance * Math.PI));
      back?.style.setProperty("--crest", rise + "%");
    });
  }
  const piano = useRef<ReturnType<typeof openPiano> | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const sweep = useRef({ previous: -1, direction: 0, at: 0 });
  const touch = useRef<{ key: number; x: number; y: number } | null>(null);
  const release = useRef<number | undefined>(undefined);
  function releaseSoon() {
    clearTimeout(release.current);
    release.current = window.setTimeout(rest, 480);
  }

  function rest() {
    clearTimeout(release.current);
    setActive(null);
    sweep.current.previous = -1;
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
    sweep.current = {
      previous: i,
      direction: i === 0 ? 1 : i === 6 ? -1 : 0,
      at,
    };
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
    const i = Math.floor(x);
    const { previous, direction, at } = sweep.current;
    if (i === previous) return;
    const now = event.timeStamp;
    const start = previous === -1 || now - at > 750;
    const step = Math.sign(i - previous);
    // Fast swipes can skip several keys between pointer events.
    const count = start ? 1 : Math.abs(i - previous);
    for (let j = 0; j < count; j++) {
      const key = start ? i : previous + (j + 1) * step;
      piano.current?.strike(key, j * 0.033, true);
    }
    const forward = !start && direction === step;
    sweep.current = {
      previous: i,
      direction: i === 0 ? 1 : i === 6 ? -1 : forward ? step : 0,
      at: now,
    };
    if (piano.current && forward && (i === 0 || i === 6)) melody(0.25 + count * 0.033);
  }
  const keyboard = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.repeat)
      return;
    if (
      event.target instanceof Element &&
      event.target.closest("input,textarea,select,[contenteditable]")
    )
      return;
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
  return (
    <div className="jianguo">
      <div className="jg-stage">
        <div className="jg-title" lang="zh-Hans">
          漂亮得不像实力派
        </div>
        <div
          className="jg-row"
          role="group"
          aria-label={
            pianoUnavailable
              ? "Seven Jianguo phones"
              : "Seven Jianguo phones. Play with 1 through 7 or A S D F G H J."
          }
          data-rest={active === null}
          onPointerDown={(event) => {
            if (event.button === 0 && event.isPrimary)
              event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={glide}
          onPointerLeave={(event) => {
            if (!playing && event.pointerType === "mouse") rest();
          }}
          onPointerUp={(event) => {
            if (!event.isPrimary) return;
            const tap = touch.current;
            touch.current = null;
            if (tap && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 8) {
              press(tap.key, event.timeStamp);
              releaseSoon();
            } else if (!playing && event.pointerType !== "mouse") releaseSoon();
          }}
          onPointerCancel={(event) => {
            if (!event.isPrimary) return;
            touch.current = null;
            if (!playing) rest();
          }}
        >
          {phones.map((phone, i) => (
            <button
              key={phone.note}
              type="button"
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return;
                if (event.pointerType === "touch") {
                  touch.current = { key: i, x: event.clientX, y: event.clientY };
                } else press(i, event.timeStamp);
              }}
              onClick={(event) => {
                if (event.detail === 0) {
                  press(i, event.timeStamp);
                  releaseSoon();
                }
              }}
              aria-label={phone.color + ", " + phone.note}
              aria-keyshortcuts={i + 1 + " " + "ASDFGHJ"[i]}
            >
              <span
                ref={(back) => {
                  covers.current[i] = back;
                }}
                className="jg-back"
                data-active={active === i}
                style={phoneStyle(phone)}
              >
                <img
                  src={"/work/phone-launch/jianguo-" + i + ".webp"}
                  draggable={false}
                  alt=""
                  onError={onError}
                />
                <b aria-hidden>{phone.note}</b>
              </span>
            </button>
          ))}
        </div>
      </div>
      {pianoUnavailable ? (
        <p className="jg-controls" role="status">
          Piano unavailable. You can still try the wave.
        </p>
      ) : (
        <div className="jg-controls">
          <button
            type="button"
            aria-pressed={enabled}
            onClick={() => {
              if (enabled) mute();
              else activate()?.strike(1);
            }}
          >
            {enabled ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />} Piano{" "}
            {enabled ? "on" : "off"}
          </button>
          <div className="jg-lights" aria-hidden>
            {phones.map((phone, i) => (
              <i key={phone.note} style={phoneStyle(phone)} data-active={active === i} />
            ))}
          </div>
          <button type="button" onClick={() => (playing ? stop() : melody())}>
            {playing ? <Square size={18} aria-hidden /> : <Play size={18} aria-hidden />}{" "}
            {playing ? "Stop" : "Play"} melody
          </button>
        </div>
      )}
    </div>
  );
}
