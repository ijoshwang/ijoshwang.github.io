import { useReducedMotion } from "../../motion";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

export const leftGrille = 11;
const landmarks = ["Left corner", "Left grille", "Charging port", "Right grille", "Right corner"];
interface T2Props {
  position: number;
  change: (value: number) => void;
  onError: () => void;
}

export function T2({ position, change, onError }: T2Props) {
  const [frame, show] = useState(position);
  const reduced = useReducedMotion();
  const lens = useRef(position);
  useLayoutEffect(() => {
    let request: number;
    function follow() {
      const gap = position - lens.current;
      if (reduced || Math.abs(gap) < 0.45) {
        lens.current = position;
      } else {
        lens.current += gap * 0.2;
        request = requestAnimationFrame(follow);
      }
      show(Math.round(lens.current));
    }
    follow();
    return () => cancelAnimationFrame(request);
  }, [position, reduced]);

  // The 41 desktop captures sample pointer positions 15 pixels apart,
  // starting 136 pixels into the 872-pixel crop.
  function aim(event: PointerEvent<HTMLImageElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - left) * 872) / width;
    change(Math.max(0, Math.min(40, Math.round((x - 136) / 15))));
  }
  return (
    <div className="launch-demo">
      <img
        src={"/work/phone-launch/t2-" + frame + ".webp"}
        className="launch-lens"
        width={872}
        height={440}
        alt="Smartisan T2 charging port and speaker grilles under a magnifying glass"
        draggable={false}
        onError={onError}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          aim(event);
        }}
        onPointerMove={(event) => {
          if (
            event.pointerType === "mouse" ||
            event.currentTarget.hasPointerCapture(event.pointerId)
          )
            aim(event);
        }}
      />
      <div className="launch-nav">
        <span>Left</span>
        <input
          type="range"
          aria-label="T2 magnifier position"
          min={0}
          max={40}
          value={position}
          aria-valuetext={landmarks[Math.round(position / 10)]}
          onChange={(event) => change(event.currentTarget.valueAsNumber)}
        />
        <span>Right</span>
      </div>
    </div>
  );
}
