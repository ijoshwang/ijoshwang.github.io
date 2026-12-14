import { CircleDot, RotateCcw, SquareDashed, Trash2, Undo2 } from "lucide-react";
import { annotationExercise } from "@/domain/annotation";
import type { Photo, ProjectItem } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import { viewBox } from "./drawing";
import { Handles } from "./handles";
import { Marks } from "./marks";
import { Crosshair, Replay } from "./replay";
import { useAnnotationGallery, usePhotoEditor, type EditorProps } from "./use-photo-editor";

function Credits({ photos, available }: { photos: Photo[]; available: boolean }) {
  return (
    <>
      <p>{annotationExercise}</p>
      {available && (
        <p>
          G draws a box. V marks its wheels. Use the arrows and Enter to place marks. Page Up and
          Page Down select vehicles. Tab to a handle and use the arrows to resize.
        </p>
      )}
      <p className="draw-credits">
        Sample photos from Wikimedia Commons, resized for this exercise.{" "}
        {photos.map(({ id, source, credit, license }) => (
          <span key={id}>
            <a href={source} target="_blank" rel="noreferrer">
              {credit}
            </a>{" "}
            ({license})
          </span>
        ))}
      </p>
    </>
  );
}

export function Annotation({ project }: { project: ProjectItem }) {
  const { photos, failed, unavailable, frameProject, onFailure } = useAnnotationGallery(project);
  return (
    <ShowcaseFrame
      project={frameProject}
      origin="Interactive recreation"
      storyTitle="How we unified the tools"
      credits={<Credits photos={photos} available={!unavailable} />}
      unavailable={unavailable}
    >
      <Editor photos={photos} failed={failed} onFailure={onFailure} />
    </ShowcaseFrame>
  );
}

function Editor(props: EditorProps) {
  const { photos, failed } = props;
  const editor = usePhotoEditor(props);
  const { photo, index, phase, tool, view, vehicle, crosshair } = editor;
  return (
    <div className="draw-demo">
      <div className="draw-bar" role="group" aria-label="Drawing tools">
        <button
          type="button"
          data-tool="box"
          aria-pressed={(phase ?? tool) === "box"}
          aria-keyshortcuts="G"
          onClick={() => editor.choose("box")}
        >
          <SquareDashed size={20} aria-hidden /> Box <kbd aria-hidden>G</kbd>
        </button>
        <button
          type="button"
          data-tool="wheel"
          aria-pressed={(phase ?? tool) === "wheel"}
          aria-keyshortcuts="V"
          onClick={() => editor.choose("wheel")}
        >
          <CircleDot size={20} aria-hidden /> Wheel <kbd aria-hidden>V</kbd>
        </button>
        <button
          type="button"
          aria-label="Undo last edit"
          title="Undo last edit"
          data-undo
          disabled={!editor.canUndo}
          onClick={editor.undo}
        >
          <Undo2 size={20} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Clear drawing"
          title="Clear drawing"
          disabled={!editor.canClear}
          onClick={editor.clear}
        >
          <Trash2 size={20} aria-hidden />
        </button>
      </div>
      <div className={`draw-sheet ${photo.id}`}>
        <img
          key={photo.id}
          src={photo.src}
          alt={photo.name}
          onError={() => editor.failedPhoto(index)}
        />
        <svg
          ref={editor.canvas}
          className="draw-photo"
          viewBox={viewBox}
          role="application"
          tabIndex={0}
          aria-label={`Draw on the vehicle photo. ${photo.name}. G for box, V for wheel. Arrow keys position the cursor. Enter places a corner or a wheel. In Box mode, Page Up and Page Down select a vehicle. Tab to an edge or corner to resize.`}
          {...editor.gestures}
        >
          {phase ? (
            <Replay vehicle={editor.sample} phase={phase} />
          ) : (
            <>
              <Marks vehicles={view.vehicles} />
              {vehicle && <Handles vehicle={vehicle} number={view.selected + 1} />}
              {crosshair && <Crosshair point={crosshair} />}
            </>
          )}
        </svg>
      </div>
      <div className="draw-film">
        <div className="draw-switch" role="group" aria-label="Choose a photo">
          {photos.map(
            ({ id, name, thumbnail }, i) =>
              !failed.includes(i) && (
                <button
                  type="button"
                  key={id}
                  aria-label={name}
                  title={name}
                  aria-pressed={index === i}
                  onClick={() => editor.changePhoto(i)}
                >
                  <img src={thumbnail} alt="" onError={() => editor.failedPhoto(i)} />
                </button>
              ),
          )}
        </div>
        <button type="button" data-replay onClick={editor.showExample}>
          <RotateCcw size={18} aria-hidden />{" "}
          {editor.reduced ? "Example" : phase ? "Stop" : "Replay"}
        </button>
      </div>
      <div className="draw-foot">
        <span role="status">{editor.status}</span>
      </div>
    </div>
  );
}
