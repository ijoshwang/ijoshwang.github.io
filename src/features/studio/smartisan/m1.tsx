import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useReducedMotion } from "../../motion";
import { boxImage, boxView, lidOff, lidOn } from "./box";

interface M1Props {
  box: number;
  change: (box: number) => void;
  onError: () => void;
}

export function M1({ box, change, onError }: M1Props) {
  const [from, setFrom] = useState<number | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const phone = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<"phone" | "next" | "back" | null>(null);
  const { closed, status, alt, flaps, previousBox, nextBox } = boxView(box);
  const reduced = useReducedMotion(() => setFrom(null));

  useLayoutEffect(() => {
    const target = nextFocus.current;
    if (target) {
      const controls = { phone, back, next };
      controls[target].current?.focus({ preventScroll: true });
    }
    nextFocus.current = null;
  });

  function move(dest: number) {
    setFrom(reduced ? null : box);
    change(dest);
  }
  return (
    <div className="launch-demo">
      <div className="launch-box">
        <img
          src={boxImage(box, reduced ? null : from)}
          alt={alt}
          width={748}
          height={522}
          draggable={false}
          onError={from !== null ? () => setFrom(null) : onError}
        />
        {closed ? (
          <button
            type="button"
            className="launch-lid"
            aria-label="Lift lid"
            onClick={() => {
              nextFocus.current = "phone";
              move(lidOff);
            }}
          >
            <span>Open the box</span>
          </button>
        ) : (
          flaps.map(({ part, visible, destination }) => {
            const label = (visible ? "Close " : "Open ") + part + " flap";
            return (
              <button
                type="button"
                key={part}
                ref={part === "phone" ? phone : undefined}
                className={"launch-flap launch-" + part}
                data-open={visible}
                aria-label={label}
                title={label}
                onClick={() => move(destination)}
              >
                <span aria-hidden>{visible ? "−" : "+"}</span>
              </button>
            );
          })
        )}
      </div>
      <div className="launch-nav">
        <button
          type="button"
          ref={back}
          disabled={previousBox === null}
          onClick={() => {
            if (previousBox === null) return;
            if (previousBox === lidOn) nextFocus.current = "next";
            move(previousBox);
          }}
        >
          <ChevronLeft size={15} aria-hidden />
          Back
        </button>
        <span role="status">{status}</span>
        <button
          type="button"
          ref={next}
          disabled={nextBox === null}
          onClick={() => {
            if (nextBox === null) return;
            if (boxView(nextBox).nextBox === null) nextFocus.current = "back";
            move(nextBox);
          }}
        >
          Next
          <ChevronRight size={15} aria-hidden />
        </button>
      </div>
    </div>
  );
}
