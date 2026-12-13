import { useRef, useState } from "react";
import type { ProjectItem } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import { launchNotes } from "@/domain/smartisan";
import { Captures, firstPage, type LaunchPage } from "./captures";
import { M1, lidOn } from "./m1";
import { T2, leftGrille } from "./t2";
import { Jianguo } from "./jianguo";
import "./launch.css";

function PianoCredits({ playable }: { playable: boolean }) {
  return (
    <p className="jg-credits">
      {playable && "Play with keys 1–7 or A S D F G H J. "}Piano samples by Alexander Holm,{" "}
      <a
        href="https://github.com/Tonejs/audio/tree/master/salamander"
        target="_blank"
        rel="noreferrer"
      >
        Salamander Grand Piano
      </a>{" "}
      (
      <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
        CC BY 3.0
      </a>
      ), transposed, shaped and mixed in the browser.
    </p>
  );
}

const studies = ["Jianguo", "M1", "T2", "Captures"] as const;
export function Smartisan({ project }: { project: ProjectItem }) {
  const choices = useRef<(HTMLButtonElement | null)[]>([]);
  const [study, select] = useState<(typeof studies)[number]>("Jianguo");
  const [unavailable, setUnavailable] = useState(false);
  const [noAudio, setNoAudio] = useState(false);
  const [box, setBox] = useState(lidOn);
  const [lens, setLens] = useState(leftGrille);
  const [page, setPage] = useState<LaunchPage>(firstPage);
  const current = {
    Jianguo: {
      name: "Jianguo",
      origin: "Recreated wave · New piano",
      guide: noAudio ? "Explore all seven colours by touch, mouse or keyboard." : project.summary,
      fallback: "Seven colourful backs rose in a wave on the Jianguo launch page.",
      craftNote: project.craftNote,
      metricBadge: project.metricBadge,
    },
    M1: {
      name: "Smartisan M1",
      origin: "Unboxing · Desktop recording",
      guide: "Open the box, lift the top-right flap, then press Next. Watch the cable.",
      fallback: "The lid lifted to reveal three flaps for the phone, cable and charger.",
      craftNote: launchNotes.box,
      metricBadge: launchNotes.source,
    },
    T2: {
      name: "Smartisan T2",
      origin: "Magnifier · Desktop recording",
      guide: "Slide across the bottom edge to inspect the grilles and charging port.",
      fallback: "A lens revealed the grilles and charging port along the bottom edge.",
      craftNote: launchNotes.lens,
      metricBadge: launchNotes.source,
    },
    Captures: {
      name: project.name,
      origin: "Four desktop captures",
      guide: "Pick a phone to see how the original site introduced it.",
      fallback: "The collection covers Jianguo, T2, M1 and Jianguo Pro.",
      craftNote: launchNotes.captures,
      metricBadge:
        "These images come from Smartisan’s public desktop pages. The controls here are new.",
    },
  }[study];
  function restoreFocus() {
    if (document.activeElement?.closest(".launch-demo, .jianguo")) {
      choices.current[studies.indexOf(study)]?.focus();
    }
  }

  function failed() {
    restoreFocus();
    if (study === "T2") setLens(leftGrille);
    if (study === "M1") setBox(lidOn);
    setUnavailable(true);
  }

  function choose(index: number) {
    const name = studies[index];
    if (!name) return;
    choices.current[index]?.focus();
    if (study !== name) {
      setUnavailable(false);
      select(name);
    }
  }
  return (
    <ShowcaseFrame
      project={{
        ...project,
        name: current.name,
        summary: unavailable ? current.fallback : current.guide,
        craftNote: current.craftNote,
        metricBadge: current.metricBadge,
      }}
      origin={current.origin}
      unavailable={unavailable}
      credits={study === "Jianguo" && <PianoCredits playable={!unavailable && !noAudio} />}
      choices={
        <div className="launch-studies" role="group" aria-label="Smartisan launches">
          {studies.map((name, index) => (
            <button
              key={name}
              ref={(element) => {
                choices.current[index] = element;
              }}
              type="button"
              aria-pressed={name === study}
              onClick={() => choose(index)}
              onKeyDown={(event) => {
                if (event.altKey || event.metaKey || event.ctrlKey) return;
                const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                if (!offset) return;
                event.preventDefault();
                choose((index + offset + studies.length) % studies.length);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      }
    >
      {study === "Jianguo" && (
        <Jianguo
          pianoUnavailable={noAudio}
          onAudioError={() => {
            restoreFocus();
            setNoAudio(true);
          }}
          onError={failed}
        />
      )}
      {study === "M1" && <M1 box={box} change={setBox} onError={failed} />}
      {study === "T2" && <T2 position={lens} change={setLens} onError={failed} />}
      {study === "Captures" && <Captures page={page} change={setPage} onError={failed} />}
    </ShowcaseFrame>
  );
}
