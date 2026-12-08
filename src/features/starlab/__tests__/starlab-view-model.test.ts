import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
} from "../starlab-view-model";

describe("StarLab architecture diagram view model", () => {
  it("initializes with Memory inspected and zero extra plugged agents", () => {
    const initial = createInitialStarLabInteractionState();

    expect(initial.selectedNodeId).toBe("memory");
    expect(initial.pluggedExtraCount).toBe(0);

    const view = buildStarLabViewState({ starlab: PROFILE.starlab, ...initial });
    expect(view.activeZone).toBe("core");
    expect(view.inspected.name).toBe("Memory");
    expect(view.agentRoles).toHaveLength(2);
    expect(view.corePillars).toHaveLength(3);
    expect(view.loopStages).toHaveLength(3);
  });

  it("inspects any node across Swappable Agents, Shared OS Core, and Evolution Loop", () => {
    let state = createInitialStarLabInteractionState();

    state = reduceStarLabInteraction(
      state,
      { type: "select-node", nodeId: "orchestrator" },
      PROFILE.starlab,
    );
    const onOrchestrator = buildStarLabViewState({ starlab: PROFILE.starlab, ...state });
    expect(onOrchestrator.activeZone).toBe("agents");
    expect(onOrchestrator.inspected.name).toBe("Orchestrator");

    state = reduceStarLabInteraction(
      state,
      { type: "select-node", nodeId: "validation" },
      PROFILE.starlab,
    );
    const onValidation = buildStarLabViewState({ starlab: PROFILE.starlab, ...state });
    expect(onValidation.activeZone).toBe("loop");
    expect(onValidation.inspected.name).toBe("Human Sign-Off");
    expect(onValidation.inspected.pathHint).toContain("PR");
  });

  it("plugs in swappable agent additions incrementally and resets cleanly", () => {
    let state = createInitialStarLabInteractionState();

    state = reduceStarLabInteraction(state, { type: "plug-next-agent" }, PROFILE.starlab);
    expect(state.pluggedExtraCount).toBe(1);
    expect(state.selectedNodeId).toBe("specialists");

    const viewAfterFirst = buildStarLabViewState({ starlab: PROFILE.starlab, ...state });
    const specialists = viewAfterFirst.agentRoles.find((item) => item.role.id === "specialists");
    expect(specialists?.visibleExamples).toContain("Research Agent");
    expect(viewAfterFirst.inspected.detail).toContain("Research Agent");

    state = reduceStarLabInteraction(state, { type: "plug-next-agent" }, PROFILE.starlab);
    expect(state.pluggedExtraCount).toBe(2);
    expect(state.selectedNodeId).toBe("orchestrator");

    const viewAtMax = buildStarLabViewState({ starlab: PROFILE.starlab, ...state });
    expect(viewAtMax.canPlugMore).toBe(false);
    expect(viewAtMax.nextPlugLabel).toBe("Reset agents");

    state = reduceStarLabInteraction(state, { type: "plug-next-agent" }, PROFILE.starlab);
    expect(state.pluggedExtraCount).toBe(0);
    expect(state.selectedNodeId).toBe("memory");
  });
});
