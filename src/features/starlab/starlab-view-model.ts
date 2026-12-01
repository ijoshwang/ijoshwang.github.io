import type {
  AccentTone,
  Profile,
  StarLabAgentEntry,
  StarLabAgentEntryId,
  StarLabCorePillar,
  StarLabCorePillarId,
  StarLabEvolutionId,
  StarLabEvolutionStep,
  StarLabScenario,
} from "@/domain/profile-schema";

export interface AccentTokens {
  color: string;
  soft: string;
  border: string;
  glow: string;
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

export interface EnrichedAgentEntry {
  entry: StarLabAgentEntry;
  tokens: AccentTokens;
  isActive: boolean;
}

export interface EnrichedCorePillar {
  pillar: StarLabCorePillar;
  tokens: AccentTokens;
  isActive: boolean;
  isGatePending: boolean;
  isGateApproved: boolean;
}

export interface StarLabViewState {
  activeEvolution: StarLabEvolutionStep;
  evolutionSteps: readonly StarLabEvolutionStep[];
  activeScenario: StarLabScenario;
  activeTokens: AccentTokens;
  scenarios: readonly StarLabScenario[];
  agentEntries: readonly EnrichedAgentEntry[];
  corePillars: readonly EnrichedCorePillar[];
  isGatePending: boolean;
  isGateApproved: boolean;
  displayAfterState: string;
}

export interface BuildStarLabViewInput {
  starlab: Profile["starlab"];
  evolutionId: StarLabEvolutionId;
  scenarioId: string;
  approvedScenarioIds: ReadonlySet<string>;
}

export function buildStarLabViewState({
  starlab,
  evolutionId,
  scenarioId,
  approvedScenarioIds,
}: BuildStarLabViewInput): StarLabViewState {
  const activeEvolution =
    starlab.evolution.find((step) => step.id === evolutionId) ??
    starlab.evolution[starlab.evolution.length - 1];

  const activeScenario =
    starlab.scenarios.find((scenario) => scenario.id === scenarioId) ?? starlab.scenarios[0];

  if (!activeEvolution || !activeScenario) {
    throw new Error("StarLab showcase requires evolution stages and at least one scenario.");
  }

  const activeAgentSet = new Set<StarLabAgentEntryId>(activeScenario.activeAgentIds);
  const activePillarSet = new Set<StarLabCorePillarId>(activeScenario.activePillarIds);

  const isGateApproved =
    activeScenario.requiresApproval && approvedScenarioIds.has(activeScenario.id);
  const isGatePending = activeScenario.requiresApproval && !isGateApproved;

  const effectiveAccent: AccentTone = isGateApproved ? "teal" : activeScenario.accent;
  const activeTokens = getAccentTokens(effectiveAccent);

  const agentEntries: EnrichedAgentEntry[] = starlab.agentEntries.map((entry) => ({
    entry,
    tokens: getAccentTokens(entry.accent),
    isActive: activeAgentSet.has(entry.id),
  }));

  const corePillars: EnrichedCorePillar[] = starlab.corePillars.map((pillar) => {
    const isActive = activePillarSet.has(pillar.id);
    const pillarGatePending = pillar.id === "permissions" && isGatePending;
    const pillarGateApproved = pillar.id === "permissions" && isGateApproved;
    const pillarAccent: AccentTone = pillarGateApproved ? "teal" : pillar.accent;

    return {
      pillar,
      tokens: getAccentTokens(pillarAccent),
      isActive,
      isGatePending: pillarGatePending,
      isGateApproved: pillarGateApproved,
    };
  });

  const displayAfterState =
    isGateApproved && activeScenario.gateApprovedNote
      ? activeScenario.gateApprovedNote
      : activeScenario.afterState;

  return {
    activeEvolution,
    evolutionSteps: starlab.evolution,
    activeScenario,
    activeTokens,
    scenarios: starlab.scenarios,
    agentEntries,
    corePillars,
    isGatePending,
    isGateApproved,
    displayAfterState,
  };
}
