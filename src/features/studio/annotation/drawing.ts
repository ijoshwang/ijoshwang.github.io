import type { annotationPhotos } from "@/domain/annotation";

export type Photo = (typeof annotationPhotos)[number];
export type Point = { x: number; y: number };
export type Wheel = Point & { r: number };
// Wheel centres belong to the image coordinate system, even when the box changes.
export type Vehicle = Point & { w: number; h: number; wheels: Wheel[] };

export const width = 1600;
export const height = 1066;
export const viewBox = `0 0 ${width} ${height}`;

export const samples: Record<Photo["id"], Vehicle> = {
  coast: {
    x: 394,
    y: 348,
    w: 1145,
    h: 316,
    wheels: [
      { x: 675, y: 609, r: 66 },
      { x: 1294, y: 608, r: 66 },
    ],
  },
  "hong-kong": { x: 199, y: 665, w: 711, h: 394, wheels: [] },
  yellow: { x: 900, y: 551, w: 590, h: 450, wheels: [] },
  parked: {
    x: 566,
    y: 250,
    w: 886,
    h: 526,
    wheels: [
      { x: 659, y: 594, r: 74 },
      { x: 1047, y: 660, r: 100 },
    ],
  },
};

export const grips = [
  { dir: "nw", x: 0, y: 0, label: "Top left corner" },
  { dir: "n", x: 0.5, y: 0, label: "Top edge" },
  { dir: "ne", x: 1, y: 0, label: "Top right corner" },
  { dir: "e", x: 1, y: 0.5, label: "Right edge" },
  { dir: "se", x: 1, y: 1, label: "Bottom right corner" },
  { dir: "s", x: 0.5, y: 1, label: "Bottom edge" },
  { dir: "sw", x: 0, y: 1, label: "Bottom left corner" },
  { dir: "w", x: 0, y: 0.5, label: "Left edge" },
] as const;
export type Direction = (typeof grips)[number]["dir"];

export const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));

export function labelOrigin({ x, y }: Vehicle) {
  return { x: clamp(x, 1355), y: y < 78 ? y + 4 : y - 74 };
}

const minSize = 15;
export function resize(box: Vehicle, dir: Direction, dx: number, dy: number): Vehicle {
  const right = box.x + box.w;
  const bottom = box.y + box.h;
  const x = dir.includes("w") ? clamp(box.x + dx, right - minSize) : box.x;
  const y = dir.includes("n") ? clamp(box.y + dy, bottom - minSize) : box.y;
  const w = dir.includes("e") ? Math.max(minSize, clamp(box.w + dx, width - x)) : right - x;
  const h = dir.includes("s") ? Math.max(minSize, clamp(box.h + dy, height - y)) : bottom - y;
  return { ...box, x, y, w, h };
}

export type Tool = "box" | "wheel";
export interface Drawing {
  vehicles: Vehicle[];
  selected: number;
  tool: Tool;
}

export interface Sheet {
  current: Drawing;
  history: Drawing[];
}

export function example(id: Photo["id"]): Drawing {
  return { vehicles: [samples[id]], selected: 0, tool: "box" };
}

export const blank: Drawing = { vehicles: [], selected: -1, tool: "box" };

export function startSheet({ id }: Photo): Sheet {
  const current = example(id);
  const vehicle = samples[id];
  // Let visitors undo the example one mark at a time, just like their own drawings.
  const history = [
    blank,
    ...vehicle.wheels.map((_, i) => ({
      ...current,
      vehicles: [{ ...vehicle, wheels: vehicle.wheels.slice(0, i) }],
    })),
  ];
  return { current, history };
}

function contains({ x, y, w, h }: Point & { w: number; h: number }, p: Point) {
  return p.x >= x && p.y >= y && p.x <= x + w && p.y <= y + h;
}

export function vehicleAt(vehicles: Vehicle[], p: Point) {
  return vehicles.findLastIndex(
    (v) => contains(v, p) || contains({ ...labelOrigin(v), w: 242, h: 74 }, p),
  );
}

export function place(drawing: Drawing, start: Point, end: Point): Drawing | undefined {
  const { vehicles, selected, tool } = drawing;
  const w = Math.abs(end.x - start.x),
    h = Math.abs(end.y - start.y);
  if (tool === "box") {
    if (w < minSize || h < minSize) return undefined;
    const box = { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), w, h, wheels: [] };
    return { tool, vehicles: [...vehicles, box], selected: vehicles.length };
  }
  const chosen = vehicles[selected];
  const owner =
    chosen && contains(chosen, start)
      ? selected
      : vehicles.findLastIndex((v) => contains(v, start));
  const vehicle = vehicles[owner];
  if (!vehicle) return undefined;
  const radius = Math.hypot(w, h);
  const wheel = { ...start, r: radius < minSize ? 50 : Math.min(radius, 400) };
  return {
    tool,
    selected: owner,
    vehicles: vehicles.with(owner, { ...vehicle, wheels: [...vehicle.wheels, wheel] }),
  };
}

export function adjust(drawing: Drawing, direction: Direction, dx: number, dy: number): Drawing {
  const { vehicles, selected } = drawing;
  const prev = vehicles[selected];
  if (!prev) return drawing;
  const next = resize(prev, direction, dx, dy);
  if (prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h)
    return drawing;
  return { ...drawing, vehicles: vehicles.with(selected, next) };
}
