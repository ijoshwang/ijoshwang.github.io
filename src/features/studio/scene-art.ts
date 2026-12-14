import type { Side } from "./use-viewpoint";

export const scenes = {
  inside: {
    sun: [1117, 210, 188],
    arch: [729, 605, 123],
    width: 1536,
    height: 1024,
    sizes: "(max-width: 760px) 98vw, (max-width: 1260px) 61vw, 898px",
    alt: "Josh fits a roof while three agents build steps, place the sun and file a folder.",
  },
  outside: {
    sun: [1688, 120, 122],
    arch: [1131, 523, 35],
    width: 1860,
    height: 846,
    sizes: "(max-width: 760px) 212vw, 115vw",
    alt: "Josh draws a path through a glass window over Hong Kong. One agent searches from his shoulder, one holds a folder in his bag and one points out a star.",
  },
} as const;

export function sceneImage(side: Side) {
  const { width, height, sizes } = scenes[side];
  return {
    width,
    height,
    sizes,
    src: `/scene/${side}.webp`,
    srcSet: `/scene/${side}-small.webp ${width / 2}w, /scene/${side}.webp ${width}w`,
  };
}

export type Spot = readonly [x: number, y: number, diameter: number];

export function spot(side: Side, [x, y, diameter]: Spot) {
  const { width, height } = scenes[side];
  return {
    left: `${(100 * x) / width}%`,
    top: `${(100 * y) / height}%`,
    width: `max(44px, ${(100 * diameter) / width}%)`,
  };
}
