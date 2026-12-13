import { expect, it } from "vitest";
import { resize, type Vehicle } from "./drawing";

const van: Vehicle = { x: 100, y: 80, w: 300, h: 220, wheels: [{ x: 150, y: 250, r: 20 }] };

it.each([
  ["nw", 120, 110, 280, 190],
  ["n", 100, 110, 300, 190],
  ["ne", 100, 110, 320, 190],
  ["e", 100, 80, 320, 220],
  ["se", 100, 80, 320, 250],
  ["s", 100, 80, 300, 250],
  ["sw", 120, 80, 280, 250],
  ["w", 120, 80, 280, 220],
] as const)(
  "resizing from %s leaves opposite sides and wheel centres fixed",
  (direction, x, y, w, h) => {
    expect(resize(van, direction, 20, 30)).toEqual({
      x,
      y,
      w,
      h,
      wheels: [{ x: 150, y: 250, r: 20 }],
    });
  },
);
