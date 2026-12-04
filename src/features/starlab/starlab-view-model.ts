import type {
  AccentTone,
  Profile,
  StarLabAgentEntry,
  StarLabAgentEntryId,
  StarLabCorePillar,
  StarLabCorePillarId,
  StarLabEvolutionId,
  StarLabEvolutionStep,
  StarLabLoopBeat,
  StarLabLoopBeatId,
  StarLabScenario,
} from "@/domain/profile-schema";

export interface AccentTokens {
  color: string;
  soft: string;
  border: string;
  glow: string;
}

export interface EvolutionPalette {
  color: string;
  soft: string;
  border: string;
}

export type StarLabGeometryKey = "full-sync" | "gate-pending" | "gate-approved" | "worktree-flow";

export interface StarLabInteractionState {
  evolutionId: StarLabEvolutionId;
  scenarioId: string;
  approvedScenarioIds: ReadonlySet<string>;
  fullSyncScenarioId: string | null;
}

export type StarLabInteractionAction =
  | { type: "select-evolution"; evolutionId: StarLabEvolutionId }
  | { type: "select-scenario"; scenarioId: string }
  | { type: "toggle-full-sync"; scenarioId?: string }
  | { type: "approve-gate"; scenarioId?: string };

export function createInitialStarLabInteractionState(
  starlab: Profile["starlab"],
): StarLabInteractionState {
  return {
    evolutionId: "shared-context-os",
    scenarioId: starlab.scenarios[0]?.id ?? "parallel-worktree-build",
    approvedScenarioIds: new Set<string>(),
    fullSyncScenarioId: null,
  };
}

export function reduceStarLabInteraction(
  state: StarLabInteractionState,
  action: StarLabInteractionAction,
): StarLabInteractionState {
  switch (action.type) {
    case "select-evolution":
      return {
        ...state,
        evolutionId: action.evolutionId,
        fullSyncScenarioId: null,
      };
    case "select-scenario":
      return {
        ...state,
        scenarioId: action.scenarioId,
        fullSyncScenarioId: null,
      };
    case "toggle-full-sync": {
      const targetScenarioId = action.scenarioId ?? state.scenarioId;
      return {
        ...state,
        fullSyncScenarioId: state.fullSyncScenarioId === targetScenarioId ? null : targetScenarioId,
      };
    }
    case "approve-gate": {
      const targetScenarioId = action.scenarioId ?? state.scenarioId;
      const nextApproved = new Set(state.approvedScenarioIds);
      nextApproved.add(targetScenarioId);
      return {
        ...state,
        approvedScenarioIds: nextApproved,
        fullSyncScenarioId: null,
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
      glow: "var(--glow-coding)",
    };
  }
  if (accent === "amber") {
    return {
      color: "var(--accent-os)",
      soft: "var(--accent-os-soft)",
      border: "var(--accent-os-border)",
      glow: "var(--glow-os)",
    };
  }
  return {
    color: "var(--accent-shared)",
    soft: "var(--accent-shared-soft)",
    border: "var(--accent-shared-border)",
    glow: "var(--glow-shared)",
  };
}

export function getEvolutionPalette(id: StarLabEvolutionId): EvolutionPalette {
  if (id === "siloed-chats") {
    return {
      color: "var(--accent-danger)",
      soft: "var(--accent-danger-soft)",
      border: "var(--accent-danger-border)",
    };
  }
  if (id === "custom-gateways") {
    return {
      color: "var(--accent-os)",
      soft: "var(--accent-os-soft)",
      border: "var(--accent-os-border)",
    };
  }
  return {
    color: "var(--accent-coding)",
    soft: "var(--accent-coding-soft)",
    border: "var(--accent-coding-border)",
  };
}

export function resolveCoreGeometryKey(
  scenario: StarLabScenario,
  isGateApproved: boolean,
  isFullSync: boolean,
): StarLabGeometryKey {
  if (isFullSync) {
    return "full-sync";
  }
  if (scenario.requiresApproval) {
    return isGateApproved ? "gate-approved" : "gate-pending";
  }
  return "worktree-flow";
}

interface CoreStatusDescriptor {
  label: string;
  color: string;
}

function resolveCoreStatus({
  isFullSync,
  isGatePending,
  isGateApproved,
}: {
  isFullSync: boolean;
  isGatePending: boolean;
  isGateApproved: boolean;
}): CoreStatusDescriptor {
  if (isFullSync) {
    return {
      label: "Full-system sync across all 4 layers",
      color: "var(--accent-coding)",
    };
  }
  if (isGatePending) {
    return {
      label: "Paused at authority & sign-off gate",
      color: "var(--accent-os)",
    };
  }
  if (isGateApproved) {
    return {
      label: "Human sign-off confirmed",
      color: "var(--accent-shared)",
    };
  }
  return {
    label: "Select core orb to sync all 4 layers",
    color: "var(--ink-muted)",
  };
}

export interface EnrichedAgentEntry {
  entry: StarLabAgentEntry;
  tokens: AccentTokens;
  isActive: boolean;
  isLit: boolean;
}

export interface EnrichedCorePillar {
  pillar: StarLabCorePillar;
  tokens: AccentTokens;
  isActive: boolean;
  isLit: boolean;
  isGatePending: boolean;
  isGateApproved: boolean;
}

export interface EnrichedLoopBeat {
  beat: StarLabLoopBeat;
  tokens: AccentTokens;
  isActive: boolean;
  isLit: boolean;
  isGatePending: boolean;
  isGateApproved: boolean;
}

export interface EnrichedScenarioItem {
  scenario: StarLabScenario;
  index: number;
  isSelected: boolean;
  isLit: boolean;
  isPaused: boolean;
  effectiveTokens: AccentTokens;
}

export interface StarLabViewState {
  activeEvolution: StarLabEvolutionStep;
  evolutionSteps: readonly StarLabEvolutionStep[];
  activeScenario: StarLabScenario;
  activeScenarioIndex: number;
  activeTokens: AccentTokens;
  scenarios: readonly StarLabScenario[];
  scenarioItems: readonly EnrichedScenarioItem[];
  agentEntries: readonly EnrichedAgentEntry[];
  corePillars: readonly EnrichedCorePillar[];
  loopBeats: readonly EnrichedLoopBeat[];
  isFullSync: boolean;
  isGatePending: boolean;
  isGateApproved: boolean;
  geometryKey: StarLabGeometryKey;
  coreStatusLabel: string;
  coreStatusColor: string;
  displayAfterLabel: string;
  displayAfterState: string;
}

export interface BuildStarLabViewInput {
  starlab: Profile["starlab"];
  evolutionId: StarLabEvolutionId;
  scenarioId: string;
  approvedScenarioIds: ReadonlySet<string>;
  fullSyncScenarioId?: string | null;
}

export function buildStarLabViewState({
  starlab,
  evolutionId,
  scenarioId,
  approvedScenarioIds,
  fullSyncScenarioId = null,
}: BuildStarLabViewInput): StarLabViewState {
  const activeEvolution =
    starlab.evolution.find((step) => step.id === evolutionId) ??
    starlab.evolution[starlab.evolution.length - 1];

  const activeScenarioIndexRaw = starlab.scenarios.findIndex(
    (scenario) => scenario.id === scenarioId,
  );
  const activeScenarioIndex = activeScenarioIndexRaw >= 0 ? activeScenarioIndexRaw : 0;
  const activeScenario = starlab.scenarios[activeScenarioIndex];

  if (!activeEvolution || !activeScenario) {
    throw new Error("StarLab showcase requires evolution stages and at least one scenario.");
  }

  const isFullSync =
    activeEvolution.id === "shared-context-os" && fullSyncScenarioId === activeScenario.id;

  const activeAgentSet = new Set<StarLabAgentEntryId>(activeScenario.activeAgentIds);
  const activePillarSet = new Set<StarLabCorePillarId>(activeScenario.activePillarIds);
  const activeLoopBeatSet = new Set<StarLabLoopBeatId>(activeScenario.activeLoopBeatIds);

  const isGateApproved =
    activeScenario.requiresApproval && approvedScenarioIds.has(activeScenario.id);
  const isGatePending = activeScenario.requiresApproval && !isGateApproved;

  const effectiveAccent: AccentTone = isGateApproved ? "teal" : activeScenario.accent;
  const activeTokens = getAccentTokens(effectiveAccent);

  const agentEntries: EnrichedAgentEntry[] = starlab.agentEntries.map((entry) => {
    const isActive = activeAgentSet.has(entry.id);
    return {
      entry,
      tokens: getAccentTokens(entry.accent),
      isActive,
      isLit: isActive || isFullSync,
    };
  });

  const corePillars: EnrichedCorePillar[] = starlab.corePillars.map((pillar) => {
    const isActive = activePillarSet.has(pillar.id);
    const pillarGatePending = pillar.id === "authority" && isGatePending;
    const pillarGateApproved = pillar.id === "authority" && isGateApproved;
    const pillarAccent: AccentTone = pillarGateApproved ? "teal" : pillar.accent;

    return {
      pillar,
      tokens: getAccentTokens(pillarAccent),
      isActive,
      isLit: isActive || isFullSync,
      isGatePending: pillarGatePending,
      isGateApproved: pillarGateApproved,
    };
  });

  const loopBeats: EnrichedLoopBeat[] = starlab.evolutionLoop.beats.map((beat) => {
    const isActive = activeLoopBeatSet.has(beat.id);
    const beatGatePending = beat.id === "sign-off" && isGatePending;
    const beatGateApproved = beat.id === "sign-off" && isGateApproved;
    const beatAccent: AccentTone = beatGateApproved ? "teal" : beat.accent;

    return {
      beat,
      tokens: getAccentTokens(beatAccent),
      isActive,
      isLit: isActive || isFullSync,
      isGatePending: beatGatePending,
      isGateApproved: beatGateApproved,
    };
  });

  const scenarioItems: EnrichedScenarioItem[] = starlab.scenarios.map((scenario, index) => {
    const isSelected = index === activeScenarioIndex;
    const isLit = isSelected || isFullSync;
    const isPaused = isSelected && isGatePending && !isFullSync;
    const effectiveTokens =
      isSelected && isGateApproved ? getAccentTokens("teal") : getAccentTokens(scenario.accent);

    return {
      scenario,
      index,
      isSelected,
      isLit,
      isPaused,
      effectiveTokens,
    };
  });

  const geometryKey = resolveCoreGeometryKey(activeScenario, isGateApproved, isFullSync);
  const coreStatus = resolveCoreStatus({ isFullSync, isGatePending, isGateApproved });

  const displayAfterLabel = isGateApproved ? "Approved state" : "With StarLab";
  const displayAfterState =
    isGateApproved && activeScenario.gateApprovedNote
      ? activeScenario.gateApprovedNote
      : activeScenario.afterState;

  return {
    activeEvolution,
    evolutionSteps: starlab.evolution,
    activeScenario,
    activeScenarioIndex,
    activeTokens,
    scenarios: starlab.scenarios,
    scenarioItems,
    agentEntries,
    corePillars,
    loopBeats,
    isFullSync,
    isGatePending,
    isGateApproved,
    geometryKey,
    coreStatusLabel: coreStatus.label,
    coreStatusColor: coreStatus.color,
    displayAfterLabel,
    displayAfterState,
  };
}
