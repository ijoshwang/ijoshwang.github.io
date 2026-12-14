import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent as KeyEvent,
  type PointerEvent,
} from "react";
import { CircleDot, RotateCcw, SquareDashed, Trash2, Undo2 } from "lucide-react";
import { annotationExercise, annotationLead } from "@/domain/annotation";
import { samplePhotos, type ProjectItem, type Photo } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import {
  adjust,
  width,
  height,
  viewBox,
  blank,
  clamp,
  example,
  samples,
  place,
  startSheet,
  vehicleAt,
  type Point,
  type Direction,
  type Drawing,
  type Tool,
} from "./drawing";
import { Marks } from "./marks";
import { Crosshair, Replay, useReplay } from "./replay";
import { Handles, handleAt } from "./handles";

interface Drag {
  pointer: number;
  start: Point;
  end: Point;
  direction?: Direction;
}

function point(event: PointerEvent<SVGSVGElement>, resizing = false): Point {
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) * width) / bounds.width,
    y = ((event.clientY - bounds.top) * height) / bounds.height;
  // An off-centre grip can travel past the edges. Constrain the box when resizing.
  return resizing ? { x, y } : { x: clamp(x, width), y: clamp(y, height) };
}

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
  const photos = samplePhotos(project);
  const [failed, setFailed] = useState<number[]>([]);
  const unavailable = failed.length === photos.length;
  return (
    <ShowcaseFrame
      project={unavailable ? { ...project, summary: annotationLead } : project}
      origin="Interactive recreation"
      storyTitle="How we unified the tools"
      credits={<Credits photos={photos} available={!unavailable} />}
      unavailable={unavailable}
    >
      <Editor
        photos={photos}
        failed={failed}
        onFailure={(i) => setFailed((prev) => (prev.includes(i) ? prev : [...prev, i]))}
      />
    </ShowcaseFrame>
  );
}

interface EditorProps {
  photos: Photo[];
  failed: number[];
  onFailure: (index: number) => void;
}

function usePhotoEditor({ photos, failed, onFailure }: EditorProps) {
  const canvas = useRef<SVGSVGElement>(null);
  const [choice, select] = useState(0);
  const index = failed.includes(choice) ? photos.findIndex((_, i) => !failed.includes(i)) : choice;
  function failedPhoto(i: number) {
    if (i === index) reset();
    onFailure(i);
  }
  const [sheets, save] = useState(() => photos.map(startSheet));
  const [drag, setDrag] = useState<Drag>();
  const [anchor, setAnchor] = useState<Point>();
  const [cursor, setCursor] = useState<Point>();
  const [message, notify] = useState("");
  const photo = photos[index]!;
  const { current, history } = sheets[index]!;
  const { vehicles, selected, tool } = current;

  const sample = samples[photo.id];
  const { phase, play, reduced } = useReplay(!!sample.wheels.length);

  function reset() {
    play(undefined);
    setDrag(undefined);
    setAnchor(undefined);
    setCursor(undefined);
    notify("");
  }
  function update(next: Drawing, previous = history) {
    reset();
    save(sheets.with(index, { current: next, history: previous }));
  }
  function commit(next: Drawing) {
    update(next, next === current ? history : [...history, current]);
  }
  function showExample() {
    if (reduced || !vehicles.length) commit(example(photo.id));
    else reset();
    if (!reduced && !phase) play("box");
  }
  function choose(next: Tool) {
    if (next === "wheel" && !vehicles.length) {
      notify("Draw a vehicle box first.");
      return;
    }
    update({ ...current, tool: next });
  }
  function selectVehicle(i: number) {
    update({ ...current, selected: i });
    notify(`Vehicle ${i + 1} selected. Drag an edge or corner.`);
  }
  function resizeBox(direction: Direction, dx: number, dy: number) {
    const next = adjust(current, direction, dx, dy);
    commit(next);
    const box = next.vehicles[selected]!;
    notify(`Vehicle ${selected + 1} · ${Math.round(box.w)} × ${Math.round(box.h)} px`);
  }
  function mark(start: Point, end: Point) {
    const next = place(current, start, end);
    if (next) {
      commit(next);
      notify(
        tool === "box"
          ? "Choose Wheel to mark its wheels."
          : `Wheel linked to vehicle ${next.selected + 1}.`,
      );
    } else if (tool === "box") {
      setAnchor(start);
      setCursor(start);
      notify("");
    } else notify("Place the wheel inside a vehicle box.");
  }

  function begin(event: PointerEvent<SVGSVGElement>) {
    if (event.button || !event.isPrimary || drag) return;
    const { handle, direction } = handleAt(event.target);
    event.preventDefault();
    play(undefined);
    event.currentTarget.setPointerCapture(event.pointerId);
    (handle ?? event.currentTarget).focus({ preventScroll: true });
    const start = anchor ?? point(event, !!direction);
    setCursor(undefined);
    setDrag({ pointer: event.pointerId, start, end: start, direction });
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (drag?.pointer === event.pointerId)
      setDrag({ ...drag, end: point(event, !!drag.direction) });
    else if (anchor && !drag) setCursor(point(event));
  }
  function finish(event: PointerEvent<SVGSVGElement>) {
    if (!drag || drag.pointer !== event.pointerId) return;
    setDrag(undefined);
    const { direction, start } = drag;
    const end = point(event, !!direction);
    const dx = end.x - start.x,
      dy = end.y - start.y;
    if (direction) return resizeBox(direction, dx, dy);
    if (
      !anchor &&
      tool === "box" &&
      Math.hypot(dx, dy) <= (5 * width) / event.currentTarget.getBoundingClientRect().width
    ) {
      const hit = vehicleAt(vehicles, start);
      if (hit >= 0) return selectVehicle(hit);
    }
    mark(start, end);
  }

  function moveByKey(event: KeyEvent<SVGSVGElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey || drag) return;
    const { key } = event;
    if ((key === "PageUp" || key === "PageDown") && vehicles.length && tool === "box" && !anchor) {
      event.preventDefault();
      const offset = key === "PageUp" ? -1 : 1;
      selectVehicle((selected + offset + vehicles.length) % vehicles.length);
      return;
    }
    const dx = Number(key === "ArrowRight") - Number(key === "ArrowLeft");
    const dy = Number(key === "ArrowDown") - Number(key === "ArrowUp");
    if (!dx && !dy && key !== " " && key !== "Enter") return;
    event.preventDefault();
    play(undefined);
    const { direction } = handleAt(event.target);
    if (direction) {
      if (!dx && !dy) return canvas.current?.focus({ preventScroll: true });
      const step = event.shiftKey ? 1 : 8;
      return resizeBox(direction, step * dx, step * dy);
    }
    const pos = cursor ?? { x: width / 2, y: height / 2 };
    if (!dx && !dy) {
      mark(anchor ?? pos, pos);
      setCursor(pos);
      return;
    }
    const step = event.shiftKey ? 8 : 40;
    setCursor({ x: clamp(pos.x + dx * step, width), y: clamp(pos.y + dy * step, height) });
  }

  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (
      event.target instanceof Element &&
      event.target.closest("input,select,textarea,[contenteditable]")
    )
      return;
    const key = event.key.toLowerCase();
    if (key === "g" || key === "v") {
      event.preventDefault();
      if (canvas.current?.contains(document.activeElement))
        canvas.current.focus({ preventScroll: true });
      choose(key === "g" ? "box" : "wheel");
    }
    if (key === "escape" && (anchor || drag)) {
      event.preventDefault();
      reset();
    }
  });
  useEffect(() => {
    const dialog = canvas.current?.closest("dialog");
    const onKey = (event: KeyboardEvent) => shortcut(event);
    dialog?.addEventListener("keydown", onKey);
    return () => dialog?.removeEventListener("keydown", onKey);
  }, []);

  const crosshair = drag?.direction ? undefined : (drag?.end ?? cursor);
  const start = drag?.start ?? anchor;
  const view = drag?.direction
    ? adjust(current, drag.direction, drag.end.x - drag.start.x, drag.end.y - drag.start.y)
    : start && crosshair
      ? (place(current, start, crosshair) ?? current)
      : current;
  const vehicle = view.vehicles[view.selected];
  function hint() {
    if (phase === "box") return "Box the vehicle.";
    if (phase === "wheel") return "Mark its wheels on the same image.";
    if (tool === "wheel") return "Tap a wheel inside a box or drag from its centre.";
    if (anchor) return "Pick the opposite corner.";
    return vehicle ? "Drag any edge or corner to resize." : "Drag a box or pick two corners.";
  }
  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    if (history.length === 1) canvas.current?.focus();
    update(previous, history.slice(0, -1));
  }
  function clear() {
    canvas.current?.focus();
    commit(blank);
  }
  function changePhoto(i: number) {
    reset();
    select(i);
  }
  return {
    photo,
    index,
    failedPhoto,
    changePhoto,
    choose,
    undo,
    clear,
    showExample,
    canUndo: history.length > 0,
    canClear: vehicles.length > 0,
    tool,
    phase,
    reduced,
    sample,
    status: message || hint(),
    canvas,
    crosshair,
    view,
    vehicle: tool === "box" && !anchor && (!drag || drag.direction) ? vehicle : undefined,
    gestures: {
      onKeyDown: moveByKey,
      onBlur: () => setCursor(anchor),
      onPointerDown: begin,
      onPointerMove: move,
      onPointerUp: finish,
      onLostPointerCapture: () => setDrag(undefined),
      style: { cursor: drag?.direction && drag.direction + "-resize" },
    },
  };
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
