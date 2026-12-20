"use client";

import { Fragment, useEffect, useRef, useState } from "react";

type Outcome = "pass" | "revise";

const stages = [
  {
    title: "Source registry",
    desk: "Sessions, Git, logs",
    phone: "Sessions, Git and logs",
    x: 77,
    y: 41,
    sprite: "0 288 288 288",
    large: 80,
    small: 59,
  },
  {
    title: "Headless runner",
    desk: "Draft the note",
    phone: "An agent drafts a note",
    x: 261,
    y: 139,
    sprite: "288 0 288 288",
    large: 88,
    small: 61,
  },
  {
    title: "Python checks",
    desk: "Format, privacy,",
    phone: "Format, privacy and length",
    x: 456,
    y: 236,
    sprite: "288 576 288 288",
    large: 82,
    small: 62,
  },
  {
    title: "Repository checks",
    desk: "Commit the note",
    phone: "Commit the dated note",
    x: 649,
    y: 350,
  },
];

const heading = { fontFamily: "var(--display)", fontWeight: 645, fill: "#431927" };
const detail = { fontFamily: "var(--sans)", fontWeight: 500, fill: "#755147" };
const green = "#206854";
const rust = "#a7431e";

function DatedNote({ phone }: { phone: boolean }) {
  return (
    <g transform={phone ? "scale(.8)" : "scale(1.12)"} stroke={green} strokeWidth="2" fill="none">
      <path
        d="M-20 -30H9L22 -17V27Q22 30 18 30H-19Q-23 30 -23 26V-26Q-23 -30 -20 -30Z"
        fill="#fffcf4"
      />
      <path d="M9 -30V-17H22" fill="#bfe4d2" />
      <path d="M-14 -9H12M-14 -1H6M-14 7H11M-14 15H1" strokeWidth="2.3" />
      <circle cx="18" cy="19" r="12" fill="#d4f0b7" />
      <path d="M12 19L17 24 24 14" strokeWidth="2.7" />
    </g>
  );
}

function Retry({ phone }: { phone: boolean }) {
  return (
    <g className="retry" textAnchor="middle" fontFamily="var(--sans)" fill={rust}>
      <g stroke={rust} strokeWidth="2" fill="none">
        <path
          d={
            phone
              ? "M26 240H20Q8 240 8 228V151Q8 139 20 139H25"
              : "M456 35V28Q456 14 440 14H277Q261 14 261 28V35"
          }
        />
        <path d={phone ? "M18 134L25 139L18 144" : "M256 28L261 35L266 28"} strokeWidth="2.2" />
      </g>
      {phone ? (
        <g transform="translate(10 191) rotate(-90)">
          <rect x="-24" y="-8" width="48" height="16" rx="1" fill="#fff8eb" />
          <text y="5" fontSize="14" fontWeight="660">
            Retry
          </text>
        </g>
      ) : (
        <>
          <rect x="279" y="1" width="160" height="28" fill="#fff8eb" />
          <text x="359" y="19" fontSize="15" fontWeight="650">
            Retry with feedback
          </text>
        </>
      )}
    </g>
  );
}

function ReviewScene({ phone = false }: { phone?: boolean }) {
  const width = phone ? 344 : 730;
  const height = phone ? 393 : 287;
  return (
    <svg
      className={phone ? "scene phone" : "scene desk"}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      data-scene="night"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
      textAnchor={phone ? "start" : "middle"}
    >
      {stages.map((stage, index) => {
        const next = stages[index + 1];
        const x = phone ? 60 : stage.x;
        const y = phone ? stage.y : 83;
        const size = phone ? stage.small : stage.large;
        return (
          <Fragment key={stage.title}>
            <g className={`hop h${index + 1}`} transform={`translate(${x} ${y})`}>
              {size ? (
                <svg
                  x={-size / 2}
                  y={-size / 2}
                  width={size}
                  height={size}
                  viewBox={stage.sprite}
                  overflow="hidden"
                  aria-hidden="true"
                >
                  <use href="#clay-art" />
                </svg>
              ) : (
                <DatedNote phone={phone} />
              )}
              <text {...heading} x={phone ? 50 : 0} y={phone ? -5 : 68} fontSize={phone ? 17 : 19}>
                {stage.title}
              </text>
              <text {...detail} x={phone ? 50 : 0} y={phone ? 16 : 93} fontSize={phone ? 14 : 16}>
                {phone ? stage.phone : stage.desk}
              </text>
              {index === 2 &&
                (phone ? (
                  <>
                    <text {...heading} x="50" y="41" fontSize="17" fill={rust}>
                      LLM-as-a-judge
                    </text>
                    <text {...detail} x="50" y="60" fontSize="14">
                      Does the evidence fit?
                    </text>
                  </>
                ) : (
                  <text {...detail} y="114" fontSize="16">
                    and length
                  </text>
                ))}
            </g>
            {next && (
              <g className={`link l${index + 1}`} fill="none" stroke={green}>
                <path
                  d={phone ? `M60 ${y + 34}V${next.y - 36}` : `M${x + 51} 83H${next.x - 54}`}
                  strokeWidth="2"
                />
                <path
                  transform={
                    phone ? `translate(60 ${next.y - 36})` : `translate(${next.x - 54} 83)`
                  }
                  d={phone ? "M-5 -7L0 0 5 -7" : "M-7 -5L0 0-7 5"}
                  strokeWidth="2.2"
                />
              </g>
            )}
          </Fragment>
        );
      })}
      {!phone && (
        <g className="hop h3">
          <path d="M456 204V218" stroke="#ac7856" strokeWidth="1.7" />
          <path
            d="M456 215L461 220L456 225L451 220Z"
            stroke={rust}
            strokeWidth="1.18"
            fill="#ffe2a2"
          />
          <text {...heading} x="456" y="249" fontSize="19" fill={rust}>
            LLM-as-a-judge
          </text>
          <text {...detail} x="456" y="273" fontSize="16">
            Does the evidence support each claim?
          </text>
        </g>
      )}
      <Retry phone={phone} />
    </svg>
  );
}

function stop(figure: HTMLElement) {
  const drawing = figure.querySelector(".art-night");
  for (const animation of drawing?.getAnimations({ subtree: true }) ?? []) animation.cancel();
}

function play(figure: HTMLElement, firstPass: boolean) {
  stop(figure);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scene = [...figure.querySelectorAll(".scene")].find(
    (svg) => svg.getBoundingClientRect().width,
  );
  if (!scene) return;
  const retry = firstPass ? [] : [".retry", ".h2", ".l2", ".h3"];
  const steps = [".h1", ".l1", ".h2", ".l2", ".h3", ...retry, ".l3", ".h4"];
  const beats = steps.length + 1;
  for (const piece of scene.querySelectorAll(".hop, .link, .retry")) {
    const frames: Keyframe[] = [{ offset: 0, opacity: 1 }];
    for (const [i, selector] of steps.entries()) {
      const active = piece.matches(selector);
      const frame = {
        opacity: active ? 1 : 0.48,
        filter: active ? "drop-shadow(0 1px 4px #ffc863)" : "none",
      };
      frames.push(
        { ...frame, offset: (i + 0.5) / beats },
        { ...frame, offset: (i + 1.02) / beats },
      );
    }
    frames.push({ offset: 1, opacity: 1 });
    piece.animate(frames, { duration: 430 * beats, easing: "linear" });
  }
}

export function DailyReview({ caption }: { caption: string }) {
  const figure = useRef<HTMLElement>(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const firstPass = outcome === "pass";

  useEffect(() => {
    const root = figure.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (reduced.matches) stop(root);
    };
    reduced.addEventListener("change", onChange);
    if ("IntersectionObserver" in window) {
      observer.current = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.intersectionRatio >= 0.52)) return;
          observer.current?.disconnect();
          play(root, false);
        },
        { threshold: 0.52 },
      );
      observer.current.observe(root);
    }
    return () => {
      observer.current?.disconnect();
      reduced.removeEventListener("change", onChange);
      stop(root);
    };
  }, []);

  function replay(next: Outcome | null) {
    observer.current?.disconnect();
    setOutcome(next);
    if (figure.current) play(figure.current, next === "pass");
  }

  const description =
    outcome === null
      ? "Session records, Git and service logs feed a headless agent. Python checks the draft and asks a model to judge its evidence. The agent can revise the draft if a check fails. Repository checks precede the commit."
      : firstPass
        ? "The daily note passes the checks and is saved in StarLab."
        : "A failed check prompts a revision. The daily note is saved after it passes.";

  return (
    <figure
      ref={figure}
      className={firstPass ? "illustration fp single" : "illustration fp"}
      id="nightly"
      aria-labelledby="nightly-title"
    >
      <div className="headline">
        <h3 id="nightly-title">The daily review</h3>
        <button
          type="button"
          className="replay-btn"
          aria-label="Replay the daily review"
          onClick={() => replay(outcome)}
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 5v6h6M4 11a8 8 0 1 1 2.3 6.6" />
          </svg>
          Replay
        </button>
      </div>
      <div className="choose-night">
        <div role="group" aria-label="See how the daily review handles each outcome">
          <button
            type="button"
            aria-pressed={firstPass}
            data-outcome="pass"
            onClick={() => replay("pass")}
          >
            First draft passes
          </button>
          <button
            type="button"
            aria-pressed={!firstPass}
            data-outcome="revise"
            onClick={() => replay("revise")}
          >
            Revision needed
          </button>
        </div>
      </div>
      <div className="drawing art-night" role="img" aria-label={description}>
        <ReviewScene />
        <ReviewScene phone />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
