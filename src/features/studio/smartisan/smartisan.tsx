import type { ProjectItem, ProjectMedia } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import { Captures } from "./captures";
import { Jianguo } from "./jianguo";
import { M1 } from "./m1";
import { T2 } from "./t2";
import { interactions, launchModes, useLaunchGallery } from "./use-launch-gallery";
import "./launch.css";

function PianoCredits({
  playable,
  piano,
}: {
  playable: boolean;
  piano: NonNullable<ProjectMedia["piano"]>;
}) {
  return (
    <p className="jg-credits">
      {playable && "Play with keys 1–7 or A S D F G H J. "}Piano samples by {piano.credit},{" "}
      <a href={piano.source} target="_blank" rel="noreferrer">
        {piano.name}
      </a>{" "}
      (
      <a href={piano.licenseUrl} target="_blank" rel="noreferrer">
        {piano.license}
      </a>
      ), {piano.modifications}.
    </p>
  );
}

export function Smartisan({ project }: { project: ProjectItem }) {
  const {
    mode,
    interaction,
    chooseMode,
    onModeKeyDown,
    bindMode,
    chooseInteraction,
    onInteractionKeyDown,
    bindInteraction,
    frame,
    showCredits,
    credits,
    jianguo,
    m1,
    t2,
    captures,
  } = useLaunchGallery(project);
  return (
    <ShowcaseFrame
      {...frame}
      credits={showCredits && <PianoCredits {...credits} />}
      choices={
        <div className="launch-modes" role="group" aria-label="Phone launch views">
          {launchModes.map(({ id, label }, index) => (
            <button
              key={id}
              ref={(element) => bindMode(index, element)}
              type="button"
              aria-pressed={id === mode}
              onClick={() => chooseMode(index)}
              onKeyDown={(event) => onModeKeyDown(index, event)}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className="launch-demo">
        {mode === "interactions" ? (
          <>
            <div className="launch-choices" role="group" aria-label="Interactive details">
              {interactions.map((name, index) => (
                <button
                  key={name}
                  ref={(element) => bindInteraction(index, element)}
                  type="button"
                  aria-pressed={name === interaction}
                  onClick={() => chooseInteraction(index)}
                  onKeyDown={(event) => onInteractionKeyDown(index, event)}
                >
                  {name}
                </button>
              ))}
            </div>
            {interaction === "Jianguo" && <Jianguo {...jianguo} />}
            {interaction === "M1" && <M1 {...m1} />}
            {interaction === "T2" && <T2 {...t2} />}
          </>
        ) : (
          <Captures {...captures} />
        )}
      </div>
    </ShowcaseFrame>
  );
}
