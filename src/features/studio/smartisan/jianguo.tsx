import { useState } from "react";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import { detectImageError } from "../../dom";
import {
  phones,
  phoneImage,
  phoneStyle,
  previewStyle,
  useJianguo,
  type JianguoProps,
} from "./use-jianguo";
import "./jianguo.css";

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
            ref={detectImageError(() => setFailed(true))}
            onError={() => setFailed(true)}
          />
        ))}
      </div>
    </div>
  );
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
