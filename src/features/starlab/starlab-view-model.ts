import type {
  AccentTone,
  Profile,
  StarLabAgentRole,
  StarLabCorePillar,
  StarLabLoopStage,
  StarLabNodeId,
} from "@/domain/profile-schema";

export interface AccentTokens {
  color: string;
  soft: string;
  border: string;
}

export interface StarLabInteractionState {
  selectedNodeId: StarLabNodeId;
  pluggedExtraCount: number;
}

export type StarLabInteractionAction =
  | { type: "select-node"; nodeId: StarLabNodeId }
  | { type: "plug-next-agent" }
  | { type: "reset-agents" };

export function createInitialStarLabInteractionState(): StarLabInteractionState {
  return {
    selectedNodeId: "memory",
    pluggedExtraCount: 0,
  };
}

export function reduceStarLabInteraction(
  state: StarLabInteractionState,
  action: StarLabInteractionAction,
  starlab: Profile["starlab"],
): StarLabInteractionState {
  switch (action.type) {
    case "select-node":
      return { ...state, selectedNodeId: action.nodeId };
    case "plug-next-agent": {
      const nextAddition = starlab.swappableAdditions[state.pluggedExtraCount];
      if (!nextAddition) {
        return {
          ...state,
          pluggedExtraCount: 0,
          selectedNodeId: "memory",
        };
      }
      return {
        ...state,
        pluggedExtraCount: state.pluggedExtraCount + 1,
        selectedNodeId: nextAddition.targetRole,
      };
    }
    case "reset-agents":
      return {
        ...state,
        pluggedExtraCount: 0,
      };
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

export interface EnrichedAgentRole {
  role: StarLabAgentRole;
  visibleExamples: readonly string[];
  addedExamples: readonly string[];
  tokens: AccentTokens;
  isSelected: boolean;
}

export interface EnrichedCorePillar {
  pillar: StarLabCorePillar;
  tokens: AccentTokens;
  isSelected: boolean;
}

export interface EnrichedLoopStage {
  stage: StarLabLoopStage;
  tokens: AccentTokens;
  isSelected: boolean;
}

export interface InspectedNode {
  id: StarLabNodeId;
  groupLabel: string;
  name: string;
  detail: string;
  pathHint: string;
  tokens: AccentTokens;
}

export interface StarLabViewState {
  agentRoles: readonly EnrichedAgentRole[];
  corePillars: readonly EnrichedCorePillar[];
  loopStages: readonly EnrichedLoopStage[];
  inspected: InspectedNode;
  canPlugMore: boolean;
  nextPlugLabel: string;
  activeZone: "agents" | "core" | "loop";
}

export function buildStarLabViewState({
  starlab,
  selectedNodeId,
  pluggedExtraCount,
}: {
  starlab: Profile["starlab"];
  selectedNodeId: StarLabNodeId;
  pluggedExtraCount: number;
}): StarLabViewState {
  const clampedCount = Math.max(0, Math.min(pluggedExtraCount, starlab.swappableAdditions.length));
  const activeAdditions = starlab.swappableAdditions.slice(0, clampedCount);

  const agentRoles: EnrichedAgentRole[] = starlab.agentRoles.map((role) => {
    const extras = activeAdditions
      .filter((item) => item.targetRole === role.id)
      .map((item) => item.name);
    return {
      role,
      visibleExamples: [...role.examples, ...extras],
      addedExamples: extras,
      tokens: getAccentTokens(role.accent),
      isSelected: role.id === selectedNodeId,
    };
  });

  const corePillars: EnrichedCorePillar[] = starlab.corePillars.map((pillar) => ({
    pillar,
    tokens: getAccentTokens(pillar.accent),
    isSelected: pillar.id === selectedNodeId,
  }));

  const loopStages: EnrichedLoopStage[] = starlab.loopStages.map((stage) => ({
    stage,
    tokens: getAccentTokens(stage.accent),
    isSelected: stage.id === selectedNodeId,
  }));

  const matchedRole = agentRoles.find((item) => item.isSelected);
  const matchedPillar = corePillars.find((item) => item.isSelected);
  const matchedStage = loopStages.find((item) => item.isSelected);

  let inspected: InspectedNode;
  let activeZone: "agents" | "core" | "loop";

  if (matchedRole) {
    activeZone = "agents";
    const extraNotice =
      matchedRole.addedExamples.length > 0
        ? ` Newly plugged in: ${matchedRole.addedExamples.join(", ")}.`
        : "";
    inspected = {
      id: matchedRole.role.id,
      groupLabel: "Swappable Agents",
      name: matchedRole.role.name,
      detail: `${matchedRole.role.detail}${extraNotice}`,
      pathHint: matchedRole.role.pathHint,
      tokens: matchedRole.tokens,
    };
  } else if (matchedStage) {
    activeZone = "loop";
    inspected = {
      id: matchedStage.stage.id,
      groupLabel: "Evolution Loop",
      name: matchedStage.stage.name,
      detail: matchedStage.stage.detail,
      pathHint: matchedStage.stage.pathHint,
      tokens: matchedStage.tokens,
    };
  } else {
    const fallbackPillar = matchedPillar ?? corePillars[0];
    if (!fallbackPillar) {
      throw new Error("StarLab view requires at least one core pillar.");
    }
    activeZone = "core";
    inspected = {
      id: fallbackPillar.pillar.id,
      groupLabel: "Shared OS Core",
      name: fallbackPillar.pillar.name,
      detail: fallbackPillar.pillar.detail,
      pathHint: fallbackPillar.pillar.pathHint,
      tokens: fallbackPillar.tokens,
    };
  }

  const canPlugMore = clampedCount < starlab.swappableAdditions.length;
  const nextAddition = starlab.swappableAdditions[clampedCount];
  const nextPlugLabel =
    canPlugMore && nextAddition ? `Plug in ${nextAddition.name}` : "Reset agents";

  return {
    agentRoles,
    corePillars,
    loopStages,
    inspected,
    canPlugMore,
    nextPlugLabel,
    activeZone,
  };
}
