import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent as KeyEvent,
  type PointerEvent,
} from "react";
import { annotationLead } from "@/domain/annotation";
import { samplePhotos, type Photo, type ProjectItem } from "@/domain/profile-schema";
import { isEditableTarget } from "../../dom";
import {
  adjust,
  blank,
  clamp,
  example,
  height,
  place,
  samples,
  startSheet,
  vehicleAt,
  width,
  type Direction,
  type Drawing,
  type Point,
  type Tool,
} from "./drawing";
import { handleAt } from "./handles";
import { useReplay } from "./replay";

export interface Drag {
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

export function useAnnotationGallery(project: ProjectItem) {
  const photos = samplePhotos(project);
  const [failed, setFailed] = useState<number[]>([]);
  const unavailable = failed.length === photos.length;
  const frameProject = unavailable ? { ...project, summary: annotationLead } : project;
  function onFailure(i: number) {
    setFailed((prev) => (prev.includes(i) ? prev : [...prev, i]));
  }
  return { photos, failed, unavailable, frameProject, onFailure };
}

export interface EditorProps {
  photos: Photo[];
  failed: number[];
  onFailure: (index: number) => void;
}

export function usePhotoEditor({ photos, failed, onFailure }: EditorProps) {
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
    if (isEditableTarget(event.target)) return;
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
