import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import { createDay, dayView, reduceDay } from "../starlab-view-model";

describe("A day with StarLab", () => {
  const morning = createDay(PROFILE.starlab.moments);
  it("jumps to both builds with just the morning preference used in both chats", () => {
    const selected = reduceDay(morning, { type: "select", id: "coding" });
    const { moment, notes, control } = dayView(selected);
    expect(moment.time).toBe("10:00");
    expect(notes).toMatchObject([
      { note: "Keep translations offline", tag: "Used by both" },
      { note: "Ask before paying", tag: "" },
      { note: "Two builds to review", tag: "Saved" },
    ]);
    expect(control).toBe("Play");
  });
  it("plays the day only once after settling, then offers a replay from the brief", () => {
    let day = reduceDay(morning, { type: "settled" });
    for (const expected of ["07:30", "08:15", "10:00", "17:30", "22:00"]) {
      expect(dayView(day).moment.time).toBe(expected);
      expect(dayView(day).control).toBe("Pause");
      day = reduceDay(day, { type: "advance" });
    }
    day = reduceDay(day, { type: "settled" });
    expect(dayView(day).control).toBe("Replay");
    expect(dayView(reduceDay(day, { type: "toggle" })).moment.time).toBe("07:30");
  });
  it("keeps a manual pause through viewport changes and resumes the selected moment", () => {
    const selected = reduceDay(morning, { type: "select", id: "cart" });
    const playing = reduceDay(selected, { type: "toggle" });
    const paused = reduceDay(playing, { type: "toggle" });
    const settled = reduceDay(paused, { type: "settled" });
    const still = reduceDay(settled, { type: "advance" });
    expect(dayView(still).control).toBe("Play");
    expect(dayView(still).moment.time).toBe("17:30");
    const resumed = reduceDay(still, { type: "toggle" });
    expect(dayView(resumed).control).toBe("Pause");
    expect(dayView(resumed).moment.time).toBe("17:30");
  });
  it("stops when the day leaves view without starting again on return", () => {
    const playing = reduceDay(morning, { type: "settled" });
    const stopped = reduceDay(playing, { type: "stop" });
    const returned = reduceDay(stopped, { type: "settled" });
    expect(dayView(returned).control).toBe("Play");
    expect(dayView(returned).moment.time).toBe("07:30");
  });
});
