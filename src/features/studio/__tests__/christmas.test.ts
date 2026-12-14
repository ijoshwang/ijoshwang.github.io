import { describe, expect, it } from "vitest";
import { isChristmasVisit } from "../studio-view-model";

describe("Christmas corner", () => {
  it.each([
    ["2026-12-17T15:59:59.999Z", false],
    ["2026-12-17T16:00:00Z", true],
    ["2026-12-26T15:59:59.999Z", true],
    ["2026-12-26T16:00:00Z", false],
    ["2027-12-25T11:00:00+01:00", true],
    ["2027-11-25T11:00:00+01:00", false],
  ] as const)("uses December 18 through 26 in Hong Kong at %s", (arrival, visible) => {
    expect(isChristmasVisit(new Date(arrival))).toBe(visible);
  });
});
