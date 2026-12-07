import type {
  AccentTone,
  Profile,
  StarLabAgentEntry,
  StarLabAgentEntryId,
  StarLabModule,
  StarLabModuleId,
} from "@/domain/profile-schema";

export type StarLabViewMode = "compare" | "before" | "after";

export interface AccentTokens {
  color: string;
  soft: string;
  border: string;
}

export interface StarLabInteractionState {
  mode: StarLabViewMode;
  activeAgentId: StarLabAgentEntryId;
  onboardedCount: number;
  selectedModuleId: StarLabModuleId;
}

export type StarLabInteractionAction =
  | { type: "set-mode"; mode: StarLabViewMode }
  | { type: "select-agent"; agentId: StarLabAgentEntryId }
  | { type: "onboard-next-agent" }
  | { type: "reset-agents" }
  | { type: "select-module"; moduleId: StarLabModuleId };

export function createInitialStarLabInteractionState(
  starlab: Profile["starlab"],
): StarLabInteractionState {
  return {
    mode: "compare",
    activeAgentId: starlab.agentEntries[0]?.id ?? "codex",
    onboardedCount: 0,
    selectedModuleId: starlab.modules[0]?.id ?? "memory",
  };
}

export function reduceStarLabInteraction(
  state: StarLabInteractionState,
  action: StarLabInteractionAction,
  starlab: Profile["starlab"],
): StarLabInteractionState {
  switch (action.type) {
    case "set-mode":
      return { ...state, mode: action.mode };
    case "select-agent":
      return {
        ...state,
        activeAgentId: action.agentId,
        mode: state.mode === "before" ? "after" : state.mode,
      };
    case "onboard-next-agent": {
      const nextIndex = state.onboardedCount;
      const nextAgent = starlab.onboardableAgents[nextIndex];
      if (!nextAgent) {
        return {
          ...state,
          onboardedCount: 0,
          activeAgentId: starlab.agentEntries[0]?.id ?? "codex",
        };
      }
      return {
        ...state,
        onboardedCount: nextIndex + 1,
        activeAgentId: nextAgent.id,
        mode: state.mode === "before" ? "after" : state.mode,
      };
    }
    case "reset-agents":
      return {
        ...state,
        onboardedCount: 0,
        activeAgentId: starlab.agentEntries[0]?.id ?? "codex",
      };
    case "select-module":
      return { ...state, selectedModuleId: action.moduleId };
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

export interface EnrichedAgentEntry {
  entry: StarLabAgentEntry;
  tokens: AccentTokens;
  isSelected: boolean;
  isOnboarded: boolean;
}

export interface EnrichedStarLabModule {
  module: StarLabModule;
  tokens: AccentTokens;
  isSelected: boolean;
}

export interface StarLabViewState {
  mode: StarLabViewMode;
  visibleAgents: readonly EnrichedAgentEntry[];
  activeAgent: EnrichedAgentEntry;
  canOnboardMore: boolean;
  nextOnboardLabel: string;
  modules: readonly EnrichedStarLabModule[];
  selectedModule: EnrichedStarLabModule;
  statusLine: string;
}

export function buildStarLabViewState({
  starlab,
  mode,
  activeAgentId,
  onboardedCount,
  selectedModuleId,
}: {
  starlab: Profile["starlab"];
  mode: StarLabViewMode;
  activeAgentId: StarLabAgentEntryId;
  onboardedCount: number;
  selectedModuleId: StarLabModuleId;
}): StarLabViewState {
  const clampedOnboarded = Math.max(0, Math.min(onboardedCount, starlab.onboardableAgents.length));
  const extraEntries = starlab.onboardableAgents.slice(0, clampedOnboarded);
  const allEntries = [...starlab.agentEntries, ...extraEntries];

  const resolvedAgentId = allEntries.some((item) => item.id === activeAgentId)
    ? activeAgentId
    : (allEntries[0]?.id ?? "codex");

  const extraIds = new Set<StarLabAgentEntryId>(extraEntries.map((item) => item.id));

  const visibleAgents: EnrichedAgentEntry[] = allEntries.map((entry) => ({
    entry,
    tokens: getAccentTokens(entry.accent),
    isSelected: entry.id === resolvedAgentId,
    isOnboarded: extraIds.has(entry.id),
  }));

  const activeAgent = visibleAgents.find((item) => item.isSelected) ?? visibleAgents[0];

  const resolvedModuleId = starlab.modules.some((mod) => mod.id === selectedModuleId)
    ? selectedModuleId
    : (starlab.modules[0]?.id ?? "memory");

  const modules: EnrichedStarLabModule[] = starlab.modules.map((mod) => ({
    module: mod,
    tokens: getAccentTokens(mod.accent),
    isSelected: mod.id === resolvedModuleId,
  }));

  const selectedModule = modules.find((item) => item.isSelected) ?? modules[0];

  if (!activeAgent || !selectedModule) {
    throw new Error("StarLab view requires at least one agent entry and one module.");
  }

  const canOnboardMore = clampedOnboarded < starlab.onboardableAgents.length;
  const nextAgent = starlab.onboardableAgents[clampedOnboarded];
  const nextOnboardLabel =
    canOnboardMore && nextAgent ? `Onboard ${nextAgent.name}` : "Reset demo agents";

  const statusLine = activeAgent.isOnboarded
    ? `${activeAgent.entry.name} onboarded in 1 click. Instantly inherits your Memory, Unified Skills, and Schedule.`
    : `${activeAgent.entry.name} connected directly to your unified Memory, Skills, and Schedule with zero manual sync.`;

  return {
    mode,
    visibleAgents,
    activeAgent,
    canOnboardMore,
    nextOnboardLabel,
    modules,
    selectedModule,
    statusLine,
  };
}
