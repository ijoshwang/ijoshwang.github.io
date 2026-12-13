import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Each recording's filename encodes the three open flaps as bits.
// A separate still shows the box before the lid comes off.
export const lidOn = 8;
const flaps = [
  { part: "phone", bit: 1 },
  { part: "cable", bit: 2 },
  { part: "charger", bit: 4 },
];

interface M1Props {
  box: number;
  change: (box: number) => void;
  onError: () => void;
}

export function M1({ box, change, onError }: M1Props) {
  const [clip, setClip] = useState<string | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const phone = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<"phone" | "next" | "back" | null>(null);
  const closed = box === lidOn;
  const open = flaps.filter(({ bit }) => box & bit);
  const firstClosed = flaps.find(({ bit }) => !(box & bit));
  const lastOpen = open.at(-1);
  const status = closed
    ? "Lid on"
    : !lastOpen
      ? "Lid off"
      : !firstClosed
        ? "Fully open"
        : open.map(({ part }) => part.charAt(0).toUpperCase() + part.slice(1)).join(" + ");
  const alt = closed
    ? "Closed Smartisan M1 box"
    : lastOpen
      ? "Visible in the box, " + open.map(({ part }) => part).join(", ")
      : "Lid off, all three compartments closed";

  useLayoutEffect(() => {
    const target = nextFocus.current;
    if (target) {
      const controls = { phone, back, next };
      controls[target].current?.focus({ preventScroll: true });
    }
    nextFocus.current = null;
  });

  useLayoutEffect(() => {
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => setClip(null);
    quiet.addEventListener("change", stop);
    return () => {
      quiet.removeEventListener("change", stop);
      stop();
    };
  }, []);

  function move(dest: number) {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setClip("move-" + box + "-" + dest);
    }
    change(dest);
  }
  return (
    <div className="launch-demo">
      <div className="launch-box">
        <img
          src={"/work/phone-launch/" + (clip ?? "box-" + box) + ".webp"}
          alt={alt}
          width={748}
          height={522}
          draggable={false}
          onError={clip ? () => setClip(null) : onError}
        />
        {closed ? (
          <button
            type="button"
            className="launch-lid"
            aria-label="Lift lid"
            onClick={() => {
              nextFocus.current = "phone";
              move(0);
            }}
          >
            <span>Open the box</span>
          </button>
        ) : (
          flaps.map(({ part, bit }) => {
            const visible = Boolean(box & bit);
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
                onClick={() => move(box ^ bit)}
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
          disabled={closed}
          onClick={() => {
            if (!lastOpen) nextFocus.current = "next";
            move(lastOpen ? box ^ lastOpen.bit : lidOn);
          }}
        >
          <ChevronLeft size={15} aria-hidden />
          Back
        </button>
        <span role="status">{status}</span>
        <button
          type="button"
          ref={next}
          disabled={!firstClosed}
          onClick={() => {
            if (!firstClosed) return;
            if (open.length === flaps.length - 1) nextFocus.current = "back";
            move(closed ? 0 : box | firstClosed.bit);
          }}
        >
          Next
          <ChevronRight size={15} aria-hidden />
        </button>
      </div>
    </div>
  );
}
