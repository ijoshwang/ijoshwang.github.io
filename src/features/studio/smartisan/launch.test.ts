import { expect, it } from "vitest";
import { boxView, lidOn, lidOff } from "./box";
import { glideTo, startSweep } from "./wave";

it("preserves the cable when stepping forward and allows any flap to close again", () => {
  expect(boxView(lidOn).nextBox).toBe(lidOff);
  const cable = boxView(lidOff).flaps.find((f) => f.part === "cable")!;
  const both = boxView(boxView(cable.destination).nextBox!);
  expect(both.status).toBe("Phone + Cable");
  expect(boxView(both.flaps.find((f) => f.part === "phone")!.destination).status).toBe("Cable");
  expect(boxView(both.nextBox!).nextBox).toBeNull();
  expect(boxView(lidOff).previousBox).toBe(lidOn);
});

it("recognises complete sweeps in either direction, including skipped keys", () => {
  const forward = glideTo(startSweep(0, 30), 6, 300);
  expect(forward.keys).toEqual([1, 2, 3, 4, 5, 6]);
  expect(forward.complete).toBe(true);
  const back = glideTo(forward.sweep, 4, 350);
  expect(glideTo(back.sweep, 0, 500).complete).toBe(true);
  expect(glideTo(back.sweep, 0, 1250).complete).toBe(false);
  expect(glideTo(glideTo(back.sweep, 5, 380).sweep, 0, 500).complete).toBe(false);
});
