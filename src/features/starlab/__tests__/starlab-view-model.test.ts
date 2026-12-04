import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import {
  buildStarLabViewState,
  createInitialStarLabInteractionState,
  reduceStarLabInteraction,
} from "../starlab-view-model";

describe("StarLab 4-layer closed-loop foundation view model", () => {
  it("switches cleanly across the three evolution stages", () => {
    const siloed = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "siloed-chats",
      scenarioId: "parallel-worktree-build",
      approvedScenarioIds: new Set(),
    });
    expect(siloed.activeEvolution.id).toBe("siloed-chats");
    expect(siloed.activeEvolution.phase).toBe("01");

    const gateway = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "custom-gateways",
      scenarioId: "parallel-worktree-build",
      approvedScenarioIds: new Set(),
    });
    expect(gateway.activeEvolution.id).toBe("custom-gateways");
    expect(gateway.activeEvolution.phase).toBe("02");
  });

  it("maps agent entries, 4 foundational pillars, and loop beats for parallel worktree build", () => {
    const state = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "parallel-worktree-build",
      approvedScenarioIds: new Set(),
    });

    expect(state.activeScenario.id).toBe("parallel-worktree-build");
    expect(state.isGatePending).toBe(false);
    expect(state.isGateApproved).toBe(false);
    expect(state.geometryKey).toBe("worktree-flow");
    expect(state.displayAfterLabel).toBe("With StarLab");

    const activeAgents = state.agentEntries
      .filter((item) => item.isActive)
      .map((item) => item.entry.id);
    expect(activeAgents).toEqual(["codex", "gemini"]);

    const activePillars = state.corePillars
      .filter((item) => item.isActive)
      .map((item) => item.pillar.id);
    expect(activePillars).toEqual(["memory", "skills", "evals", "authority"]);

    const activeBeats = state.loopBeats.filter((item) => item.isActive).map((item) => item.beat.id);
    expect(activeBeats).toEqual(["sign-off"]);
  });

  it("activates all 4 evolution loop beats and pauses Authority gate for overnight synthesis until approved", () => {
    const pending = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "overnight-synthesis-judge",
      approvedScenarioIds: new Set(),
    });

    expect(pending.isGatePending).toBe(true);
    expect(pending.isGateApproved).toBe(false);
    expect(pending.geometryKey).toBe("gate-pending");
    expect(pending.corePillars.find((item) => item.pillar.id === "authority")?.isGatePending).toBe(
      true,
    );
    expect(pending.loopBeats.filter((item) => item.isActive).map((item) => item.beat.id)).toEqual([
      "nightly",
      "weekly",
      "judge",
      "sign-off",
    ]);

    const approved = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "overnight-synthesis-judge",
      approvedScenarioIds: new Set(["overnight-synthesis-judge"]),
    });

    expect(approved.isGatePending).toBe(false);
    expect(approved.isGateApproved).toBe(true);
    expect(approved.geometryKey).toBe("gate-approved");
    expect(approved.displayAfterLabel).toBe("Approved state");
    expect(approved.displayAfterState).toContain("Approved by you");
  });

  it("routes Grok Bot and ChatGPT dot through Memory & Authority for scoped life ops sign-off", () => {
    const pending = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "scoped-life-ops-signoff",
      approvedScenarioIds: new Set(),
    });

    expect(
      pending.agentEntries.filter((item) => item.isActive).map((item) => item.entry.id),
    ).toEqual(["grok-bot", "chatgpt-dot"]);
    expect(
      pending.corePillars.filter((item) => item.isActive).map((item) => item.pillar.id),
    ).toEqual(["memory", "authority"]);
    expect(pending.isGatePending).toBe(true);

    const approved = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "scoped-life-ops-signoff",
      approvedScenarioIds: new Set(["scoped-life-ops-signoff"]),
    });
    expect(approved.isGateApproved).toBe(true);
    expect(approved.displayAfterState).toContain("Approved by you");
  });

  it("illuminates all agents, 4 layers, and loop beats during full-system sync", () => {
    const synced = buildStarLabViewState({
      starlab: PROFILE.starlab,
      evolutionId: "shared-context-os",
      scenarioId: "parallel-worktree-build",
      approvedScenarioIds: new Set(),
      fullSyncScenarioId: "parallel-worktree-build",
    });

    expect(synced.isFullSync).toBe(true);
    expect(synced.geometryKey).toBe("full-sync");
    expect(synced.agentEntries.every((item) => item.isLit)).toBe(true);
    expect(synced.corePillars.every((item) => item.isLit)).toBe(true);
    expect(synced.loopBeats.every((item) => item.isLit)).toBe(true);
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

describe("reduceStarLabInteraction", () => {
  it("initializes on closed-loop OS and the first scenario with no approvals or full sync", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);

    expect(initial.evolutionId).toBe("shared-context-os");
    expect(initial.scenarioId).toBe(PROFILE.starlab.scenarios[0]?.id);
    expect(initial.approvedScenarioIds.size).toBe(0);
    expect(initial.fullSyncScenarioId).toBeNull();
  });

  it("toggles full-system sync on and off for the active scenario", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);

    const synced = reduceStarLabInteraction(initial, {
      type: "toggle-full-sync",
      scenarioId: initial.scenarioId,
    });
    expect(synced.fullSyncScenarioId).toBe(initial.scenarioId);

    const unsynced = reduceStarLabInteraction(synced, {
      type: "toggle-full-sync",
      scenarioId: initial.scenarioId,
    });
    expect(unsynced.fullSyncScenarioId).toBeNull();
  });

  it("clears full-system sync when switching evolution stage or scenario", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const synced = reduceStarLabInteraction(initial, { type: "toggle-full-sync" });
    expect(synced.fullSyncScenarioId).toBe(initial.scenarioId);

    const switchedEvolution = reduceStarLabInteraction(synced, {
      type: "select-evolution",
      evolutionId: "siloed-chats",
    });
    expect(switchedEvolution.evolutionId).toBe("siloed-chats");
    expect(switchedEvolution.fullSyncScenarioId).toBeNull();

    const resynced = reduceStarLabInteraction(
      reduceStarLabInteraction(switchedEvolution, {
        type: "select-evolution",
        evolutionId: "shared-context-os",
      }),
      { type: "toggle-full-sync" },
    );
    expect(resynced.fullSyncScenarioId).toBe(initial.scenarioId);

    const switchedScenario = reduceStarLabInteraction(resynced, {
      type: "select-scenario",
      scenarioId: "overnight-synthesis-judge",
    });
    expect(switchedScenario.scenarioId).toBe("overnight-synthesis-judge");
    expect(switchedScenario.fullSyncScenarioId).toBeNull();
  });

  it("records gate approval immutably and clears full-system sync", () => {
    const initial = createInitialStarLabInteractionState(PROFILE.starlab);
    const onGateScenario = reduceStarLabInteraction(initial, {
      type: "select-scenario",
      scenarioId: "overnight-synthesis-judge",
    });
    const synced = reduceStarLabInteraction(onGateScenario, {
      type: "toggle-full-sync",
      scenarioId: "overnight-synthesis-judge",
    });

    const approved = reduceStarLabInteraction(synced, {
      type: "approve-gate",
      scenarioId: "overnight-synthesis-judge",
    });

    expect(approved.approvedScenarioIds.has("overnight-synthesis-judge")).toBe(true);
    expect(synced.approvedScenarioIds.has("overnight-synthesis-judge")).toBe(false);
    expect(approved.fullSyncScenarioId).toBeNull();
  });
});
