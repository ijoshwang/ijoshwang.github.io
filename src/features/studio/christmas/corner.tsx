import { Volume2, VolumeX } from "lucide-react";
import { CornerArt } from "./art";
import { useChristmasCorner, usePerformance, type PerformanceProps } from "./use-christmas-corner";
import styles from "./corner.module.css";

// Remember mute and the first activation for this visit. Interrupting a show
// unmounts the performance, cancelling its sound and timers before it can resume.
export default function ChristmasCorner({ suspended }: { suspended: boolean }) {
  const { visible, performance } = useChristmasCorner(suspended);
  if (!visible) return null;
  return <Performance key={performance.quiet ? "still" : "motion"} {...performance} />;
}

function Performance(props: PerformanceProps) {
  const { quiet, muted, toggleMute } = props;
  const { lit, held, hint, setHover, setFocus, activate, button } = usePerformance(props);
  return (
    <div
      className={styles.corner}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={(event) => setFocus(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label="Light the agents’ Christmas tree"
        aria-pressed={lit}
        className={styles.trigger}
        data-flat={!lit && !quiet && !held && !hint}
        onClick={activate}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
        }}
      >
        <CornerArt />
      </button>
      {!quiet && (held || hint || lit || muted) && (
        <button
          type="button"
          className={styles.mute}
          aria-label="Mute Christmas bells"
          aria-pressed={muted}
          title={muted ? "Unmute Christmas bells" : "Mute Christmas bells"}
          onClick={toggleMute}
        >
          {muted ? <VolumeX size={14} aria-hidden /> : <Volume2 size={14} aria-hidden />}
        </button>
      )}
      <span className="sr-only" role="status">
        {lit ? "The three agents decorate a little Christmas tree together." : ""}
      </span>
    </div>
  );
}
