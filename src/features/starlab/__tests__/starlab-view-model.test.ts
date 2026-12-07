import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
} from "../starlab-view-model";

describe("StarLab simplified contrast view model", () => {
  it("initializes in compare mode with the first agent and Memory selected", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);

    expect(initial.mode).toBe("compare");
    expect(initial.activeAgentId).toBe("codex");
    expect(initial.onboardedCount).toBe(0);
    expect(initial.selectedModuleId).toBe("memory");
  });

  it("switches view modes cleanly between before, compare, and after", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);

    const beforeState = reduceStarLabInteraction(
      initial,
      { type: "set-mode", mode: "before" },
      PROFILE.starlab,
    );
    expect(beforeState.mode).toBe("before");

    const afterState = reduceStarLabInteraction(
      beforeState,
      { type: "set-mode", mode: "after" },
      PROFILE.starlab,
    );
    expect(afterState.mode).toBe("after");
  });

  it("onboards new agents incrementally, updates status, and resets cleanly", () => {
    let state = createInitialStarLabInteractionState(PROFILE.starlab);

    state = reduceStarLabInteraction(state, { type: "onboard-next-agent" }, PROFILE.starlab);
    expect(state.onboardedCount).toBe(1);
    expect(state.activeAgentId).toBe("claude-code");

    const viewAfterFirst = buildStarLabViewState({ starlab: PROFILE.starlab, ...state });
    expect(viewAfterFirst.visibleAgents).toHaveLength(5);
    expect(viewAfterFirst.activeAgent.isOnboarded).toBe(true);
    expect(viewAfterFirst.statusLine).toContain("Claude Code onboarded");

    state = reduceStarLabInteraction(state, { type: "onboard-next-agent" }, PROFILE.starlab);
    expect(state.onboardedCount).toBe(2);
    expect(state.activeAgentId).toBe("next-model");

    const viewAtMax = buildStarLabViewState({ starlab: PROFILE.starlab, ...state });
    expect(viewAtMax.canOnboardMore).toBe(false);
    expect(viewAtMax.nextOnboardLabel).toBe("Reset demo agents");

    // Clicking once more wraps back to the base 4 agents cleanly
    state = reduceStarLabInteraction(state, { type: "onboard-next-agent" }, PROFILE.starlab);
    expect(state.onboardedCount).toBe(0);
    expect(state.activeAgentId).toBe("codex");
  });

  it("selects core modules and exposes their architecture detail and path hint", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const onSchedule = reduceStarLabInteraction(
      initial,
      { type: "select-module", moduleId: "schedule" },
      PROFILE.starlab,
    );

    const view = buildStarLabViewState({ starlab: PROFILE.starlab, ...onSchedule });
    expect(view.selectedModule.module.id).toBe("schedule");
    expect(view.selectedModule.module.name).toBe("Schedule");
    expect(view.selectedModule.module.pathHint).toContain("04:00 HKT");
  });
});
