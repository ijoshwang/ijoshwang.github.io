import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import { buildStarLabViewState } from "../starlab-view-model";

describe("StarLab 3-layer architecture and evolution view model", () => {
  it("switches cleanly across the three evolution stages", () => {
    const siloed = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "siloed-chats",
      scenarioId: "cross-agent-handoff",
      approvedScenarioIds: new Set(),
    });
    expect(siloed.activeEvolution.id).toBe("siloed-chats");
    expect(siloed.activeEvolution.phase).toBe("01");

    const gateway = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "custom-gateways",
      scenarioId: "cross-agent-handoff",
      approvedScenarioIds: new Set(),
    });
    expect(gateway.activeEvolution.id).toBe("custom-gateways");
    expect(gateway.activeEvolution.phase).toBe("02");
  });

  it("maps Layer 1 agent entries and Layer 2 core pillars for cross-agent handoff", () => {
    const state = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "cross-agent-handoff",
      approvedScenarioIds: new Set(),
    });

    expect(state.activeScenario.id).toBe("cross-agent-handoff");
    expect(state.isGatePending).toBe(false);
    expect(state.isGateApproved).toBe(false);

    const activeAgents = state.agentEntries
      .filter((item) => item.isActive)
      .map((item) => item.entry.id);
    expect(activeAgents).toEqual(["grok-bot", "chatgpt-dot", "codex"]);

    const activePillars = state.corePillars
      .filter((item) => item.isActive)
      .map((item) => item.pillar.id);
    expect(activePillars).toEqual(["rules", "boards"]);
  });

  it("pauses Permissions pillar for shopping workflow until explicitly approved", () => {
    const pending = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "shopping-workflow",
      approvedScenarioIds: new Set(),
    });

    expect(pending.isGatePending).toBe(true);
    expect(pending.isGateApproved).toBe(false);
    expect(
      pending.corePillars.find((item) => item.pillar.id === "permissions")?.isGatePending,
    ).toBe(true);

    const approved = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "shopping-workflow",
      approvedScenarioIds: new Set(["shopping-workflow"]),
    });

    expect(approved.isGatePending).toBe(false);
    expect(approved.isGateApproved).toBe(true);
    expect(approved.displayAfterState).toContain("Approved by you");
  });

  it("falls back cleanly to the first scenario for unknown ids", () => {
    const state = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "unknown-scenario",
      approvedScenarioIds: new Set(),
    });

    expect(state.activeScenario.id).toBe(PROFILE.starlab.scenarios[0]?.id);
  });
});
