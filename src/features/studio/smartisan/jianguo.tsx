import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import { crest, glideTo, startSweep } from "./wave";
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

function previewStyle(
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

function phoneImage(index: number) {
  return "/work/phone-launch/jianguo-" + index + ".webp";
}

function JianguoTitle() {
  return (
    <div className="jg-title" lang="zh-Hans">
      漂亮得不像实力派
    </div>
  );
}

export function JianguoPreview() {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="work-art work-unavailable">Preview unavailable</div>;
  return (
    <div
      className="work-art phone-launch"
      role="img"
      aria-label="Seven Jianguo phones rise in a wave"
    >
      <JianguoTitle />
      <div className="jg-preview">
        {phones.map(({ color, resting }, i) => (
          <img
            key={color}
            src={phoneImage(i)}
            alt=""
            width={396}
            height={742}
            loading="lazy"
            draggable={false}
            style={previewStyle(i, resting)}
            ref={(image) => {
              if (image?.complete && !image.naturalWidth) setFailed(true);
            }}
            onError={() => setFailed(true)}
          />
        ))}
      </div>
    </div>
  );
}

interface JianguoProps {
  onError: () => void;
  pianoUnavailable: boolean;
  onAudioError: () => void;
}

function useJianguo({ pianoUnavailable, onAudioError }: JianguoProps) {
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

export function Jianguo(props: JianguoProps) {
  const { pianoUnavailable, onError } = props;
  const {
    active,
    enabled,
    playing,
    bindCover,
    startNote,
    tap,
    gestures,
    togglePiano,
    toggleMelody,
  } = useJianguo(props);
  return (
    <div className="jianguo">
      <div className="jg-stage">
        <JianguoTitle />
        <div
          className="jg-row"
          role="group"
          aria-label={
            pianoUnavailable
              ? "Seven Jianguo phones"
              : "Seven Jianguo phones. Play with 1 through 7 or A S D F G H J."
          }
          data-rest={active === null}
          {...gestures}
        >
          {phones.map((phone, i) => (
            <button
              key={phone.note}
              type="button"
              onPointerDown={(event) => startNote(event, i)}
              onClick={(event) => {
                if (event.detail === 0) tap(i, event.timeStamp);
              }}
              aria-label={phone.color + ", " + phone.note}
              aria-keyshortcuts={i + 1 + " " + "ASDFGHJ"[i]}
            >
              <span
                ref={(back) => bindCover(i, back)}
                className="jg-back"
                data-active={active === i}
                style={phoneStyle(phone)}
              >
                <img src={phoneImage(i)} draggable={false} alt="" onError={onError} />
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
          <button type="button" aria-pressed={enabled} onClick={togglePiano}>
            {enabled ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />} Piano{" "}
            {enabled ? "on" : "off"}
          </button>
          <div className="jg-lights" aria-hidden>
            {phones.map((phone, i) => (
              <i key={phone.note} style={phoneStyle(phone)} data-active={active === i} />
            ))}
          </div>
          <button type="button" onClick={toggleMelody}>
            {playing ? <Square size={18} aria-hidden /> : <Play size={18} aria-hidden />}{" "}
            {playing ? "Stop" : "Play"} melody
          </button>
        </div>
      )}
    </div>
  );
}
