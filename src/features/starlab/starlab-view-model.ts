import type {
  AccentTone,
  Profile,
  StarLabAgentChip,
  StarLabAgentId,
  StarLabCorePillar,
  StarLabLoopStage,
  StarLabScenario,
  StarLabScenarioId,
} from "@/domain/profile-schema";

export interface AccentTokens {
  color: string;
  soft: string;
  border: string;
}

export const SWAP_SPECIALIST_ORDER: readonly StarLabAgentId[] = [
  "codex",
  "antigravity",
  "claude-code",
];

export type StarLabFlowMode =
  "swap-connectors" | "schedule-push-approval" | "schedule-rules-cart" | "closed-loop-gears";

export interface StarLabInteractionState {
  scenarioId: StarLabScenarioId;
  approvedScenarioIds: ReadonlySet<StarLabScenarioId>;
  swapActiveIndex: number;
  replayNonce: number;
}

export type StarLabInteractionAction =
  | { type: "select-scenario"; scenarioId: StarLabScenarioId }
  | { type: "advance-swap-agent" }
  | { type: "approve-gate"; scenarioId?: StarLabScenarioId }
  | { type: "replay" };

export function createInitialStarLabInteractionState(
  starlab: Profile["starlab"],
): StarLabInteractionState {
  return {
    scenarioId: starlab.scenarios[0]?.id ?? "swap-agents",
    approvedScenarioIds: new Set<StarLabScenarioId>(),
    swapActiveIndex: 0,
    replayNonce: 0,
  };
}

export function reduceStarLabInteraction(
  state: StarLabInteractionState,
  action: StarLabInteractionAction,
): StarLabInteractionState {
  switch (action.type) {
    case "select-scenario":
      return {
        ...state,
        scenarioId: action.scenarioId,
        swapActiveIndex: action.scenarioId === "swap-agents" ? 0 : state.swapActiveIndex,
        replayNonce: state.replayNonce + 1,
      };
    case "advance-swap-agent":
      return {
        ...state,
        swapActiveIndex: (state.swapActiveIndex + 1) % SWAP_SPECIALIST_ORDER.length,
      };
    case "approve-gate": {
      const targetId = action.scenarioId ?? state.scenarioId;
      const nextApproved = new Set(state.approvedScenarioIds);
      nextApproved.add(targetId);
      return {
        ...state,
        approvedScenarioIds: nextApproved,
      };
    }
    case "replay": {
      const nextApproved = new Set(state.approvedScenarioIds);
      nextApproved.delete(state.scenarioId);
      return {
        ...state,
        approvedScenarioIds: nextApproved,
        swapActiveIndex: state.scenarioId === "swap-agents" ? 0 : state.swapActiveIndex,
        replayNonce: state.replayNonce + 1,
      };
    }
    default:
      return state;
  }
}

export function getAccentTokens(accent: AccentTone): AccentTokens {
  if (accent === "indigo") {
    return {
      color: "var(--accent-coding)",
      soft: "var(--accent-coding-soft)",
      border: "var(--accent-coding-border)",
    };
  }
  if (accent === "amber") {
    return {
      color: "var(--accent-os)",
      soft: "var(--accent-os-soft)",
      border: "var(--accent-os-border)",
    };
  }
  return {
    color: "var(--accent-shared)",
    soft: "var(--accent-shared-soft)",
    border: "var(--accent-shared-border)",
  };
}

export interface EnrichedAgentChip {
  chip: StarLabAgentChip;
  tokens: AccentTokens;
  isActive: boolean;
  connectionStyle: "solid" | "dashed" | "idle";
  statusPill: string | null;
}

export interface EnrichedCorePillar {
  pillar: StarLabCorePillar;
  tokens: AccentTokens;
  isActive: boolean;
  isUpgraded: boolean;
  statusPill: string | null;
}

export interface EnrichedLoopStage {
  stage: StarLabLoopStage;
  tokens: AccentTokens;
  isActive: boolean;
  isGatePending: boolean;
  isGateApproved: boolean;
  statusPill: string | null;
}

export interface StarLabViewState {
  activeScenario: StarLabScenario;
  scenarios: readonly StarLabScenario[];
  activeTokens: AccentTokens;
  flowMode: StarLabFlowMode;
  orchestrators: readonly EnrichedAgentChip[];
  specialists: readonly EnrichedAgentChip[];
  allAgents: readonly EnrichedAgentChip[];
  corePillars: readonly EnrichedCorePillar[];
  loopStages: readonly EnrichedLoopStage[];
  isGatePending: boolean;
  isGateApproved: boolean;
  showCoreUpgradeReturn: boolean;
  showInterlockingGears: boolean;
  swapActiveAgentId: StarLabAgentId;
  swapPreviousAgentId: StarLabAgentId;
  replayNonce: number;
}

export function buildStarLabViewState({
  starlab,
  scenarioId,
  approvedScenarioIds,
  swapActiveIndex,
  replayNonce,
}: {
  starlab: Profile["starlab"];
  scenarioId: StarLabScenarioId;
  approvedScenarioIds: ReadonlySet<StarLabScenarioId>;
  swapActiveIndex: number;
  replayNonce: number;
}): StarLabViewState {
  const activeScenario =
    starlab.scenarios.find((item) => item.id === scenarioId) ?? starlab.scenarios[0];

  if (!activeScenario) {
    throw new Error("StarLab requires at least one scenario.");
  }

  const normalizedSwapIndex =
    ((swapActiveIndex % SWAP_SPECIALIST_ORDER.length) + SWAP_SPECIALIST_ORDER.length) %
    SWAP_SPECIALIST_ORDER.length;
  const swapActiveAgentId = SWAP_SPECIALIST_ORDER[normalizedSwapIndex] ?? "codex";
  const swapPreviousAgentId =
    SWAP_SPECIALIST_ORDER[
      (normalizedSwapIndex + SWAP_SPECIALIST_ORDER.length - 1) % SWAP_SPECIALIST_ORDER.length
    ] ?? "claude-code";

  const isGateApproved =
    activeScenario.requiresApproval && approvedScenarioIds.has(activeScenario.id);
  const isGatePending = activeScenario.requiresApproval && !isGateApproved;

  const effectiveAccent: AccentTone = isGateApproved ? "teal" : activeScenario.accent;
  const activeTokens = getAccentTokens(effectiveAccent);

  const flowMode: StarLabFlowMode =
    activeScenario.id === "swap-agents"
      ? "swap-connectors"
      : activeScenario.id === "daily-ops"
        ? "schedule-push-approval"
        : activeScenario.id === "proactive-shopping"
          ? "schedule-rules-cart"
          : "closed-loop-gears";

  const allAgents: EnrichedAgentChip[] = starlab.agentChips.map((chip) => {
    const tokens = getAccentTokens(chip.accent);
    const inScenario = activeScenario.activeAgentIds.includes(chip.id);

    if (activeScenario.id === "swap-agents") {
      if (chip.id === swapActiveAgentId) {
        return {
          chip,
          tokens,
          isActive: true,
          connectionStyle: "solid",
          statusPill: "Active",
        };
      }
      if (chip.id === swapPreviousAgentId) {
        return {
          chip,
          tokens,
          isActive: false,
          connectionStyle: "dashed",
          statusPill: "Swapped",
        };
      }
      if (inScenario) {
        return {
          chip,
          tokens,
          isActive: false,
          connectionStyle: "dashed",
          statusPill: "Standby",
        };
      }
      return {
        chip,
        tokens,
        isActive: false,
        connectionStyle: "idle",
        statusPill: null,
      };
    }

    if (!inScenario) {
      return {
        chip,
        tokens,
        isActive: false,
        connectionStyle: "idle",
        statusPill: null,
      };
    }

    if (activeScenario.id === "self-evolution") {
      return {
        chip,
        tokens,
        isActive: isGateApproved,
        connectionStyle: isGateApproved ? "solid" : "dashed",
        statusPill: isGateApproved ? "Upgraded" : "Connected",
      };
    }

    return {
      chip,
      tokens,
      isActive: true,
      connectionStyle: "solid",
      statusPill: isGateApproved ? "Released" : "Pushed",
    };
  });

  const orchestrators = allAgents.filter((item) => item.chip.roleGroup === "orchestrator");
  const specialists = allAgents.filter((item) => item.chip.roleGroup === "specialists");

  const showCoreUpgradeReturn = Boolean(activeScenario.updatesCoreOnApprove && isGateApproved);

  const corePillars: EnrichedCorePillar[] = starlab.corePillars.map((pillar) => {
    const tokens = getAccentTokens(pillar.accent);
    const isActive = activeScenario.activePillarIds.includes(pillar.id);
    const isUpgraded =
      showCoreUpgradeReturn &&
      (pillar.id === "memory" ||
        (activeScenario.id === "self-evolution" && pillar.id === "skills"));

    let statusPill: string | null = null;
    if (isUpgraded) {
      statusPill = "Updated";
    } else if (isActive) {
      if (activeScenario.id === "swap-agents") {
        statusPill = pillar.id === "guardrails" ? "Worktree" : "Synced";
      } else if (activeScenario.id === "daily-ops") {
        statusPill =
          pillar.id === "guardrails" ? (isGateApproved ? "A4 Cleared" : "A4 Gate") : "Loaded";
      } else if (activeScenario.id === "proactive-shopping") {
        statusPill =
          pillar.id === "memory"
            ? "Price memory"
            : pillar.id === "skills"
              ? "4 rules checked"
              : isGateApproved
                ? "A4 Cleared"
                : "A4 Checkout";
      } else {
        statusPill = pillar.id === "guardrails" ? "PR Gate" : "Distilling";
      }
    }

    return {
      pillar,
      tokens,
      isActive,
      isUpgraded,
      statusPill,
    };
  });

  const loopStages: EnrichedLoopStage[] = starlab.loopStages.map((stage) => {
    const tokens = getAccentTokens(stage.accent);
    const isActive = activeScenario.activeLoopStageIds.includes(stage.id);
    const isValidation = stage.id === "validation";
    const stageGatePending = isValidation && isGatePending;
    const stageGateApproved = isValidation && isGateApproved;

    let statusPill: string | null = null;
    if (stageGateApproved) {
      statusPill = "Approved";
    } else if (stageGatePending) {
      statusPill = activeScenario.id === "self-evolution" ? "PR awaiting" : "Awaiting";
    } else if (isActive) {
      if (stage.id === "schedules") {
        statusPill =
          activeScenario.id === "proactive-shopping"
            ? "Cooldown due"
            : activeScenario.id === "self-evolution"
              ? "Auto-running"
              : "Scheduled";
      } else if (stage.id === "evals") {
        statusPill = activeScenario.id === "self-evolution" ? "Judge 3/3 Pass" : "Checks Pass";
      }
    }

    return {
      stage,
      tokens,
      isActive,
      isGatePending: stageGatePending,
      isGateApproved: stageGateApproved,
      statusPill,
    };
  });

  return {
    activeScenario,
    scenarios: starlab.scenarios,
    activeTokens,
    flowMode,
    orchestrators,
    specialists,
    allAgents,
    corePillars,
    loopStages,
    isGatePending,
    isGateApproved,
    showCoreUpgradeReturn,
    showInterlockingGears: activeScenario.id === "self-evolution",
    swapActiveAgentId,
    swapPreviousAgentId,
    replayNonce,
  };
}
