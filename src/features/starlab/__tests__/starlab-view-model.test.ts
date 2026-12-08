import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
} from "../starlab-view-model";

describe("StarLab external-agents + OS core + evolution loop view model", () => {
  it("defaults to swap-agents with Codex active and other specialists dashed", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const state = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...initial,
    });

    expect(state.activeScenario.id).toBe("swap-agents");
    expect(state.flowMode).toBe("swap-connectors");
    expect(state.swapActiveAgentId).toBe("codex");

    const codex = state.specialists.find((item) => item.chip.id === "codex");
    const antigravity = state.specialists.find((item) => item.chip.id === "antigravity");
    const claude = state.specialists.find((item) => item.chip.id === "claude-code");

    expect(codex?.connectionStyle).toBe("solid");
    expect(codex?.statusPill).toBe("Active");
    expect(antigravity?.connectionStyle).toBe("dashed");
    expect(claude?.connectionStyle).toBe("dashed");
    expect(state.corePillars.every((item) => item.isActive)).toBe(true);
  });

  it("cycles active specialist agent cleanly on advance-swap-agent", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const next = reduceStarLabInteraction(initial, { type: "advance-swap-agent" });
    const state = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...next,
    });

    expect(state.swapActiveAgentId).toBe("antigravity");
    expect(state.swapPreviousAgentId).toBe("codex");
    expect(state.specialists.find((item) => item.chip.id === "antigravity")?.connectionStyle).toBe(
      "solid",
    );
    expect(state.specialists.find((item) => item.chip.id === "codex")?.statusPill).toBe("Swapped");
  });

  it("drives scheduled daily-ops push to orchestrator and clears pending gate on approval", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const daily = reduceStarLabInteraction(initial, {
      type: "select-scenario",
      scenarioId: "daily-ops",
    });
    const pending = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...daily,
    });

    expect(pending.flowMode).toBe("schedule-push-approval");
    expect(pending.isGatePending).toBe(true);
    expect(pending.orchestrators.every((item) => item.isActive)).toBe(true);
    expect(pending.activeScenario.approvalItems?.length).toBeGreaterThanOrEqual(2);

    const approvedState = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...reduceStarLabInteraction(daily, { type: "approve-gate" }),
    });
    expect(approvedState.isGatePending).toBe(false);
    expect(approvedState.isGateApproved).toBe(true);
    expect(
      approvedState.loopStages.find((item) => item.stage.id === "validation")?.statusPill,
    ).toBe("Approved");
  });

  it("checks household shopping rules and triggers Core price writeback on cart approval", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const shopping = reduceStarLabInteraction(initial, {
      type: "select-scenario",
      scenarioId: "proactive-shopping",
    });
    const pending = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...shopping,
    });

    expect(pending.flowMode).toBe("schedule-rules-cart");
    expect(pending.activeScenario.checkedRules?.length).toBe(4);
    expect(pending.showCoreUpgradeReturn).toBe(false);

    const approved = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...reduceStarLabInteraction(shopping, { type: "approve-gate" }),
    });
    expect(approved.showCoreUpgradeReturn).toBe(true);
    expect(approved.corePillars.find((item) => item.pillar.id === "memory")?.isUpgraded).toBe(true);
  });

  it("enables interlocking gears for self-evolution and resets approval cleanly on replay", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const evo = reduceStarLabInteraction(initial, {
      type: "select-scenario",
      scenarioId: "self-evolution",
    });
    const pending = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...evo,
    });

    expect(pending.showInterlockingGears).toBe(true);
    expect(pending.isGatePending).toBe(true);

    const approvedAction = reduceStarLabInteraction(evo, { type: "approve-gate" });
    const approved = buildStarLabViewState({
      starlab: PROFILE.starlab,
      ...approvedAction,
    });
    expect(approved.showCoreUpgradeReturn).toBe(true);
    expect(approved.corePillars.find((item) => item.pillar.id === "skills")?.isUpgraded).toBe(true);

    const replayed = reduceStarLabInteraction(approvedAction, { type: "replay" });
    expect(replayed.approvedScenarioIds.has("self-evolution")).toBe(false);
    expect(replayed.replayNonce).toBeGreaterThan(approvedAction.replayNonce);
  });
});
