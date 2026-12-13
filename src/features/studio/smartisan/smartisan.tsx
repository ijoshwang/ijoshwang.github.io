import { useState } from "react";
import type { ProjectItem } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import { Jianguo } from "./jianguo";

function PianoCredits() {
  return (
    <p className="jg-credits">
      Play with keys 1–7 or A S D F G H J. Piano samples by Alexander Holm,{" "}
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

export function Smartisan({ project }: { project: ProjectItem }) {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <ShowcaseFrame
      project={{ ...project, name: "Jianguo" }}
      origin="Recreated wave · New piano"
      unavailable={unavailable}
      credits={<PianoCredits />}
    >
      <Jianguo onError={() => setUnavailable(true)} />
    </ShowcaseFrame>
  );
}
